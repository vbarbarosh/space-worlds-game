// The new set's sounds are recordings (src/sounds/), several takes of each, so no two in a row are the same. What a
// fight is made of (the guns, the hits, the blasts, salvage coming aboard) comes in three whole soundtracks, a folder
// each; what they share (the brass of a wave, the alarms, docking, each world's debris and storms) is in `common`. One
// soundtrack plays: 7 in flight steps to the next, the game says which and plays a few shots and a blast of it, and
// Settings has a button for each. The pick is kept in this browser.
//
// Each sound's file in src/js/sfx_new/ says how it plays: `level` its loudness in dB against a ship's blast (0), as
// every take is brought to one loudness when it is made; `takes` how many there are; `own` when each soundtrack has
// its own; `vary` how far its pitch wanders (0.04 unless it says); `steps` for a pitch that climbs a scale through a
// run of them (`streak` s apart at most); `tuned` for brass and bells, played in the world's own key; `most` how many
// ring at once, the oldest let go; `duck` how far and how long the music gives way; `under` for what a blast covers
// (the guns); `worlds` when each world has its own takes (`wreck_haven_1`); `delay` how long after its call it starts.
const sound_track_key = 'pulse_drift_sound_track';
const sound_tracks = {
    cannons: {label: 'Cannons', about: 'real guns, real explosions'},
    energy: {label: 'Energy', about: 'blasters of a film, charged blasts'},
    thunder: {label: 'Thunder', about: 'everything deep, nothing sharp'},
};
let sound_track = sound_track_read();
// The music's level under the new set, against its own under the classic one: that set's effects are thinner
const sound_track_music = 1.5;
// A take's gain at level 0: the takes are at -16 LUFS over their loudest 150 ms
const sound_track_gain = 0.85;
// Past this share of its reach (1500 m) a sound comes through the far bus: dull, and mostly its echo
const sound_track_far = 0.42;
// The key the tuned recordings are in (D), as a midi note
const sound_track_key_note = 50;
// A scale's steps, for the sounds that climb through a run
const sound_track_scale = [0, 2, 3, 5, 7, 8, 10, 12];
// What each ship's engine and guns are tuned to, against the Scout's: the heavier the ship, the lower both
const sound_ships = {
    scout: {engine: 1, gun: 1},
    interceptor: {engine: 1.18, gun: 1.08},
    courier: {engine: 0.94, gun: 1.03},
    miner: {engine: 0.8, gun: 0.92},
    gunship: {engine: 0.86, gun: 0.86},
    cruiser: {engine: 0.7, gun: 0.8},
};
// Each world's own place for its sounds, Haven to Eclipse: how long it rings (s), how bright its echo starts and ends
// (0 to 1), how much of it is heard; Dustfall is dry, Ion Reach rings like sheet metal, the ice rings long and clear,
// Obsidian and Eclipse are deep and dark
const sound_rooms = [
    {length: 1.2, bright: 0.55, dark: 0.13, wet: 0.5},
    {length: 1.7, bright: 0.38, dark: 0.1, wet: 0.55},
    {length: 0.7, bright: 0.42, dark: 0.16, wet: 0.45},
    {length: 1.1, bright: 0.85, dark: 0.4, wet: 0.5, flutter: 0.031},
    {length: 2.3, bright: 0.3, dark: 0.05, wet: 0.7},
    {length: 2.8, bright: 0.8, dark: 0.34, wet: 0.5},
    {length: 1.5, bright: 0.4, dark: 0.07, wet: 0.6},
    {length: 3.4, bright: 0.24, dark: 0.03, wet: 0.75},
];

function sound_track_read()
{
    try {
        const kept = localStorage.getItem(sound_track_key);
        if (Object.hasOwn(sound_tracks, kept)) {
            return kept;
        }
    }
    catch {
    }
    return Object.keys(sound_tracks)[0];
}

// The recordings start with the graph: the shared ones and the picked soundtrack's. A graph rendered offline (the
// sound maker's, the packs of bin/) plays the classic sounds and has no use for them
function sound_track_start(c)
{
    sound.kits = {};
    sound.samples = {};
    sound.sample_starts = {};
    sound.track = null;
    sound_music_level();
    if (c instanceof OfflineAudioContext) {
        return;
    }
    const common = sound_samples_decode(c, 'common');
    sound_track_load(c);
    sound.samples_ready = Promise.all([common, sound.samples_ready]);
    sound_track_engine_start(c);
}

