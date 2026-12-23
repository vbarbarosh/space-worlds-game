// Verdant's task in the arcade's Free kind: light up the swarm (each world gets a task of its own: arcade_tasks). The
// Thorn Swarm flies here as itself: a hundred thornlings and more as one body, full of pollen, and pollen burns.
//
// One rule carries it: one lights the next. The flame of your turbo lights the thornlings you fly through, each bursts a
// moment later and lights those near it; so in a swarm that flies thin a fire dies out after a few, and in one that has
// bunched up it runs through all of it. A swarm glows gold where a spark would run through.
//   the hives      they breed the swarms, and no gun hurts them: only the fire of a swarm that burns over its hive burns
//                  that too. So you wait by it, where its swarm comes at you, and light it there; the hive shows how much
//                  of it the fire would take now, and that grows as they close in on you. A hive has so many swarms in
//                  it, and withers with the last of them
//   what lights    the turbo's flame, for a moment behind you too; the pulse, close by; a blossom, and a raider that
//                  blows up among them. No gun does, and none aims at them
//   blossoms       ripe ones are full of pollen too: they go up like a bomb. A swarm feeds on them while you are far
//   what it does   it strikes at you as one: a stream, a snake, a ring that closes round you. Thornlings that touch you
//                  sting, but not while your turbo burns
//   what it pays   by the square of what one fire takes, so large ones pay best
// Each stage is a wave of the arcade, and brings hives of its own:
//   1  the first hive    its swarm is a cloud that strikes; then one that breeds snakes
//   2  two at once       a cloud and a ring round you; burn both with one fire; then a snake
//   3  the mist          wardens fly in the swarms' middle, in a mist where nothing burns: your guns' work; and out of the
//      last hive's ashes the great moth, a figure of two hundred, which hangs together only as it folds its wings
//   4  the Thorn Beetle  a hive that flies: its swarm comes out of its shell to hunt you, in every way you have met; burnt
//      beside it, it opens the Beetle to your guns
//
// A death costs a life, as anywhere, and starts again from the stage it came in. How they fly is arcade_swarm_flight.js,
// the drawing arcade_swarm_draw.js, the sound arcade_swarm_sound.js.

// The swarms as they fly: stage (1 to 4; 0 before the world begins) and from (the stage it begins at), t (s since the
// world began) and began (when the stage did); the hives, their swarms (broods) and the thornlings (bugs) of those; the
// blossoms, the fires as they are counted on the screen (x and y their middle, top their highest burst, over when each
// ended), the flame behind your ship ({x, y, at}) and where it was a frame
// ago; groups (who hangs together, swarm_groups; looked at again after look_left s); burnt (thornlings of this stage), total
// (of all), fallen (hives burnt in all, not withered) and best (the most thornlings in one fire); moth (null where none
// comes; else when it rises (at) and where, and its swarm (b) once it flies); over (s since the stage ended, 0 while it
// runs); the raiders' clock and how many are still to come; sting_left (s until they sting again), noted
// (when a burst last sounded), striking (whether the damage done now is a fire's own to the Beetle), taught (what the world
// has said once)
const swarm_run = {
    stage: 0,
    from: 1,
    t: 0,
    began: 0,
    broods: [],
    bugs: [],
    hives: [],
    blossoms: [],
    fires: [],
    flame: [],
    flown: null,
    groups: [],
    look_left: 0,
    burnt: 0,
    total: 0,
    fallen: 0,
    best: 0,
    moth: null,
    over: 0,
    raider_left: 0,
    raiders: 0,
    sting_left: 0,
    noted: 0,
    striking: false,
    taught: new Set(),
};
// the world that has it, and its ground in place of arcade_shapes' (m; its lane on a Scroll run keeps its own): the depot
// at the west end, the blossoms round the middle, where you are set down
const swarm_world = 1;
const swarm_ground = {scroll: 19000, extent: [4600, 3000], station: [0.11, 0.5], fields: 'scatter', crossings: []};
const swarm_middle = {x: 2650, y: 1500};
const swarm_start = {x: 2350, y: 1500};
// how far from the middle its swarms keep, across and down (m)
const swarm_board = [1450, 1080];
const swarm_stage_most = 4;
const swarm_stage_names = ['', 'The first hive', 'Two at once', 'The mist', 'The Thorn Beetle'];
const swarm_stage_news = [
    null,
    null,
    ['TWO HIVES AWAKE', 'ONE DASH THROUGH BOTH SWARMS IS ONE FIRE'],
    ['THE MIST', 'NOTHING BURNS IN IT · SHOOT THE WARDENS DOWN'],
    null,
];
// Each stage's hives: how many thornlings to a swarm of theirs, the way those hunt, their colour, and when it wakes: so
// long after the stage began (s), or as the last one that is awake burns; wardens fly in the middle of its swarms
const swarm_stages = [
    [],
    [{n: 80, way: 'cloud', after: 0}, {n: 110, way: 'snake', tint: 'violet', after: 32}],
    [{n: 80, way: 'cloud', after: 0}, {n: 130, way: 'ring', tint: 'violet', after: 5}, {n: 110, way: 'snake', after: 26}],
    [{n: 100, way: 'snake', after: 0, wardens: 1}, {n: 130, way: 'ring', tint: 'violet', after: 20, wardens: 1}],
    [],
];
// The great moth: the stage it closes, how many it is made of, and how long after the last hive is gone it rises (s). It
// flies by the beats of its wings, so long each by mode (s), folded for this share of it: as it folds them it stays for a
// moment (s) and then darts at you, by how far you are (times that, m/s, at least and at most), and past you; open it
// glides and turns to you (rad/s). It comes wet out of the ashes and does not burn until it has darted so many times. What
// a fire has left of it, when that is less than this share, burns out. What it pays in score and what it leaves
const swarm_moth = {stage: 3, n: 210, rises: 2.6, beat: {chill: 3.7, normal: 3.2, overload: 2.7}, folded: 0.47, stays: 0.45, dart: [1.6, 320, 720], turn: 1.9, wet: 2, least: 0.3, points: 1200, loot: [8, 4, 1]};
// so many more in a swarm, a step of the run
const swarm_more = 0.08;
// A hive: its radius and how near a thornling must burst to burn it (m); how many swarms it has in it (how many bursts it
// stands is swarm_ways'); how long it takes to breed the next, and shows it before that (s); fresh ones are
// still wet and do not burn for this long (s). How far its own blast goes (m), lights and hurts; what it pays in score and
// what it leaves
const swarm_hive = {r: 62, reach: 165, broods: 5, breeds: 2.6, told: 1.2, wet: 2, blast: 340, lights: 320, raider: 90, you: 12, push: 560, points: 900, loot: [6, 4, 1]};
// It is time once the fire would take this share of a hive, or all that is left of it
const swarm_hive_good = 0.6;
// where the hives of a stage stand: this far from the middle (shares of the board), and from each other (m)
const swarm_hive_out = [0.38, 0.62];
const swarm_hive_apart = 900;
// and from where you are set down (m)
const swarm_hive_start = 320;
// It fires a fan of thorns at you within this (m): so many, this wide (radians), this fast (m/s), so long after the last
// (s), shown this long before (s); each hurts so many times what a raider's shot does, in a run's first world and later
const swarm_thorns = {reach: 620, count: 4, spread: 0.6, speed: 150, tell: 0.6, harm: [1.5, 2.2], rests: {chill: 7, normal: 5, overload: 3.8}};
// A swarm keeps to you while you are this near its hive (m); else it feeds
const swarm_guards = 950;
// What a fire has left of a swarm, when it is less than this share of what hatched, rushes home into its hive, bunched up
// on the way and over it, so it can be lit there; then the hive breeds the next. So long the hive takes to swallow it (s)
const swarm_home = {share: 0.6, takes: 1.8, r: 34};
// Those with no home left, and the last few of any swarm, fly to another, or burn out one by one
const swarm_least = 9;
// Its ways, by mode: how fast its middle goes (m/s)
const swarm_paces = {chill: 0.85, normal: 1, overload: 1.12};
const swarm_speeds = {roam: 215, flee: 250, gather: 330, dive: 470, snake: 285, ring: 330};
// How long it feeds; how long it gathers before it strikes, and of that its way is fixed for the last bit (s)
const swarm_feed_time = 5.5;
const swarm_gather_time = {chill: 1.9, normal: 1.5, overload: 1.25};
const swarm_gather_fixed = 0.4;
// The ring: how wide it is as it stands round you, and where it stops on its way in (m), how long it takes to stand, to
// come in from one to the next, and to wait there (s)
const swarm_ring = {wide: [440, 330, 225, 130, 62], form: 2.2, step: 0.55, wait: {chill: 1.1, normal: 0.85, overload: 0.65}};
// A thornling that is lit bursts after so long (s): the least, and as much again at the most; in a fire that has taken so
// many already it takes half as long, so a large one runs ever faster
const swarm_burn = [0.09, 0.14];
const swarm_burn_half = 45;
// your turbo's flame lights them this near your way (m), and behind you for this long (s), this near
const swarm_flame_reach = 48;
const swarm_flame_time = 0.45;
const swarm_flame_behind = 30;
// the pulse lights them this near (m): farther out its front has cooled down
const swarm_pulse_reach = 150;
// what is lit within this long of the last burst belongs to the same fire (s)
const swarm_fire_gap = 0.9;
// a group of so many, or of this share of a swarm, glows gold: a spark would run through it
const swarm_gold_from = [24, 0.55];
// they are looked at this often (s)
const swarm_look_every = 0.08;
// A burst does this much to a raider this near (m)
const swarm_burst = {reach: 62, raider: 7};
// Thornlings sting where they touch you (m from your hull), under your shield (damage_crashes): this share of your hull, as
// much more for each that does, at the most the last; again after so long (s)
const swarm_sting = {reach: 9, least: 0.035, each: 0.007, most: 0.13, every: 0.85};
// A blossom: its radius, how far from the middle they stand (shares of the board), how long it takes to ripen (s), how far
// it lights thornlings and how far its blast goes (m), and what that does to a raider and to you
const swarm_blossom = {n: 7, r: 46, out: [0.62, 0.66], ripens: 16, lights: 210, blast: 230, raider: 60, you: 12, push: 420, loot: [3, 3, 0.75]};
// A warden: how long your whole kit fires at it (s), and how far its mist goes (m)
const swarm_warden = {burn: 2.6, mist: 165, r: 26};
// The raiders that fly with the swarm: at once, and in a stage; one more of each a step of the run, and in its first world,
// where you have the first ship and its one gun, this share of them
const swarm_raiders = {chill: [0, 1, 2, 2, 1], normal: [0, 2, 2, 3, 1], overload: [0, 3, 4, 5, 2]};
const swarm_raiders_all = {chill: [0, 4, 5, 5, 3], normal: [0, 6, 7, 8, 4], overload: [0, 9, 10, 12, 7]};
const swarm_raiders_first = 0.6;
const swarm_raider_gap = 6;
// The breather after a stage (s)
const swarm_breather = 4;
// What a fire of n pays: n × (n − 1) × this in score, n × n of this many in salvage, a tenth more a step of the run; and the
// world's end a thornling burnt
const swarm_points = 0.09;
const swarm_pay = 1/700;
const swarm_points_end = 2;
// How far each note of a fire is above the first (semitones), and how many bursts it takes to the next
const swarm_notes = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33, 36];
const swarm_note_every = 7;
// The Beetle, by its half: how many swarms it has out at once, how many are in each, and the ways those hunt, in turn. How
// long one stays as its shell, where none of them burns, how long it hunts before it comes home, and how long after one
// is burnt the next comes out (s); how fast it crawls (m/s). A fire of its own swarm burns it within `reach` m of its
// hull: once so many have burst there (a share of that swarm) it takes this share of its hull and as much more for each,
// at the most the last, and stands open so long (s)
const swarm_beetle = {
    out: [1, 2],
    n: [130, 105],
    ways: [['ring', 'snake'], ['jaws', 'ring', 'snake']],
    stays: 3.2,
    hunting: 15,
    breeds: 2,
    speed: 62,
    reach: 160,
    needs: 0.25,
    share: [0.08, 0.0011, 0.3],
    open: 5,
};
// What flying into the Beetle takes of your hull: this share of it, and no more than a flagship's ram does
const swarm_ram = [0.16, 35];
// How far over the Beetle what is said of it stands, in radii of its hull: clear of its wing cases as they swing open
const swarm_boss_above = 2.2;

