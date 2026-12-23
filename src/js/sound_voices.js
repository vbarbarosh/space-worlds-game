// What the game's sounds are made of: recordings (src/sounds/, voice_sample), full-band noise in three colours, a tone
// with a modulator and a drive, and a room of their own for effects.

// No more voices than this at once: a layer marked `extra` is left out over it
const sound_voice_limit = 96;

// Their part of the graph, made with the graph itself (create_audio_graph)
function sound_voices_graph(c)
{
    let seed = 40961;
    function random() {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return (seed/4294967296)*2 - 1;
    }
    sound.noise_white = c.createBuffer(1, c.sampleRate*2, c.sampleRate);
    const white = sound.noise_white.getChannelData(0);
    for (let i = 0; i < white.length; i++) {
        white[i] = random()*0.7;
    }
    // pink: equal energy an octave, the colour of wind, fire and a far rumble
    sound.noise_pink = c.createBuffer(1, c.sampleRate*4, c.sampleRate);
    const pink = sound.noise_pink.getChannelData(0);
    const b = [0, 0, 0, 0, 0, 0, 0];
    for (let i = 0; i < pink.length; i++) {
        const w = random();
        b[0] = 0.99886*b[0] + w*0.0555179;
        b[1] = 0.99332*b[1] + w*0.0750759;
        b[2] = 0.969*b[2] + w*0.153852;
        b[3] = 0.8665*b[3] + w*0.3104856;
        b[4] = 0.55*b[4] + w*0.5329522;
        b[5] = -0.7616*b[5] - w*0.016898;
        pink[i] = (b[0] + b[1] + b[2] + b[3] + b[4] + b[5] + b[6] + w*0.5362)*0.11;
        b[6] = w*0.115926;
    }
    // the effects' room: the world's own (sound_room_enter), so a blast has somewhere to ring and a shot is not a dry
    // click
    sound.fx_room = c.createConvolver();
    // what is sent to the room goes in here: without its lows, so a thud stays tight and only the body and the air of
    // a sound ring on
    sound.fx_send = c.createBiquadFilter();
    sound.fx_send.type = 'highpass';
    sound.fx_send.frequency.value = 240;
    sound.fx_send.Q.value = 0.5;
    sound.fx_send.connect(sound.fx_room);
    sound.fx_wet = c.createGain();
    sound.fx_room.connect(sound.fx_wet);
    // the ambience makes its own room after this one: the last graph's is not this one's to fill
    sound.ambience_room = null;
    sound_room_enter(campaign.world);
    sound_track_graph(c);
    // a soft clip for a layer's `drive`: adds the edge a bare oscillator lacks
    const curve = new Float32Array(1024);
    for (let i = 0; i < curve.length; i++) {
        curve[i] = Math.tanh((i/(curve.length - 1)*2 - 1)*2.2);
    }
    sound.drive_curve = curve;
    sound_track_start(c);
}

// The recordings of src/sounds/ decoded for this graph (sound.samples by name); returns a promise that settles when
// all are in: one not decoded yet, in a page's first moments, plays nothing
function sound_samples_decode(c)
{
    const waits = [];
    for (const name of Object.keys(sound_files)) {
        const bytes = Uint8Array.from(atob(sound_files[name]), v => v.charCodeAt(0));
        waits.push(c.decodeAudioData(bytes.buffer).then(function (buffer) {
            if (sound.ctx === c) {
                sound.samples[name] = buffer;
                sound.sample_starts[name] = sample_start(buffer);
            }
        }).catch(function () {}));
    }
    return Promise.all(waits);
}

// Where a recording begins (s): an mp3 may open with the silence its encoder left, which would play a shot late
function sample_start(buffer)
{
    const d = buffer.getChannelData(0);
    for (let i = 0, end = Math.min(d.length, buffer.sampleRate*0.08); i < end; ++i) {
        if (Math.abs(d[i]) > 0.003) {
            return Math.max(0, i/buffer.sampleRate - 0.001);
        }
    }
    return 0;
}