// The picked soundtrack is decoded, and the one before it plays on until it is in and is let go then: a soundtrack is
// some 20 MB of sound once decoded, so there is never more than one kept
function sound_track_load(c)
{
    const name = sound_track;
    sound.samples_ready = sound_samples_decode(c, name).then(function () {
        if ((sound.ctx !== c) || (sound_track !== name)) {
            return;
        }
        sound.track = name;
        for (const v of Object.keys(sound.samples).filter(vv => !vv.startsWith('common/') && !vv.startsWith(`${name}/`))) {
            delete sound.samples[v];
            delete sound.sample_starts[v];
        }
    });
}

// Soundtrack `name` plays from now, and is kept
function sound_track_choose(name)
{
    if (!Object.hasOwn(sound_tracks, name)) {
        return;
    }
    sound_track = name;
    if (sound.ctx) {
        sound_track_load(sound.ctx);
    }
    try {
        localStorage.setItem(sound_track_key, name);
    }
    catch {
    }
}

function sound_ship()
{
    return sound_ships[current_ship().id] || sound_ships.scout;
}

// How a ship's size (its radius, or its blast's) tunes its sounds against `middle`: small ones higher, large ones lower
function sound_size_pitch(size, middle)
{
    return clamp(Math.pow(middle/Math.max(1, size), 0.28), 0.74, 1.22);
}

// The part of the graph the new set plays through, made with the graph itself (sound_voices_graph)
function sound_track_graph(c)
{
    // the glue: every effect goes through one quick compressor and a soft clip, so a fight is one dense sound and not a
    // row of clicks standing out of it
    const glue = c.createDynamicsCompressor();
    const clip = c.createWaveShaper();
    const top = c.createBiquadFilter();
    const level = c.createGain();
    const curve = new Float32Array(2048);
    for (let i = 0; i < curve.length; i++) {
        const x = i/(curve.length - 1)*2 - 1;
        curve[i] = Math.tanh(x*1.6)/1.6;
    }
    glue.threshold.value = -20;
    glue.knee.value = 12;
    glue.ratio.value = 2.6;
    glue.attack.value = 0.004;
    glue.release.value = 0.14;
    clip.curve = curve;
    clip.oversample = '2x';
    sound.glue = c.createGain();
    sound.glue.connect(glue);
    glue.connect(clip);
    // the glue lifts what it presses: brought back to the level the classic set plays at
    level.gain.value = 0.64;
    // the top taken down a little: a hundred shots a minute are heard for an hour, and it is their edge that tires
    top.type = 'highshelf';
    top.frequency.value = 4500;
    top.gain.value = -4;
    clip.connect(top);
    top.connect(level);
    level.connect(sound.fx_bus);
    sound.fx_wet.connect(sound.glue);
    // what a blast covers: the guns and the hits, let down for a moment while a near one goes off
    sound.under_bus = c.createGain();
    sound.under_bus.connect(sound.glue);
    // far sounds: dull, and heard mostly as the place answering
    const dull = c.createBiquadFilter();
    const dry = c.createGain();
    dull.type = 'lowpass';
    dull.frequency.value = 1500;
    dull.Q.value = 0.4;
    dry.gain.value = 0.62;
    sound.far_bus = c.createGain();
    sound.far_bus.connect(dull);
    dull.connect(dry);
    dry.connect(sound.glue);
    dull.connect(sound.fx_send);
}