const swarm_colors = {green: '#a4ff6a', violet: '#d79bff', gold: '#ffd45e', hot: '#ff8a2e', core: '#fff3c4', mist: '#a9e6ff', ripe: '#ffb84d', leaf: '#4f9a5b', line: '#0b1a12'};

arcade_tasks[swarm_world] = {
    wave_start: swarm_wave_start,
    update: swarm_update,
    // the raiders come by their own clock (swarm_raiders_update), not by the director's squadrons
    source: swarm_no_squadron,
    crest_due: swarm_no_crest,
    share: swarm_share,
    card: swarm_card,
    banner: swarm_banner,
    about: {title: 'Light up the swarm', line: 'Turbo through it when it glows gold: one lights the next. Only the fire of its own swarm burns a hive, so light it there.'},
    rules: swarm_rules,
    marks: swarm_marks,
    cleared: swarm_cleared,
    mark: swarm_rank_mark,
    // what a world of another shape says of itself (arcade_tasks)
    shape: swarm_ground,
    waves: swarm_stage_most,
    word: 'Stage',
    names: swarm_stage_names,
    // a run may begin in it, and it may come as late as the seventh world (arcade_route_steps)
    steps: [0, 6],
    again: 'from the hives you fell at',
    wave_over: swarm_wave_over,
    fit: swarm_fit,
    kept: swarm_kept,
    resume: swarm_resume,
    events: [],
    one_way: true,
    // its raiders of another kind, the wardens (arcade_tasks)
    steer: swarm_steer,
    plate: swarm_plate,
    art: swarm_art,
    ram: swarm_ram_of,
    draws_in: swarm_draws_in,
    held: swarm_held,
    counts: swarm_counts,
    push: 'IT THROWS RAIDERS ABOUT · AND BUNCHES A SWARM UP',
    draw: {ground: swarm_render_ground, under: swarm_render_under, over: swarm_render_over, top: swarm_render_top, marks: swarm_render_marks, map: swarm_render_map},
    sound: swarm_sound_watch,
    duel: {
        kind: 'swarm',
        line: 'A HIVE THAT FLIES · BURN ITS SWARM BESIDE IT, THEN FIRE',
        hull: 2.6,
        escorts: [0.5, 0],
        // its swarm is its weapon, and you keep close to it, so it fires little itself (a scatter shot is three pellets)
        gun: null,
        gap: 4,
        cycles: [
            ['spit'],
            ['spit', 'thorns'],
        ],
        attacks: {
            spit: {kind: 'fan', emitters: [[0.9, -0.3], [0.9, 0.3]], count: 2, spread: 0.5, weapon: 'scatter', speed: 150, volleys: 1, every: 0.45, tell: 0.7},
            thorns: {kind: 'ring', count: 12, gap: 1.4, weapon: 'scatter', speed: 120, rings: 1, every: 0.6, tell: 0.9, stall: 1.4},
        },
        phase2: {title: 'THE WHOLE SWARM WAKES', line: 'TWO HUNT AT ONCE · ONE FIRE CAN TAKE THEM BOTH'},
        down: ['THE THORN BEETLE IS DOWN', 'THE VALLEY IS YOURS'],
    },
};

function swarm_no_squadron()
{
    return {size: 0};
}

function swarm_no_crest()
{
    return false;
}

function swarm_rules()
{
    return ['One living swarm', 'One lights the next', 'No depot'];
}

// Whether the swarm flies now: Verdant in a Free run
function swarm_on()
{
    return arcade_task() === arcade_tasks[swarm_world];
}

// A new world's map (generate_map): the blossoms and nothing else on the board; nothing at all outside Verdant's Free world
function swarm_generate()
{
    Object.assign(swarm_run, {stage: 0, from: 1, t: 0, began: 0, broods: [], bugs: [], hives: [], blossoms: [], fires: [], flame: [], flown: null, groups: [], burnt: 0, total: 0, fallen: 0, best: 0, moth: null, over: 0, raiders: 0, sting_left: 0, taught: new Set()});
    if (!swarm_on()) {
        return;
    }
    world_zones = [];
    portals = [];
    ore_nodes = ore_nodes.filter(v => !swarm_on_board(v, 120 + v.r));
    mining_fields = mining_fields.filter(v => ore_nodes.some(vv => distance(v, vv) < v.r + 60));
    drifting_debris = [];
    pickups = [];
    const random = visual_random_from_seed((arcade.seed % 1e6)*23 + 77);
    const {n, out} = swarm_blossom;
    const turn = random()*Math.PI*2;
    for (let i = 0; i < n; ++i) {
        const a = turn + (i + (random() - 0.5)*0.4)/n*Math.PI*2;
        const far = out[0] + random()*(out[1] - out[0]) - ((i % 3) ? 0 : 0.2);
        swarm_run.blossoms.push({x: Math.round(swarm_middle.x + Math.cos(a)*swarm_board[0]*far), y: Math.round(swarm_middle.y + Math.sin(a)*swarm_board[1]*far), a: random()*Math.PI*2, seed: random(), ripe: 1, lit: 0, fire: null});
    }
}

// Whether a point is on the board, `edge` m wider each way
function swarm_on_board(p, edge = 0)
{
    return (Math.abs(p.x - swarm_middle.x) < swarm_board[0] + edge) && (Math.abs(p.y - swarm_middle.y) < swarm_board[1] + edge);
}

// The stage an arcade run of this world begins at (arcade_update): the first, or the one a death or a save came in
// (swarm_kept)
function swarm_resume(kept)
{
    const s = swarm_run;
    const stage = Number.isInteger(kept?.stage) ? clamp(kept.stage, 1, swarm_stage_most) : 1;
    if (stage > 1) {
        for (const key of ['total', 'fallen', 'best']) {
            s[key] = Math.max(0, Math.round(kept[key]) || 0);
        }
        // the world's numbers count from where it was first begun
        if (['score', 'kills', 'run_time'].every(v => Number.isFinite(kept.start?.[v]))) {
            Object.assign(arcade.world_start, {score: kept.start.score, kills: kept.start.kills, run_time: kept.start.run_time});
        }
    }
    s.from = stage;
    return stage;
}

// What a save or a retry keeps (arcade_snapshot): the stage, what was burnt before it, and the run's numbers as the world
// began
function swarm_kept()
{
    const s = swarm_run;
    const {score: score0 = 0, kills: kills0 = 0, run_time: run_time0 = 0} = arcade.world_start || {};
    // (the stage begins again, so what was burnt in it does not count)
    const fallen = s.fallen - s.hives.filter(v => v.gone === 'burnt').length;
    return {stage: s.stage || s.from, total: s.total - s.burnt, fallen, best: s.best, start: {score: score0, kills: kills0, run_time: run_time0}};
}

// A stage begins (arcade_wave_start): the one before it done, or started at (the world's first, a retry's, the dev page's
// &wave=n): then you are set down in the middle
function swarm_wave_start(n)
{
    const s = swarm_run;
    const through = (n > 1) && (s.stage === n - 1);
    s.stage = n;
    spawn_left = 0;
    if (!through) {
        Object.assign(s, {t: 0, fires: []});
        Object.assign(player, {x: swarm_start.x, y: swarm_start.y, vx: 0, vy: 0, angle: 0});
        arcade_view_begin(560, 0.85);
        update_camera(0, true);
    }
    Object.assign(s, {began: s.t, broods: [], bugs: [], hives: [], groups: [], burnt: 0, over: 0, raider_left: 6, flown: null});
    s.moth = (n === swarm_moth.stage) ? {at: Infinity, told: false, b: null, x: 0, y: 0} : null;
    s.raiders = swarm_raiders_of(swarm_raiders_all, n);
    for (const v of s.blossoms) {
        v.ripe = Math.max(v.ripe, 0.7);
    }
    swarm_hives_lay(n);
    if (swarm_stage_news[n]) {
        show_toast(...swarm_stage_news[n], 4.5, 'danger');
    }
    if (through) {
        // a death from here on starts again at this stage
        arcade.world_start.snapshot = arcade_snapshot();
    }
}

// How many hatch of one of swarm_stages: more a step of the run, fewer on CHILL
function swarm_count(n)
{
    return Math.round(n*(1 + swarm_more*arcade_level())*arcade_mode_pick({chill: 0.8, normal: 1, overload: 1.15}));
}

