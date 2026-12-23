// Nova Forge's task in the arcade's Free kind: outrun the star (each world gets a task of its own: arcade_tasks). The
// other worlds are a field you hold; this one is a way out. As you arrive the star bursts, and its fire runs the length
// of the world after you, west to east. What it reaches burns: the depot first, then rocks, salvage, raiders, you. The
// world ends when you fly out of the last gate, at the far end.
//
// The way has five legs, a wave of the arcade each. The first three end at a door that stands across the whole world:
// your pulse lights its relays, it opens, you fly through, and it shuts behind you and holds the fire for some seconds,
// the breather. Then the fire breaks it down and comes on. Each leg brings one thing of its own:
//   1  the yards        crews adrift in pods: one taken aboard fills the turbo and part of the pulse, and it has the
//                       door's codes, so the door unlocks sooner; the fire takes those left behind: each is a choice
//                       between it and your lead
//   2  the slag rivers  molten slag across the way: it burns all that crosses it, but at its fords
//   3  the flashes      the star flashes, a warning first: it burns all that is not in the shadow of a rock
//   4  the last gate    the Furnace holds it. It opens when the Furnace falls, or by its relays: fight on for its
//                       salvage with the fire coming, or leave it to the fire
//   5  the run out      no raiders, no doors: the star comes after you at your own speed, and you thread the openings of
//                       five bulkheads ahead of it, out into the light
//
// The star is the enemy all along: close behind you it reaches out in tongues, the place swelling first, and its heat
// locks your guns. It burns raiders as it burns you, so it is a weapon too: the push wave throws them into it, a door
// shuts them out with it, a flash catches them in the open.
//
// A death costs a life, as anywhere, and starts again from the last door, not from the world's start.
//
// The front is one line (escape_edge): what is drawn is what burns. Its drawing is arcade_escape_draw.js.

// The escape as it runs: front (the fire's, m from the west edge), pace (its speed now, m/s), t (s since the world
// began), leg (1 to 5; 0 before the world begins) and from (the leg it begins at), surge (s it still rushes on, at
// surge_pace), at_door (you are at this leg's door) and for how long (door_t, s), the doors, pods, rivers and bulkheads
// (walls) of the way, the flashes' clock, the tongues out, the crews saved and lost, quiet (s of the breather left),
// felled (you destroyed the Furnace), leaving (s of the last moment left, once you are out), out (the world is over)
const escape_run = {
    front: 0,
    pace: 0,
    t: 0,
    leg: 0,
    from: 1,
    surge: 0,
    surge_pace: 0,
    lit: false,
    doors: [],
    pods: [],
    rivers: [],
    flash: {left: 0, glow: 0, count: 0},
    tongues: [],
    tongue_left: 0,
    burn_left: 0,
    slag_left: 0,
    heat_said: -Infinity,
    saved: 0,
    lost: 0,
    burnt: 0,
    quiet: 0,
    at_door: false,
    door_t: 0,
    station_gone: false,
    walls: [],
    felled: false,
    leaving: 0,
    out: false,
};
// the world that has it, and its shape in place of arcade_shapes' (m; its lane on a Scroll run keeps its own)
const escape_world = 6;
const escape_shape = {scroll: 17000, extent: [21600, 3600], station: [0.0367, 0.5], fields: 'band', crossings: []};
// the legs, that of the last gate, where the Furnace is, and the last, the run out
const escape_legs = 5;
const escape_gate_leg = 4;
const escape_leg_names = ['', 'The yards', 'The slag rivers', 'The flashes', 'The last gate', 'The run out'];
const escape_leg_news = [
    null,
    ['THE STAR HAS BURST', 'ITS FIRE IS BEHIND YOU · FLY EAST TO THE DOOR'],
    ['SLAG RIVERS AHEAD', 'MOLTEN SLAG BURNS · CROSS AT A FORD'],
    ['THE STAR WILL FLASH', 'EACH FLASH BURNS THE OPEN · GET BEHIND A ROCK'],
    // the last gate's is the Furnace's own (duel), the run out's is said as it begins (escape_run_out)
    null,
    null,
];
// Where the fire stands as the world begins, behind the depot, and where you do; it breaks out after escape_start_wait
// (s), and runs at the second of escape_start_burst (m/s) for the first (s): over the depot, in sight of you
const escape_start_front = 150;
const escape_start_x = 1250;
const escape_start_wait = 0.8;
const escape_start_burst = [2.3, 370];
// Each door: how far along the way (m), its opening and its relays as shares of the way's width
const escape_door_plans = [
    {x: 5200, gap: 0.5, relays: [0.4]},
    {x: 9300, gap: 0.24, relays: [0.13, 0.6]},
    {x: 13500, gap: 0.74, relays: [0.2, 0.52, 0.88]},
    {x: 17200, gap: 0.5, relays: [0.22, 0.78]},
];
// A door: half its thickness and half its opening (m), and how long its leaves take to open (s)
const escape_door_half = 34;
const escape_gap_half = 170;
const escape_door_time = 1.3;
// The run out behind the last gate: where the world ends (m); its bulkheads, how far behind the gate the first stands,
// how far apart and how many, half the opening of the first and of the last, and how far aside of the one before each
// opening lies, from and to (m)
const escape_out_x = 21250;
const escape_walls_plan = {from: 850, step: 690, count: 5, half: [175, 125], aside: [170, 330]};
// There the fire keeps this far behind you (m): that near it runs at its pace there by mode (m/s; your cruise is 285),
// and faster by so much for every m more, at most so fast
const escape_run_near = 340;
// a retry of it starts with the fire this far before the gate (m)
const escape_run_front = 900;
// Once out, a last moment (s of the game, slowed to a third of its speed) before the world is over
const escape_leave_time = 0.42;
const escape_run_paces = {chill: 195, normal: 230, overload: 252};
const escape_run_catch = 0.9;
const escape_run_most = 1400;
// Its relays lit, a door unlocks for so many s: the first, less the second for each crew of its leg aboard (the third
// at the last gate, for each crew of all), at the least the fourth. So a pilot who only runs waits at a shut door with
// the fire coming, and one who brings the crews is let through
const escape_door_wait = {all: 20, crew: 3, crew_last: 1, least: 5};
// it shuts once you are this far past it (m)
const escape_door_past = 140;
// A relay: how far before its door it stands and its size (m); near it (m) your pulse charges at this much a second
const escape_relay_off = 130;
const escape_relay_r = 20;
const escape_relay_near = 340;
const escape_relay_charge = 26;
// The fire's pace on each leg (m/s) by mode; your cruise is 285. Left further behind than the first of escape_far (m) it
// speeds up, to its most at the second: whoever lingers has it on the screen in some seconds, and nobody outruns it
// for long
const escape_paces = {chill: [0, 56, 62, 66, 44], normal: [0, 70, 78, 84, 54], overload: [0, 80, 90, 96, 62]};
const escape_paces_far = {chill: 215, normal: 255, overload: 275};
const escape_far = [650, 2600];
// You at a door, it comes at the pace that has it there so many s after you, by leg, and at the least at this share of
// its own by mode: it is in sight as you light the relays, and there as the door opens, for a pilot who came with it
// close behind too
const escape_door_clocks = {chill: [0, 30, 38, 52, 65], normal: [0, 24, 31, 44, 52], overload: [0, 19, 26, 36, 45]};
const escape_door_least = {chill: 0.42, normal: 0.42, overload: 0.55};
// a door shut behind you: the fire is at it within so many s, and it holds for so many (by mode), then the fire rushes
// on at this pace (m/s) for a moment (s)
const escape_reach_time = 3.5;
const escape_holds = {chill: 15, normal: 11, overload: 9};
const escape_surge_pace = 230;
const escape_surge_time = 1.6;
// In the fire: this share of your hull every so many s, whatever ship you came in, and it throws you on (m/s, a
// second) as a blast would
const escape_burn = 0.15;
const escape_burn_gap = 0.3;
const escape_burn_push = 1500;
const escape_burn_push_most = 320;
// a raider in it loses this share of its hull a second, a flagship this one
const escape_burn_raider = 1.4;
const escape_burn_boss = 0.05;
// Its heat: nearer than this (m) your guns heat up, this much a second at the front itself
const escape_heat_reach = 420;
const escape_heat = 36;
// A tongue: with you nearer than this (m), one every so many s (from, to), reaching this far out of the front (m) and
// half so wide; it swells for escape_tongue_tell s, strikes, and draws back
const escape_tongue_range = 900;
const escape_tongue_gap = [4.5, 7.5];
const escape_tongue_reach = 560;
const escape_tongue_wide = 74;
const escape_tongue_tell = 1.1;
const escape_tongue_strike = 0.28;
const escape_tongue_back = 0.7;
// so many crews saved are a mark of the world's rank
const escape_pods_mark = 12;
// The crews: pods on each of the first three legs, how near you take one (m), and what one brings: the turbo full, this
// much of the pulse, salvage (more a step), score times the combo; at the world's end a score each, and for all of them
const escape_pods_a_leg = 5;
const escape_pod_reach = 70;
const escape_pod_pulse = 40;
const escape_pod_salvage = 14;
const escape_pod_points = 250;
const escape_pod_points_end = 150;
const escape_pod_points_all = 2500;
// a door passed with the fire this near (m) is a close call, and pays
const escape_close = 300;
const escape_close_points = 1000;
// The slag rivers of the second leg: where (m), how wide, and their fords' half width (m); the share of your hull one
// takes every so many s, and of a raider's a second
const escape_river_xs = [6500, 7900];
const escape_river_wide = 170;
const escape_ford_half = 190;
const escape_slag_hit = 0.12;
const escape_slag_gap = 0.4;
const escape_slag_raider = 0.3;
// The flashes, on the third leg and the last: this long apart (s, by leg), a warning this long; the share of the hull
// one takes in the open: of yours by mode, and of a raider's. With no cover this near (m) as the warning would come, the
// star holds it back until there is. A rock's shadow is this many times its radius long, at most so much (m); a rock
// smaller than escape_shade_r throws none worth hiding in, and one smaller than escape_cover_r is not pointed at
const escape_flash_gaps = [0, 0, 0, 15, 18, 0];
const escape_flash_first = [0, 0, 0, 12, 16, 0];
const escape_flash_tell = 4;
const escape_flash_hit = {chill: 0.22, normal: 0.28, overload: 0.36};
const escape_flash_cover = 900;
const escape_flash_raider = 0.5;
const escape_flash_glow = 0.8;
const escape_shade_long = 5.4;
const escape_shade_most = 520;
const escape_shade_r = 26;
const escape_cover_r = 56;
// how long a flash leaves the Furnace open, s
const escape_flash_open = 4;
// The great slag rocks, for cover: how many on each leg, and their size (m); on the legs of the flashes two more by the
// door, where you wait for it: so far before it, and from its opening's middle (m)
const escape_slags = [0, 3, 4, 14, 8];
const escape_slag_r = [62, 98];
const escape_slag_door = [310, 340];
// Where the Furnace stands: so far before the last gate (m), and how far from there it goes; it takes you on from
// this far, and lets you be beyond it
const escape_post_off = 430;
const escape_post_leash = 300;
const escape_post_reach = 1250;
// The share of squadrons that come from ahead, whatever side the wave had for them: the way out is through them
const escape_ahead = 0.75;
// Before this step of a run (0 the first world) its raiders carry plain guns, not the world's missiles: to a first
// kit the star is danger enough
const escape_missiles_from = 3;
// no raider comes in nearer the fire than this, nor nearer you when it had to be moved (m)
const escape_fit_fire = 340;
const escape_fit_you = 470;
const escape_colors = {fire: '#ff8a3d', hot: '#ffe2a0', crew: '#8fe7ff', relay: '#6cf8ec', cover: '#9fc4ff', steel: '#8a93a6'};

