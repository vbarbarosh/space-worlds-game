// Eclipse, "steal the sun back": the last world of a run is a game of light and shadow. The Void Armada has broken the
// sun. Its pieces burn in their search lamps, and at first you hide from those; each piece you take back makes the
// light you carry reach further, and the dark is full of shades that burn in it. They gather round its rim, hide behind
// the stones as it falls on them, and leap at you. Space lets it flare: whoever it falls on burns, and one that burns
// lights up those beside him. Here: the light you carry, the shades, the count, the stages. The lamps and the shrouds:
// arcade_sun_lamps.js; the great glass and the Eye: arcade_sun_eye.js; where light falls: arcade_sun_light.js; how all
// of it looks: arcade_sun_draw.js.

const sun_run = {
    // (moved: whether you have steered yet; before that nobody sees you)
    stage: 0, from: 1, t: 0, began: 0, moved: false,
    // the light you carry: the pieces of the sun in it; how much of it is there now (0 to 1: a flare spends it); how
    // much of it the Eye's gaze puts out (0 to 1); how far it reaches (m); what it falls on this frame (sun_light_make)
    pieces: 0, glow: 1, dark: 0, reach: 0, light: null,
    // a flare: s since it began, below 0 for none; how far its front has come, and goes (m); whether it cost nothing
    flare: -1, front: 0, front_to: 0, free: false,
    // the stones, and all that stops light: the stones, the shrouds, the Nights, the Eye
    stones: [], blocks: [],
    // what is in the dark, and what burns now; the embers that fly to you; the shades by the cell they are in
    shades: [], flashes: [], embers: [], near: new Map(),
    // the lamps with a piece of the sun in each; pieces that lie about or fly to you; the shrouds
    lamps: [], shards: [], shrouds: [],
    // the second stage's crowds: which one is here, and s to the next; the column that marches round
    act: 0, act_left: 0, column: null,
    // the glass over the Crown and the ray it throws; the Nights; the Eye; you as the sun; the dawn
    glass: null, nights: [], eye: null, sun: null, dawn: null,
    // how many a flare would light now, and of how many near you; until when the card calls for one (s)
    would: 0, about: 0, would_left: 0, called: 0,
    // s to the next leap
    leap_left: 0,
    // a chain: all that one light set off; those just over, still shown; burnt in this stage, and in the world
    chain: null, chains: [], fed: 0, total: 0, best: 0,
    // how far the view leans to the middle now (0 to 1)
    look: 0,
    raiders: 0, raider_left: 0, over: 0, ends: false, taught: new Set(), taught_at: -9, kit_at: -99,
    // whether a hit of the world's own is dealt now: the one kind that the Eye takes
    striking: false,
};
const sun_world = 7;
const sun_ground = {scroll: 16000, extent: [4800, 3200], station: [0.09, 0.14], fields: 'scatter', crossings: []};
// The Black Crown, the eclipsed sun far below, seen through a round opening in the middle of the floor (m)
const sun_crown = {x: 2400, y: 1600, r: 205};
const sun_stage_most = 4;
const sun_piece_most = 6;
// how much of it is in view by stage and at the end, above and below you (m)
const sun_views = [0, 520, 600, 740, 720, 800];
// how far the view leans from you to the middle by stage, how far from its middle you may come (a share of half of it),
// and how fast it leans (1/s)
const sun_leans = {by_stage: [0, 0, 0, 0.6, 0.4], most: 0.55, eases: 1.6};
// where a stage that is begun anew sets you down, from the middle (m), and with how many pieces
const sun_starts = [null, [0, 0], [0, 0], [0, 330], [0, 460]];
const sun_start_pieces = [0, 0, 3, 4, 6];
// as the world begins you have not steered yet while you are no further than this from the middle (m)
const sun_still = 25;
const sun_stage_names = ['', 'In the dark', 'The lantern', 'The great glass', 'The Eclipse Eye'];

// The light you carry: how far it reaches with so many pieces (m), and how much of that is left right after a flare
const sun_reaches = [105, 230, 275, 320, 370, 425, 480];
const sun_dim = 0.45;
// It comes back by itself (a share a second), and a little with each ember; how fast it grows and shrinks to that (1/s)
const sun_glow = {back: 0.26, ember: 0.02, eases: 6};
// A flare (Space): what it costs of the pulse's bar; how far it goes, times the light's own reach at its fullest, and
// at least (m); what is left of that right after another; how fast its front runs (m/s); how long it stands (s)
const sun_flare = {costs: 45, reach: 2.1, least_reach: 440, again: 0.6, speed: 1500, lasts: 0.7};
// How light burns a shade: a share of what it can take each second, in your light at its brightest and in a flare; how
// fast it cools in the dark
const sun_burn = {light: 2.1, flare: 9, cools: 0.4};
// One that burns lights up those round it: how near (m), how much of what they can take beside it, and how soon (s);
// how long it is seen (s)
const sun_flash = {reach: 128, heat: 1.15, takes: 0.14, lasts: 0.55};

// A shade: its size (m); how fast it lurks, comes from afar, runs from light and leaps (m/s), and how fast it turns
// (1/s); it lurks so far outside your light, at least and at most, and keeps so far from the others (m)
const sun_shade = {r: 17, lurks: 190, comes: 400, runs: 320, leaps: 660, turns: 5, rim: [36, 190], apart: 30};
// They leap in packs: s between two, by stage, and how many leap at most, one after another (s apart); its eyes flare
// up so long before a leap (s); how long it flies (s), what its bite takes, and from how far it leaps at most (m); how
// much sooner they dare while a flare has left you little light
const sun_leap = {gap: {chill: [0, 3.4, 3, 3, 2.8], normal: [0, 3, 2.3, 2.3, 2.2], overload: [0, 2.4, 1.8, 1.8, 1.6]}, pack: {chill: 2, normal: 3, overload: 5}, apart: 0.22, tell: 0.55, lasts: 1.05, bite: {chill: 8, normal: 18, overload: 28}, from: 640, dares: 1.4};
// One hides behind a stone no further off than this (m)
const sun_hide_far = 460;
// The cells they are kept in, to find who is beside whom (m)
const sun_cell = 60;