// The stage's hives, by the run's dice: round the middle, clear of each other and of the blossoms; the first the nearest
// to you
function swarm_hives_lay(n)
{
    const s = swarm_run;
    const random = visual_random_from_seed((arcade.seed % 1e6)*31 + 211 + n*53);
    const spots = [];
    for (let tries = 0; (spots.length < swarm_stages[n].length) && (tries < 400); ++tries) {
        const a = random()*Math.PI*2;
        const far = swarm_hive_out[0] + random()*(swarm_hive_out[1] - swarm_hive_out[0]);
        const p = {x: Math.round(swarm_middle.x + Math.cos(a)*swarm_board[0]*far), y: Math.round(swarm_middle.y + Math.sin(a)*swarm_board[1]*far)};
        const apart = swarm_hive_apart*(1 - tries/800);
        if (spots.every(v => distance(v, p) > apart) && s.blossoms.every(v => distance(v, p) > 150) && (distance(p, swarm_start) > swarm_hive_start)) {
            spots.push(p);
        }
    }
    spots.sort((v, vv) => distance(v, player) - distance(vv, player));
    for (const {n: many, way, after, tint = 'green', wardens = 0} of swarm_stages[n]) {
        const count = swarm_count(many);
        const hull = Math.round(count*swarm_ways[way].hull);
        const spot = spots[s.hives.length];
        s.hives.push({...spot, r: swarm_hive.r, way, tint, wardens, n: count, hull, max: hull, left: swarm_hive.broods, brood: null, next_at: s.t + 1.4 + after, awake: !after, told: false, gone: null, a: random()*Math.PI*2, seed: random(), flash: 0, over: 0, gold: 0, shot_left: 5, aim: null});
    }
}

// The hives that stand
function swarm_hives_up()
{
    return swarm_run.hives.filter(v => !v.gone);
}

// The hives breed: each its next swarm once the last is burnt, until it has none left in it and withers; one that sleeps
// wakes in its time, or as soon as no other is awake
function swarm_hives_update(dt)
{
    const s = swarm_run;
    if (s.over) {
        return;
    }
    const up = swarm_hives_up();
    if (up.length && !up.some(v => v.awake)) {
        up[0].next_at = Math.min(up[0].next_at, s.t + 1.8);
    }
    for (const v of up) {
        v.flash = Math.max(0, v.flash - dt*3);
        v.awake = v.awake || (s.t > v.next_at - swarm_hive.told);
        if (v.brood) {
            swarm_thorns_update(v, dt);
            continue;
        }
        if (!v.left) {
            swarm_hive_wither(v);
            continue;
        }
        if (!v.told && (s.t > v.next_at - swarm_hive.told)) {
            v.told = true;
            sfx('swarm_hatch', 1, swarm_heard(v));
        }
        if (s.t >= v.next_at) {
            v.told = false;
            v.left--;
            swarm_hatch(v);
        }
    }
}

// Out of a hive comes its swarm, one after another
function swarm_hatch(hive)
{
    const s = swarm_run;
    const b = swarm_brood_new(hive.way, hive.x, hive.y, hive.n, hive.tint);
    b.hive = hive;
    b.dewy = swarm_hive.wet;
    swarm_brood_come(b, 1.1, 200);
    swarm_mode(b, swarm_ways[hive.way].first);
    if (!hive.brood && (hive.left === swarm_hive.broods - 1)) {
        for (let i = 0; i < hive.wardens; ++i) {
            swarm_warden_come(b);
        }
        const [title, line] = swarm_ways[hive.way].news;
        show_toast(title, line, 3.6, 'danger');
    }
    hive.brood = b;
    explode(hive.x, hive.y, 60, swarm_colors[hive.tint], 0, 'warp');
    ring(hive.x, hive.y, swarm_colors[hive.tint], 260, 0.7);
}

// The thornlings of a swarm come out where it is, one after another over so many s, each its own way this fast (m/s)
function swarm_brood_come(b, takes, speed)
{
    b.n = b.n0;
    for (let i = 0; i < b.n; ++i) {
        const v = swarm_bug_new(b, b.x + rand(-22, 22), b.y + rand(-22, 22), i/b.n*takes);
        const a = Math.random()*Math.PI*2;
        v.vx = Math.cos(a)*speed;
        v.vy = Math.sin(a)*speed;
        swarm_run.bugs.push(v);
    }
}

// The great moth: once the stage's last hive is gone it rises from the ashes of that
function swarm_moth_update()
{
    const s = swarm_run;
    const {moth} = s;
    if (!moth || moth.b) {
        return;
    }
    if (moth.at === Infinity) {
        if (!swarm_hives_up().length) {
            const {x, y} = s.hives.reduce((v, vv) => (vv.gone_at > v.gone_at) ? vv : v);
            Object.assign(moth, {at: s.t + swarm_moth.rises, x, y});
        }
        return;
    }
    if (!moth.told && (s.t > moth.at - swarm_hive.told)) {
        moth.told = true;
        sfx('swarm_hatch', 1, swarm_heard(moth), undefined, 0.8);
    }
    if (s.t < moth.at) {
        return;
    }
    const b = swarm_brood_new('moth', moth.x, moth.y, swarm_count(swarm_moth.n), 'violet');
    Object.assign(b, {dewy: Infinity, a: Math.atan2(player.y - b.y, player.x - b.x), open: 0.4, tip: 0.2, dry: 0});
    swarm_brood_come(b, 1.3, 280);
    swarm_mode(b, 'moth');
    moth.b = b;
    explode(b.x, b.y, 120, swarm_colors.violet, 0, 'warp');
    ring(b.x, b.y, swarm_colors.violet, 420, 0.9);
    shake = Math.max(shake, 9);
    sfx('swarm_screech', 1, swarm_heard(b), undefined, 0.68);
    show_toast('THE GREAT MOTH', 'ITS WINGS ARE STILL WET · KEEP OUT OF ITS WAY', 4.5, 'danger');
}

// The last of the great moth is burnt
function swarm_moth_gone(b)
{
    const {points, loot: [pieces, value, more]} = swarm_moth;
    score += points;
    explode(b.x, b.y, 190, swarm_colors.hot, 0, 'blast', 14, 0.3);
    for (let i = 0; i < pieces; ++i) {
        const a = i/pieces*Math.PI*2;
        drop_pickup(b.x + Math.cos(a)*70, b.y + Math.sin(a)*70, 'artifact', Math.round(value + more*arcade_level()));
    }
}

// A burst near a hive burns it: enough of them, and it goes up
function swarm_hives_burn(v)
{
    for (const hive of swarm_run.hives) {
        if (hive.gone || (hive.hull <= 0) || (distance(hive, v) > swarm_hive.reach)) {
            continue;
        }
        hive.hull--;
        hive.flash = 1;
        if (hive.hull <= 0) {
            swarm_hive_burst(hive, v.fire);
        }
    }
}

// A hive goes up: its blast lights all that burns round it, and its swarm has no home
function swarm_hive_burst(hive, fire)
{
    const s = swarm_run;
    const {blast, lights, raider, you, push, loot: [pieces, value, more]} = swarm_hive;
    hive.gone = 'burnt';
    hive.gone_at = s.t;
    s.fallen++;
    score += swarm_hive.points;
    explode(hive.x, hive.y, 190, swarm_colors.hot, 0, 'blast', 20, 0.4);
    explode(hive.x, hive.y, 120, swarm_colors.gold, 0.12, 'blast', 12, 0.2);
    blast_add(hive.x, hive.y, blast, raider*(1 + arcade_level()*0.35), you*arcade_mode().blast, push, {cause: 'ship blast'});
    swarm_spark(hive.x, hive.y, lights);
    swarm_hive_show(hive);
    sfx('swarm_hive', 1, swarm_heard(hive));
    hit_stop_start(0.1);
    arcade.slowmo = Math.max(arcade.slowmo || 0, 0.5);
    for (let i = 0; i < pieces; ++i) {
        const a = hive.a + i/pieces*Math.PI*2;
        drop_pickup(hive.x + Math.cos(a)*64, hive.y + Math.sin(a)*64, 'artifact', Math.round(value + more*arcade_level()));
    }
    const up = swarm_hives_up().length;
    show_toast('THE HIVE IS BURNT', up ? `${up} MORE STAND${(up === 1) ? 'S' : ''}` : 'NONE IS LEFT', 3, 'income');
}

// A hive with no swarm left in it falls to dust: no blast, and nothing to pick up
function swarm_hive_wither(hive)
{
    hive.gone = 'withered';
    hive.gone_at = swarm_run.t;
    burst(hive.x, hive.y, '#6b6a4a', 40, 160);
    show_toast('THE HIVE HAS WITHERED', 'BURN ITS SWARM OVER IT AND THE HIVE GOES UP TOO', 3.5, 'danger');
}

// A hive that is awake fires thorns at you as you come near: a fan of them, shown before
function swarm_thorns_update(hive, dt)
{
    const {reach, count, spread, speed, tell, harm, rests} = swarm_thorns;
    hive.shot_left -= dt;
    if (hive.shot_left > tell) {
        return;
    }
    if (hive.aim === null) {
        if (distance(hive, player) > reach) {
            hive.shot_left = tell + 0.4;
            return;
        }
        hive.aim = Math.atan2(player.y - hive.y, player.x - hive.x);
        sfx('swarm_thorns', 0.6, hive);
    }
    if (hive.shot_left > 0) {
        return;
    }
    const before = hostile.length;
    for (let i = 0; i < count; ++i) {
        const a = hive.aim + (i/(count - 1) - 0.5)*spread;
        enemy_fire({x: hive.x, y: hive.y, r: swarm_hive.r - 16, type: 'shooter', weapon: 'scatter', angle: a, hp: 1, task: {part: 'hive'}}, a, speed);
    }
    for (const v of hostile.slice(before)) {
        v.damage *= harm[Math.min(1, arcade_level())];
    }
    hive.aim = null;
    hive.shot_left = arcade_mode_pick(rests)*rand(0.85, 1.15);
}

// Each way a swarm hunts: what is said as it hatches first, how it begins (swarm_modes), and how many bursts a hive of
// this kind stands, as a share of its swarm: of a snake not even half is ever over it
const swarm_ways = {
    cloud: {news: ['THE HIVE WAKES', 'LIGHT ITS SWARM OVER IT · THE HIVE BURNS TOO'], first: 'roam', hull: 0.75},
    snake: {news: ['THIS ONE BREEDS SNAKES', 'THEY BUNCH UP AS THEY GO · LIGHT ONE BY ITS HIVE'], first: 'snake', hull: 0.5},
    ring: {news: ['THIS ONE BREEDS RINGS', 'THEY CLOSE ROUND YOU · BREAK OUT WHEN IT GLOWS'], first: 'form', hull: 0.75},
    jaws: {first: 'gape'},
    moth: {first: 'moth'},
};