arcade_tasks[escape_world] = {
    wave_start: escape_wave_start,
    update: escape_update,
    source: escape_source,
    crest_due: escape_crest_due,
    crest_source: escape_crest_source,
    share: escape_share,
    card: escape_card,
    banner: escape_banner,
    about: {title: 'Outrun the star', line: `It has burst. One way out: four doors to open, ${escape_pods_a_leg*3} crews to save, the fire at your heels all the way.`},
    rules: escape_rules,
    gun: escape_gun,
    steps: [0, 6],
    marks: escape_marks,
    cleared: escape_cleared,
    mark: escape_rank_mark,
    // what a world of another shape says of itself (arcade_tasks)
    shape: escape_shape,
    waves: escape_legs,
    flagship: escape_gate_leg,
    word: 'Leg',
    names: escape_leg_names,
    again: 'from the last door you passed',
    wave_over: escape_wave_over,
    fit: escape_fit,
    kept: escape_kept,
    resume: escape_resume,
    events: [],
    one_way: true,
    duel: {
        kind: 'gate',
        line: 'IT HOLDS THE LAST GATE · DESTROY IT, OR LIGHT THE RELAYS AND LEAVE IT TO THE FIRE',
        hull: 1.3,
        escorts: [0.5, 0],
        phase2: {title: 'MELTDOWN', line: 'TWIN FLAMES AND MORE SLAG · THE FIRE IS COMING'},
        down: ['THE FURNACE IS DOWN', 'THE LAST GATE OPENS · GO'],
    },
    draw: {ground: escape_render_ground, over: escape_render_doors, top: escape_render_fire, light: escape_render_light, marks: escape_render_marks, map: escape_render_map},
    sound: escape_sound_watch,
};

// The Furnace at the last gate: it keeps before it, a flash opens its core (escape_flash_burns), the fire burns it as
// it burns the rest; the HUD's card is the way's (escape_card)
boss_duel_kinds.gate = {
    start: function (v, s, d) {
        d.home = escape_post();
    },
    frame: function (v, s, d, dt) {
        // it lets you come: no embers from kilometres off
        if (!s.attack && (distance(v, player) > escape_post_reach)) {
            s.gap = Math.max(s.gap, 0.5);
        }
    },
    move: function (v, s, d, dt) {
        boss_move(v, s, dt);
        const far = distance(v, d.home);
        if (far > escape_post_leash) {
            v.x = d.home.x + (v.x - d.home.x)*escape_post_leash/far;
            v.y = d.home.y + (v.y - d.home.y)*escape_post_leash/far;
        }
        return true;
    },
    draw: function () {},
    card: function (v, s) {
        return {title: 'The Furnace holds the last gate', target: v, eta: (s.exposed > 0) ? 'its core is open' : 'a flash opens it', label: 'FURNACE'};
    },
    pilot: function () {
        return null;
    },
};

function escape_post()
{
    const gate = escape_run.doors[escape_gate_leg - 1];
    return {x: gate.x - escape_post_off, y: gate.gap};
}

// The rules its route card gives at step n of a run. The fire's pace is the same for every ship, so once a run has more
// than its first ship, which one to take is a choice
function escape_rules(step)
{
    return ['One way, no depot', 'Hide from the flashes', 'Turbo runs cool', ...((step > 0) ? ['Faster ships fare better'] : [])];
}

// What its raiders fire at step n of a run
function escape_gun(step)
{
    return (step < escape_missiles_from) ? 'plasma' : worlds[escape_world].weapon;
}

// Whether the escape runs now: Nova Forge in a Free run
function escape_on()
{
    return arcade_task() === arcade_tasks[escape_world];
}

