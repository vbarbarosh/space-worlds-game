// What the bursting star sounds like all the way (Nova Forge's escape, arcade_escape.js): its roar runs on behind you,
// louder and brighter the nearer the fire is, dull behind a door that holds it; and before a flash the fire is drawn in,
// on the flash's own clock, so neither a pause nor slowed time tears the two apart. Its blasts are sounds as any other
// (src/js/sfx/star_*.js).

// The roar at the front itself, against its recording, and how far off (m) it is down to a third of that; how much more
// of it on the run out; its lowpass (Hz) near and far off, and what is left of both behind a door that holds the fire
const escape_roar_level = 0.8;
const escape_roar_reach = 640;
const escape_roar_run = 1.3;
const escape_roar_cutoff = {near: 3400, far: 240};
const escape_roar_held = 0.5;
// The rise before a flash: its recording's length (s), against escape_flash_tell, and its level
const escape_rise_length = 3.96;
const escape_rise_level = 0.42;

// The two as they play: the roar {source, gain, filter, pan} from the first flight on, silent wherever no star burns;
// the rise {source, gain} while a flash is told, else null
const escape_sounds = {ctx: null, roar: null, rise: null};

// They follow the flight (update_audio_scene, 16 times a second); flight: whether it is flown now, not paused or over
function escape_sound_watch(now, flight)
{
    const s = escape_run;
    const v = escape_sounds;
    const on = flight && escape_on() && s.lit && !s.out;
    if (v.ctx !== sound.ctx) {
        Object.assign(v, {ctx: sound.ctx, roar: null, rise: null});
    }
    if (on && !v.roar) {
        v.roar = escape_roar_start();
    }
    if (v.roar) {
        escape_roar_follow(v.roar, now, on);
    }
    escape_rise_follow(now, on ? escape_flash_told() : 0);
}

// The roar's loop, or null while its recording is not decoded yet
function escape_roar_start()
{
    const c = sound.ctx;
    if (!sound.samples.star_fire_1) {
        return null;
    }
    const source = c.createBufferSource();
    const gain = c.createGain();
    const filter = c.createBiquadFilter();
    const pan = c.createStereoPanner();
    source.buffer = sound.samples.star_fire_1;
    source.loop = true;
    // as the engine's: 5 s of a period of 4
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

function escape_roar_follow(roar, now, on)
{
    const held = !!escape_door_holding();
    const near = on ? Math.max(0, player.x - escape_edge(player.y)) : Infinity;
    const k = Math.exp(-near/escape_roar_reach);
    const {near: bright, far: dull} = escape_roar_cutoff;
    roar.gain.gain.setTargetAtTime(escape_roar_level*(on ? 0.05 + 0.95*k : 0)*(held ? escape_roar_held : escape_running() ? escape_roar_run : 1), now, 0.12);
    roar.filter.frequency.setTargetAtTime((dull + (bright - dull)*k)*(held ? escape_roar_held : 1), now, 0.12);
    // it comes from the west, and is all round you as it takes you
    roar.pan.pan.setTargetAtTime(on ? -0.55*(1 - k) : 0, now, 0.2);
    roar.source.playbackRate.setTargetAtTime((0.94 + 0.12*k)*(0.6 + 0.4*escape_slow()), now, 0.3);
}

// left: the s to the flash, 0 when none is told
function escape_rise_follow(now, left)
{
    const v = escape_sounds;
    if (v.rise && !left) {
        v.rise.gain.gain.setTargetAtTime(0, now, 0.03);
        v.rise.source.stop(now + 0.2);
        v.rise = null;
    }
    if (left && !v.rise && (left > 0.4)) {
        const voice = voice_sample({name: 'star_rise_1', t: now, a: escape_rise_level, from: Math.max(0, escape_rise_length - left), rate: escape_slow()});
        v.rise = voice || null;
    }
    if (v.rise) {
        v.rise.source.playbackRate.setTargetAtTime(escape_slow(), now, 0.04);
    }
}