// A chain: over so long after its last (s); what the n-th one pays, up to the most; how many leave a repair kit
const sun_chain = {gap: 0.7, points: 20, pay: 0.145, most: 15, kit: 14, kit_gap: {chill: 24, normal: 24, overload: 40}, end: 12, strike: 12, mark: [60, 5]};
// What each later step of a run adds: to the harm of a bite and of a lamp's shot, and to the salvage of all that burns
const sun_later = {harm: 0.12, pay: 0.08};
// From the end of one stage to the start of the next (s)
const sun_breather = 3.2;
// The card calls for a flare when it would light so many of those near you: a share of them, the least and the most
const sun_call = {share: 0.6, least: 6, most: 16, lasts: 0.6};
// How much of a ship's speed into a stone goes into its way along it, at most (m/s a frame)
const sun_slides = 16;
// The veil over the whole view is no stronger than this here (flash)
const sun_veil = 0.1;
// Raiders for your guns: how many are here at most by stage, and how many come in all; s between them
const sun_raiders = {chill: [0, 0, 1, 1, 0], normal: [0, 0, 2, 2, 0], overload: [0, 0, 3, 3, 0]};
const sun_raiders_all = {chill: [0, 0, 3, 3, 0], normal: [0, 0, 5, 5, 0], overload: [0, 0, 8, 8, 0]};
const sun_raider_gap = 7;

arcade_tasks[sun_world] = {
    wave_start: sun_wave_start,
    update: sun_update,
    // (a firm grip, no hole that pulls at you, and nothing that drains the pulse)
    flight: Object.assign({}, world_eclipse.rules, {speed: 1.1, response: 12, thrust: 1000, drag: 1, gravity: 1, energy: 0}),
    source: sun_no_squadron,
    crest_due: sun_no_crest,
    share: sun_share,
    card: sun_card,
    banner: sun_banner,
    about: {title: 'Steal the sun back', line: 'The dark is full of them, and light burns them. Take the pieces of the sun out of their lamps, let them come close, and let it shine.'},
    rules: sun_rules,
    marks: sun_marks,
    cleared: sun_cleared,
    mark: sun_rank_mark,
    shape: sun_ground,
    waves: sun_stage_most,
    word: 'Stage',
    names: sun_stage_names,
    steps: [7, 7],
    again: 'from the light you had',
    wave_over: sun_wave_over,
    kept: sun_kept,
    resume: sun_resume,
    events: [],
    one_way: true,
    steer: sun_steer,
    fit: sun_fit,
    target: sun_target,
    plate: sun_plate,
    art: sun_art,
    haste: sun_haste,
    safe: sun_safe,
    looks: sun_looks,
    draws_in: sun_draws_in,
    held: sun_held,
    counts: sun_counts,
    space: {press: sun_space, least: sun_flare.costs, name: 'Flare', line: 'your light flares: every shade it falls on burns, and lights up those beside it'},
    push: 'IT THROWS THEM BACK INTO THE DARK',
    covers: true,
    sound: sun_sound_watch,
    music: sun_music,
    draw: {ground: sun_render_ground, under: sun_render_under, over: sun_render_over, top: sun_render_top, light: sun_render_light, map: sun_render_map},
    duel: {
        kind: 'sun',
        line: 'WHAT BURNS BESIDE IT BURNS IT · KEEP OUT OF ITS GAZE',
        hull: 2.2,
        escorts: [0, 0],
        gun: null,
        cycles: [['nova'], ['nova']],
        attacks: {},
        phase2: {title: 'TOTAL ECLIPSE', line: 'FETCH THE SIX PIECES OF THE SUN'},
        down: ['THE EYE IS OUT', 'AND THE SUN COMES BACK'],
    },
};

function sun_no_squadron()
{
    return {size: 0};
}

function sun_no_crest()
{
    return false;
}

function sun_rules()
{
    return ['Light burns them', 'They hide behind stones', 'No depot'];
}

function sun_on()
{
    return arcade_task() === arcade_tasks[sun_world];
}

function sun_generate()
{
    Object.assign(sun_run, {stage: 0, from: 1, t: 0, began: 0, moved: false, pieces: 0, glow: 1, dark: 0, reach: sun_reaches[0], light: null, flare: -1, front: 0, front_to: 0, free: false, act: 0, act_left: 0, would: 0, about: 0, would_left: 0, called: 0, leap_left: 3, fed: 0, total: 0, best: 0, look: 0, raiders: 0, raider_left: 0, over: 0, ends: false, taught: new Set(), taught_at: -9, kit_at: -99});
    sun_clear();
    if (!sun_on()) {
        return;
    }
    world_zones = [];
    portals = [];
    ore_nodes = [];
    mining_fields = [];
    drifting_debris = [];
    pickups = [];
    black_holes = [];
    sun_run.stones = sun_stones_lay();
    arcade_ground_clear();
}

// The floor with nobody on it: as the world is made, and as a stage is begun anew
function sun_clear()
{
    Object.assign(sun_run, {shades: [], flashes: [], embers: [], near: new Map(), lamps: [], shards: [], shrouds: [], nights: [], blocks: [], chains: [], chain: null, glass: null, eye: null, sun: null, dawn: null, column: null});
}

// ---- the stones