// A new world's map (generate_map): the way laid out over it, or nothing outside Nova Forge's Free world. By the run's
// dice, so a way is the same again after a death and another in the next run
function escape_generate()
{
    const s = escape_run;
    s.doors = [];
    s.pods = [];
    s.rivers = [];
    s.walls = [];
    s.felled = false;
    s.leaving = 0;
    s.leg = 0;
    s.from = 1;
    s.front = escape_start_front;
    s.lit = false;
    s.out = false;
    s.saved = 0;
    s.lost = 0;
    s.burnt = 0;
    if (!escape_on()) {
        return;
    }
    // the star itself, at the west end behind the depot, and the outer moon halfway along
    world_bodies[0].x = -260;
    world_bodies[0].y = world.h/2;
    world_bodies[0].diam = 2300;
    const random = visual_random_from_seed((arcade.seed % 1e6)*31 + 4211);
    const h = world.h;
    s.doors = escape_door_plans.map(function (v) {
        const relays = v.relays.map(vv => ({x: v.x - escape_relay_off, y: h*vv, r: escape_relay_r, lit: false, at: -Infinity}));
        return {x: v.x, gap: h*v.gap, half: escape_gap_half, relays, state: 'shut', wait: escape_door_wait.all, full: escape_door_wait.all, open: 0, hold: 0, reached: false, at: -Infinity};
    });
    const fords = (random() < 0.5) ? [[0.2, 0.7], [0.45, 0.9]] : [[0.32, 0.86], [0.12, 0.62]];
    s.walls = escape_walls(random);
    s.rivers = escape_river_xs.map((v, i) => ({x: v, phase: random()*6.28, fords: fords[i].map(vv => h*vv)}));
    world_zones = [];
    portals = [];
    escape_lay_rocks(random);
    escape_lay_crews(random);
    escape_lay_salvage(random);
}

// The bulkheads of the run out: each opening aside of the one before, mostly to the other side, and smaller
function escape_walls(random)
{
    const {from, step, count, half, aside} = escape_walls_plan;
    const gate = escape_run.doors[escape_gate_leg - 1];
    const out = [];
    let gap = gate.gap;
    let side = (random() < 0.5) ? -1 : 1;
    for (let i = 0; i < count; ++i) {
        const off = aside[0] + random()*(aside[1] - aside[0]);
        side = ((gap + side*off < 420) || (gap + side*off > world.h - 420)) ? -side : side;
        gap += side*off;
        out.push({x: gate.x + from + i*step, gap, half: half[0] + (half[1] - half[0])*i/(count - 1), relays: [], state: 'stands', open: 1, at: -Infinity});
        side = (random() < 0.7) ? -side : side;
    }
    return out;
}

// Where leg n runs, from and to (m)
function escape_leg_span(n)
{
    return [(n > 1) ? escape_door_plans[n - 2].x : escape_start_x, escape_door_plans[n - 1]?.x ?? escape_out_x];
}

// The rocks: the fields' own, where nothing of the way stands, and the great slag rocks, most on the legs of the
// flashes, in columns along the way so one is never far
function escape_lay_rocks(random)
{
    const s = escape_run;
    const great = [];
    for (let n = 1; n <= escape_gate_leg; ++n) {
        const [from, to] = escape_leg_span(n);
        const count = escape_slags[n];
        const door = s.doors[n - 1];
        for (const side of escape_flash_gaps[n] ? [-1, 1] : []) {
            const at = {x: door.x - escape_slag_door[0] - random()*60, y: door.gap + side*(escape_slag_door[1] + random()*60)};
            great.push(ore_node_new({...at, r: 70 + random()*14, hp: 1e6, max_hp: 1e6, type: 'great', field: -1, angle: random()*6.28, flash: 0}));
        }
        for (let i = 0; i < count; ++i) {
            for (let tries = 0; tries < 40; ++tries) {
                const r = escape_slag_r[0] + random()*(escape_slag_r[1] - escape_slag_r[0]);
                const x = from + 420 + (i + random())*(to - from - 900)/count;
                const y = 200 + random()*(world.h - 400);
                if (!escape_clear(x, y, r + 90) || great.some(v => Math.hypot(v.x - x, v.y - y) < 430)) {
                    continue;
                }
                great.push(ore_node_new({x, y, r, hp: 1e6, max_hp: 1e6, type: 'great', field: -1, angle: random()*6.28, flash: 0}));
                break;
            }
        }
    }
    // none on the run out: there the bulkheads are enough
    const last = s.doors[escape_gate_leg - 1].x;
    ore_nodes = ore_nodes.filter(v => (v.x < last) && escape_clear(v.x, v.y, v.r + 40) && great.every(vv => distance(v, vv) > v.r + vv.r + 60));
    ore_nodes.push(...great);
    drifting_debris = drifting_debris.filter(v => (v.x < last) && s.doors.every(vv => Math.abs(v.x - vv.x) > 260));
}

// Whether a thing of radius r may stand at (x, y): clear of the start, the doors with their relays, and the rivers
function escape_clear(x, y, r)
{
    const s = escape_run;
    return (Math.hypot(x - escape_start_x, y - world.h/2) > r + 220)
        && s.doors.every(v => (Math.abs(x - v.x) > escape_door_half + r + 60) && v.relays.every(vv => Math.hypot(x - vv.x, y - vv.y) > r + 150))
        && s.rivers.every(v => Math.abs(x - v.x) > escape_river_wide/2 + r + 30);
}

// The crews: on each of the first three legs a pod in every fifth of it, each in another lane, so the way to all of
// them winds across the whole width
function escape_lay_crews(random)
{
    const s = escape_run;
    for (let n = 1; n < escape_gate_leg; ++n) {
        const [from, to] = escape_leg_span(n);
        const lanes = [0.13, 0.32, 0.5, 0.68, 0.87];
        for (let i = lanes.length - 1; i > 0; --i) {
            const j = Math.floor(random()*(i + 1));
            [lanes[i], lanes[j]] = [lanes[j], lanes[i]];
        }
        for (let i = 0; i < escape_pods_a_leg; ++i) {
            const at = {x: 0, y: 0};
            // (a river can take three quarters of a pod's fifth, and rocks much of the rest)
            for (let tries = 0; tries < 400; ++tries) {
                at.x = from + 480 + (i + 0.15 + random()*0.7)*(to - from - 900)/escape_pods_a_leg;
                at.y = world.h*lanes[i] + (random() - 0.5)*220;
                if (escape_clear(at.x, at.y, 60) && ore_nodes.every(v => distance(v, at) > v.r + 60)) {
                    break;
                }
            }
            s.pods.push({x: at.x, y: at.y, leg: n, state: 'adrift', phase: random()*6.28});
        }
    }
}

// Salvage and supplies along the way in place of the caches round the depot, which the fire takes at once
function escape_lay_salvage(random)
{
    pickups = [];
    for (let n = 1; n <= escape_gate_leg; ++n) {
        const [from, to] = escape_leg_span(n);
        for (let i = 0; i < 6; ++i) {
            const x = from + 300 + (i + random())*(to - from - 700)/6;
            const y = 180 + random()*(world.h - 360);
            if (!escape_clear(x, y, 60)) {
                continue;
            }
            for (let k = 0; k < arcade_free_cache_pieces; ++k) {
                pickups.push({x: x + (random() - 0.5)*90, y: y + (random() - 0.5)*90, type: 'artifact', value: 3 + Math.floor(wave/5), life: 1e9, phase: random()*6.28, cache: true});
            }
            pickups.push({x: x + 35, y: y - 20, type: ['health', 'energy', 'medkit'][i % 3], value: 0, life: 1e9, phase: random()*6.28, cache: true});
        }
    }
    // through each opening of the run out a row of salvage, to show the way and pay for keeping to it
    for (const v of escape_run.walls) {
        for (let k = -2; k <= 2; ++k) {
            pickups.push({x: v.x + k*62, y: v.gap, type: 'artifact', value: 4, life: 1e9, phase: k, cache: true});
        }
    }
}