// A swarm of n at x, y that hunts this way (swarm_modes)
function swarm_brood_new(way, x, y, n, tint = 'green')
{
    const out = {
        way, tint, n: 0, n0: n, hive: null, dewy: 0, shape: 'cloud', mode: null, left: 0, t: 0, age: Math.random()*20, pace: 1,
        x, y, vx: 0, vy: 0, a: 0, cos: 1, sin: 0, turn: {cos: 1, sin: 0, up: 1, over: 0},
        wide: 60, long: 0, radius: 0, spin: 0.09*((Math.random() < 0.5) ? 1 : -1), beat: 0, open: 1, tip: 1, folded: false, darts: false, folds: 0, dry: 1, size: 1, count: n, lead: 0.85, gold: 0, trail: null, d: 0,
        pull: 5.5, damp: 2.6, top: 330, shy: true, still: 0, burning: 0, quiet: 0, blossom: null, step: 0, aim: null, boss: null, out: 0, swallowed: 0,
    };
    swarm_run.broods.push(out);
    return out;
}

// A swarm goes over to another mode (swarm_modes)
function swarm_mode(b, mode)
{
    b.mode = mode;
    b.t = 0;
    swarm_modes[mode].start(b);
}

// Its width follows what the mode asks for, by how many are left
function swarm_spread(b, k, dt, quick = 2.6)
{
    const want = Math.max(46, k*Math.sqrt(b.n));
    b.wide += (want - b.wide)*Math.min(1, dt*quick);
}

// Its middle flies at a place, turning as it can, and keeps to the board
function swarm_go(b, p, speed, dt, quick = 2.4)
{
    const pace = speed*arcade_mode_pick(swarm_paces);
    const d = Math.max(1, distance(b, p));
    const k = Math.min(1, dt*quick);
    const slow = Math.min(1, d/90);
    b.vx += ((p.x - b.x)/d*pace*slow - b.vx)*k;
    b.vy += ((p.y - b.y)/d*pace*slow - b.vy)*k;
    b.x = clamp(b.x + b.vx*dt, 220, world.w - 220);
    b.y = clamp(b.y + b.vy*dt, 220, world.h - 220);
    if (Math.hypot(b.vx, b.vy) > 40) {
        b.a = turn_toward(b.a, Math.atan2(b.vy, b.vx), 2.2*dt);
    }
}

// The ripe blossom a swarm goes to next: near it and near you, and no other's; null when none is ripe
function swarm_blossom_for(b)
{
    const taken = swarm_run.broods.filter(v => v !== b).map(v => v.blossom);
    const ripe = swarm_run.blossoms.filter(v => (v.ripe >= 1) && !v.lit && !taken.includes(v));
    ripe.sort((v, vv) => distance(v, b) + distance(v, player)*0.8 - distance(vv, b) - distance(vv, player)*0.8);
    return ripe[0] || null;
}

// What a swarm does, by mode: `start` as it begins, `update` each frame, which names the next mode when it is done
const swarm_modes = {
    // thin and on its way: round about you until it strikes; to a blossom while you are far from its hive
    roam: {
        start: function (b) {
            const guards = !b.hive || b.hive.gone || (distance(b.hive, player) < swarm_guards);
            Object.assign(b, {shape: 'cloud', pull: 5, damp: 2.6, top: 330, shy: true, left: rand(1.6, 2.6) + ((b.dewy > 0) ? 1 : 0), blossom: guards ? null : swarm_blossom_for(b)});
        },
        update: function (b, dt) {
            swarm_spread(b, swarm_wide.roam, dt);
            const a = Math.atan2(b.y - player.y, b.x - player.x) + 0.7;
            swarm_go(b, b.blossom || {x: player.x + Math.cos(a)*400, y: player.y + Math.sin(a)*330}, swarm_speeds.roam, dt);
            if (b.blossom && (b.blossom.ripe < 1)) {
                b.blossom = null;
            }
            if (b.blossom) {
                return ((b.t > 0.9) && (distance(b, b.blossom) < 80)) ? 'feed' : null;
            }
            return (b.t > b.left) ? 'gather' : null;
        },
    },
    // bunched up on a blossom, which it eats bare
    feed: {
        start: function (b) {
            Object.assign(b, {shape: 'cloud', pull: 9, damp: 3.2, top: 300, shy: false, left: swarm_feed_time});
            sfx('swarm_feed', 0.9, b);
        },
        update: function (b, dt) {
            const v = b.blossom;
            if (!v || v.lit || (v.ripe < 0)) {
                return 'roam';
            }
            swarm_spread(b, swarm_wide.feed, dt, 3.4);
            swarm_go(b, v, swarm_speeds.roam, dt, 4);
            if (b.t < b.left) {
                return null;
            }
            v.ripe = 0;
            b.blossom = null;
            return 'roam';
        },
    },
    // it gathers in a ball by you and turns its point at you: then it strikes
    gather: {
        start: function (b) {
            Object.assign(b, {shape: 'cloud', pull: 9, damp: 3, top: 460, shy: false, left: arcade_mode_pick(swarm_gather_time), aim: null, side: Math.atan2(b.y - player.y, b.x - player.x)});
            sfx('swarm_screech', 1, swarm_heard(b));
        },
        update: function (b, dt) {
            swarm_spread(b, swarm_wide.gather, dt, 3.6);
            swarm_go(b, {x: player.x + Math.cos(b.side)*430, y: player.y + Math.sin(b.side)*380}, swarm_speeds.gather, dt, 4);
            if (!b.aim && (b.t > b.left - swarm_gather_fixed)) {
                b.aim = Math.atan2(player.y + player.vy*0.35 - b.y, player.x + player.vx*0.35 - b.x);
            }
            return (b.t > b.left) ? 'dive' : null;
        },
    },
    // it strikes: a stream through where you were, and past it
    dive: {
        start: function (b) {
            const speed = swarm_speeds.dive*arcade_mode_pick(swarm_paces);
            b.a = b.aim ?? Math.atan2(player.y - b.y, player.x - b.x);
            Object.assign(b, {shape: 'dive', pull: 10, damp: 3.4, top: 680, shy: false, wide: 34, vx: Math.cos(b.a)*speed, vy: Math.sin(b.a)*speed, left: (distance(b, player) + 480)/speed});
            swarm_order(b, v => -((v.x - b.x)*Math.cos(b.a) + (v.y - b.y)*Math.sin(b.a)));
            sfx('swarm_dive', 1, b);
        },
        update: function (b, dt) {
            b.long += (swarm_long.dive*b.n - b.long)*Math.min(1, dt*3);
            b.x = clamp(b.x + b.vx*dt, 160, world.w - 160);
            b.y = clamp(b.y + b.vy*dt, 160, world.h - 160);
            return (b.t > b.left) ? 'roam' : null;
        },
    },
    // a snake hunts you: its head turns after you, passes and comes round again, and its body bunches up as it goes
    snake: {
        start: function (b) {
            const {x, y} = b;
            Object.assign(b, {shape: 'snake', pull: 11, damp: 3.6, top: 620, shy: false, wide: 27, left: 0, away: null});
            b.a = Math.atan2(player.y - y, player.x - x);
            b.trail = rails_trail();
            // (so much of it lies behind where it starts)
            for (let d = 60; d > 0; d -= rails_trail_step) {
                b.trail.x.push(x - Math.cos(b.a)*d);
                b.trail.y.push(y - Math.sin(b.a)*d);
            }
            b.d = 60;
            swarm_order(b, v => v.wait*1000 + distance(v, b));
        },
        update: function (b, dt) {
            b.long = swarm_long.snake*b.n;
            b.beat = 0.52 + 0.44*Math.sin(b.t*1.15 - 1.2);
            b.left -= dt;
            const near = distance(b, player);
            if (b.away && ((b.left < 0) || (distance(b, b.away) < 120))) {
                b.away = null;
            }
            else if (!b.away && (near < 80)) {
                // past you, and round again
                b.left = 1.8;
                const a = b.a + rand(-0.5, 0.5);
                b.away = {x: clamp(b.x + Math.cos(a)*620, swarm_middle.x - swarm_board[0], swarm_middle.x + swarm_board[0]), y: clamp(b.y + Math.sin(a)*620, swarm_middle.y - swarm_board[1], swarm_middle.y + swarm_board[1])};
            }
            const goal = b.away || player;
            const speed = swarm_speeds.snake*arcade_mode_pick(swarm_paces);
            b.a = turn_toward(b.a, Math.atan2(goal.y - b.y, goal.x - b.x) + 0.35*Math.sin(b.t*3.1), 2.1*dt);
            b.x = clamp(b.x + Math.cos(b.a)*speed*dt, 120, world.w - 120);
            b.y = clamp(b.y + Math.sin(b.a)*speed*dt, 120, world.h - 120);
            b.d += speed*dt;
            const last = b.trail.x.length - 1;
            if (Math.hypot(b.x - b.trail.x[last], b.y - b.trail.y[last]) >= rails_trail_step) {
                b.trail.x.push(b.x);
                b.trail.y.push(b.y);
            }
            b.d = (b.trail.x.length - 1)*rails_trail_step;
            return null;
        },
    },
    // it spreads out round you
    form: {
        start: function (b) {
            Object.assign(b, {shape: 'ring', pull: 8, damp: 3.2, top: 620, shy: false, wide: 13, radius: swarm_ring.wide[0]});
            b.x += (player.x - b.x)*0.5;
            b.y += (player.y - b.y)*0.5;
            swarm_order(b, v => ((Math.atan2(v.y - player.y, v.x - player.x)/(Math.PI*2) - b.age*b.spin) % 1 + 1) % 1);
            sfx('swarm_screech', 0.8, swarm_heard(b));
        },
        update: function (b, dt) {
            swarm_go(b, player, swarm_speeds.ring, dt, 6);
            return (b.t > swarm_ring.form) ? 'close' : null;
        },
    },
    // a ring round you comes in, from one stop to the next, and in the end on you; out of it, it has to form again
    close: {
        start: function (b) {
            b.step = 0;
            b.left = arcade_mode_pick(swarm_ring.wait);
        },
        update: function (b, dt) {
            swarm_go(b, player, swarm_speeds.ring, dt, 6);
            b.radius += (swarm_ring.wide[b.step] - b.radius)*Math.min(1, dt*(3/swarm_ring.step));
            b.wide = 13 + b.step*2;
            if (distance(b, player) > b.radius + 130) {
                return 'loose';
            }
            b.left -= dt;
            if (b.left > 0) {
                return null;
            }
            b.step++;
            if (b.step >= swarm_ring.wide.length) {
                return 'loose';
            }
            b.left = arcade_mode_pick(swarm_ring.wait) + swarm_ring.step;
            sfx('swarm_step', 0.9, null, undefined, 1 + b.step*0.09);
            return null;
        },
    },
    // a ring broken up: a cloud for a moment
    loose: {
        start: function (b) {
            Object.assign(b, {shape: 'cloud', pull: 5, damp: 2.6, top: 360, shy: true, wide: 160});
        },
        update: function (b, dt) {
            swarm_spread(b, swarm_wide.roam, dt);
            const a = Math.atan2(b.y - player.y, b.x - player.x) + 0.5;
            swarm_go(b, {x: player.x + Math.cos(a)*380, y: player.y + Math.sin(a)*320}, swarm_speeds.roam, dt);
            return (b.t > 2.4) ? 'form' : null;
        },
    },
    // the great moth flies by the beats of its wings: open it glides and turns to you; it folds them, stays for a moment,
    // and darts at you and past
    moth: {
        start: function (b) {
            Object.assign(b, {shape: 'moth', pull: 70, damp: 13, lead: 1, top: 1500, shy: false, folded: false, darts: false, left: arcade_mode_pick(swarm_moth.beat)*(1 - swarm_moth.folded)});
            swarm_order(b, v => v.wait*1000 + distance(v, b));
        },
        update: function (b, dt) {
            const {folded, stays, dart: [k, least, most], turn, wet} = swarm_moth;
            const beat = arcade_mode_pick(swarm_moth.beat);
            b.left -= dt;
            if (b.left <= 0) {
                b.folded = !b.folded;
                b.darts = b.folded;
                b.left = beat*(b.folded ? folded : 1 - folded);
                if (b.folded) {
                    b.folds++;
                    sfx('swarm_wing', 1, swarm_heard(b));
                }
                else if (b.dewy && (b.folds >= wet)) {
                    b.dewy = 0;
                    show_answer('ITS WINGS ARE DRY', 'IT GLOWS AS IT FOLDS THEM: LIGHT IT THEN', 4);
                }
            }
            b.dry += ((b.dewy ? 0 : 1) - b.dry)*Math.min(1, dt*4);
            if (b.darts && (b.left < beat*folded - stays)) {
                b.darts = false;
                const speed = clamp(distance(b, player)*k, least, most);
                Object.assign(b, {vx: Math.cos(b.a)*speed, vy: Math.sin(b.a)*speed});
                sfx('swarm_dive', 0.9, b, undefined, 0.8);
            }
            if (!b.folded || b.darts) {
                b.a = turn_toward(b.a, Math.atan2(player.y - b.y, player.x - b.x), turn*dt);
                b.vx += Math.cos(b.a)*170*dt;
                b.vy += Math.sin(b.a)*170*dt;
            }
            const drag = Math.exp(-dt*((b.folded && !b.darts) ? 1.1 : 2.4));
            b.vx *= drag;
            b.vy *= drag;
            b.x = clamp(b.x + b.vx*dt, 330, world.w - 330);
            b.y = clamp(b.y + b.vy*dt, 330, world.h - 330);
            swarm_wings(b, b.folded ? 0 : 1, dt, b.folded ? 6 : 3.6);
            return null;
        },
    },
    // while a fire runs through it it keeps its shape and stops where it was lit, so what flew over its hive burns there; the
    // moth, lit as it glowed, folds up in it, so all that glowed burns; then what is left flees
    hold: {
        start: function (b) {
            Object.assign(b, {shy: false, quiet: 0, folded: swarm_run.groups.some(v => v.gold && (v.all[0].brood === b)), darts: false});
        },
        update: function (b, dt) {
            const drag = Math.exp(-5*dt);
            b.vx *= drag;
            b.vy *= drag;
            if (b.shape !== 'snake') {
                b.x += b.vx*dt;
                b.y += b.vy*dt;
            }
            if ((b.shape === 'moth') && b.folded) {
                swarm_wings(b, 0, dt, 6);
            }
            b.quiet = b.burning ? 0 : b.quiet + dt;
            return (b.quiet > 0.25) ? 'flee' : null;
        },
    },
    flee: {
        start: function (b) {
            let x = 0;
            let y = 0;
            const mine = swarm_run.bugs.filter(v => v.brood === b);
            for (const v of mine) {
                x += v.x/mine.length;
                y += v.y/mine.length;
            }
            Object.assign(b, {shape: 'cloud', pull: 5, damp: 2.4, top: 420, shy: true, left: 1.9}, mine.length ? {x, y, wide: 90} : {});
        },
        update: function (b, dt) {
            swarm_spread(b, swarm_wide.flee, dt, 3);
            const a = Math.atan2(b.y - player.y, b.x - player.x);
            swarm_go(b, {x: clamp(player.x + Math.cos(a)*700, swarm_middle.x - swarm_board[0], swarm_middle.x + swarm_board[0]), y: clamp(player.y + Math.sin(a)*520, swarm_middle.y - swarm_board[1], swarm_middle.y + swarm_board[1])}, swarm_speeds.flee, dt);
            if (b.t < b.left) {
                return null;
            }
            return (swarm_home_of(b) && (b.n < b.n0*swarm_home.share)) ? 'home' : swarm_ways[b.way].first;
        },
    },
    // what is left of it rushes home, and into its hive one after another
    home: {
        start: function (b) {
            Object.assign(b, {shape: 'cloud', pull: 11, damp: 3.4, top: 560, shy: false, swallowed: 0});
        },
        update: function (b, dt) {
            const home = swarm_home_of(b);
            if (!home) {
                return 'roam';
            }
            b.wide += (64 - b.wide)*Math.min(1, dt*4);
            swarm_go(b, home, swarm_speeds.gather*1.3, dt, 6);
            if (distance(b, home) < 90) {
                swarm_home_swallow(b, home, dt);
            }
            return null;
        },
    },
    // the flagship's shell: round it, for a while; then it goes out to hunt (swarm_beetle)
    shell: {
        start: function (b) {
            Object.assign(b, {shape: 'shell', pull: 13, damp: 4, top: 700, shy: false, spin: 0.16*Math.sign(b.spin), radius: b.boss.r + 46});
            swarm_order(b, v => Math.atan2(v.y - b.y, v.x - b.x));
        },
        update: function (b) {
            b.x = b.boss.x;
            b.y = b.boss.y;
            return (b.t > swarm_beetle.stays) ? swarm_ways[b.way].first : null;
        },
    },
    // two jaws before you, open; they come at you and shut
    gape: {
        start: function (b) {
            Object.assign(b, {shape: 'jaws', pull: 10, damp: 3.6, top: 700, shy: false, wide: 17, long: 90 + b.n*1.7, open: 1, left: 1.6, side: Math.atan2(b.y - player.y, b.x - player.x)});
            swarm_order(b, v => distance(v, b));
            sfx('swarm_screech', 1, swarm_heard(b));
        },
        update: function (b, dt) {
            swarm_go(b, {x: player.x + Math.cos(b.side)*(b.long*0.75 + 120), y: player.y + Math.sin(b.side)*(b.long*0.75 + 120)}, swarm_speeds.gather, dt, 5);
            b.a = turn_toward(b.a, Math.atan2(player.y - b.y, player.x - b.x), 3.4*dt);
            return (b.t > b.left) ? 'bite' : null;
        },
    },
    bite: {
        start: function (b) {
            const speed = swarm_speeds.dive*0.8*arcade_mode_pick(swarm_paces);
            Object.assign(b, {vx: Math.cos(b.a)*speed, vy: Math.sin(b.a)*speed, left: 1.5});
            sfx('swarm_dive', 1, b);
        },
        update: function (b, dt) {
            b.open = Math.max(0, b.open - dt/0.75);
            const drag = (b.t > 0.6) ? Math.exp(-3*dt) : 1;
            b.vx *= drag;
            b.vy *= drag;
            b.x += b.vx*dt;
            b.y += b.vy*dt;
            return (b.t > b.left) ? 'gape' : null;
        },
    },
};

