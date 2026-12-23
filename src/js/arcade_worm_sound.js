// What Dustfall's worm sounds like as it goes (arcade_worm.js): the stones over its back, from where it is and louder
// the faster it runs, so you hear it behind you; the engines and links of the columns; the Sawtooth's blade, which
// slows where it is stuck; and the fire in its breath. Its roar, its jaws and what it swallows are sounds as any other
// (src/js/sfx/worm_*.js).

// A loop as it plays (voice_loop), its level at the most, and how fast it follows what it hears (s: rising, falling)
const worm_loops = {
    slide: {name: 'worm_slide_1', level: 0.95, follows: [0.1, 0.3], loop: null},
    tracks: {name: 'worm_tracks_1', level: 0.42, follows: [0.3, 0.5], loop: null},
    saw: {name: 'worm_saw_1', level: 0.5, follows: [0.08, 0.2], loop: null},
    fire: {name: 'swarm_fire_1', level: 0.75, follows: [0.05, 0.3], loop: null},
};
// The context those loops play in; another one means they are gone
let worm_loops_ctx = null;
// How far off each is still heard (m)
const worm_hears = {slide: 1300, tracks: 760, saw: 1100, fire: 900};
// So many crawlers right by you are a column at its loudest; the harvester counts for so many
const worm_tracks_full = 6;
const worm_tracks_harvester = 10;

// All four follow the flight (update_audio_scene, 16 times a second); flight: whether it is flown now, not paused or
// over
function worm_sound_watch(now, flight)
{
    if (worm_loops_ctx !== sound.ctx) {
        worm_loops_ctx = sound.ctx;
        for (const v of Object.values(worm_loops)) {
            v.loop = null;
        }
    }
    const heard = (flight && worm_run.worm) ? worm_sound_heard() : null;
    for (const [kind, v] of Object.entries(worm_loops)) {
        voice_loop_follow(v, now, heard?.[kind]);
    }
}

// How near something is, 1 right by you to 0 where it is not heard any more; and the side it is on
function worm_near_by(v, reach)
{
    return Math.max(0, 1 - distance(v, player)/reach)**1.5;
}

function worm_side_of(v)
{
    return clamp((v.x - player.x)/800, -0.7, 0.7);
}

// What is to be heard now of each loop
function worm_sound_heard()
{
    const {worm: w, herd} = worm_run;
    const fast = clamp(w.pace/(cruise_speed()*1.6), 0, 1);
    const still = ['sleep', 'maw', 'holds'].includes(w.mode) && !(w.pace > 40);
    // of the worm the nearest part of it is heard: its head, its middle or its end
    let near = worm_near_by(w, worm_hears.slide);
    let side = worm_side_of(w);
    for (const i of [Math.floor(w.grown*0.45), Math.floor(w.grown*0.9)]) {
        const p = worm_ring_at(w, i, {x: 0, y: 0, a: 0, z: 0});
        const k = worm_near_by(p, worm_hears.slide)*0.85;
        if (k > near) {
            near = k;
            side = worm_side_of(p);
        }
    }
    const slide = still ? 0 : near*(0.25 + 0.75*fast);
    let engines = 0;
    let engines_side = 0;
    for (const v of herd) {
        const k = v.gone ? 0 : worm_near_by(v, worm_hears.tracks);
        engines += k;
        engines_side += k*worm_side_of(v);
    }
    const harvester = worm_harvester_up();
    if (harvester) {
        const k = worm_near_by(harvester, worm_hears.tracks*1.5)*worm_tracks_harvester;
        engines += k;
        engines_side += k*worm_side_of(harvester);
    }
    const tracks = Math.sqrt(Math.min(1, engines/worm_tracks_full));
    const boss = worm_saw_boss();
    const s = boss && boss_states.get(boss);
    const blade = boss ? worm_near_by(boss, worm_hears.saw) : 0;
    const fire = (w.burns > 0) ? worm_near_by(w, worm_hears.fire) : 0;
    return {
        slide: {loud: slide, rate: 0.8 + 0.5*fast, cutoff: 500 + 5200*slide, pan: side},
        tracks: {loud: tracks, rate: harvester ? 0.82 : 1, cutoff: 500 + 3400*tracks, pan: engines ? engines_side/engines : 0},
        // it strains while it is stuck, and screams as it charges
        saw: {loud: blade, rate: (s?.exposed > 0) ? 0.55 : (s?.attack?.p.kind === 'charge') ? 1.3 : 1, cutoff: 900 + 7000*blade, pan: boss ? worm_side_of(boss) : 0},
        fire: {loud: fire, rate: 0.9, cutoff: 1200 + 6000*fire, pan: side},
    };
}