// The leg an arcade run of this world begins at (arcade_update): the first, or the one a death or a save came in, with
// the crews of it (escape_kept)
function escape_resume(kept)
{
    const s = escape_run;
    const leg = Number.isInteger(kept?.leg) ? clamp(kept.leg, 1, escape_legs) : 1;
    const pods = Array.isArray(kept?.pods) ? kept.pods : [];
    // the world's numbers count from where it was first begun, not from the door
    if ((leg > 1) && ['score', 'kills', 'run_time'].every(v => Number.isFinite(kept.start?.[v]))) {
        Object.assign(arcade.world_start, {score: kept.start.score, kills: kept.start.kills, run_time: kept.start.run_time});
    }
    for (let i = 0, end = s.pods.length; i < end; ++i) {
        s.pods[i].state = (leg > 1) && ['aboard', 'lost'].includes(pods[i]) ? pods[i] : 'adrift';
    }
    escape_count();
    s.felled = kept?.felled === true;
    s.from = leg;
    return leg;
}

// What a save or a retry keeps of the way (arcade_snapshot): the leg, what became of the crews of the legs before it
// (its own are adrift again) and of the Furnace, and the run's numbers as the world began
function escape_kept()
{
    const s = escape_run;
    const leg = s.leg || s.from;
    const {score: score0 = 0, kills: kills0 = 0, run_time: run_time0 = 0} = arcade.world_start || {};
    return {leg, pods: s.pods.map(v => (v.leg < leg) ? v.state : 'adrift'), felled: s.felled, start: {score: score0, kills: kills0, run_time: run_time0}};
}

function escape_count()
{
    const s = escape_run;
    s.saved = s.pods.filter(v => v.state === 'aboard').length;
    s.lost = s.pods.filter(v => v.state === 'lost').length;
}

// A leg begins (arcade_wave_start): flown into through its door, or started at (the world's first, a retry's, the dev
// page's &wave=n): then you are set down at its start, with the fire at the door behind you
function escape_wave_start(n)
{
    const s = escape_run;
    const through = (n > 1) && (s.leg === n - 1);
    s.felled = (through && (n === escape_legs)) ? boss_defeated : s.felled;
    s.leg = n;
    s.at_door = false;
    s.door_t = 0;
    s.flash.left = escape_flash_first[n];
    s.flash.glow = 0;
    s.tongue_left = 3;
    if (!through) {
        escape_set_down(n);
    }
    if (n === escape_legs) {
        escape_run_out();
    }
    s.quiet = (n > 1) ? arcade_mode_pick(escape_holds) : 2;
    arcade.squad_timer = s.quiet;
    if (through) {
        // a death from here on starts again at this door
        arcade.world_start.snapshot = arcade_snapshot();
    }
    if (escape_leg_news[n]) {
        show_toast(...escape_leg_news[n], 4, 'danger');
    }
}

// You at the start of leg n: the doors before it broken down or, the last of them, just shut on the fire
function escape_set_down(n)
{
    const s = escape_run;
    Object.assign(s, {t: (n > 1) ? 60 : 0, lit: n > 1, surge: 0, tongues: [], burn_left: 0, slag_left: 0, station_gone: n > 1, leaving: 0, out: false, burnt: 0});
    s.flash.count = 0;
    for (const v of s.walls) {
        v.state = 'stands';
    }
    for (let i = 0; i < s.doors.length; ++i) {
        const door = s.doors[i];
        // (the last gate holds nothing: it stands open behind you)
        door.state = (i < n - 2) ? 'gone' : (i > n - 2) ? 'shut' : (n === escape_legs) ? 'passed' : 'holds';
        door.open = (door.state === 'passed') ? 1 : 0;
        door.wait = door.full = escape_door_wait.all;
        door.hold = arcade_mode_pick(escape_holds);
        door.reached = i === n - 2;
        for (const v of door.relays) {
            v.lit = i < n - 1;
        }
    }
    const behind = s.doors[n - 2] || null;
    s.front = !behind ? escape_start_front : (n === escape_legs) ? behind.x - escape_run_front : behind.x - escape_door_half;
    s.pace = 0;
    player.x = behind ? behind.x + 300 : escape_start_x;
    player.y = behind ? behind.gap : world.h/2;
    player.vx = player.vy = 0;
    player.angle = player.turret_angle = 0;
    mouse_drive.active = false;
    ore_nodes = ore_nodes.filter(v => v.x > s.front);
    pickups = pickups.filter(v => v.x > s.front);
    for (const v of s.pods) {
        if ((v.state === 'adrift') && (v.x < s.front)) {
            v.state = 'lost';
        }
    }
    if (s.station_gone) {
        escape_station_off();
    }
    escape_count();
    update_camera(0, true);
}

// Whether you are on the run out, the last leg
function escape_running()
{
    return escape_run.leg === escape_legs;
}

// The door this leg ends at (none on the run out), and the one behind you that holds the fire, or null
function escape_door_ahead()
{
    return escape_run.doors[escape_run.leg - 1] || null;
}

// The next opening of the run out, or the way out itself
function escape_way_ahead()
{
    const wall = escape_run.walls.find(v => v.x + escape_door_half > player.x);
    return wall ? {x: wall.x, y: wall.gap} : {x: escape_out_x, y: player.y};
}

function escape_door_holding()
{
    return escape_run.doors.find(v => v.state === 'holds') || null;
}

// Each frame of the world (arcade_update)
function escape_update(dt)
{
    const s = escape_run;
    if (!s.leg || s.out) {
        return;
    }
    if (s.leaving) {
        s.leaving = Math.max(0, s.leaving - dt);
        s.out = !s.leaving;
    }
    s.t += dt;
    s.quiet = Math.max(0, s.quiet - dt);
    escape_fire_update(dt);
    escape_tongues_update(dt);
    escape_doors_update(dt);
    escape_pods_update();
    escape_flash_update(dt);
    escape_burn_update(dt);
    escape_slag_update(dt);
    escape_heat_update(dt);
}

// The fire's front at height y (m): the front itself, its waves (none where a door holds it flat), and the tongues out
// of it
function escape_edge(y)
{
    const s = escape_run;
    const door = escape_door_holding();
    const room = door ? clamp((door.x - escape_door_half - s.front)/160, 0, 1) : 1;
    let edge = s.front + room*(30*Math.sin(y/190 + s.t*0.8) + 17*Math.sin(y/71 - s.t*1.9));
    for (const v of s.tongues) {
        const k = (y - v.y)/v.wide;
        if ((k > -3) && (k < 3)) {
            edge += v.reach*Math.exp(-k*k);
        }
    }
    return door ? Math.min(edge, door.x - escape_door_half) : edge;
}

// The fire comes on: it breaks out as the world begins, runs at its pace (escape_pace), rushes to a door shut in its
// face and past one it has broken, and stands at a door that holds; stasis slows it as it slows raiders
function escape_fire_update(dt)
{
    const s = escape_run;
    if (!s.lit) {
        if (s.t < escape_start_wait) {
            return;
        }
        s.lit = true;
        [s.surge, s.surge_pace] = escape_start_burst;
        s.flash.glow = escape_flash_glow;
        shake = Math.max(shake, 20);
        sfx('star_burst');
    }
    s.surge = Math.max(0, s.surge - dt);
    s.door_t += s.at_door ? dt : 0;
    s.pace = escape_pace();
    const door = escape_door_holding();
    if (door) {
        const stop = door.x - escape_door_half;
        if (!door.reached) {
            s.pace = Math.max(s.pace, door.rush);
        }
        s.front = Math.min(stop, s.front + s.pace*escape_slow()*dt);
        if (s.front >= stop) {
            escape_door_held(door, dt);
        }
    }
    else {
        s.front += s.pace*escape_slow()*dt;
    }
    if (!s.station_gone && (s.front > station.x - 60)) {
        escape_station_burns();
    }
    // the bulkheads and the gate you left open do not hold it
    for (const v of [...s.doors, ...s.walls]) {
        if (['passed', 'stands'].includes(v.state) && (s.front > v.x - escape_door_half)) {
            v.state = 'gone';
            v.at = s.t;
            escape_wall_bursts(v);
        }
    }
}