// The moth's wings go toward so far open (0 folded, 1 wide), this quickly, their tips after them; what is left of it is a
// smaller one
function swarm_wings(b, open, dt, quick)
{
    b.open += (open - b.open)*Math.min(1, dt*quick);
    b.tip += (b.open - b.tip)*Math.min(1, dt*10);
    b.size += (clamp(Math.sqrt(b.n/b.n0), 0.6, 1) - b.size)*Math.min(1, dt*2);
}

// Where a swarm came from: its hive, or the Beetle; null once that is gone
function swarm_home_of(b)
{
    if (b.boss) {
        return (b.boss.hp > 0) ? b.boss : null;
    }
    return (b.hive && !b.hive.gone) ? b.hive : null;
}

// Those of it that are over its hive go in, one after another
function swarm_home_swallow(b, home, dt)
{
    const s = swarm_run;
    b.swallowed += b.n0*swarm_home.share/swarm_home.takes*dt;
    const due = Math.floor(b.swallowed);
    if (!due) {
        return;
    }
    const near = s.bugs.filter(v => (v.brood === b) && !v.fired && (distance(v, home) < home.r + swarm_home.r)).slice(0, due);
    b.swallowed -= due;
    for (const v of near) {
        v.gone = true;
        b.n--;
    }
    if (near.length) {
        s.bugs = s.bugs.filter(v => !v.gone);
    }
}

// Each frame of the world after its first (arcade_update)
function swarm_update(dt)
{
    const s = swarm_run;
    if (!s.stage) {
        return;
    }
    s.t += dt;
    swarm_hives_update(dt);
    swarm_moth_update();
    swarm_waves_update();
    swarm_wardens_update();
    for (const b of s.broods.slice()) {
        b.t += dt;
        b.still = Math.max(0, b.still - dt);
        b.dewy = Math.max(0, b.dewy - dt);
        if (b.burning && (b.mode !== 'hold') && (b.mode !== 'shell')) {
            swarm_mode(b, 'hold');
        }
        const next = b.still ? null : swarm_modes[b.mode].update(b, dt);
        b.out = (b.mode === 'shell') ? 0 : b.out + dt;
        if (b.boss && (b.boss.hp > 0) && (b.out > swarm_beetle.hunting) && !b.burning && ['snake', 'loose', 'close', 'gape'].includes(b.mode)) {
            // the hunt is over: home to the Beetle
            swarm_mode(b, 'shell');
        }
        else if (next) {
            swarm_mode(b, next);
        }
        swarm_brood_end(b);
    }
    swarm_fly(dt);
    swarm_sort();
    swarm_blossoms_update(dt);
    swarm_flame_update();
    swarm_fire_update(dt);
    swarm_look_update(dt);
    swarm_sting_update(dt);
    swarm_raiders_update(dt);
    swarm_teach_update();
    swarm_stage_update(dt);
    s.fires = s.fires.filter(v => (v.over === Infinity) || (s.t - v.over < 2.2));
}

