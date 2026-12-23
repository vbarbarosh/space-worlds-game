// What Cryosphere's lake sounds like as it goes (arcade_frost.js): while time stands, the rims of glasses and a wind a
// long way off, and then the cold as it comes in; the clock's hand as it goes by you; at the end, what is left of the
// time, rubbed out of a glass, higher as it runs out. The clock ticks on the beat of the music, and stops with it. The
// rest are sounds as any other (src/js/sfx/frost_*.js).

// A loop as it plays (voice_loop), its level at the most, and how fast it follows what it hears (s: rising, falling)
const frost_loops = {
    still: {name: 'frost_still_1', level: 0.34, follows: [0.16, 0.06], loop: null},
    cold: {name: 'frost_cold_1', level: 0.5, follows: [0.2, 0.12], loop: null},
    hand: {name: 'frost_hand_1', level: 0.42, follows: [0.07, 0.07], loop: null},
    last: {name: 'frost_last_1', level: 0.6, follows: [0.1, 0.08], loop: null},
};
// The context those loops play in; another one means they are gone
let frost_loops_ctx = null;
// How far from the hand it is still heard (m)
const frost_hand_hears = 420;
// How loud the clock ticks by stage: it is under the ice at first, up in the second stage, and the Crystal has it last
const frost_ticks = [0, 0.6, 1, 0.45, 0.7];
// The beat whose tick is scheduled already, counted as the music counts it, and how soon before it that is done (s): a
// tick that is scheduled is heard, and time may stand by then
let frost_ticked = -1;
const frost_tick_ahead = 0.1;

// Follows the flight (update_audio_scene, 16 times a second); flight: whether it is flown now, not paused or over
function frost_sound_watch(now, flight)
{
    if (frost_loops_ctx !== sound.ctx) {
        frost_loops_ctx = sound.ctx;
        for (const v of Object.values(frost_loops)) {
            v.loop = null;
        }
    }
    const on = flight && !!frost_run.stage && frost_on();
    const heard = on ? frost_sound_heard() : null;
    for (const [kind, v] of Object.entries(frost_loops)) {
        voice_loop_follow(v, now, heard?.[kind]);
    }
    if (on && sound.drive && !frost_run.stands && !frost_holds()) {
        frost_tick_watch(now);
    }
}

// What is to be heard now of each loop
function frost_sound_heard()
{
    const {stands, stood, cold, frozen: z} = frost_run;
    const still = stands ? clamp(stood/0.35, 0, 1)*(1 - 0.6*cold) : 0;
    const {near, pan} = frost_hand_heard();
    const last = (z && z.told && !z.over) ? 1 - Math.max(0, z.left)/arcade_mode_pick(frost_end.lasts) : 0;
    return {
        still: {loud: still, rate: 1, cutoff: 900 + 2600*still, pan: 0},
        cold: {loud: cold**1.3, rate: 0.85 + 0.3*cold, cutoff: 900 + 7000*cold, pan: 0},
        hand: {loud: near, rate: 0.8 + 0.3*near, cutoff: 400 + 3800*near, pan},
        // (it goes up by a fifth)
        last: {loud: last && (0.45 + 0.55*last), rate: 1 + 0.5*last, cutoff: 1200 + 6000*last, pan: 0},
    };
}

// How near the hand is that goes round, 0 to 1, and on which side: the clock's, or the nearest of those the Crystal
// took
function frost_hand_heard()
{
    const {stands, rises, stage, crystal: c} = frost_run;
    const tips = [];
    if ((stage === 2) && (rises >= 1)) {
        tips.push(frost_hand_tip());
    }
    for (let i = 0; c && (c.hands >= 1) && (i < arcade_mode_pick(frost_crystal_hands.count)); ++i) {
        tips.push(frost_crystal_hand_at(c, i));
    }
    let near = 0;
    let pan = 0;
    for (const v of stands ? [] : tips) {
        const k = clamp(1 - segment_distance(player, frost_face, v)/frost_hand_hears, 0, 1);
        if (k > near) {
            near = k;
            // (which side of you the middle of it is on)
            pan = clamp(((v.x + frost_face.x)/2 - player.x)/500, -0.6, 0.6);
        }
    }
    return {near, pan};
}

// The clock, on the music's beat (it plays an eighth at a time, music.js; two of them are a beat)
function frost_tick_watch(now)
{
    const beat = 60/music_drive_bpm(world_audio[campaign.world], sound.drive);
    // where the music is now, in beats (sound.step is the eighth it schedules next, at sound.next)
    const beats = sound.step/2 - (sound.next - now)/beat;
    const next = Math.ceil(beats);
    const t = now + (next - beats)*beat;
    if ((next === frost_ticked) || (t - now > frost_tick_ahead)) {
        return;
    }
    frost_ticked = next;
    const {stage, crystal: c} = frost_run;
    const loud = c?.hands ? 1 : frost_ticks[stage];
    // (its two takes are tick and tock: a sound never plays the one it has just played)
    sfx('frost_tick', loud, null, t);
}

// The step of the scale a chain is at: one for each broken, and at the end over all you have cut
function frost_note_pitch({n, end})
{
    const last = frost_notes.length - 1;
    const step = end ? Math.round(last*Math.min(1, n/Math.max(1, frost_run.frozen.n))) : Math.min(last, n - 1);
    return 2**(frost_notes[step]/12);
}