// A wall breaks along the window: blasts and sparks thrown east; out of sight it is heard
function escape_wall_bursts(v)
{
    sfx('door_burst', 1, {x: v.x, y: player.y});
    if (!in_view({x: v.x, y: player.y}, 120)) {
        return;
    }
    shake = Math.max(shake, 16);
    for (let y = Math.max(40, player.y - 900); y < Math.min(world.h, player.y + 900); y += 150) {
        explode(v.x + rand(-20, 30), y + rand(-40, 40), rand(70, 120), escape_colors.fire, rand(0, 0.35));
        burst(v.x + 30, y, escape_colors.hot, 14, 420);
    }
}

// Its pace now (m/s): a rush, else its own, more the further it is behind you; you at a door, what brings it there on
// the door's clock
function escape_pace()
{
    const s = escape_run;
    if (s.surge > 0) {
        return s.surge_pace;
    }
    if (escape_running()) {
        return clamp(arcade_mode_pick(escape_run_paces) + (player.x - s.front - escape_run_near)*escape_run_catch, 120, escape_run_most);
    }
    const own = arcade_mode_pick(escape_paces)[s.leg];
    const left = arcade_mode_pick(escape_door_clocks)[s.leg] - s.door_t;
    if (s.at_door && (left > 1)) {
        return Math.max(own*arcade_mode_pick(escape_door_least), (escape_door_ahead().x - escape_door_half - s.front)/left);
    }
    const far = clamp((player.x - s.front - escape_far[0])/(escape_far[1] - escape_far[0]), 0, 1);
    return own + (arcade_mode_pick(escape_paces_far) - own)*(s.at_door ? 0 : far);
}

function escape_slow()
{
    return (stasis_time > 0) ? stasis_scale_slow : 1;
}

// The fire at a door that holds it: it slams into it, the door glows and gives when its time is up
function escape_door_held(door, dt)
{
    const s = escape_run;
    if (!door.reached) {
        door.reached = true;
        shake = Math.max(shake, 14);
        sfx('blast_big', 1, {x: door.x, y: player.y});
    }
    door.hold -= dt*escape_slow();
    if (door.hold > 0) {
        return;
    }
    door.state = 'gone';
    door.at = s.t;
    s.surge = escape_surge_time;
    s.surge_pace = escape_surge_pace;
    s.quiet = 0;
    escape_wall_bursts(door);
    show_answer('THE DOOR IS DOWN', 'THE FIRE COMES ON', 2, 'danger');
}

// The depot goes with the first of it: no way back
function escape_station_burns()
{
    const s = escape_run;
    s.station_gone = true;
    explode_flagship(station.x, station.y, 150, escape_colors.fire);
    escape_station_off();
    shake = Math.max(shake, 16);
    show_toast('THE DEPOT IS GONE', 'NO WAY BACK · THE LAST GATE IS THE ONLY WAY OUT', 3, 'danger');
}

// No depot from here on: nothing draws it, docks at it or shelters by it
function escape_station_off()
{
    station = {x: -1e6, y: -1e6};
}

// The star reaches out while you are near: a place of the front level with you swells, then a tongue leaps out of it
// and draws back
function escape_tongues_update(dt)
{
    const s = escape_run;
    for (const v of s.tongues) {
        v.t += dt*escape_slow();
        const strike = v.t - escape_tongue_tell;
        const back = strike - escape_tongue_strike;
        v.reach = (strike < 0)
            ? 86*Math.min(1, v.t/escape_tongue_tell)
            : (back < 0) ? 86 + (escape_tongue_reach - 86)*Math.sin((strike/escape_tongue_strike)*Math.PI/2) : escape_tongue_reach*Math.max(0, 1 - back/escape_tongue_back);
        if ((strike >= 0) && !v.struck) {
            v.struck = true;
            shake = Math.max(shake, 6);
        }
    }
    s.tongues = s.tongues.filter(v => v.t < escape_tongue_tell + escape_tongue_strike + escape_tongue_back);
    if (!s.lit || escape_running() || escape_door_holding() || (player.x - s.front > escape_tongue_range)) {
        return;
    }
    s.tongue_left -= dt*escape_slow();
    if (s.tongue_left > 0) {
        return;
    }
    s.tongue_left = rand(escape_tongue_gap[0], escape_tongue_gap[1]);
    const y = clamp(player.y + player.vy*0.7, 60, world.h - 60);
    s.tongues.push({y, t: 0, reach: 0, wide: escape_tongue_wide, struck: false});
    // its swell is in the recording: in slowed time it starts later, to strike with it
    sfx('star_tongue', 1, {x: s.front + escape_tongue_reach/2, y}, sound.ctx ? sound.ctx.currentTime + escape_tongue_tell*(1/escape_slow() - 1) : undefined);
}

// The doors: a pulse of yours lights the relays it reaches; all lit, the door unlocks, which takes its time, and opens;
// you past it, it shuts and holds the fire. A door stops ships and shots but in its opening
function escape_doors_update(dt)
{
    const s = escape_run;
    const door = escape_door_ahead();
    if (door) {
        escape_relays_update(door, dt);
        const last = s.leg === escape_gate_leg;
        if ((door.state === 'shut') && door.relays.every(v => v.lit)) {
            door.state = 'opens';
            door.wait = door.full = escape_door_wait_now(last);
            sfx('upgrade');
            show_answer(last ? 'THE LAST GATE UNLOCKS' : 'THE DOOR UNLOCKS', `OPEN IN ${Math.round(door.wait)} S · EACH CREW YOU BRING HAS CODES: SOONER`, 3.5, 'income');
        }
        // the Furnace down, nothing holds the last gate
        if (last && boss_defeated && ((door.state === 'shut') || (door.wait > 1))) {
            door.state = 'opens';
            door.wait = door.full = 1;
        }
        if (door.state === 'opens') {
            const before = door.wait;
            door.wait = Math.max(0, door.wait - dt);
            if (before && !door.wait) {
                sfx('door_open', 1, {x: door.x, y: door.gap});
                sfx('go', 0.7);
            }
            door.open = door.wait ? 0 : Math.min(1, door.open + dt/escape_door_time);
        }
        if ((door.state === 'opens') && (player.x > door.x + escape_door_past)) {
            escape_door_passed(door, last);
        }
    }
    for (const v of [...s.doors, ...s.walls]) {
        if (v.state === 'holds') {
            v.open = Math.max(0, v.open - dt/(escape_door_time*0.5));
        }
        if (v.state !== 'gone') {
            escape_door_stops(v);
        }
    }
    if (escape_running() && !s.leaving && !s.out && (player.x > escape_out_x)) {
        escape_leave();
    }
}

// How long a door whose relays are lit unlocks (s), by the crews aboard (escape_door_wait)
function escape_door_wait_now(last)
{
    const s = escape_run;
    const own = s.pods.filter(v => (v.leg === s.leg) && (v.state === 'aboard')).length;
    const less = last ? s.saved*escape_door_wait.crew_last : own*escape_door_wait.crew;
    return Math.max(escape_door_wait.least, escape_door_wait.all - less);
}