// A swarm with hardly any left is none, nor is one whose hive has been gone for a moment, or little of the moth: they fly
// to another that is about, or burn out one by one
function swarm_brood_end(b)
{
    const s = swarm_run;
    if (!b.n) {
        swarm_brood_off(b);
        return;
    }
    const homeless = (b.way === 'moth') ? (b.n < b.n0*swarm_moth.least) : !swarm_home_of(b) && (b.boss || (s.t - b.hive.gone_at > 1.2));
    if (b.burning || (!homeless && (b.n > swarm_least)) || (b.mode === 'hold') || s.bugs.some(v => (v.brood === b) && ((v.wait > 0) || (v.lit > 0)))) {
        return;
    }
    const other = b.boss ? null : s.broods.find(v => (v !== b) && (v.n > swarm_least) && swarm_home_of(v));
    for (const v of s.bugs) {
        if (v.brood !== b) {
            continue;
        }
        if (other) {
            v.brood = other;
            v.gx = NaN;
            other.n++;
        }
        else {
            v.wet = false;
            v.fired = true;
            v.lit = rand(0.15, 1.3);
            b.burning++;
        }
    }
    if (other) {
        b.n = 0;
        swarm_brood_off(b);
    }
}

// A swarm is gone: its hive breeds the next
function swarm_brood_off(b)
{
    const s = swarm_run;
    s.broods.splice(s.broods.indexOf(b), 1);
    if (b === s.moth?.b) {
        swarm_moth_gone(b);
    }
    if (b.hive?.brood === b) {
        b.hive.brood = null;
        b.hive.next_at = s.t + swarm_hive.breeds;
    }
}

// Whether a thornling can be lit now: not in the mist, fresh out of a hive, or as the Beetle's shell
function swarm_burns(v)
{
    return !v.fired && !v.wet && !(v.wait > 0) && !(v.brood.dewy > 0) && (v.brood.mode !== 'shell');
}

// The fire that burns now, or has only just burnt; else a new one at x, y
function swarm_fire_now(x, y)
{
    const s = swarm_run;
    let out = s.fires[s.fires.length - 1];
    if (!out || ((out.over < Infinity) && (s.t - out.over >= swarm_fire_gap))) {
        out = {n: 0, burning: 0, x, y, top: y, at: s.t, over: Infinity, points: 0, pay: 0, notes: 0, slowed: false};
        s.fires.push(out);
    }
    out.over = Infinity;
    return out;
}

// A thornling catches fire
function swarm_catch(v, fire)
{
    v.fired = true;
    v.lit = (swarm_burn[0] + Math.random()*swarm_burn[1])/(1 + fire.n/swarm_burn_half);
    v.fire = fire;
    v.brood.burning++;
    fire.burning++;
}

// Everything that burns within r of a point catches fire; how many thornlings did
function swarm_spark(x, y, r)
{
    let n = 0;
    let fire = null;
    function each(v) {
        if (!swarm_burns(v)) {
            return;
        }
        fire = fire || swarm_fire_now(x, y);
        swarm_catch(v, fire);
        n++;
    }
    // (swarm_near looks in the cells round a point: a wide reach is taken in parts)
    if (r <= swarm_cell*2) {
        swarm_near(x, y, r, each);
    }
    else {
        for (const v of swarm_run.bugs) {
            if ((v.x - x)*(v.x - x) + (v.y - y)*(v.y - y) < r*r) {
                each(v);
            }
        }
    }
    for (const v of swarm_run.blossoms) {
        if ((v.ripe >= 1) && !v.lit && (distance(v, {x, y}) < Math.min(r, 90) + swarm_blossom.r*0.7)) {
            v.lit = 0.12;
            v.fire = fire;
        }
    }
    return n;
}

// The flame of your turbo: along your way since the last frame, and behind you for a moment
function swarm_flame_update()
{
    const s = swarm_run;
    s.flame = s.flame.filter(v => s.t - v.at < swarm_flame_time);
    const from = s.flown;
    s.flown = {x: player.x, y: player.y};
    if (player.turbo_active && from) {
        const steps = Math.max(1, Math.ceil(distance(from, player)/24));
        let n = 0;
        for (let i = 1; i <= steps; ++i) {
            const x = from.x + (player.x - from.x)*i/steps;
            const y = from.y + (player.y - from.y)*i/steps;
            n += swarm_spark(x, y, swarm_flame_reach);
            s.flame.push({x, y, at: s.t});
        }
        if (n) {
            sfx('swarm_light', 0.9, player);
        }
    }
    for (const v of s.flame) {
        if (s.t - v.at > 0.05) {
            swarm_spark(v.x, v.y, swarm_flame_behind);
        }
    }
}

// The lit ones burst, and light those near them; a fire with none left burning is over
function swarm_fire_update(dt)
{
    const s = swarm_run;
    const slow = (stasis_time > 0) ? stasis_scale_slow : 1;
    const burst = [];
    for (const v of s.bugs) {
        if (!(v.lit > 0) || (v.wait > 0)) {
            continue;
        }
        if (v.wet) {
            // the mist puts it out
            v.lit = 0;
            v.fired = false;
            v.brood.burning--;
            if (v.fire) {
                v.fire.burning--;
                v.fire = null;
            }
            continue;
        }
        v.lit -= dt*slow;
        if (v.lit <= 0) {
            burst.push(v);
        }
    }
    for (const v of burst) {
        swarm_burst_one(v);
    }
    if (burst.length) {
        s.bugs = s.bugs.filter(v => !v.gone);
    }
    for (const fire of s.fires) {
        if ((fire.over === Infinity) && (fire.burning <= 0)) {
            swarm_fire_over(fire);
        }
    }
}

// A thornling bursts: it lights those near it, and hurts a raider among them
function swarm_burst_one(v)
{
    const s = swarm_run;
    const {fire, brood} = v;
    v.gone = true;
    brood.n--;
    brood.burning--;
    s.burnt++;
    s.total++;
    swarm_burst_show(v);
    swarm_hives_burn(v);
    swarm_boss_burn(v);
    if (fire) {
        fire.burning--;
        fire.n++;
        fire.x += (v.x - fire.x)/fire.n;
        fire.y += (v.y - fire.y)/fire.n;
        fire.top = Math.min(fire.top, v.y);
        swarm_note(fire, v);
        swarm_spark_from(v, fire);
        shake = Math.max(shake, Math.min(13, 3 + fire.n*0.07));
        if ((fire.n > 45) && !fire.slowed) {
            fire.slowed = true;
            arcade.slowmo = Math.max(arcade.slowmo || 0, 0.55);
        }
    }
    const {reach, raider} = swarm_burst;
    for (const vv of enemies) {
        if ((vv.hp > 0) && (vv.type !== 'boss') && (distance(vv, v) < reach + vv.r)) {
            damage_enemy(vv, raider*(1 + arcade_level()*0.3));
        }
    }
}

// The fire goes on from one that burst
function swarm_spark_from(v, fire)
{
    swarm_near(v.x, v.y, swarm_reach, function (vv) {
        if (swarm_burns(vv)) {
            swarm_catch(vv, fire);
        }
    });
    for (const vv of swarm_run.blossoms) {
        if ((vv.ripe >= 1) && !vv.lit && (distance(vv, v) < swarm_blossom.r + 14)) {
            vv.lit = 0.12;
            vv.fire = fire;
        }
    }
}

// Each few bursts of a fire sound a note above the last
function swarm_note(fire, v)
{
    const s = swarm_run;
    if (fire.n >= fire.notes*swarm_note_every + 1) {
        const note = swarm_notes[Math.min(fire.notes, swarm_notes.length - 1)];
        fire.notes++;
        sfx('swarm_note', 0.75, null, undefined, Math.pow(2, note/12));
    }
    if (s.t - s.noted > 0.035) {
        s.noted = s.t;
        sfx('swarm_pop', 0.7, v, undefined, 0.85 + Math.random()*0.4);
    }
}

// A fire is over: its score, its salvage and what is said of it
function swarm_fire_over(fire)
{
    const s = swarm_run;
    const {n} = fire;
    const points = Math.round(n*(n - 1)*swarm_points);
    const pay = Math.round(n*n*swarm_pay*(1 + arcade_level()*0.1));
    // (one that flared up again had some of it already)
    score += points - fire.points;
    salvage += pay - fire.pay;
    play_log_earn('swarm', pay - fire.pay);
    Object.assign(fire, {over: s.t, points, pay});
    s.best = Math.max(s.best, n);
    if (n < (s.moth?.b?.n || 0)) {
        swarm_teach('moth', 'ITS WINGS WERE OPEN', 'LIGHT IT AS IT FOLDS THEM AND ALL OF IT BURNS');
    }
    if (n >= 45) {
        sfx('swarm_boom', Math.min(1.1, 0.7 + n*0.003), swarm_heard(fire));
        ring(fire.x, fire.y, swarm_colors.hot, 420, 0.6);
    }
    else if ((n > 0) && (n < 12) && s.bugs.length > 30) {
        swarm_teach('thin', 'TOO THIN: THE FIRE DIED OUT', 'LET IT BUNCH UP UNTIL IT GLOWS GOLD');
    }
}

// The blossoms: they ripen; a lit one goes up, and lights all round it
function swarm_blossoms_update(dt)
{
    const s = swarm_run;
    for (const v of s.blossoms) {
        if (!v.lit) {
            v.ripe = Math.min(1, v.ripe + dt/swarm_blossom.ripens);
            continue;
        }
        v.lit -= dt;
        if (v.lit > 0) {
            continue;
        }
        const {lights, blast, raider, you, push, loot: [pieces, value, more]} = swarm_blossom;
        v.lit = 0;
        v.ripe = 0;
        explode(v.x, v.y, 120, swarm_colors.hot, 0, 'blast', 12, 0.2);
        blast_add(v.x, v.y, blast, raider*(1 + arcade_level()*0.35), you*arcade_mode().blast, push, {cause: 'ship blast'});
        swarm_spark(v.x, v.y, lights);
        swarm_blossom_show(v);
        sfx('swarm_bloom', 1, v);
        for (let i = 0; i < pieces; ++i) {
            const a = v.a + i/pieces*Math.PI*2;
            drop_pickup(v.x + Math.cos(a)*50, v.y + Math.sin(a)*50, 'artifact', Math.round(value + more*arcade_level()));
        }
    }
}

// Your rings, and what else blows up: the pulse lights those close by, the push wave throws them before its front, an EMP
// has them hang still; any blast lights those in its fire
function swarm_waves_update()
{
    const s = swarm_run;
    for (const wave of pulse_waves) {
        if ((wave.kind === 'pulse') && (wave.previous < swarm_pulse_reach)) {
            swarm_spark(wave.x, wave.y, Math.min(wave.r, swarm_pulse_reach));
        }
        else if (wave.kind === 'emp') {
            for (const b of s.broods) {
                if (!wave.hit.has(b) && (distance(b, wave) < wave.r + b.wide)) {
                    wave.hit.add(b);
                    b.still = 3.2;
                }
            }
        }
        else if (wave.kind === 'push') {
            for (const v of s.bugs) {
                const d = distance(v, wave);
                if ((d < wave.r + 12) && (d > wave.previous - 30)) {
                    const k = 430*(1 - 0.5*d/wave.reach)/Math.max(1, d);
                    v.vx = (v.x - wave.x)*k;
                    v.vy = (v.y - wave.y)*k;
                }
            }
        }
    }
    for (const blast of arcade.blasts) {
        if (!blast.lit && (blast.t >= 0)) {
            blast.lit = true;
            swarm_spark(blast.x, blast.y, blast.reach*0.55);
        }
    }
}

