// The mix: the master, its compressor and limiter, the buses of the effects, the music and the ambience, the music's room.
const sound = {
    ctx: null,
    master: null,
    fx_bus: null,
    music_bus: null,
    music_trim: null,
    music_duck: null,
    ambient_bus: null,
    music_world: -1,
    music_level: null,
    retired_buses: [],
    noise: null,
    next: 0,
    step: 0,
    timer: null,
    voices: 0,
    peak_voices: 0,
    cues: {},
    // each sound: the take it played last, its run of calls and its way into the mix (sound_track_play)
    kits: {},
    combat: 0,
    // the driving music now: 0 none, 1 the arcade's, 2 a boss fight's (music_drive_level)
    drive: 0,
};
function create_audio_graph(context)
{
    sound.ctx = context;
    const c = context;
    sound.master = c.createGain();
    sound.master.gain.value = muted ? 0 : volume_settings.master;
    const compressor = c.createDynamicsCompressor();
    compressor.threshold.value = -16;
    compressor.knee.value = 18;
    compressor.ratio.value = 3;
    compressor.attack.value = 0.015;
    compressor.release.value = 0.28;
    const limiter = c.createDynamicsCompressor();
    limiter.threshold.value = -3;
    limiter.ratio.value = 20;
    limiter.knee.value = 0;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.12;
    sound.master.connect(compressor);
    compressor.connect(limiter);
    limiter.connect(c.destination);
    sound.fx_bus = c.createGain();
    sound.fx_bus.gain.value = volume_settings.effects;
    sound.fx_bus.connect(sound.master);
    sound.music_trim = c.createGain();
    sound.music_trim.gain.value = volume_settings.music;
    // what the music gives way to is loud for a moment (sound_duck)
    sound.music_duck = c.createGain();
    sound.music_trim.connect(sound.music_duck);
    sound.music_duck.connect(sound.master);
    sound.ambient_bus = c.createGain();
    sound.ambient_bus.gain.value = volume_settings.ambience;
    sound.ambient_bus.connect(sound.master);
    sound.noise = c.createBuffer(1, c.sampleRate*2, c.sampleRate);
    const data = sound.noise.getChannelData(0);
    let seed = 78531;
    let previous = 0;
    function random() {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return (seed/4294967296)*2 - 1;
    }
    for (let i = 0; i < data.length; i++) {
        previous = (previous + random()*0.11)/1.03;
        data[i] = previous*2.1;
    }
    sound.room = c.createConvolver();
    const impulse = c.createBuffer(2, c.sampleRate*2.6, c.sampleRate);
    for (let channel = 0; channel < 2; channel++) {
        const d = impulse.getChannelData(channel);
        for (let i = 0; i < d.length; i++) {
            d[i] = random()*Math.pow(1 - i/d.length, 2.8)*((i < c.sampleRate*0.025) ? 0 : 0.3);
        }
    }
    sound.room.buffer = impulse;
    const wet = c.createGain();
    wet.gain.value = 0.3;
    sound.room.connect(wet);
    wet.connect(sound.music_trim);
    sound_voices_graph(c);
    sound_ambience_graph(c);
    sound.cues = {};
    sound.kits = {};
    sound.music_world = -1;
    sound.retired_buses = [];
    sound.voices = 0;
    sound.peak_voices = 0;
    create_flight_audio();
    sound.next = c.currentTime + 0.08;
}

function start_audio()
{
    try {
        if (!sound.ctx) {
            const Context = window.AudioContext || window.webkitAudioContext;
            if (!Context) {
                return;
            }
            create_audio_graph(new Context());
            sound.timer = setInterval(schedule_music, 60);
        }
        if (sound.ctx.state === 'suspended') {
            sound.ctx.resume().catch(function () {});
        }
    }
    catch {
    }
}

// The hum of space, the game's noise played slow under a lowpass, by world (update_audio_scene)
function create_flight_audio()
{
    const c = sound.ctx;
    const space = c.createBufferSource();
    const space_filter = c.createBiquadFilter();
    const space_gain = c.createGain();
    space.buffer = sound.noise;
    space.loop = true;
    space.playbackRate.value = 0.42;
    space_filter.type = 'lowpass';
    space_filter.frequency.value = 480;
    space_gain.gain.value = 0;
    space.connect(space_filter);
    space_filter.connect(space_gain);
    space_gain.connect(sound.ambient_bus);
    space.start();
    sound.flight = {space_gain, space_filter};
}

function update_audio_scene()
{
    const c = sound.ctx;
    const f = sound.flight;
    if (!c || !f) {
        return;
    }
    const now = c.currentTime;
    const flight = (state === 'playing') && !settings_open && !document.hidden && !muted && !!player;
    const power = flight ? clamp(player.engine_thrust || 0, 0, 1) : 0;
    const boost = flight && player.turbo_active;
    const turn = flight ? Math.min(1, Math.abs(player.hull_turn || 0)/3) : 0;
    // the engine is recordings, and every effect sounds in the world's own room (sound_track.js)
    sound_track_engine_watch(now, flight, power, boost, turn);
    escape_sound_watch(now, flight);
    circuit_sound_watch(now, flight);
    if (sound.room_world !== campaign.world) {
        sound_room_enter(campaign.world);
    }
    const id = campaign.world;
    const sheltered = player && (distance(player, station) < station_shelter);
    const ambient = flight ? [0.014, 0.034, 0.025, 0.042, 0.035, 0.018, 0.05, 0.028][id]*(sheltered ? 0.35 : 1) : 0;
    f.space_gain.gain.setTargetAtTime(ambient, now, 0.5);
    f.space_filter.frequency.setTargetAtTime([420, 950, 380, 1500, 260, 1100, 650, 190][id], now, 0.8);
    sound.combat = (flight && enemies.some(v => (v.hp > 0) && (distance(v, player) < 850))) ? 1 : 0;
}

