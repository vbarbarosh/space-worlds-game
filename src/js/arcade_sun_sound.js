// What Eclipse sounds like as it goes (arcade_sun.js): the lamps' hum as their light comes near you, the ray out of the
// great glass as an organ's pipe that climbs as a Night heats, the Eye's gaze as a roar that runs backwards, the
// whispers of all that lurk round you, a heart in the dark, and at the end the fire that you are. And its music: it has
// as many voices as you have pieces of the sun, all of it goes out at the eclipse but the heart, and the dawn turns it
// to major. The rest are sounds as any other (src/js/sfx/sun_*.js).

// A loop as it plays (voice_loop), its level at the most, and how fast it follows what it hears (s: rising, falling)
const sun_loops = {
    hum: {name: 'sun_hum_1', level: 0.85, follows: [0.08, 0.16], loop: null},
    ray: {name: 'sun_ray_1', level: 1, follows: [0.07, 0.14], loop: null},
    gaze: {name: 'sun_gaze_1', level: 1.4, follows: [0.1, 0.2], loop: null},
    whispers: {name: 'sun_whispers_1', level: 1, follows: [0.5, 0.25], loop: null},
    fire: {name: 'sun_fire_1', level: 2.2, follows: [0.25, 0.5], loop: null},
};
// The context those loops play in; another one means they are gone
let sun_loops_ctx = null;
// How near (m) to the middle of a lamp's light it is loudest, and from how far a lamp and the Eye are heard; how many
// near you whisper at their loudest, and from how far
const sun_hears = {beam: 260, lamp: 900, eye: 1000, crowd: 16, whispers: 620};
// The heart: how loud it is with no light at all, and the beat it is scheduled for already
const sun_heart = {level: 1, ahead: 0.1};
let sun_heart_beat = -1;
// The chain's notes, in half tones: up a minor scale of five notes, and a major one once you are the sun; past the last
// it runs to and fro over the last `turns`
const sun_notes = {minor: [0, 3, 5, 7, 10], major: [0, 2, 4, 7, 9], steps: 16, turns: 6};
// And the pieces of the sun, the first to the sixth
const sun_piece_notes = [0, 2, 4, 5, 7, 9];
// How near a great thing far away is heard (a Night, the Eye): so much of the way to it
const sun_nearer = 0.35;
// Its music against what the world's own is written at: here it is what tells how much of the sun you have
const sun_music_level = 1.5;
// What plays by the pieces you have (music_shares): the low drum, the bass, the drums, the arpeggio, the tune, the
// choir
const sun_voices = [
    {low: 1, bass: 0, mid: 0, high: 0, arp: 0, lead: 0, tune: 0, pad: 0},
    {low: 1, bass: 1, mid: 0, high: 0.6, arp: 0, lead: 0, tune: 0, pad: 0},
    {low: 1, bass: 1, mid: 1, high: 1, arp: 0, lead: 0.3, tune: 0, pad: 0.3},
    {low: 1, bass: 1, mid: 1, high: 1, arp: 1, lead: 0.7, tune: 0, pad: 0.5},
    {low: 1, bass: 1, mid: 1, high: 1, arp: 1, lead: 1, tune: 1, pad: 0.6},
    {low: 1, bass: 1, mid: 1, high: 1, arp: 1, lead: 1, tune: 1, pad: 0.85},
    {low: 1, bass: 1, mid: 1, high: 1, arp: 1, lead: 1, tune: 1, pad: 1},
];
// Its theme once you are the sun: the same bars in major
const sun_theme = {...world_eclipse.music, chords: [[0, 4, 7, 14], [9, 12, 16, 19], [5, 9, 12, 14], [7, 11, 14, 17]], scale: [0, 2, 4, 5, 7, 9, 11]};

// Follows the flight (update_audio_scene, 16 times a second); flight: whether it is flown now, not paused or over
function sun_sound_watch(now, flight)
{
    if (sun_loops_ctx !== sound.ctx) {
        sun_loops_ctx = sound.ctx;
        for (const v of Object.values(sun_loops)) {
            v.loop = null;
        }
    }
    const on = flight && !!sun_run.stage && sun_on();
    const heard = on ? sun_sound_heard() : null;
    for (const [kind, v] of Object.entries(sun_loops)) {
        voice_loop_follow(v, now, heard?.[kind]);
    }
    if (on && sound.drive) {
        sun_heart_watch(now);
    }
}

function sun_side_of(v)
{
    return clamp((v.x - player.x)/520, -0.7, 0.7);
}

// What is to be heard now of each loop
function sun_sound_heard()
{
    const s = sun_run;
    const {glass: g, eye: e} = s;
    const heat = g?.on?.heat || 0;
    const sunny = s.sun ? Math.min(1, s.sun.t/0.8) : 0;
    const gaze = (e?.light && !s.sun) ? Math.max(s.dark, 0.35*Math.max(0, 1 - distance(e, player)/sun_hears.eye)) : 0;
    const crowd = sun_whispers_heard();
    return {
        hum: sun_hum_heard(),
        // (it climbs by a fifth as the Night heats)
        ray: {loud: g?.ray ? (g.on ? 0.7 + 0.3*heat : 0.4) : 0, rate: 1 + 0.5*heat, cutoff: 1200 + 6000*heat, pan: 0},
        gaze: {loud: gaze, rate: 0.75 + 0.4*s.dark, cutoff: 300 + 3400*gaze, pan: e ? sun_side_of(e)*0.7 : 0},
        whispers: crowd,
        fire: {loud: sunny*(s.dawn ? clamp(1 - s.dawn.t/3, 0, 1) : 1), rate: 0.9 + 0.2*sunny, cutoff: 900 + 7000*sunny, pan: 0},
    };
}