// Who hangs together is looked at now and then; those of a large enough group glow gold
function swarm_look_update(dt)
{
    const s = swarm_run;
    s.look_left -= dt;
    if (s.look_left <= 0) {
        s.look_left = swarm_look_every;
        s.groups = swarm_groups();
        const [least, share] = swarm_gold_from;
        for (const v of s.hives) {
            v.over = 0;
        }
        for (const group of s.groups) {
            group.gold = (group.n >= Math.min(least, Math.max(8, share*group.all[0].brood.n))) && (group.n >= share*group.all[0].brood.n);
            if (group.gold) {
                swarm_group_over(group);
            }
        }
        for (const v of s.bugs) {
            v.golden = false;
        }
        for (const group of s.groups) {
            if (group.gold) {
                for (const v of group.all) {
                    v.golden = true;
                }
            }
        }
    }
    for (const v of s.bugs) {
        v.gold += ((v.golden ? 1 : 0) - v.gold)*Math.min(1, dt*9);
    }
    for (const v of s.hives) {
        v.gold += (Math.min(1, v.over/Math.max(1, v.hull)) - v.gold)*Math.min(1, dt*9);
    }
    for (const b of s.broods) {
        b.gold += ((s.groups.some(v => v.gold && (v.all[0].brood === b)) ? 1 : 0) - b.gold)*Math.min(1, dt*9);
    }
}

// How many of a group that glows fly over a hive now, which is what its fire would take of that; the hive is the one with
// the most of them, none with hardly any
function swarm_group_over(group)
{
    for (const hive of swarm_hives_up()) {
        const n = group.all.filter(v => distance(v, hive) < swarm_hive.reach).length;
        hive.over = Math.max(hive.over, n);
        if ((n > 5) && (n > group.over)) {
            group.over = n;
            group.hive = hive;
        }
    }
}

// Whether it is time to light a group that glows: its fire would take most of a hive, or all that is left of it
function swarm_group_ready(group)
{
    const {hive, over} = group;
    return !!hive && (over >= Math.min(hive.hull, hive.max*swarm_hive_good));
}

// Those that touch you sting, all of them at once, now and then; none while your turbo burns
function swarm_sting_update(dt)
{
    const s = swarm_run;
    const {reach, least, each, most, every} = swarm_sting;
    s.sting_left = Math.max(0, s.sting_left - dt);
    if (s.sting_left || player.turbo_active || s.over) {
        return;
    }
    let n = 0;
    swarm_near(player.x, player.y, player.r + reach, function (v) {
        if (!(v.lit > 0) && !v.gone && (v.brood.mode !== 'hold') && !(v.brood.still > 0)) {
            n++;
        }
    });
    if (n) {
        s.sting_left = every;
        sfx('swarm_sting', 0.9, player);
        damage_player(Math.min(most, least + each*n)*hull_max(), false, 'swarm');
        swarm_teach('sting', 'THEY STING', 'NOT WHILE YOUR TURBO BURNS');
    }
}

// A warden in a swarm's middle: a raider with a mist round it in which nothing burns
function swarm_warden_come(b)
{
    const v = arcade_squad_warp('tank', b.x, b.y, 0);
    Object.assign(v, {r: swarm_warden.r, armor: 0, shield: 0, max_shield: 0, unarmed: true, arcade_scaled: true, color: swarm_colors.mist, task: {part: 'warden', brood: b}});
    v.hp = v.max_hp = Math.max(1, Math.round(arcade_base_kit_damage()*swarm_warden.burn*arcade_mode().hull*arcade_card_k.raider_hull));
}

// Whose mist a thornling is in now
function swarm_wardens_update()
{
    const s = swarm_run;
    const all = enemies.filter(v => (v.hp > 0) && (v.task?.part === 'warden'));
    if (!all.length && !s.misty) {
        return;
    }
    s.misty = all.length > 0;
    for (const v of s.bugs) {
        v.wet = all.some(vv => distance(vv, v) < swarm_warden.mist);
    }
}

// A warden keeps to the middle of its swarm (arcade_role_steer), or of another once that is gone
function swarm_steer(v)
{
    const {task} = v;
    if (!swarm_run.broods.includes(task.brood)) {
        task.brood = swarm_run.broods[0] || null;
    }
    const b = task.brood;
    if (!b) {
        v.angle = Math.atan2(v.y - player.y, v.x - player.x);
        return 0.8;
    }
    let to = b;
    if (b.shape === 'snake') {
        to = rails_trail_at(b.trail, Math.max(0, b.d - b.long*0.4), {x: 0, y: 0, a: 0});
    }
    const far = distance(v, to);
    v.angle = turn_toward(v.angle, Math.atan2(to.y - v.y, to.x - v.x), 0.2);
    return Math.min(3.4, far/60);
}

function swarm_plate(v)
{
    return (v.task?.part === 'warden') ? 'MIST WARDEN' : null;
}

// What flying into the Beetle takes of your hull; into any other what it does everywhere
function swarm_ram_of(v)
{
    const [share, most] = swarm_ram;
    return (v.type === 'boss') ? Math.min(most, hull_max()*share) : null;
}

// So many raiders of a stage, at this step of the run
function swarm_raiders_of(table, stage)
{
    const n = arcade_mode_pick(table)[stage];
    return arcade_level() ? n + arcade_level() : Math.round(n*swarm_raiders_first);
}

// The raiders: few, out of nowhere, now and then
function swarm_raiders_update(dt)
{
    const s = swarm_run;
    s.raider_left -= dt;
    if ((s.raider_left > 0) || (s.raiders <= 0) || s.over || ((s.stage === swarm_stage_most) && !boss_duel_live())) {
        return;
    }
    const alive = enemies.filter(v => (v.hp > 0) && !v.task && (v.type !== 'boss')).length;
    const wanted = swarm_raiders_of(swarm_raiders, s.stage);
    if (alive >= wanted) {
        return;
    }
    s.raider_left = swarm_raider_gap;
    const size = Math.min(s.raiders, Math.max(2, Math.min(3, wanted - alive)));
    s.raiders -= size;
    arcade_squad_spawn(size);
}

// What the world says once, as it first matters: one in place of the other
function swarm_teach(key, title, line)
{
    const {taught} = swarm_run;
    if (!taught.has(key)) {
        taught.add(key);
        show_answer(title, line, 4);
    }
}

function swarm_teach_update()
{
    const s = swarm_run;
    if ((s.stage > 1) || s.fallen) {
        return;
    }
    if (s.groups.some(v => v.gold && swarm_group_ready(v))) {
        swarm_teach('now', 'NOW', touch_screen.matches ? 'TURBO THROUGH IT' : 'SHIFT · TURBO THROUGH IT');
    }
    else if (s.groups[0]?.gold && (distance(s.groups[0], player) < 900)) {
        swarm_teach('gold', 'IT GLOWS GOLD: ALL OF IT WOULD BURN', 'LET IT CLOSE IN OVER ITS HIVE');
    }
}

// The stage ends with the last thornling and the last hive
function swarm_stage_update(dt)
{
    const s = swarm_run;
    if (s.over) {
        s.over += dt;
        return;
    }
    const done = (s.stage < swarm_stage_most) ? (!swarm_hives_up().length && !s.bugs.length && (!s.moth || s.moth.b)) : boss_defeated && !s.bugs.length;
    if (!done || s.fires.some(v => v.over === Infinity)) {
        return;
    }
    s.over = 0.001;
    hostile = [];
    if (s.stage === swarm_stage_most) {
        return;
    }
    if (s.stage === swarm_stage_most - 1) {
        // a repair kit for the last of them
        drop_pickup(player.x + 90, player.y, 'medkit');
    }
    show_toast(s.moth ? 'THE GREAT MOTH IS BURNT' : `${s.burnt} THORNLINGS BURNT`, `THE LARGEST FIRE SO FAR: ${s.best} AT ONCE`, 3.5, 'income');
    sfx('upgrade');
}

// Whether the stage is over (arcade_update): nothing left of its swarms, and the breather after it
function swarm_wave_over()
{
    return swarm_run.over > swarm_breather;
}

// Whether the salvage comes to you from anywhere: after a stage (update_pickups)
function swarm_draws_in()
{
    return swarm_run.over > 0.5;
}

// Whether the streak waits: while a fire runs (streak_held)
function swarm_held()
{
    return swarm_run.fires.some(v => v.over === Infinity);
}

// Whether a fire says its own count, so the chain's is not shown (pulse_chain_update)
function swarm_counts()
{
    return swarm_run.fires.length > 0;
}

// Where a sound of this comes from: near enough to be heard, on its side
function swarm_heard(p)
{
    const d = distance(p, player);
    const k = Math.min(1, 520/Math.max(1, d));
    return {x: player.x + (p.x - player.x)*k, y: player.y + (p.y - player.y)*k};
}

// How far the stage has come, 0 to 1 (the HUD's bar): how much of its hives is burnt, and of the moth where one comes
function swarm_share()
{
    const {hives, moth} = swarm_run;
    const parts = hives.map(v => v.gone ? 1 : 1 - Math.max(v.hull/v.max, (v.left + (v.brood ? 1 : 0))/swarm_hive.broods));
    if (moth) {
        parts.push(moth.b ? 1 - moth.b.n/moth.b.n0 : 0);
    }
    return parts.length ? parts.reduce((sum, v) => sum + v)/parts.length : 0;
}

// What the card says
function swarm_card()
{
    const s = swarm_run;
    if (!s.stage) {
        return null;
    }
    if (s.over || (boss_defeated && (s.stage === swarm_stage_most))) {
        return {title: 'The valley is still', target: null, eta: 'salvage comes in'};
    }
    // the flagship's stage has its duel's own card
    if (s.stage === swarm_stage_most) {
        return boss_duel_card() || {title: 'The Thorn Beetle is coming', target: null, eta: ''};
    }
    return swarm_next();
}