// The room every effect of world `id` sounds in (sound_rooms), made when the world is entered
function sound_room_enter(id)
{
    const c = sound.ctx;
    const v = sound_rooms[id] || sound_rooms[0];
    const length = Math.floor(c.sampleRate*v.length);
    const impulse = c.createBuffer(2, length, c.sampleRate);
    let seed = 40961 + id*7919;
    function random() {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return (seed/4294967296)*2 - 1;
    }
    for (let channel = 0; channel < 2; ++channel) {
        const d = impulse.getChannelData(channel);
        let low = 0;
        for (let i = 0; i < length; ++i) {
            const k = i/length;
            low += (random() - low)*(v.bright + (v.dark - v.bright)*Math.sqrt(k));
            // sheet metal: the echo comes back at one beat
            const beat = v.flutter ? 0.55 + 0.45*Math.cos(2*Math.PI*i/(c.sampleRate*v.flutter)) : 1;
            d[i] = (i < c.sampleRate*0.012) ? 0 : low*beat*Math.pow(1 - k, 3.2);
        }
        // the first walls: a few single echoes, not alike left and right
        for (let i = 0; i < 6; ++i) {
            d[Math.min(length - 1, Math.floor(c.sampleRate*(0.013 + (random() + 1)*0.03)))] += random()*0.9;
        }
    }
    // as loud in every world: a long bright room holds more than a short dark one
    let sum = 0;
    for (const s of impulse.getChannelData(0)) {
        sum += s*s;
    }
    const gain = 7/Math.sqrt(Math.max(1e-6, sum));
    for (let channel = 0; channel < 2; ++channel) {
        const d = impulse.getChannelData(channel);
        for (let i = 0; i < length; ++i) {
            d[i] *= gain;
        }
    }
    sound.fx_room.normalize = false;
    sound.fx_room.buffer = impulse;
    sound.fx_wet.gain.value = v.wet*0.06;
    // the calls out of the world's distance answer from the same place
    if (sound.ambience_room) {
        sound.ambience_room.buffer = impulse;
    }
    sound.room_world = id;
}

// Plays a take of sound `kind` at time o.t: volume 0 to 1.5, pan -1 to 1, far 0 to 1 of its reach, pitch its speed
function sound_track_play(kind, effect, o)
{
    const c = sound.ctx;
    let state = sound.kits[kind];
    if (!state) {
        state = sound.kits[kind] = {last: -1, streak: 0, until: 0, ringing: [], input: c.createGain(), send: c.createGain()};
        state.send.gain.value = effect.room ?? 0.5;
        state.input.connect(effect.under ? sound.under_bus : sound.glue);
        state.input.connect(state.send);
        state.send.connect(sound.fx_send);
    }
    const t = o.t + (effect.delay || 0);
    // any take but the one just heard
    const takes = effect.takes || 1;
    state.last = (takes > 1) ? (state.last + 1 + Math.floor(Math.random()*(takes - 1))) % takes : 0;
    state.streak = (effect.steps && (o.t < state.until)) ? state.streak + 1 : 0;
    state.until = o.t + (effect.streak || 0);
    const climb = effect.steps ? Math.pow(2, sound_track_scale[Math.min(state.streak, effect.steps)]/12) : 1;
    // to the nearest note of that name, up or down
    const key = effect.tuned ? Math.pow(2, (((world_audio[campaign.world].root - sound_track_key_note + 126) % 12) - 6)/12) : 1;
    const vary = effect.vary ?? 0.04;
    const far = o.far > sound_track_far;
    const voice = voice_sample({
        name: `${effect.own ? sound.track : 'common'}/${kind}${effect.worlds ? `_${world_slug()}` : ''}_${state.last + 1}`,
        t,
        a: sound_track_gain*Math.pow(10, effect.level/20)*o.volume,
        rate: o.pitch*climb*key*(1 - vary + Math.random()*vary*2),
        pan: o.pan,
        cutoff: (!far && (o.far > 0.15)) ? 14000*Math.pow(1 - o.far, 2.4) : 0,
        bus: far ? sound.far_bus : state.input,
    });
    if (!voice) {
        return;
    }
    if (effect.most) {
        state.ringing = state.ringing.filter(v => v.until > t);
        if (state.ringing.length >= effect.most) {
            const oldest = state.ringing.shift();
            oldest.gain.gain.setTargetAtTime(0, t, 0.07);
            oldest.source.stop(t + 0.5);
        }
        state.ringing.push(voice);
    }
    if (effect.duck) {
        const near = Math.min(1, o.volume);
        sound_duck(sound.music_duck, sound_track_music, 1 - (1 - effect.duck[0])*near, o.t, effect.duck[1]);
        sound_duck(sound.under_bus, 1, 1 - 0.4*near, o.t, effect.duck[1]*0.6);
    }
}