// The black glass slabs, the same every visit. Ten stand in a ring and five within it, off the five lines that run from
// the middle to where the Nights stand; the others lie scattered further out
function sun_stones_lay()
{
    const random = visual_random_from_seed(8123);
    const out = [];
    function add(x, y, a, wide, deep, high) {
        const cuts = Array.from({length: 4}, () => (random() < 0.5) ? 0 : 8 + random()*16);
        out.push({x, y, a, high, r: Math.hypot(wide, deep)/2 + 1, points: sun_slab(x, y, a, wide, deep, cuts), stone: true});
    }
    for (let i = 0; i < 10; ++i) {
        const a = -Math.PI/2 + Math.PI/10 + i*Math.PI/5;
        add(sun_crown.x + Math.cos(a)*640, sun_crown.y + Math.sin(a)*640, a + Math.PI/2 + (random() - 0.5)*0.3, 118 + random()*36, 50 + random()*14, 130 + random()*50);
    }
    for (let i = 0; i < 5; ++i) {
        const a = -Math.PI/2 + Math.PI/10 + i*Math.PI*2/5;
        add(sun_crown.x + Math.cos(a)*352, sun_crown.y + Math.sin(a)*352, a + 0.5, 70 + random()*18, 46 + random()*10, 100 + random()*30);
    }
    for (const [x, y, a] of [[-1120, -760, 0.5], [-1290, 90, 1.4], [-1060, 900, -0.4], [-430, 1240, 0.2], [540, 1210, -0.3], [1150, 830, 0.6], [1330, -60, 1.7], [1090, -900, -0.5], [350, -1270, 0.1], [-520, -1230, -0.2], [-1830, -620, 1], [-1900, 640, 0.3], [1840, 640, -0.9], [1890, -560, 0.4]]) {
        add(sun_crown.x + x, sun_crown.y + y, a, 100 + random()*70, 54 + random()*26, 130 + random()*70);
    }
    return out;
}

// A stone holds a ship off, and one that presses on slides round it; so does a Night
function sun_solid()
{
    const s = sun_run;
    const solids = [...s.stones, ...s.nights];
    for (const w of [player, ...enemies]) {
        if (w.type === 'boss') {
            continue;
        }
        for (const v of solids) {
            if (distance(v, w) > v.r + w.r) {
                continue;
            }
            const gap = sun_shape_gap(v, w);
            if (gap.d >= w.r) {
                continue;
            }
            w.x += gap.x*(w.r - gap.d);
            w.y += gap.y*(w.r - gap.d);
            const into = w.vx*gap.x + w.vy*gap.y;
            if (into < 0) {
                // (the way it goes along it already, or to the end it is nearer to)
                const along = w.vy*gap.x - w.vx*gap.y;
                const side = (Math.abs(along) > 8) ? along : (w.y - v.y)*gap.x - (w.x - v.x)*gap.y;
                const slides = Math.min(-into, sun_slides)*((side < 0) ? -1 : 1);
                w.vx -= gap.x*into*1.05 + gap.y*slides;
                w.vy -= gap.y*into*1.05 - gap.x*slides;
            }
        }
    }
}

// And it stops a shot, yours and theirs
function sun_shots_stop(dt)
{
    const s = sun_run;
    const solids = [...s.stones, ...s.nights];
    for (const v of [...bullets, ...hostile]) {
        if (v.life <= 0) {
            continue;
        }
        const from = {x: v.x - v.vx*dt, y: v.y - v.vy*dt};
        const long = Math.max(1, Math.hypot(v.vx, v.vy)*dt);
        const near = solids.filter(vv => distance(vv, v) < vv.r + long);
        const far = near.length ? sun_ray_far(from, v.vx*dt/long, v.vy*dt/long, near, long) : long;
        if (far >= long) {
            continue;
        }
        v.x = from.x + v.vx*dt*far/long;
        v.y = from.y + v.vy*dt*far/long;
        v.life = 0;
        if (v.missile) {
            missile_detonate(v);
        }
        burst(v.x, v.y, '#c9a8ff', 3, 90);
        explode(v.x, v.y, 8, '#c9a8ff', 0, 'spark');
        sfx('impact', 0.5, v);
    }
}

// ---- the stages