function sync_settings()
{
    sync_audio_controls();
    document.getElementById('scanlines').style.display = full_fx ? '' : 'none';
    if (settings_open) {
        sync_settings_rows();
    }
}

function toggle_sound()
{
    muted = !muted;
    start_audio();
    apply_audio_levels();
    try {
        localStorage.setItem('pulse_drift_muted', muted ? '1' : '0');
    }
    catch {
    }
    sync_settings();
}

function apply_audio_levels()
{
    if (!sound.ctx) {
        return;
    }
    const now = sound.ctx.currentTime;
    sound.master.gain.setTargetAtTime(muted ? 0 : volume_settings.master, now, 0.04);
    sound.fx_bus.gain.setTargetAtTime(volume_settings.effects, now, 0.04);
    sound.music_trim.gain.setTargetAtTime(volume_settings.music, now, 0.04);
    sound.ambient_bus.gain.setTargetAtTime(volume_settings.ambience, now, 0.04);
    update_audio_scene();
}

function save_audio_settings()
{
    try {
        localStorage.setItem('pulse_drift_audio', JSON.stringify(volume_settings));
        localStorage.setItem('pulse_drift_muted', muted ? '1' : '0');
    }
    catch {
    }
}

function sync_audio_controls()
{
    for (const key of ['master', 'music', 'effects', 'ambience']) {
        const input = document.getElementById(`${key}_volume`);
        const value = Math.round(volume_settings[key]*100);
        input.value = String(value);
        document.getElementById(`${key}_volume_value`).textContent = `${value}%`;
        input.setAttribute('aria-valuetext', `${value} percent`);
    }
    document.getElementById('audio_state').textContent = muted ? 'All sound is off.' : (volume_settings.master === 0) ? 'The master volume is at zero.' : '';
    document.getElementById('test_audio').disabled = muted || (volume_settings.master === 0);
}

function set_audio_volume(key, value)
{
    if (!Object.hasOwn(volume_settings, key)) {
        return;
    }
    value = Number(value);
    if (!Number.isFinite(value)) {
        return;
    }
    volume_settings[key] = clamp(value/100, 0, (key === 'master') ? 2 : 1);
    start_audio();
    apply_audio_levels();
    save_audio_settings();
    sync_audio_controls();
}

function toggle_audio_settings()
{
    settings_open = !settings_open;
    set_hidden(document.getElementById('audio_overlay'), !settings_open);
    stop_turbo();
    touch_boost_hold = false;
    keys.clear();
    joystick.active = false;
    joystick.dx = joystick.dy = 0;
    if (settings_open) {
        audio_focus_return = document.activeElement;
        start_audio();
        sync_audio_controls();
        sync_settings_rows();
        document.getElementById('close_audio').focus();
    }
    else if (audio_focus_return && audio_focus_return.focus) {
        audio_focus_return.focus();
    }
    performance_render_dirty = true;
}

function test_audio_mix()
{
    start_audio();
    if (!sound.ctx || muted || (volume_settings.master === 0)) {
        return;
    }
    const t = sound.ctx.currentTime;
    const notes = [48, 55, 62, 64];
    for (let i = 0, end = notes.length; i < end; ++i) {
        voice_tone({f: midi_frequency(notes[i]), t: t + i*0.06, d: 2.8, a: 0.035, attack: 0.25, hold: 1, pan: (i % 2) ? 0.3 : -0.3, bus: sound.music_trim});
    }
    sfx('pickup');
    sfx('blast', 1, null, t + 1.1);
}
for (const id of ['settings_button', 'pause_audio', 'station_audio']) {
    document.getElementById(id).addEventListener('click', toggle_audio_settings);
}
document.getElementById('close_audio').addEventListener('click', toggle_audio_settings);
document.getElementById('test_audio').addEventListener('click', test_audio_mix);
document.getElementById('reset_audio').addEventListener('click', function () {
    volume_settings = {master: 0.85, music: 0.65, effects: 0.85, ambience: 0.7};
    muted = false;
    start_audio();
    apply_audio_levels();
    save_audio_settings();
    sync_settings();
});
for (const key of ['master', 'music', 'effects', 'ambience']) {
    document.getElementById(`${key}_volume`).addEventListener('input', function (event) {
        set_audio_volume(key, event.target.value);
    });
}
sync_settings();
for (const v of document.querySelectorAll('[data-mode]')) {
    v.addEventListener('click', function () {
        difficulty = v.dataset.mode;
        for (const v of document.querySelectorAll('[data-mode]')) {
            v.classList.toggle('selected', v.dataset.mode === difficulty);
        }
        sync_mode_note();
    });
}