function escape_relays_update(door, dt)
{
    const s = escape_run;
    for (const v of door.relays) {
        if (v.lit) {
            continue;
        }
        if (distance(v, player) < escape_relay_near) {
            player.energy = Math.min(100, player.energy + escape_relay_charge*dt);
        }
        if (pulse_waves.some(vv => (vv.kind === 'pulse') && (distance(vv, v) <= vv.r + v.r))) {
            v.lit = true;
            v.at = s.t;
            // the crews and the raiders both make for the door now
            s.at_door = true;
            const left = door.relays.filter(vv => !vv.lit).length;
            ring(v.x, v.y, escape_colors.relay, 160, 0.6);
            burst(v.x, v.y, escape_colors.relay, 26, 240);
            label(v.x, v.y - 40, left ? `RELAY LIT · ${left} LEFT` : 'RELAY LIT', escape_colors.relay);
            score += 200*combo;
            sfx('relay_lit', 1, v);
        }
    }
    s.at_door = s.at_door || (door.x - player.x < 620);
}

// You are through: the door shuts on what is behind you, and the next leg begins (escape_wave_over); behind the last
// gate the run out begins
function escape_door_passed(door, last)
{
    const s = escape_run;
    const near = player.x - s.front;
    if (near < escape_door_past + escape_close) {
        const points = escape_close_points*combo;
        score += points;
        label(player.x, player.y - 46, `CLOSE CALL · +${points}`, gold);
        sfx('combo');
    }
    if (last) {
        door.state = 'passed';
        return;
    }
    door.state = 'holds';
    door.at = s.t;
    door.hold = arcade_mode_pick(escape_holds);
    door.reached = false;
    door.rush = (door.x - escape_door_half - s.front)/escape_reach_time;
    shake = Math.max(shake, 8);
    sfx('door_shut', 1, {x: door.x, y: door.gap});
    let shut_out = 0;
    for (const v of enemies) {
        shut_out += ((v.hp > 0) && (v.x < door.x)) ? 1 : 0;
    }
    show_answer('THE DOOR HOLDS THE FIRE', shut_out ? `${shut_out} RAIDER${(shut_out > 1) ? 'S' : ''} SHUT OUT WITH IT` : `FOR ${Math.round(door.hold)} S · GO ON`, 2.5, 'income');
}

// The run out begins: no raider comes, no flash, no door holds; the star comes on at your heels. The turbo full for it
function escape_run_out()
{
    escape_run.tongues = [];
    spawn_left = 0;
    arcade.wave_total = 0;
    player.turbo_fuel = turbo_duration();
    player.dash_cd = 0;
    player.heat = 0;
    player.overheated = false;
    shake = Math.max(shake, 18);
    sfx('star_burst');
    show_answer('THE STAR IS COMING', 'RUN · OUT BY THE OPENINGS', 3, 'danger');
}

// Out: a last moment, slowed, in which nothing hurts you any more; then the world is over (escape_wave_over)
function escape_leave()
{
    escape_run.leaving = escape_leave_time;
    arcade.slowmo = Math.max(arcade.slowmo, escape_leave_time/0.3);
    player.invincible = Math.max(player.invincible, 3);
    hostile = [];
    flash = 0.4;
    ring(player.x, player.y, escape_colors.relay, 300, 0.5);
    label(player.x, player.y - 60, 'OUT!', escape_colors.relay);
    sfx('win');
    sfx('portal', 1);
}

// The Furnace left at its gate goes with it: nothing of yours, so neither salvage nor score
function escape_furnace_burns(v)
{
    v.hp = 0;
    hull_break_enemy(v);
    explode_flagship(v.x, v.y, v.r, escape_colors.fire);
    shake = Math.max(shake, 20);
    sfx('blast_huge', 1, v);
    set_hidden(el.bossbar, true);
    show_toast('THE FURNACE BURNS', 'ITS OWN FORGE TOOK IT', 2.5, 'info');
}

// Whether a ship of radius r at height y may be within a door: in its opening, as far as it is open
function escape_door_lets(door, y, r)
{
    return Math.abs(y - door.gap) < door.half*door.open - r;
}

// A door stops the ship, the raiders and every shot that is not in its opening; a raider in it as it shuts is crushed
function escape_door_stops(door)
{
    const half = escape_door_half;
    const from = player.previous_position || player;
    if (!escape_door_lets(door, player.y, player.r)) {
        const west = from.x < door.x;
        if (west ? (player.x > door.x - half - player.r) : (player.x < door.x + half + player.r)) {
            const inside = (Math.abs(from.x - door.x) < half + player.r - 4) && (door.open > 0);
            if (inside) {
                // in the opening: its jambs keep you in it
                player.y = clamp(player.y, door.gap - door.half*door.open + player.r, door.gap + door.half*door.open - player.r);
                player.vy = 0;
            }
            else {
                player.x = west ? door.x - half - player.r : door.x + half + player.r;
                player.vx = 0;
                player.push_vx = 0;
            }
        }
    }
    for (const v of enemies) {
        if ((v.hp <= 0) || (Math.abs(v.x - door.x) > half + v.r) || escape_door_lets(door, v.y, v.r)) {
            continue;
        }
        if ((door.state === 'holds') && (door.open > 0) && (door.open < 0.6) && (Math.abs(v.y - door.gap) < door.half) && (v.type !== 'boss')) {
            label(v.x, v.y - 30, 'CRUSHED', gold);
            damage_enemy(v, v.hp + (v.shield || 0) + v.max_hp);
            continue;
        }
        v.x = (v.x < door.x) ? door.x - half - v.r : door.x + half + v.r;
        v.push_vx = 0;
    }
    for (const list of [bullets, hostile]) {
        for (const b of list) {
            if ((b.life > 0) && (Math.abs(b.x - door.x) < half) && !escape_door_lets(door, b.y, 2)) {
                b.life = 0;
                explode(b.x, b.y, 8, b.color || cyan, 0, 'spark');
                if (b.missile) {
                    missile_detonate(b);
                }
            }
        }
    }
}

// The crews: taken aboard by flying at them, burnt when the fire is there first
function escape_pods_update()
{
    const s = escape_run;
    for (const v of s.pods) {
        if (v.state !== 'adrift') {
            continue;
        }
        if (distance(v, player) < escape_pod_reach) {
            escape_pod_aboard(v);
        }
        else if (escape_edge(v.y) > v.x + 10) {
            v.state = 'lost';
            s.lost++;
            explode(v.x, v.y, 34, escape_colors.fire);
            if (in_view(v, 60)) {
                label(v.x + 60, v.y - 20, 'CREW LOST', pink);
                sfx('life_lost', 0.8, v);
            }
        }
    }
}

function escape_pod_aboard(v)
{
    const s = escape_run;
    v.state = 'aboard';
    s.saved++;
    const points = escape_pod_points*combo;
    const pay = escape_pod_salvage + arcade_level()*4;
    score += points;
    salvage += pay;
    play_log_earn('crew', pay);
    player.turbo_fuel = turbo_duration();
    player.dash_cd = 0;
    player.heat = 0;
    player.overheated = false;
    player.energy = Math.min(100, player.energy + escape_pod_pulse);
    explode_collect(escape_colors.crew);
    ring(v.x, v.y, escape_colors.crew, 90, 0.5);
    label(player.x, player.y - 44, `CREW ${s.saved} OF ${s.pods.length} · TURBO FULL`, escape_colors.crew);
    // one taken aboard while the door unlocks takes its s off at once
    const door = escape_door_ahead();
    if ((v.leg === s.leg) && door && (door.state === 'opens') && door.wait) {
        door.wait = Math.max(0.01, door.wait - escape_door_wait.crew);
        label(player.x, player.y - 62, `THE DOOR: ${escape_door_wait.crew} S SOONER`, '#7dffb0');
    }
    sfx('crew_aboard', 1, v);
    if (s.saved === s.pods.length) {
        show_toast('EVERY CREW IS ABOARD', `${s.saved} OF ${s.pods.length} · NOW GET THEM OUT`, 3, 'income');
    }
}