// A recording: {name} of src/sounds/, {t, a} when and how loud, rate its speed (and pitch), cutoff a lowpass over it,
// from where in it to begin (s); pan and bus as a tone's. Returns its source, its gain and when it ends, so that it can
// be let go early
function voice_sample(o)
{
    const buffer = sound.samples[o.name];
    if (!sound.ctx || muted || !buffer || (o.a <= 0)) {
        return null;
    }
    const c = sound.ctx;
    const source = c.createBufferSource();
    const gain = c.createGain();
    const nodes = [source, gain];
    const rate = o.rate || 1;
    const from = sound.sample_starts[o.name] + (o.from || 0);
    const length = (buffer.duration - from)/rate;
    source.buffer = buffer;
    source.playbackRate.value = rate;
    let output = source;
    if (o.cutoff) {
        const filter = c.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = o.cutoff;
        filter.Q.value = 0.5;
        output.connect(filter);
        output = filter;
        nodes.push(filter);
    }
    gain.gain.value = o.a;
    output.connect(gain);
    output = gain;
    if (o.pan) {
        const pan = c.createStereoPanner();
        pan.pan.value = clamp(o.pan, -1, 1);
        output.connect(pan);
        output = pan;
        nodes.push(pan);
    }
    output.connect(o.bus || sound.fx_bus);
    source.start(o.t, from);
    voice_end(source, nodes);
    return {source, gain, until: o.t + length};
}

// A recording that runs on, silent until its caller turns it up: 5 s of a period of 4, as the engine's. Returns its
// source, a lowpass, its gain and its pan to steer it by, or null while it is not decoded yet
function voice_loop(name)
{
    const c = sound.ctx;
    if (!c || !sound.samples?.[name]) {
        return null;
    }
    const source = c.createBufferSource();
    const gain = c.createGain();
    const filter = c.createBiquadFilter();
    const pan = c.createStereoPanner();
    source.buffer = sound.samples[name];
    source.loop = true;
    source.loopStart = 0.5;
    source.loopEnd = 4.5;
    gain.gain.value = 0;
    filter.type = 'lowpass';
    filter.Q.value = 0.4;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(pan);
    pan.connect(sound.fx_bus);
    source.start();
    return {source, gain, filter, pan};
}

// A loop of a world's follows what is heard of it: {loud, rate, cutoff, pan}, or silence. `v`: {name, level (at the most),
// follows ([rising, falling], s), loop (as it plays, null at first)}
function voice_loop_follow(v, now, heard)
{
    if (heard?.loud && !v.loop) {
        v.loop = voice_loop(v.name);
    }
    if (!v.loop) {
        return;
    }
    const {source, gain, filter, pan} = v.loop;
    const loud = heard ? v.level*heard.loud : 0;
    const [rise, fall] = v.follows;
    gain.gain.setTargetAtTime(loud, now, (loud > gain.gain.value) ? rise : (heard ? fall : 0.05));
    if (loud) {
        filter.frequency.setTargetAtTime(heard.cutoff, now, 0.1);
        source.playbackRate.setTargetAtTime(heard.rate, now, 0.12);
        pan.pan.setTargetAtTime(heard.pan, now, 0.12);
    }
}

// A voice ends: its nodes let go
function voice_end(source, nodes)
{
    sound.voices++;
    sound.peak_voices = Math.max(sound.peak_voices, sound.voices);
    source.onended = function () {
        for (const node of nodes) {
            node.disconnect();
        }
        sound.voices--;
    };
}

// The level's shape: up to `a` in `attack`, held for `hold`, then falling away to nothing by `d`: fast at first and
// slowing, as a struck or fired thing does; `late` falls slowly at first, a swell that is let go
function voice_envelope(gain, o, t)
{
    const attack = Math.min(o.d*0.5, o.attack || 0.004);
    const hold = Math.min(o.d - attack, o.hold || 0);
    const fall = Math.max(0.01, o.d - attack - hold);
    const curve = new Float32Array(40);
    for (let i = 0; i < curve.length; i++) {
        const k = i/(curve.length - 1);
        curve[i] = o.a*(o.late ? 1 - k*k*k : (Math.exp(-5*k) - Math.exp(-5))/(1 - Math.exp(-5)));
    }
    // silent from now, not from t: a source that starts a sample before its level's first step would click
    gain.gain.value = 0;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(o.a, t + attack);
    gain.gain.setValueCurveAtTime(curve, t + attack + hold, fall);
}