// A lamp's hum: louder as its light comes round to you, and higher as it sees you
function sun_hum_heard()
{
    let out = {loud: 0, rate: 1, cutoff: 1000, pan: 0};
    for (const v of sun_run.lamps) {
        const d = distance(v, player);
        if (d > sun_hears.lamp) {
            continue;
        }
        const to = Math.atan2(player.y - v.y, player.x - v.x);
        const off = Math.min(...v.lights.map(vv => Math.abs(sun_angle_to(vv.from + vv.span/2, to))));
        // (how far beside the middle of its light you are)
        const beside = clamp(1 - Math.max(0, Math.sin(Math.min(off, Math.PI/2))*d - 60)/sun_hears.beam, 0, 1);
        const loud = (0.18 + 0.82*beside)*(1 - d/sun_hears.lamp)**0.6;
        if (loud > out.loud) {
            out = {loud, rate: 0.8 + 0.25*beside + 0.45*v.seen, cutoff: 500 + 2200*beside + 5000*v.seen, pan: sun_side_of(v)};
        }
    }
    return out;
}

// The whispers of all that lurk near you and are not lit
function sun_whispers_heard()
{
    const s = sun_run;
    let many = 0;
    let side = 0;
    for (const v of s.shades) {
        const d = distance(v, player);
        if ((v.mode !== 'sleeps') && (v.open > 0) && (d < sun_hears.whispers)) {
            const near = 1 - d/sun_hears.whispers;
            many += near;
            side += near*sun_side_of(v);
        }
    }
    const loud = (s.sun || s.dawn) ? 0 : Math.min(1, 2*many/sun_hears.crowd)**0.8;
    return {loud: (many > 0.5) ? loud : 0, rate: 0.9 + 0.25*loud, cutoff: 1400 + 6000*loud, pan: many ? side/many : 0};
}

// The heart, on every other beat of the music: louder the less light you have
function sun_heart_watch(now)
{
    const s = sun_run;
    const beat = 60/music_drive_bpm(world_audio[campaign.world], sound.drive);
    const beats = sound.step/2 - (sound.next - now)/beat;
    const next = Math.ceil(beats/2)*2;
    const t = now + (next - beats)*beat;
    if ((next === sun_heart_beat) || (t - now > sun_heart.ahead)) {
        return;
    }
    sun_heart_beat = next;
    const {pieces, dark} = s;
    const loud = (s.sun || s.dawn || s.over) ? 0 : s.eye?.out ? 1 : Math.max(dark, [0.75, 0.3][pieces] || 0);
    if (loud > 0.1) {
        sfx('sun_heart', sun_heart.level*loud, null, t);
    }
}

// The pitch of the n-th of a chain
function sun_note_pitch(n)
{
    const {minor, major, steps, turns} = sun_notes;
    const scale = (sun_run.sun || sun_run.dawn) ? major : minor;
    let i = Math.min(n - 1, steps - 1);
    if (n > steps) {
        // (up and down again)
        const k = (n - steps) % (turns*2);
        i = steps - 1 - ((k < turns) ? k : turns*2 - k);
    }
    return 2**((scale[i % scale.length] + 12*Math.floor(i/scale.length))/12);
}

// The pitch of the choir that opens on the n-th piece
function sun_piece_pitch(n)
{
    return 2**(sun_piece_notes[clamp(n, 1, sun_piece_notes.length) - 1]/12);
}

// What of the music plays (arcade_tasks, music)
function sun_music(level)
{
    const s = sun_run;
    if (!s.stage) {
        return null;
    }
    if (s.sun || s.dawn) {
        return {level: 1, theme: sun_theme, shares: sun_shares(sun_voices[6])};
    }
    if (s.eye?.out) {
        // the eclipse: silence but for the heart, and each piece you fetch gives a voice back
        return {level: 1, shares: sun_shares(sun_voices[s.pieces], s.pieces ? 1 : 0)};
    }
    return {level, shares: sun_shares((level === 2) ? sun_voices[6] : sun_voices[s.pieces])};
}

// The voices as loud as they are to be; low: the low drum's share
function sun_shares(voices, low = 1)
{
    const out = {};
    for (const [part, share] of Object.entries(voices)) {
        out[part] = share*sun_music_level*((part === 'low') ? low : 1);
    }
    return out;
}

// Where a great thing is heard from: nearer than it stands
function sun_near_ear(v)
{
    return {x: player.x + (v.x - player.x)*sun_nearer, y: player.y + (v.y - player.y)*sun_nearer};
}