// Whether the star flashes on this leg
function escape_flashes()
{
    return escape_flash_gaps[escape_run.leg] > 0;
}

// The s to the next flash while it is told, else 0
function escape_flash_told()
{
    const s = escape_run;
    return (escape_flashes() && (s.flash.left < escape_flash_tell)) ? Math.max(0.01, s.flash.left) : 0;
}

// The flashes: a siren and the light growing, then the flash: what is not in a rock's shadow burns
function escape_flash_update(dt)
{
    const s = escape_run;
    const f = s.flash;
    f.glow = Math.max(0, f.glow - dt);
    if (!escape_flashes()) {
        return;
    }
    const before = f.left;
    f.left -= dt*escape_slow();
    if ((before >= escape_flash_tell) && (f.left < escape_flash_tell)) {
        const cover = escape_cover_near(player);
        if (!cover || (distance(cover, player) > escape_flash_cover)) {
            f.left = escape_flash_tell + 1;
            return;
        }
        // the rise that follows it is escape_sound_watch's
        sfx('event_danger', 0.7);
        if (f.count < 2) {
            show_answer('THE STAR IS ABOUT TO FLASH', 'GET IN THE SHADOW OF A ROCK', 3, 'danger');
        }
    }
    for (let n = 3; n > 0; --n) {
        if ((before > n) && (f.left <= n)) {
            sfx('countdown', 0.8);
            label(player.x, player.y - 46, escape_shade(player, player.r) ? `IN COVER · ${n}` : `TAKE COVER · ${n}`, escape_shade(player, player.r) ? escape_colors.cover : gold);
        }
    }
    if (f.left > 0) {
        return;
    }
    f.left = escape_flash_gaps[s.leg];
    f.glow = escape_flash_glow;
    f.count++;
    escape_flash_burns();
}

function escape_flash_burns()
{
    shake = Math.max(shake, 14);
    sfx('star_flash');
    if (!escape_shade(player, player.r)) {
        damage_player(escape_flash_hit[difficulty]*hull_max(), true, 'flash');
    }
    for (const v of enemies.slice()) {
        if ((v.hp <= 0) || escape_shade(v, v.r)) {
            continue;
        }
        if (v.type === 'boss') {
            const state = boss_states.get(v);
            if (state) {
                boss_expose(v, state, escape_flash_open);
            }
            continue;
        }
        burst(v.x, v.y, escape_colors.hot, 8, 160);
        damage_enemy(v, v.max_hp*escape_flash_raider + (v.shield || 0));
    }
}

// How long and how wide (half, m) a rock's shadow is, or null for one too small to hide in
function escape_shadow(rock)
{
    if ((rock.hp <= 0) || (rock.r < escape_shade_r)) {
        return null;
    }
    return {long: Math.min(escape_shade_most, rock.r*escape_shade_long), half: rock.r*0.96};
}

// The rock whose shadow holds a ship of radius r at p, or null: the light comes from the west, so it lies east of the
// rock, a little narrower toward its end
function escape_shade(p, r = 0)
{
    for (const rock of ore_nodes) {
        const dx = p.x - rock.x;
        if ((dx < rock.r*0.4) || (dx > escape_shade_most)) {
            continue;
        }
        const v = escape_shadow(rock);
        if (v && (dx < v.long) && (Math.abs(p.y - rock.y) < v.half*(1 - 0.25*dx/v.long) - r*0.4)) {
            return rock;
        }
    }
    return null;
}

// The nearest place in a shadow with room for a ship, for the card's arrow: just behind a big rock ahead of the fire
function escape_cover_near(p)
{
    let out = null;
    let near = Infinity;
    const door = escape_door_ahead();
    for (const rock of ore_nodes) {
        const v = escape_shadow(rock);
        if (!v || (rock.x < escape_run.front + 120) || (door && (rock.x > door.x)) || (rock.r < escape_cover_r)) {
            continue;
        }
        const at = {x: rock.x + Math.min(v.long*0.5, rock.r + 60), y: rock.y};
        const d = distance(at, p);
        if (d < near) {
            near = d;
            out = {...at, rock};
        }
    }
    return out;
}

// What the fire holds burns: you, a hit at a time, thrown on by it; the raiders; the salvage, shots and rocks in it
function escape_burn_update(dt)
{
    const s = escape_run;
    s.burn_left = Math.max(0, s.burn_left - dt);
    if (!s.lit) {
        return;
    }
    if (player.x - player.r*0.5 < escape_edge(player.y)) {
        player.push_vx = Math.min(escape_burn_push_most, player.push_vx + escape_burn_push*dt);
        if (s.burn_left <= 0) {
            s.burn_left = escape_burn_gap;
            // the fire burns on through the moment of safety any other hit leaves
            player.invincible = Math.min(player.invincible, 0);
            damage_player(escape_burn*hull_max(), true, 'fire');
            player.invincible = Math.min(player.invincible, 0.05);
            burst(player.x, player.y, escape_colors.hot, 10, 220);
        }
    }
    for (const v of enemies.slice()) {
        if ((v.hp <= 0) || (v.x - v.r*0.3 > escape_edge(v.y))) {
            continue;
        }
        const boss = v.type === 'boss';
        if (boss && escape_running()) {
            escape_furnace_burns(v);
            continue;
        }
        damage_enemy(v, v.max_hp*(boss ? escape_burn_boss : escape_burn_raider)*dt + (boss ? 0 : (v.shield || 0)));
        if (v.hp <= 0) {
            s.burnt++;
            label(v.x + 40, v.y - 26, 'BURNT', escape_colors.fire);
        }
    }
    for (const list of [bullets, hostile]) {
        for (const b of list) {
            if ((b.x < s.front + 700) && (b.x < escape_edge(b.y) - 20)) {
                b.life = 0;
            }
        }
    }
    pickups = pickups.filter(v => (v.x > s.front + 700) || (v.x > escape_edge(v.y)));
    // the rocks are its once they are well inside, out of sight under it
    if (ore_nodes.some(v => v.x + v.r < s.front - 60)) {
        ore_nodes = ore_nodes.filter(v => v.x + v.r >= s.front - 60);
    }
}

// Whether (x, y) is in a river's slag: within its banks (escape_river_bank) and not at a ford
function escape_in_slag(x, y)
{
    return escape_run.rivers.some(v => (Math.abs(x - escape_river_bank(v, y)) < escape_river_wide/2) && v.fords.every(vv => Math.abs(y - vv) > escape_ford_half));
}

// The middle of a river at height y: it winds a little
function escape_river_bank(river, y)
{
    return river.x + 26*Math.sin(y/230 + river.phase) + 11*Math.sin(y/90 + river.phase*2);
}

// The slag burns what crosses it: you a hit at a time and hotter guns, a raider a share of its hull
function escape_slag_update(dt)
{
    const s = escape_run;
    s.slag_left = Math.max(0, s.slag_left - dt);
    if (escape_in_slag(player.x, player.y)) {
        player.heat = Math.min(100, (player.heat || 0) + 40*dt);
        if (s.slag_left <= 0) {
            s.slag_left = escape_slag_gap;
            damage_player(escape_slag_hit*hull_max(), true, 'slag');
            burst(player.x, player.y, escape_colors.fire, 14, 200);
            label(player.x, player.y - 40, 'SLAG BURNS · CROSS AT A FORD', escape_colors.fire);
        }
    }
    for (const v of enemies.slice()) {
        if ((v.hp > 0) && (v.type !== 'boss') && escape_in_slag(v.x, v.y)) {
            damage_enemy(v, v.max_hp*escape_slag_raider*dt);
        }
    }
}