// The rest of a voice's chain after its source: a drive, a filter that may slide, the envelope, the pan, the bus
function voice_chain(c, source, o, t, nodes)
{
    let output = source;
    if (o.drive) {
        const pre = c.createGain();
        const shaper = c.createWaveShaper();
        pre.gain.value = o.drive;
        shaper.curve = sound.drive_curve;
        output.connect(pre);
        pre.connect(shaper);
        output = shaper;
        nodes.push(pre, shaper);
    }
    if (o.cutoff) {
        const filter = c.createBiquadFilter();
        filter.type = o.filter || 'lowpass';
        filter.frequency.setValueAtTime(o.cutoff, t);
        filter.Q.value = o.q || 0.7;
        if (o.cutoff_end) {
            filter.frequency.exponentialRampToValueAtTime(o.cutoff_end, t + (o.sweep || o.d));
        }
        output.connect(filter);
        output = filter;
        nodes.push(filter);
    }
    const gain = c.createGain();
    voice_envelope(gain, o, t);
    output.connect(gain);
    output = gain;
    nodes.push(gain);
    if (o.pan) {
        const pan = c.createStereoPanner();
        pan.pan.value = clamp(o.pan, -1, 1);
        output.connect(pan);
        output = pan;
        nodes.push(pan);
    }
    output.connect(o.bus || sound.fx_bus);
}

// A tone: {t, d, a} when, how long, how loud; f its pitch, sliding to f_end over `glide` (the whole of it when not
// given); type the waveform; fm: {ratio, index, index_end} a modulator at ratio × the pitch, its depth in pitches;
// drive, cutoff, cutoff_end, filter, q, attack, hold, late, pan, bus as voice_chain and voice_envelope take them
function voice_tone(o)
{
    if (!sound.ctx || muted || (o.a <= 0) || (o.extra && (sound.voices > sound_voice_limit))) {
        return;
    }
    const c = sound.ctx;
    const t = o.t;
    const osc = c.createOscillator();
    const nodes = [osc];
    const glide = o.glide || o.d;
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(Math.max(20, o.f), t);
    if (o.f_end) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.f_end), t + glide);
    }
    if (o.detune) {
        osc.detune.value = o.detune;
    }
    if (o.fm) {
        const mod = c.createOscillator();
        const depth = c.createGain();
        mod.type = 'sine';
        mod.frequency.setValueAtTime(Math.max(20, o.f*o.fm.ratio), t);
        if (o.f_end) {
            mod.frequency.exponentialRampToValueAtTime(Math.max(20, o.f_end*o.fm.ratio), t + glide);
        }
        depth.gain.setValueAtTime(o.f*o.fm.index, t);
        depth.gain.exponentialRampToValueAtTime(Math.max(1, (o.f_end || o.f)*(o.fm.index_end || 0.01)), t + (o.fm.d || o.d));
        mod.connect(depth);
        depth.connect(osc.frequency);
        mod.start(t);
        mod.stop(t + o.d + 0.06);
        nodes.push(mod, depth);
    }
    voice_chain(c, osc, o, t, nodes);
    osc.start(t);
    osc.stop(t + o.d + 0.06);
    voice_end(osc, nodes);
}

// Noise: {t, d, a} as a tone's; color 'white' (a crack, a hiss), 'pink' (wind, fire, a roar) or 'brown' (a rumble);
// cutoff with filter 'bandpass', 'lowpass' or 'highpass', sliding to cutoff_end; each one starts somewhere else in
// the noise, so two in a row are never the same sound
function voice_noise(o)
{
    if (!sound.ctx || muted || (o.a <= 0) || (o.extra && (sound.voices > sound_voice_limit))) {
        return;
    }
    const c = sound.ctx;
    const source = c.createBufferSource();
    const nodes = [source];
    source.buffer = (o.color === 'pink') ? sound.noise_pink : (o.color === 'brown') ? sound.noise : sound.noise_white;
    source.loop = true;
    if (o.rate) {
        source.playbackRate.value = o.rate;
    }
    voice_chain(c, source, {...o, filter: o.filter || 'bandpass'}, o.t, nodes);
    source.start(o.t, Math.random()*(source.buffer.duration - 0.1));
    source.stop(o.t + o.d + 0.06);
    voice_end(source, nodes);
}