// `node` gives way: down to `depth` of its `level` at once, held for `hold` s and back over about half a second
function sound_duck(node, level, depth, t, hold)
{
    node.gain.cancelScheduledValues(t);
    node.gain.setTargetAtTime(level*depth, t, 0.02);
    node.gain.setTargetAtTime(level, t + hold, 0.18);
}

// The music at its level under the set that plays
function sound_music_level()
{
    sound.music_duck.gain.cancelScheduledValues(0);
    sound.music_duck.gain.setTargetAtTime((sound_set === 'new') ? sound_track_music : 1, sound.ctx.currentTime, 0.1);
}

// The engine as two recordings that run on, the reactor's and the burn's: started once their files are in
function sound_track_engine_start(c)
{
    sound.engine = null;
    sound.samples_ready.then(function () {
        if ((sound.ctx !== c) || !sound.samples['common/engine_1'] || !sound.samples['common/thrust_1']) {
            return;
        }
        const engine = {filter: c.createBiquadFilter()};
        engine.filter.type = 'lowpass';
        engine.filter.frequency.value = 400;
        engine.filter.Q.value = 0.4;
        engine.filter.connect(sound.fx_bus);
        for (const name of ['engine', 'thrust']) {
            const source = c.createBufferSource();
            const gain = c.createGain();
            source.buffer = sound.samples[`common/${name}_1`];
            source.loop = true;
            // each file holds 5 s of a period of 4: any 4 s of it join their own start
            source.loopStart = 0.5;
            source.loopEnd = 4.5;
            gain.gain.value = 0;
            source.connect(gain);
            gain.connect(engine.filter);
            source.start();
            engine[name] = {source, gain};
        }
        sound.engine = engine;
    });
}

// The engine follows the flight (update_audio_scene): the hum under everything, the burn with the thrust, all of it
// open with the turbo
function sound_track_engine_watch(now, flight, power, boost, turn)
{
    const v = sound.engine;
    if (!v) {
        return;
    }
    const on = flight && (sound_set === 'new');
    const pitch = on ? sound_ship().engine : 1;
    v.engine.gain.gain.setTargetAtTime(on ? 0.1 + power*0.05 : 0, now, 0.25);
    v.thrust.gain.gain.setTargetAtTime(on ? power*0.13 + turn*0.04 + (boost ? 0.34 : 0) : 0, now, boost ? 0.08 : 0.2);
    v.engine.source.playbackRate.setTargetAtTime(pitch*(1 + power*0.05 + (boost ? 0.1 : 0)), now, 0.3);
    v.thrust.source.playbackRate.setTargetAtTime(pitch*(boost ? 1.12 : 0.94), now, 0.25);
    v.filter.frequency.setTargetAtTime(420 + power*380 + (boost ? 1500 : 0), now, 0.2);
}

// A few shots landing and the blast they were for, so a soundtrack is heard as it is picked
async function sound_track_hear()
{
    const name = sound_track;
    await sound.samples_ready;
    if (!sound.ctx || (sound_track !== name)) {
        return;
    }
    const t = sound.ctx.currentTime + 0.05;
    for (const kind of ['shot', 'impact', 'blast_big', 'kill']) {
        delete sound.cues[kind];
    }
    for (let i = 0; i < 5; ++i) {
        sfx('shot', 1, null, t + i*0.17);
        sfx('impact', 1, null, t + 0.09 + i*0.17);
    }
    sfx('blast_big', 1, null, t + 0.95);
    sfx('kill', 1, null, t + 0.95);
}

// 7 in flight or at a pause: the next soundtrack, as Settings' buttons give it; said on the screen and played
addEventListener('keydown', function (event) {
    if ((event.code !== 'Digit7') || event.repeat || event.ctrlKey || event.metaKey || event.altKey || (event.target instanceof HTMLInputElement) || !['playing', 'paused'].includes(state) || (sound_set !== 'new')) {
        return;
    }
    const names = Object.keys(sound_tracks);
    const next = names[(names.indexOf(sound_track) + 1) % names.length];
    settings_set('sound_track', next);
    show_answer(`Sounds: ${sound_tracks[next].label}`, `${sound_tracks[next].about} · ${names.indexOf(next) + 1} of ${names.length}`, 2.5);
});