// The next thing to do, its short text short enough for one line of the card: a warden in range; a swarm that glows, to
// turbo through, or to let close in while its hive is near and its fire would take little of that; else the hive to wait
// by, for its swarm to come at you there
function swarm_next()
{
    const s = swarm_run;
    const up = swarm_hives_up();
    const warden = enemies.filter(v => (v.hp > 0) && (v.task?.part === 'warden')).sort((v, vv) => distance(v, player) - distance(vv, player))[0];
    const count = `${s.hives.length - up.length}/${s.hives.length} hives`;
    if (warden) {
        return {title: 'Shoot the mist warden', target: warden, eta: count};
    }
    if (!up.length && s.moth) {
        return swarm_moth_card(s.moth);
    }
    // first the one a fire of which would take most of its hive, so the card says what the hive's ring shows
    const gold = s.groups.filter(v => v.gold && (distance(v, player) < 1600)).sort((v, vv) => vv.over - v.over);
    const ready = gold.find(swarm_group_ready);
    if (ready) {
        return {title: 'Turbo through it now', target: ready, eta: (ready.over >= ready.hive.hull) ? 'the hive too' : `hive ${swarm_hive_percent(ready)}`};
    }
    const hive = up.filter(v => v.awake).sort((v, vv) => distance(v, player) - distance(vv, player))[0] || up[0];
    const [group] = gold;
    if (group && hive && (distance(hive, player) < swarm_guards)) {
        // it comes at you, not at its hive: so you have to be there
        return {title: (distance(hive, player) < swarm_hive.reach) ? 'Let it close in' : 'Lead it to the hive', target: hive, eta: `hive ${group.hive ? swarm_hive_percent(group) : '0%'}`};
    }
    if (group) {
        return {title: 'Turbo through it now', target: group, eta: `${group.n} burn`};
    }
    if (hive) {
        return {title: 'Wait by the hive', target: hive, eta: count};
    }
    return {title: 'The last of them burn', target: null, eta: ''};
}

function swarm_moth_card({b, x, y})
{
    if (!b) {
        return {title: 'The ashes stir', target: {x, y}, eta: ''};
    }
    if (!b.n) {
        return {title: 'The last of them burn', target: null, eta: ''};
    }
    if (b.dewy) {
        return {title: 'Keep clear until it dries', target: b, eta: `${b.n} fly`};
    }
    return {title: 'Turbo as its wings fold', target: b, eta: (b.gold > 0.5) ? 'now' : `${b.n} fly`};
}

// What share of its hive a fire through a group would take now
function swarm_hive_percent({over, hive})
{
    return `${Math.round(Math.min(1, over/hive.max)*100)}%`;
}

function swarm_banner()
{
    return (arcade.task_kept?.stage > 1) ? false : {title: 'Light up the swarm', line: 'Turbo through it when it glows gold · light it over its hive'};
}

function swarm_marks(add)
{
    const s = swarm_run;
    for (const b of s.broods) {
        if (b.n && (b.mode !== 'shell')) {
            add('danger', b, 'raider', swarm_colors[b.tint], (b.way === 'moth') ? 'MOTH' : 'SWARM');
        }
    }
    for (const v of swarm_hives_up()) {
        add('danger', v, 'objective', swarm_colors.ripe, 'HIVE', {small: !v.awake});
    }
}

// What the world pays as it is cleared, in score, and its words for the cleared screen
function swarm_cleared()
{
    const s = swarm_run;
    const points = s.total*swarm_points_end;
    return {points, line: `${s.fallen} ${(s.fallen === 1) ? 'hive' : 'hives'} and ${ui_number(s.total)} thornlings burnt, ${s.best} at once${points ? ` +${ui_number(points)}` : ''}`};
}

// The world's third mark for its rank: a fire that takes a whole swarm and more
function swarm_rank_mark()
{
    const {best: most} = swarm_run;
    const aim = 110 + arcade_level()*8;
    return {label: 'Most in one fire', value: most, ok: most >= aim, aim: `aim ${aim} or more`};
}

// The flagship comes where you see it
function swarm_fit(v)
{
    if (v.type !== 'boss') {
        return;
    }
    Object.assign(v, {x: swarm_middle.x + 420, y: swarm_middle.y, angle: Math.PI});
    explode(v.x, v.y, 120, swarm_colors.green, 0, 'warp');
}

// The Beetle while it is in the world, else null
function swarm_boss()
{
    return (swarm_run.stage === swarm_stage_most) ? enemies.find(v => (v.type === 'boss') && (v.hp > 0)) || null : null;
}

// Out of the Beetle comes a swarm: its shell at first, then it goes out to hunt, each in the way that is next
function swarm_boss_breeds(v, s, d)
{
    const half = (s.phase > 1) ? 1 : 0;
    const ways = swarm_beetle.ways[half];
    const b = swarm_brood_new(ways[d.turn % ways.length], v.x, v.y, swarm_count(swarm_beetle.n[half]), (d.turn % 2) ? 'violet' : 'green');
    d.turn++;
    b.boss = v;
    swarm_brood_come(b, 1.2, 240);
    swarm_mode(b, 'shell');
    ring(v.x, v.y, swarm_colors[b.tint], 280, 0.7);
    return b;
}

// A burst of its own swarm beside the Beetle burns it: with enough of them it is struck, and stands open
function swarm_boss_burn(v)
{
    const boss = swarm_boss();
    const s = boss && boss_states.get(boss);
    if (!s?.duel || (v.brood.boss !== boss) || (distance(v, boss) > boss.r + swarm_beetle.reach)) {
        return;
    }
    const d = s.duel;
    d.burnt++;
    d.burnt_at = swarm_run.t;
    d.most = Math.max(d.most, v.brood.n0);
}

// It has burnt enough beside it: a share of its hull goes, and it stands open
function swarm_boss_struck(v, s, d)
{
    const {share: [least, more, most], open} = swarm_beetle;
    swarm_run.striking = true;
    damage_enemy(v, v.max_hp*Math.min(most, least + d.burnt*more)/Math.max(0.1, 1 - (v.armor || 0)));
    swarm_run.striking = false;
    d.burnt = 0;
    d.most = 0;
    if (v.hp > 0) {
        boss_expose(v, s, open);
        shake = Math.max(shake, 14);
        explode(v.x, v.y, 150, swarm_colors.hot, 0, 'blast', 12, 0.2);
    }
}

// The Beetle's fight here (boss_duels.js's kinds): a hive that flies. No gun goes through its wings while they are shut,
// and no blast; a fire of its own swarm beside it does, and has it stand open to your guns for a while. Its swarm is its
// shell, goes out to hunt you and comes home; in its second half two do
boss_duel_kinds.swarm = {
    start: function (v, s, d) {
        Object.assign(d, {turn: 0, next: swarm_hive.told, told: false, lift: 0, wing: 0, burnt: 0, burnt_at: 0, most: 0, kit: true, a: Math.random()*Math.PI*2});
    },
    frame: function (v, s, d, dt) {
        const {broods, t} = swarm_run;
        v.portal_cd = 1;
        d.lift -= dt;
        d.wing += (((s.exposed > 0.25) ? 1 : (d.lift > 0) ? 0.3 : 0) - d.wing)*Math.min(1, dt*11);
        // half way through, a repair kit breaks out of it
        if (d.kit && (s.phase > 1)) {
            d.kit = false;
            drop_pickup(v.x, v.y, 'medkit');
        }
        // struck once the fire beside it has burnt down, so it counts whole
        if (d.burnt && (t - d.burnt_at > 0.45)) {
            if (d.burnt >= d.most*swarm_beetle.needs) {
                swarm_boss_struck(v, s, d);
            }
            else {
                swarm_teach('beside', 'TOO FEW BURNT BESIDE IT', 'LIGHT ITS SWARM WHERE THE BEETLE IS');
                Object.assign(d, {burnt: 0, most: 0});
            }
        }
        if (s.exposed > 0) {
            s.attack = null;
            s.gap = Math.max(s.gap, 1.2);
            d.next = swarm_beetle.breeds;
            d.told = false;
            return;
        }
        if (broods.filter(vv => vv.boss === v).length >= swarm_beetle.out[(s.phase > 1) ? 1 : 0]) {
            return;
        }
        d.next -= dt;
        if (!d.told && (d.next <= swarm_hive.told)) {
            d.told = true;
            d.lift = d.next + 1;
            sfx('swarm_hatch', 1, swarm_heard(v));
        }
        if (d.next <= 0) {
            d.next = swarm_beetle.breeds;
            d.told = false;
            swarm_boss_breeds(v, s, d);
        }
    },
    // it crawls round the middle, its bow after you; open it hangs where it is
    move: function (v, s, d, dt) {
        if (s.exposed <= 0) {
            d.a += dt*0.12;
            const x = swarm_middle.x + Math.cos(d.a)*430;
            const y = swarm_middle.y + Math.sin(d.a)*330;
            const far = Math.max(1, Math.hypot(x - v.x, y - v.y));
            const step = Math.min(far, swarm_beetle.speed*((s.phase > 1) ? 1.3 : 1)*dt);
            v.x += (x - v.x)/far*step;
            v.y += (y - v.y)/far*step;
            v.angle = turn_toward(v.angle, Math.atan2(player.y - v.y, player.x - v.x), 0.7*dt);
        }
        return true;
    },
    // (a fire's own share of its hull comes past this: swarm_boss_struck). Open it takes the guns' hits as they are, not
    // more: the fires are what brings it down
    factor: function (v, s) {
        return (swarm_run.striking || (s.exposed > 0)) ? 1 : 0;
    },
    open: function (v, s) {
        return s.exposed > 0;
    },
    draw: swarm_boss_draw,
    over: swarm_boss_over,
    above: swarm_boss_above,
    card: function (v, s) {
        if (s.exposed > 0) {
            return {title: 'Fire: it stands open', line: 'It shuts again soon', target: v, eta: `open ${s.exposed.toFixed(1)} s`};
        }
        const line = 'No gun opens it, its own swarm does';
        const near = swarm_run.groups.find(vv => vv.gold && swarm_reaches_boss(vv, v));
        if (near) {
            return {title: 'Turbo through it now', line, target: near, eta: 'the Beetle too', marked: true};
        }
        if (swarm_run.broods.some(vv => (vv.boss === v) && (vv.mode !== 'shell'))) {
            return {title: 'Burn them beside it', line, target: v, eta: 'keep near it'};
        }
        return {title: 'Wait by the Beetle', line, target: v, eta: 'its swarm comes'};
    },
    // (flown by swarm_pilot.js)
    pilot: function () {
        return null;
    },
};

// Whether a fire through this group would burn the Beetle: enough of it beside its hull
function swarm_reaches_boss(group, v)
{
    const n = group.all.filter(vv => distance(vv, v) < v.r + swarm_beetle.reach).length;
    return n >= group.all[0].brood.n0*swarm_beetle.needs;
}