// The heat of the fire close by: the guns heat up and lock at 100 until they have cooled to 55 (update_world_environment
// cools them); in this world of the arcade nothing else heats them
function escape_heat_update(dt)
{
    const s = escape_run;
    const near = player.x - escape_edge(player.y);
    if (!s.lit || escape_door_holding() || (near > escape_heat_reach)) {
        return;
    }
    player.heat = Math.min(100, (player.heat || 0) + escape_heat*(1 - Math.max(0, near)/escape_heat_reach)*dt);
    shake = Math.max(shake, 2.2*(1 - Math.max(0, near)/escape_heat_reach));
    if (player.heat >= 100) {
        if (!player.overheated && (s.t - s.heat_said > 6)) {
            s.heat_said = s.t;
            label(player.x, player.y - 60, 'TOO CLOSE · GUNS LOCKED', escape_colors.fire);
            sfx('overheat');
        }
        player.overheated = true;
    }
}

// Where the next squadron comes from (arcade_tasks): none during the breather behind a door; else round you, as in any
// world, but most of them ahead, each raider put where one can be (escape_fit)
function escape_source(size)
{
    const ahead = Math.random() < escape_ahead;
    return {
        x: player.x,
        y: player.y,
        size: (escape_run.quiet > 0) ? 0 : size,
        place: function (enemy, i) {
            if (ahead) {
                enemy.x = player.x + Math.abs(enemy.x - player.x) + 60;
            }
            escape_warp_in(enemy, i);
        },
    };
}

function escape_warp_in(enemy, i)
{
    escape_fit(enemy);
    ring(enemy.x, enemy.y, enemy.color || pink, 40, 0.4);
    explode(enemy.x, enemy.y, 26, '#a8e4ff', i*0.05, 'warp');
}

// The Furnace stands at its gate. A raider that would come in the fire, beyond a door or in the slag comes where it
// can: between the fire and the door ahead; moved beside you, it stands off up or down the way (arcade_squad_warp)
function escape_fit(v)
{
    if (v.type === 'boss') {
        Object.assign(v, escape_post(), {angle: Math.PI});
        return;
    }
    if (escape_gun(arcade_level()) === 'plasma') {
        v.weapon = 'plasma';
    }
    const s = escape_run;
    const door = escape_door_ahead();
    const from = s.front + escape_fit_fire;
    const to = Math.max(from + 40, (door ? door.x : world.w) - escape_door_half - v.r - 60);
    v.x = clamp(v.x, Math.min(from, to - 40), to);
    const dx = v.x - player.x;
    if (Math.hypot(dx, v.y - player.y) < escape_fit_you) {
        const dy = Math.sqrt(Math.max(0, escape_fit_you*escape_fit_you - dx*dx));
        const up = player.y - dy;
        const down = player.y + dy;
        v.y = ((v.y < player.y) && (up > 60)) || (down > world.h - 60) ? up : down;
    }
    v.y = clamp(v.y, 60, world.h - 60);
    if (escape_in_slag(v.x, v.y)) {
        v.x += escape_river_wide;
    }
}

// What ends a leg's build-up: you are at its door (arcade_tasks), and everything comes at you there
function escape_crest_due()
{
    return escape_run.at_door && (escape_run.quiet <= 0);
}

function escape_crest_source()
{
    const relays = (escape_door_ahead()?.relays.length > 1) ? 'RELAYS' : 'RELAY';
    return {
        x: player.x,
        y: player.y,
        place: escape_warp_in,
        toast: ['THEY WANT THE DOOR TOO', `HOLD THEM OFF AND LIGHT THE ${relays}`],
    };
}

// The leg is over when you are through its door, whoever still flies; the last when you are out (arcade_update)
function escape_wave_over()
{
    const s = escape_run;
    if (s.out) {
        arcade.flagship_escaped = !s.felled;
        enemies = [];
        hostile = [];
        return true;
    }
    return !escape_running() && ['holds', 'passed'].includes(s.doors[s.leg - 1].state);
}

// How far along the leg you are, for the HUD's bar (arcade_tasks)
function escape_share()
{
    const [from, to] = escape_leg_span(clamp(escape_run.leg, 1, escape_legs));
    return (player.x - from)/(to - from);
}

// The crews aboard, for the card's second line
function escape_crews_text()
{
    return `crews ${escape_run.saved}/${escape_run.pods.length}`;
}

// What the card says (arcade_tasks), short, for one line of it: in a flash's warning the way to cover; at a shut door
// its relays, the way to the nearest one left; a door that unlocks or is open, the way to it; on the run out the next
// opening. How far the fire is the mark at the window's edge says (escape_render_marks)
function escape_card()
{
    const s = escape_run;
    if (s.leaving || s.out) {
        return {title: 'Out: the star is behind you', target: null, eta: ''};
    }
    if (escape_running()) {
        return {title: 'Run: out by the openings', target: escape_way_ahead(), eta: escape_crews_text()};
    }
    const door = escape_door_ahead();
    if (!s.leg || !door) {
        return null;
    }
    const told = escape_flash_told();
    if (told) {
        const covered = escape_shade(player, player.r);
        const cover = covered ? null : escape_cover_near(player);
        return covered ? {title: `Stay in cover: ${Math.ceil(told)} s`, target: covered, eta: 'your rock'} : {title: `Flash in ${Math.ceil(told)} s: get behind a rock`, target: cover, eta: 'cover'};
    }
    const name = (s.leg === escape_gate_leg) ? 'gate' : 'door';
    if (door.state === 'opens') {
        return {title: door.wait ? `The ${name} opens in ${Math.ceil(door.wait)} s` : `Through the ${name}!`, target: {x: door.x + 60, y: door.gap}, eta: escape_crews_text()};
    }
    const left = door.relays.filter(v => !v.lit);
    const near = left.reduce((best, v) => (!best || (distance(v, player) < distance(best, player))) ? v : best, null);
    const title = (door.relays.length > 1) ? `Light the relays: ${door.relays.length - left.length} of ${door.relays.length}` : `Light the ${name}'s relay`;
    return {title, target: near, eta: escape_crews_text()};
}

// What the arrival's banner says (arcade_tasks); a retry from a door has none: the world is known by then, and the
// Furnace's bar stands there at once
function escape_banner()
{
    return (arcade.task_kept?.leg > 1) ? false : {title: 'Outrun the star', line: 'Its fire burns the world behind you · save the crews you can · get out of the last gate'};
}

// The crews and the relays on the map and the minimap (arcade_tasks)
function escape_marks(add)
{
    const s = escape_run;
    for (const v of s.pods) {
        if (v.state === 'adrift') {
            add('danger', v, 'waypoint', escape_colors.crew, 'CREW', {small: true});
        }
    }
    for (const v of escape_door_ahead()?.relays || []) {
        if (!v.lit) {
            add('danger', v, 'objective', escape_colors.relay, 'RELAY', {small: true});
        }
    }
}

// The world cleared (arcade_tasks): the crews' pay in score and the cleared screen's words for them
function escape_cleared()
{
    const s = escape_run;
    const all = s.saved === s.pods.length;
    const points = s.saved*escape_pod_points_end + (all ? escape_pod_points_all : 0);
    return {
        points,
        line: `${all ? `all ${s.pods.length} crews saved` : `crews saved ${s.saved} of ${s.pods.length}`}${points ? ` +${ui_number(points)}` : ''}`,
        left: 'The Furnace burnt with its forge',
    };
}

// The third mark of the world's rank (arcade_tasks)
function escape_rank_mark()
{
    const {saved} = escape_run;
    return {label: 'Crews saved', value: saved, ok: saved >= escape_pods_mark, aim: `aim ${escape_pods_mark} or more`};
}