// The stage an arcade run of this world begins at (arcade_update): the first, or the one a death or a save came in
// (sun_kept)
function sun_resume(kept)
{
    const s = sun_run;
    const stage = Number.isInteger(kept?.stage) ? clamp(kept.stage, 1, sun_stage_most) : 1;
    if (stage > 1) {
        for (const key of ['total', 'best']) {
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

// What a save or a retry keeps (arcade_snapshot): the stage, what was burnt before it, and the run's numbers as the
// world began
function sun_kept()
{
    const s = sun_run;
    const {score: score0 = 0, kills: kills0 = 0, run_time: run_time0 = 0} = arcade.world_start || {};
    // (the stage begins again, so what was burnt in it does not count)
    return {stage: s.stage || s.from, total: s.total - s.fed, best: s.best, start: {score: score0, kills: kills0, run_time: run_time0}};
}

// A stage begins (arcade_wave_start): the one before it done, or started at (the world's first, a retry's, the dev
// page's &wave=n): then you are set down in the middle with the light you had
function sun_wave_start(n)
{
    const s = sun_run;
    const through = (n > 1) && (s.stage === n - 1);
    s.stage = n;
    spawn_left = 0;
    if (!through) {
        sun_clear();
        const [dx, dy] = sun_starts[n];
        Object.assign(s, {t: 0, flare: -1, front: 0, glow: 1, dark: 0, pieces: sun_start_pieces[n], look: sun_leans.by_stage[n]});
        s.reach = sun_reaches[s.pieces];
        Object.assign(player, {x: sun_crown.x + dx, y: sun_crown.y + dy, vx: 0, vy: 0, angle: -Math.PI/2});
        player.energy = 100;
        arcade_view_begin(sun_views[n], 0.85);
        update_camera(0, true);
        sun_light_update(0);
    }
    // (set down anew, you have a moment to look round before one leaps)
    Object.assign(s, {began: s.t, fed: 0, over: 0, ends: false, raider_left: 9, leap_left: through ? 2.5 : 4.5, act: 0, act_left: 0.4});
    s.raiders = arcade_mode_pick(sun_raiders_all)[n];
    if (n === 1) {
        sun_lamps_begin();
    }
    if (n === 3) {
        sun_glass_begin();
    }
    if (through) {
        arcade_view_widen(sun_views[n]);
        // a death from here on starts again at this stage
        arcade.world_start.snapshot = arcade_snapshot();
    }
    // (the Eye is announced by its duel)
    if (n === 2) {
        show_toast('THE DARK COMES TO YOU', 'LET THEM COME CLOSE, THEN LET IT SHINE', 4.5, 'danger');
    }
    if (n === 3) {
        show_toast('THE GREAT GLASS', 'IT THROWS YOUR LIGHT TO THE FAR SIDE', 4.5, 'danger');
    }
}

// ---- the light you carry

// Space: it flares
function sun_space()
{
    const s = sun_run;
    if (!s.stage || (s.flare >= 0) || (player.energy < sun_flare.costs) || (state !== 'playing') || s.dawn) {
        return;
    }
    if (!s.sun) {
        player.energy -= sun_flare.costs;
    }
    s.taught.add('space');
    sun_flare_begin(false);
}

// A flare: yours, or the one each piece of the sun gives as it comes home, which costs you nothing
function sun_flare_begin(free)
{
    const s = sun_run;
    Object.assign(s, {flare: 0, free, front: Math.max(60, s.reach*0.6), front_to: free ? Math.max(sun_flare.least_reach, sun_reaches[s.pieces]*sun_flare.reach) : sun_flare_reach()});
    hit_stop_start(0.04);
    shake = Math.max(shake, 7);
    sfx('sun_flare');
}

// How far a flare would go now
function sun_flare_reach()
{
    const s = sun_run;
    const {reach, least_reach, again} = sun_flare;
    return Math.max(least_reach, sun_reaches[s.pieces]*reach)*(again + (1 - again)*s.glow)*(1 - 0.6*s.dark);
}

function sun_light_update(dt)
{
    const s = sun_run;
    if (s.flare >= 0) {
        s.flare += dt;
        s.front = Math.min(s.front_to, s.front + sun_flare.speed*dt);
        if (s.flare > sun_flare.lasts) {
            s.flare = -1;
            // it has spent the light
            s.glow = (s.free || s.sun) ? 1 : 0;
        }
    }
    else {
        s.glow = Math.min(1, s.glow + sun_glow.back*dt);
        s.front = 0;
    }
    const own = s.sun ? sun_as_sun.reach*clamp(s.sun.t/0.6, 0.3, 1) : sun_reaches[s.pieces]*(sun_dim + (1 - sun_dim)*s.glow)*(1 - 0.72*s.dark);
    s.reach += (own - s.reach)*(1 - Math.exp(-dt*sun_glow.eases));
    s.blocks = [...s.stones, ...s.shrouds, ...s.nights, ...((s.eye && s.eye.solid) ? [s.eye] : [])];
    s.light = sun_light_make({x: player.x, y: player.y}, Math.max(s.reach, s.front), s.blocks);
}

// ---- the shades

function sun_shade_new(x, y, more = {})
{
    const out = {
        x, y, vx: 0, vy: 0, a: Math.random()*Math.PI*2, r: sun_shade.r, heat: 0, lit: 0,
        // it sleeps, lurks, leaps or goes; s to its next thought, and where that led it; how far out it lurks (0 to 1),
        // which way round it goes; what it keeps to, a shroud or the Eye
        mode: 'lurks', think: Math.random()*0.2, goal: null, rank: Math.random(), side: (Math.random() < 0.5) ? -1 : 1, open: 1, seed: Math.random(), leap: 0, home: null,
        ...more,
    };
    sun_run.shades.push(out);
    return out;
}

// So many come out of the dark, from the bearing a, no further than `spread` to its sides (rad): all round by default
function sun_crowd(count, a = 0, spread = Math.PI, more = {})
{
    const [wide, high] = sun_ground.extent;
    const far = Math.hypot(W, H)/zoom/2 + 50;
    for (let i = 0; i < count; ++i) {
        const at = a + rand(-spread, spread);
        const d = far + rand(0, 260);
        sun_shade_new(clamp(player.x + Math.cos(at)*d, 30, wide - 30), clamp(player.y + Math.sin(at)*d, 30, high - 30), more);
    }
}

// Those asleep within r of p open their eyes, the nearest first
function sun_wake(p, r)
{
    for (const v of sun_run.shades) {
        if ((v.mode === 'sleeps') && (distance(v, p) < r) && !v.wakes) {
            v.wakes = 0.12 + distance(v, p)/900 + Math.random()*0.35;
        }
    }
}

function sun_shades_update(dt)
{
    const s = sun_run;
    s.near.clear();
    for (const v of s.shades) {
        const key = Math.floor(v.x/sun_cell)*4096 + Math.floor(v.y/sun_cell);
        const cell = s.near.get(key);
        if (cell) {
            cell.push(v);
        }
        else {
            s.near.set(key, [v]);
        }
    }
    for (const v of s.shades) {
        sun_shade_heat(v, dt);
        sun_shade_update(v, dt);
    }
    const burnt = s.shades.filter(v => v.heat >= 1);
    if (burnt.length || s.ends) {
        s.shades = s.shades.filter(v => (v.heat < 1) && !v.gone);
        for (const v of burnt) {
            sun_shade_burns(v);
        }
    }
    sun_leaps_update(dt);
}

// What light does to one: yours, the ray's, the dawn's
function sun_shade_heat(v, dt)
{
    const s = sun_run;
    v.lit = sun_light_at(s.light, v);
    const blazes = (s.flare >= 0) || s.sun;
    let heat = v.lit ? (blazes ? sun_burn.flare : sun_burn.light*v.lit) : 0;
    if (s.glass?.ray && (sun_light_at(s.glass.ray, v) > 0)) {
        v.lit = 1;
        heat = sun_burn.flare;
    }
    if (s.dawn && (distance(v, sun_crown) < s.dawn.front)) {
        v.lit = 1;
        heat = sun_burn.flare*2;
    }
    v.heat = heat ? v.heat + heat*dt : Math.max(0, v.heat - sun_burn.cools*dt);
}

function sun_shade_update(v, dt)
{
    const s = sun_run;
    if (v.mode === 'sleeps') {
        v.wakes = v.wakes ? v.wakes - dt : (v.lit > 0) ? 0.08 : 0;
        if (v.wakes >= 0) {
            return;
        }
        v.mode = 'lurks';
        v.open = 0;
        sfx('sun_eyes', 0.5, v);
    }
    v.open = Math.min(1, v.open + dt*5);
    if (v.mode === 'leaps') {
        sun_leap_update(v, dt);
        return;
    }
    v.think -= dt;
    if ((v.think <= 0) || !v.goal) {
        v.think = 0.12 + Math.random()*0.1;
        v.goal = sun_shade_goal(v);
    }
    const d = Math.max(1, distance(v.goal, v));
    const speed = v.home?.column ? sun_column.speed*1.6 : ((v.lit > 0) || v.home || (v.mode === 'goes')) ? sun_shade.runs : (distance(v, player) > s.reach + 380) ? sun_shade.comes : sun_shade.lurks;
    const k = Math.min(1, d/40)*speed/d;
    sun_shade_moves(v, (v.goal.x - v.x)*k, (v.goal.y - v.y)*k, dt);
    if ((v.mode === 'goes') && !in_view(v, 40)) {
        v.gone = true;
    }
}

// It turns its way to this one, keeps off the others and off the stones
function sun_shade_moves(v, vx, vy, dt)
{
    const s = sun_run;
    let px = 0;
    let py = 0;
    const i = Math.floor(v.x/sun_cell);
    const j = Math.floor(v.y/sun_cell);
    for (let a = i - 1; a <= i + 1; ++a) {
        for (let b = j - 1; b <= j + 1; ++b) {
            for (const vv of s.near.get(a*4096 + b) || []) {
                const dx = v.x - vv.x;
                const dy = v.y - vv.y;
                const d = Math.hypot(dx, dy);
                if ((vv !== v) && (d < sun_shade.apart) && (d > 0.01)) {
                    px += dx/d*(sun_shade.apart - d);
                    py += dy/d*(sun_shade.apart - d);
                }
            }
        }
    }
    const k = 1 - Math.exp(-dt*sun_shade.turns);
    v.vx += (vx + px*9 - v.vx)*k;
    v.vy += (vy + py*9 - v.vy)*k;
    v.x += v.vx*dt;
    v.y += v.vy*dt;
    for (const w of s.stones) {
        if (distance(w, v) > w.r + v.r) {
            continue;
        }
        const gap = sun_shape_gap(w, v);
        if (gap.d < v.r) {
            v.x += gap.x*(v.r - gap.d);
            v.y += gap.y*(v.r - gap.d);
        }
    }
    if (Math.hypot(v.vx, v.vy) > 20) {
        v.a = turn_toward(v.a, Math.atan2(v.vy, v.vx), dt*7);
    }
}

// Where it wants to be
function sun_shade_goal(v)
{
    const s = sun_run;
    const d = Math.max(1, distance(v, player));
    const ux = (v.x - player.x)/d;
    const uy = (v.y - player.y)/d;
    if (v.mode === 'goes') {
        return {x: v.x + ux*400, y: v.y + uy*400};
    }
    if (v.home?.shroud) {
        // under its dome, going round in it
        const a = v.seed*Math.PI*2 + s.t*v.side*0.5;
        const r = v.home.reach*(0.24 + 0.58*v.rank);
        return {x: v.home.x + Math.cos(a)*r, y: v.home.y + Math.sin(a)*r};
    }
    if (v.home?.column) {
        return sun_column_place(v.home, v.rank_at, v.file);
    }
    if (v.home) {
        // round the Eye
        const a = Math.atan2(v.y - v.home.y, v.x - v.home.x) + v.home.turns*0.5;
        const r = sun_storm.rim[0] + v.rank*(sun_storm.rim[1] - sun_storm.rim[0]);
        return {x: v.home.x + Math.cos(a)*r, y: v.home.y + Math.sin(a)*r};
    }
    if (v.lit > 0) {
        return sun_shade_hides(v, ux, uy, d);
    }
    // in the dark at the rim of your light, going round you
    const [least, most] = sun_shade.rim;
    const rim = s.reach + least + v.rank*(most - least);
    const a = Math.atan2(uy, ux) + v.side*clamp(90/d, 0.1, 0.5);
    return {x: player.x + Math.cos(a)*rim, y: player.y + Math.sin(a)*rim};
}

// Out of the light by the shortest way: behind a stone, or beyond its reach
function sun_shade_hides(v, ux, uy, d)
{
    const s = sun_run;
    const reach = Math.max(s.reach, s.front);
    let out = {x: player.x + ux*(reach + 60), y: player.y + uy*(reach + 60)};
    let best = reach + 40 - d;
    for (const w of s.blocks) {
        const far = distance(w, player);
        if ((far > reach + w.r) || (distance(w, v) > sun_hide_far)) {
            continue;
        }
        // (behind it, off to its own side a little)
        const wx = (w.x - player.x)/Math.max(1, far);
        const wy = (w.y - player.y)/Math.max(1, far);
        const back = w.shroud ? 0 : w.r*0.75 + 26 + v.rank*90;
        const off = v.side*w.r*0.4*v.seed;
        const at = {x: w.x + wx*back - wy*off, y: w.y + wy*back + wx*off};
        const way = distance(at, v);
        if (way < best) {
            best = way;
            out = at;
        }
    }
    return out;
}

// ---- a leap

// Now and then some of those near you leap, one after another; the more of them lurk the sooner, and the more
function sun_leaps_update(dt)
{
    const s = sun_run;
    if (s.over || s.ends || (s.flare >= 0) || s.sun || s.dawn) {
        return;
    }
    const near = s.shades.filter(v => (v.mode === 'lurks') && !v.home?.column && (v.lit <= 0) && (v.open >= 1) && (distance(v, player) < sun_leap.from));
    if (!near.length) {
        return;
    }
    s.leap_left -= dt*(0.6 + Math.min(1, near.length/30) + s.dark + (1 - s.glow)*sun_leap.dares);
    if (s.leap_left > 0) {
        return;
    }
    s.leap_left = arcade_mode_pick(sun_leap.gap)[s.stage]*rand(0.75, 1.25);
    sun_pack_leaps(near, 1 + Math.floor(Math.random()*Math.min(arcade_mode_pick(sun_leap.pack), 1 + near.length/9)));
}

// So many of these leap at you, one after another
function sun_pack_leaps(near, count)
{
    for (let i = 0; near.length && (i < count); ++i) {
        const [v] = near.splice(Math.floor(Math.random()*near.length), 1);
        Object.assign(v, {mode: 'leaps', leap: -sun_leap.tell - i*sun_leap.apart, bitten: false});
    }
}

function sun_leap_update(v, dt)
{
    const before = v.leap;
    v.leap += dt;
    if ((before <= -sun_leap.tell) && (v.leap > -sun_leap.tell)) {
        sfx('sun_growl', 1, v);
    }
    if (v.leap < 0) {
        // it stands and looks at you
        v.vx *= Math.exp(-dt*8);
        v.vy *= Math.exp(-dt*8);
        v.x += v.vx*dt;
        v.y += v.vy*dt;
        v.a = turn_toward(v.a, Math.atan2(player.y - v.y, player.x - v.x), dt*12);
        return;
    }
    if (before < 0) {
        const ahead = 0.55*distance(v, player)/sun_shade.leaps;
        const a = Math.atan2(player.y + player.vy*ahead - v.y, player.x + player.vx*ahead - v.x);
        Object.assign(v, {a, vx: Math.cos(a)*sun_shade.leaps, vy: Math.sin(a)*sun_shade.leaps});
        sfx('sun_leap', 1, v);
    }
    const px = v.x;
    const py = v.y;
    v.x += v.vx*dt;
    v.y += v.vy*dt;
    if (!v.bitten && !player.turbo_active && (segment_distance(player, {x: px, y: py}, v) < player.r + v.r*0.7)) {
        v.bitten = true;
        damage_player(sun_harm(arcade_mode_pick(sun_leap.bite)), false, 'bite', v);
        sfx('sun_bite', 1, v);
    }
    const stone = sun_run.stones.some(vv => (distance(vv, v) < vv.r + v.r) && (sun_shape_gap(vv, v).d < 4));
    if ((v.leap > sun_leap.lasts) || stone) {
        Object.assign(v, {mode: 'lurks', think: 0, vx: v.vx*0.3, vy: v.vy*0.3});
    }
}

// What a bite and a lamp's shot take at this step of a run
function sun_harm(v)
{
    return v*(1 + sun_later.harm*arcade_level());
}

// ---- it burns

function sun_shade_burns(v)
{
    const s = sun_run;
    s.flashes.push({x: v.x, y: v.y, t: 0, a: Math.random()*Math.PI*2, seed: Math.random()});
    if (s.embers.length < 90) {
        const a = Math.random()*Math.PI*2;
        const speed = rand(60, 220);
        s.embers.push({x: v.x, y: v.y, vx: Math.cos(a)*speed, vy: Math.sin(a)*speed, t: 0});
    }
    if (s.eye) {
        sun_eye_singed(v);
    }
    sun_count(v);
    sfx('sun_burn', 0.8, v);
}

// A flash lights up those round it, for a moment
function sun_flashes_update(dt)
{
    const s = sun_run;
    for (const v of s.flashes) {
        const from = v.t;
        v.t += dt;
        const share = (Math.min(v.t, sun_flash.takes) - Math.min(from, sun_flash.takes))/sun_flash.takes;
        if (share <= 0) {
            continue;
        }
        const reach = v.reach || sun_flash.reach;
        for (const w of s.shades) {
            const d = distance(v, w);
            if (d < reach) {
                w.heat += sun_flash.heat*(1 - d/reach)*share;
                w.wakes = w.wakes || 0.05;
            }
        }
    }
    s.flashes = s.flashes.filter(v => v.t < sun_flash.lasts);
}

// What is left of one flies to you: it gives the light back, and a little of the pulse
function sun_embers_update(dt)
{
    const s = sun_run;
    for (const v of s.embers) {
        v.t += dt;
        const d = Math.max(1, distance(v, player));
        const pull = clamp((v.t - 0.25)*2.4, 0, 1);
        const speed = 260 + v.t*620;
        const k = 1 - Math.exp(-dt*7);
        v.vx += ((player.x - v.x)/d*speed - v.vx)*k*pull;
        v.vy += ((player.y - v.y)/d*speed - v.vy)*k*pull;
        v.x += v.vx*dt;
        v.y += v.vy*dt;
        if ((d < player.r + 14) && (v.t > 0.3)) {
            v.gone = true;
            s.glow = Math.min(1, s.glow + sun_glow.ember);
            player.energy = Math.min(100, player.energy + 1);
            sfx('sun_ember', 0.4);
        }
    }
    s.embers = s.embers.filter(v => !v.gone && (v.t < 6));
}

// ---- the count

// One more burnt, there, or a thing that counts for more: while each comes soon after the last it is one chain
function sun_count(at, worth = 1)
{
    const s = sun_run;
    if (!s.chain) {
        s.chain = {n: 0, x: at.x, y: at.y, last: s.t, popped: clock, points: 0, pay: 0, over: Infinity};
        s.chains.push(s.chain);
    }
    const {chain} = s;
    const later = 1 + sun_later.pay*arcade_level();
    for (let i = 0; i < worth; ++i) {
        chain.n++;
        sfx('sun_note', 1, at, sound.ctx ? sound.ctx.currentTime + i*0.06 : undefined, sun_note_pitch(chain.n));
        const each = Math.min(chain.n, sun_chain.most);
        chain.points += each*sun_chain.points;
        chain.pay += each*sun_chain.pay*later;
    }
    Object.assign(chain, {last: s.t, popped: clock, x: at.x, y: at.y});
    s.fed += worth;
    s.total += worth;
    shake = Math.max(shake, 4);
}

function sun_chain_update()
{
    const s = sun_run;
    if (s.chain && (s.t - s.chain.last > sun_chain.gap)) {
        sun_chain_end();
    }
    while (s.chains.length && (clock - s.chains[0].over > 1.5)) {
        s.chains.shift();
    }
}

// It is paid, and a large one leaves a repair kit
function sun_chain_end()
{
    const s = sun_run;
    const {chain} = s;
    if (!chain) {
        return;
    }
    s.chain = null;
    chain.over = clock;
    chain.points = Math.round(chain.points);
    chain.pay = Math.round(chain.pay);
    score += chain.points;
    salvage += chain.pay;
    play_log_earn('light', chain.pay);
    s.best = Math.max(s.best, chain.n);
    if ((chain.n >= sun_chain.kit) && (s.t - s.kit_at > sun_chain.kit_gap[difficulty])) {
        s.kit_at = s.t;
        drop_pickup(chain.x, chain.y, 'medkit');
    }
    if (chain.n >= sun_chain.strike) {
        sfx('upgrade');
    }
}

// ---- raiders

// The raiders your guns are for: few, now and then
function sun_raiders_update(dt)
{
    const s = sun_run;
    s.raider_left -= dt;
    if ((s.raider_left > 0) || (s.raiders <= 0) || s.ends || s.over) {
        return;
    }
    const alive = enemies.filter(v => (v.hp > 0) && !v.task && (v.type !== 'boss')).length;
    const wanted = arcade_mode_pick(sun_raiders)[s.stage];
    if (alive >= wanted) {
        return;
    }
    s.raider_left = sun_raider_gap;
    const size = Math.min(s.raiders, wanted - alive);
    s.raiders -= size;
    arcade_squad_spawn(size);
}

// How one of the world's own flies: a shroud (arcade_sun_lamps.js)
function sun_steer(v, move, d)
{
    return (v.task?.part === 'shroud') ? sun_shroud_steer(v, move, d) : 0;
}

// Puts a raider that warps in where no stone stands, and the Eye over the Crown
function sun_fit(v)
{
    if (v.type === 'boss') {
        Object.assign(v, {x: sun_crown.x, y: sun_crown.y, angle: Math.PI/2, r: sun_eye.r, task: {part: 'eye', hard: true}});
        return;
    }
    for (const w of sun_run.stones) {
        const d = Math.max(1, distance(v, w));
        if (d < w.r + v.r + 10) {
            v.x = w.x + (v.x - w.x)/d*(w.r + v.r + 10);
            v.y = w.y + (v.y - w.y)/d*(w.r + v.r + 10);
        }
    }
}

// The drawing of one of the world's own, and how long it is
function sun_art(v)
{
    const name = (v.task?.part === 'shroud') ? world_art('shroud-ship') : null;
    return name ? {name, length: v.r*sprite_sizes.raider*(v.task.great ? 1.5 : 1.2)} : null;
}

// Its name on its plate
function sun_plate(v)
{
    return (v.task?.part === 'shroud') ? (v.task.great ? 'GREAT SHROUD' : 'SHROUD') : null;
}

// What your guns aim at: not the Eye, they do nothing to it
function sun_target(v)
{
    return (v.type === 'boss') ? null : v;
}

// ---- lessons: each once, as it first matters, one at a time

function sun_teach(key, title, line)
{
    const s = sun_run;
    if (s.taught.has(key) || s.ends || s.sun || s.dawn || (clock - s.taught_at < 4.6)) {
        return;
    }
    s.taught.add(key);
    s.taught_at = clock;
    show_answer(title, line, 4.5);
}

function sun_teach_update()
{
    const s = sun_run;
    const phone = touch_screen.matches;
    if ((s.would >= 5) && (player.energy >= sun_flare.costs)) {
        sun_teach('space', phone ? 'FLARE: LET IT SHINE' : 'SPACE: LET IT SHINE', 'WHOEVER IT FALLS ON BURNS, AND LIGHTS UP THE NEXT');
    }
    if ((s.stage === 2) && s.shrouds.some(v => distance(v, player) < 620)) {
        sun_teach('shroud', 'A SHROUD: NO LIGHT GOES IN', 'SHOOT IT DOWN, OR FLY IN AND LIGHT IT FROM WITHIN');
    }
    if ((s.stage > 1) && s.taught.has('space') && s.shades.some(v => (v.mode === 'lurks') && !v.home && (v.lit <= 0) && (distance(v, player) < s.reach - 20))) {
        sun_teach('stones', 'THEY HIDE BEHIND THE STONES', 'MOVE, AND THE SHADOWS MOVE');
    }
    if ((s.stage === 3) && s.glass?.ray) {
        sun_teach('glass', 'YOUR LIGHT GOES THROUGH THE GLASS', 'GET ACROSS FROM A NIGHT, AND HOLD IT THERE');
    }
    if ((s.stage === sun_stage_most) && s.eye && !s.eye.out && (s.dark > 0.4)) {
        sun_teach('gaze', 'IN ITS GAZE YOUR LIGHT GOES OUT', 'GET ROUND IT, OR BEHIND A STONE');
    }
}

// ---- the stage

function sun_update(dt)
{
    const s = sun_run;
    if (!s.stage) {
        return;
    }
    s.t += dt;
    s.moved = s.moved || (s.stage > 1) || (distance(player, sun_crown) > sun_still);
    // (over so dark a floor the veil of a hit is a grey day)
    flash = Math.min(flash, sun_veil);
    blast_flash = Math.min(blast_flash, sun_veil);
    s.look += (sun_leans.by_stage[s.stage]*((s.eye?.out && !s.dawn) ? 0 : 1) - s.look)*(1 - Math.exp(-dt*sun_leans.eases));
    sun_light_update(dt);
    sun_lamps_update(dt);
    sun_shrouds_update(dt);
    sun_column_update(dt);
    sun_glass_update(dt);
    sun_eye_update(dt);
    sun_dawn_update(dt);
    sun_shades_update(dt);
    sun_flashes_update(dt);
    sun_embers_update(dt);
    sun_shards_update(dt);
    sun_solid();
    sun_shots_stop(dt);
    sun_chain_update();
    sun_would_update(dt);
    sun_raiders_update(dt);
    sun_teach_update();
    sun_stage_update(dt);
}

// How many a flare would light now, and whether the card calls for one: for so long at least that it can be read and
// done
function sun_would_update(dt)
{
    const s = sun_run;
    s.would_left -= dt;
    if (s.would_left > 0) {
        return;
    }
    s.would_left = 0.05;
    const far = sun_flare_reach();
    const light = (s.flare >= 0) ? null : sun_light_make({x: player.x, y: player.y}, far, s.blocks);
    s.would = 0;
    s.about = 0;
    for (const v of s.shades) {
        if ((v.mode === 'sleeps') || (distance(v, player) > far + 120)) {
            continue;
        }
        s.about++;
        if (light && (sun_light_at(light, v) > 0)) {
            s.would++;
        }
    }
    const {share, least, most, lasts} = sun_call;
    if ((player.energy >= sun_flare.costs) && (s.would >= clamp(s.shades.length*share, Math.min(least, s.shades.length || least), most))) {
        s.called = clock + lasts;
    }
}

function sun_stage_update(dt)
{
    const s = sun_run;
    if (s.over) {
        s.over += dt;
        return;
    }
    if (s.stage === 1) {
        sun_lamps_stage();
    }
    if (s.stage === 2) {
        sun_shrouds_stage(dt);
    }
    if (s.stage === 3) {
        sun_glass_stage();
    }
    // it is over once the last chain is counted
    if (!s.ends || s.chain || s.shards.length || (s.stage === sun_stage_most)) {
        return;
    }
    s.over = 0.001;
    hostile = [];
    for (const v of s.shades) {
        Object.assign(v, {mode: 'goes', home: null, goal: null, think: 0});
    }
    // a repair kit for the stage that comes
    drop_pickup(player.x + 90, player.y, 'medkit');
    show_toast(`${s.fed} BURNT`, `THE MOST IN ONE LIGHT ${s.best}`, 3, 'income');
    sfx('upgrade');
}

function sun_haste()
{
    return (sun_run.sun && !player.turbo_active) ? sun_as_sun.haste : 1;
}

function sun_safe()
{
    return !!(sun_run.sun || sun_run.dawn);
}

function sun_looks()
{
    const {look} = sun_run;
    const wide = W/zoom/2*sun_leans.most;
    const high = H/zoom/2*sun_leans.most;
    return {x: player.x + clamp((sun_crown.x - player.x)*look, -wide, wide), y: player.y + clamp((sun_crown.y - player.y)*look, -high, high)};
}

function sun_wave_over()
{
    const {stage, over} = sun_run;
    return over > ((stage < sun_stage_most) ? sun_breather : 1.6);
}

function sun_draws_in()
{
    return sun_run.over > 0.5;
}

function sun_held()
{
    return !!sun_run.chain;
}

function sun_counts()
{
    return sun_run.chains.length > 0;
}

function sun_share()
{
    const s = sun_run;
    if (s.stage === 1) {
        return s.pieces/sun_lamps_at.length;
    }
    if (s.stage === 2) {
        return s.act/sun_acts.length;
    }
    if (s.stage === 3) {
        return s.glass ? s.glass.burst/sun_night.count : 0;
    }
    return 1;
}

// ---- what is said

function sun_banner()
{
    return {title: 'Steal the sun back', line: 'Its pieces burn in their lamps: come at one from behind'};
}

function sun_card()
{
    const s = sun_run;
    if (!s.stage) {
        return null;
    }
    return [null, sun_lamps_card, sun_shrouds_card, sun_glass_card, sun_eye_card][s.stage]();
}

// What the card says of the crowd round you: to wait, or to let it shine; null while there is none
function sun_crowd_card(eta)
{
    const s = sun_run;
    if (s.called > clock) {
        return {title: touch_screen.matches ? 'Now: Flare' : 'Now: Space', still: true};
    }
    if (s.about < 4) {
        return null;
    }
    return {title: (player.energy < sun_flare.costs) ? 'Your light comes back' : 'Let them come close', still: true};
}

function sun_marks()
{
}

function sun_cleared()
{
    const {total, best} = sun_run;
    const points = total*sun_chain.end;
    return {points, line: `${total} burnt, ${best} in one light${points ? ` +${ui_number(points)}` : ''}`};
}

function sun_rank_mark()
{
    const {best: most} = sun_run;
    const [first, more] = sun_chain.mark;
    const aim = first + more*arcade_level();
    return {label: 'Longest chain', value: most, ok: most >= aim, aim: `aim ${aim} or more`};
}
