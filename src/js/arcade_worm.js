// Dustfall's task in the arcade's Free kind: wake the worm (each world gets a task of its own: arcade_tasks). Under the
// dunes lives a worm as long as a street, and it grows. It is blind, and it hears your engine.
//
// One rule carries it: it goes where your engine burns. So it is Snake, and you are the apple.
//   the line       a furrow in the sand, where your engine burned: it follows that close behind you, its mouth open,
//                  and swallows all that is on it. Fly along a column of crawlers and the column is gone
//   the silence    let go of the keys and there is no line. It runs under the sand to where the noise ended, and comes
//                  up there with its mouth open round all that stands near, whatever you do meanwhile: so cut the
//                  engine for half a second over them and glide on
//   the lunge      it never catches a ship that keeps flying. But it rears, roars, and throws itself at where you are:
//                  step aside, and it takes those behind you
//   a meal         what it swallows one after the other, each worth more than the last; it goes on while the next comes
//                  soon enough, so turbo over to the next column keeps it going
//   it grows       a piece longer for each it has swallowed. Its body is a wall: raiders break on it, shots stop at it,
//                  and you scrape along it. So the more it has eaten the less room there is, and the deeper it bites
//   what it eats   the Dune Marauders drive plated: your guns do not mark their crawlers, which cross the dunes in
//                  columns, nor their runners, which hunt you in single file, on your line. A tanker's fuel burns in
//                  it, and it breathes fire; a hauler is too large for one bite in passing, but a lunge takes it whole,
//                  and so does its mouth from below
//   stone          carries no sound: by a mesa you leave no line
//
// The stages: the first bite; the harpooners, who tie it down until your guns cut it loose; the harvester, a refinery
// on four tracks, a bite each, and then the whole of it from below; and the Sawtooth, whose saw shortens it. Once it
// has that too it comes up under you, and you ride it: for a while it goes where you steer, through all that flee, and
// then it leaps, and dives without you.
//
// A death costs a life, as anywhere, and starts again from the stage it came in. The drawing is arcade_worm_draw.js,
// the sound arcade_worm_sound.js.

// The desert as it is: stage (1 to 4; 0 before the world begins) and from (the stage it begins at), t (s since the
// world began) and began (when the stage did); worm (worm_new), line (where your engine burned: {x, y, at}, the oldest
// first) and silent (s since it last did); herd (the crawlers) and herds (how many columns came); harvester
// (worm_harvester_new, or null); meal (the one that runs: n, at, x, y) and meals (those shown); fed (swallowed in this
// stage, a hauler as four), total (in all) and best (in one meal); due (how many the worm would take now) and spot
// (where it would come up); over (s since the stage ended, 0 while it runs); ride (the ride at the end:
// worm_ride_start); the raiders' clocks and how many are still to come; taught (what the world has said once)
const worm_run = {
    stage: 0,
    from: 1,
    t: 0,
    began: 0,
    worm: null,
    line: [],
    silent: 0,
    herd: [],
    herds: 0,
    herd_left: 0,
    harvester: null,
    meal: null,
    meals: [],
    fed: 0,
    total: 0,
    best: 0,
    due: 0,
    spot: null,
    look_left: 0,
    over: 0,
    ride: null,
    runner_left: 0,
    harpoon_left: 0,
    raider_left: 0,
    raiders: 0,
    scrape_left: 0,
    gulped_for: 0,
    waking: false,
    mesas: [],
    taught: new Set(),
};
// the world that has it, and its ground in place of arcade_shapes' (m; its lane on a Scroll run keeps its own): the
// depot at the west end, where you are set down
const worm_world = 2;
const worm_ground = {scroll: 19000, extent: [4800, 3200], station: [0.1, 0.5], fields: 'scatter', crossings: []};
const worm_middle = {x: 2750, y: 1600};
const worm_start = {x: 2250, y: 1600};
// how far from the middle the desert's life keeps, across and down (m), and how many mesas stand in it
const worm_board = [1650, 1200];
const worm_mesas = 5;
const worm_stage_most = 4;
// how much of it is in view by stage, above and below you (m): more as the worm grows
const worm_views = [0, 600, 640, 690, 720];
const worm_stage_names = ['', 'The first bite', 'The harpooners', 'The harvester', 'The Sawtooth'];
// What a stage is told by as it begins, where it brings something new
const worm_stage_news = [
    null,
    null,
    ['HAULERS CROSS THE DUNES', 'TOO LARGE FOR ONE BITE · FROM BELOW THE WORM TAKES THEM WHOLE'],
    ['THE HARVESTER', 'FOUR TRACKS CARRY IT · LEAD THE WORM OVER THEM'],
    null,
];
// How many it has to swallow in a stage, by mode; as many more a step of the run. The harvester's stage ends with the
// harvester, the last with the flagship
const worm_quotas = {chill: [0, 18, 26, 0, 0], normal: [0, 24, 36, 0, 0], overload: [0, 30, 46, 0, 0]};
const worm_quota_more = 0.08;
// Your line: a point each so many m; stone this near (m) carries no sound; so long with the engine off is silence (s)
const worm_line_step = 14;
const worm_stone_quiet = 110;
const worm_silent_after = 0.4;
// Before it wakes: the sand trembles, then a ridge comes from so far off (m) to the end of the first column (s since
// the world began: it sets off, it is there)
const worm_opening = {off: 1, there: 3.3, far: 1250};
// The worm: how far apart its rings are and how wide its body is (m, at size 1), how many it has at first and at most,
// how many more for each it swallows, and how much larger it is with all of them. Its mouth: how far ahead of its
// head's middle, how near that one is swallowed, how near one ahead is drawn in, and how fast (m, m/s)
const worm_body = {gap: 33, half: 46, rings: 15, most: 58, each: 0.32, grows: 0.32};
const worm_mouth = {ahead: 44, bite: 60, draws: 150, pull: 230};
// Its way is kept in steps of this many m, the head's own, with how high it rode
const worm_step = 8;
// How close behind you it follows (m), by mode. Its pace is your own, so that it neither falls behind nor catches a
// ship that flies: as if you flew at least at the share `floor` of your cruise, faster by `each` for each m it is
// behind that and slower for each m nearer, between `least` and `most`; how fast it turns (rad/s)
const worm_follow = {chill: 470, normal: 390, overload: 320};
const worm_pace = {floor: 0.34, least: 0.1, most: 2.6, each: 1/330};
const worm_turn = 3.4;
// The lunge: how near you it begins (m), how long it rears, and of that how long its way is fixed (s), how fast it goes
// and how far past you (m/s, m), how long until the next (s, by mode)
const worm_lunge = {from: [170, 640], rears: {chill: 1.05, normal: 0.85, overload: 0.7}, fixed: 0.26, speed: 1020, past: 260, most: 860, rests: {chill: 10, normal: 7.5, overload: 5.5}, first: 9};
// Where the noise ended it comes up: the sand sinks for so long (s) this wide (m), then its mouth closes round all
// there; so long it stays (s)
const worm_rise = {warns: 0.55, reach: 150, stays: 0.75};
// What it takes of you: swallowed, a share of your hull, dark for so long (s), and out again this fast (m/s), then it
// is deaf for so long (s); along its body a share of your hull, once in so long (s)
const worm_harm = {swallowed: {chill: 0.07, normal: 0.1, overload: 0.16}, dark: 0.85, spits: 640, rests: 2.6, scrape: 0.03, every: 0.9};
// Bites with no more than this between them are one meal (s). The first of a meal pays this in score and in salvage,
// the next twice, the third three times, and so on up to `most` (no more at a later step of a run: there the columns
// are longer, and so are the meals); one of so many leaves a repair kit; and the world's end so much score for each
// swallowed
const worm_meal = {gap: 2.6, points: 30, pay: 1, most: 14, kit: 10, end: 30};
// How far each gulp of a meal is above the first (semitones)
const worm_notes = [0, 2, 3, 5, 7, 8, 10, 12, 14, 15, 17, 19, 20, 22, 24];
// What crosses the dunes: how large (m) and how fast (m/s), what it counts as, how many bites in passing it takes; its
// gun, where it has one (the first of a column does, and each hauler), reaches so far (m), a shot goes so fast (m/s),
// so many at once, once in so long (s, by mode)
const worm_prey = {
    crawler: {r: 24, speed: 52, worth: 1, bites: 1, reach: 460, shot: 200, volley: 1, rests: {chill: 5, normal: 4, overload: 2.8}},
    tanker: {r: 26, speed: 52, worth: 1, bites: 1, reach: 0, shot: 0, volley: 0, rests: {chill: 9, normal: 9, overload: 9}},
    hauler: {r: 44, speed: 42, worth: 4, bites: 3, reach: 540, shot: 220, volley: 2, rests: {chill: 6.5, normal: 5, overload: 3.8}},
};
// The columns: how far apart (m) they drive; how many at once by stage and what they are made of, from the first on
const worm_column = {
    apart: 84,
    at_once: [0, 2, 2, 1, 1],
    gap: 3.2,
    made: [
        [],
        [['crawler', 'tanker', 'crawler', 'crawler', 'crawler', 'crawler'], ['crawler', 'crawler', 'crawler', 'crawler', 'crawler'], ['crawler', 'crawler', 'crawler', 'tanker', 'crawler', 'crawler', 'crawler']],
        [['crawler', 'crawler', 'hauler', 'crawler', 'crawler'], ['crawler', 'crawler', 'tanker', 'crawler', 'crawler', 'crawler', 'crawler'], ['hauler', 'crawler', 'crawler', 'hauler']],
        [['crawler', 'crawler', 'crawler', 'tanker', 'crawler']],
        [['crawler', 'crawler', 'crawler', 'crawler', 'tanker'], ['crawler', 'crawler', 'crawler', 'crawler']],
    ],
};
// Swallowed fuel burns in it for so long (s): its breath goes this far (m) ahead of its mouth, this wide (rad to a
// side)
const worm_fire = {burns: 4.5, reach: 250, half: 0.42};
// The runners: how many come at once, by mode and stage; the first after so long, the next so long after the last (s);
// how close behind you they keep and how far apart (m); how fast (a share of your cruise); and what running into one
// takes. They carry no gun: a shot from behind is one you cannot see coming
const worm_runner = {ram: 5, at_once: {chill: [0, 2, 3, 3, 2], normal: [0, 3, 4, 4, 3], overload: [0, 4, 5, 6, 4]}, first: 16, gap: 7, close: 175, apart: 62, pace: 1.14, r: 19};
// The harpooners, which your guns do mark: how many come at once, the first after so long, the next so long after the
// last (s); from how far they shoot (m) and how often (s); how many lines hold the worm, the share of its pace one
// takes, and after how long it tears itself loose (s)
const worm_harpoon = {at_once: {chill: 2, normal: 3, overload: 4}, first: 13, gap: 18, reach: 430, rests: 2.2, holds: 2, slows: 0.4, tears: 13, hull: 1.1, rage: 4};
// The harvester: its hull half as long and half as wide (m), how fast (m/s), its tracks (where on its hull, how near,
// how many bites each), how many bites its hull takes once it stands, and how many of either a lunge takes at once; how
// often it lets a crawler down (s) and how many of its may be out; what it counts as; its guns, and how near the worm
// comes up under it to take it whole (m)
const worm_harvester = {half: [170, 104], speed: 26, tracks: [[108, -96], [108, 96], [-108, -96], [-108, 96]], near: 58, bites: {chill: 2, normal: 3, overload: 4}, hull: {chill: 2, normal: 3, overload: 4}, lunge: 2, drops: 5, out: 5, worth: 12, volley: 3, rests: {chill: 5.4, normal: 4.4, overload: 3}, reach: 640, whole: 150};
// The Sawtooth: a bite takes this share of its hull and so much more for each ring the worm has, at the most; its saw
// takes this share of the rings at the most, once in so long (s), and leaves so many; stuck it stands so long (s, by
// mode); and running into it takes so much hull
const worm_saw = {ram: 20, bite: 0.1, each: 0.0044, most: 0.34, cuts: 0.14, every: 11, least: 11, stuck: {chill: 8, normal: 6.6, overload: 5.2}};
// The raiders your guns are for: at once, and in a stage; one more of each a step of the run
const worm_raiders = {chill: [0, 1, 1, 1, 1], normal: [0, 1, 1, 2, 1], overload: [0, 2, 2, 3, 2]};
const worm_raiders_all = {chill: [0, 2, 2, 3, 1], normal: [0, 3, 3, 4, 2], overload: [0, 6, 7, 9, 4]};
const worm_raider_gap = 7;
// The breather after a stage (s)
const worm_breather = 4;
// The ride. It comes for you under the sand (waits, s), and you are on its head: for so long (s, by mode) it goes where
// you steer and never stands still (a share of your cruise), its mouth so many times as wide, and all that is in it
// goes down whole, for the same score and salvage each. The Marauders flee (m/s), up to so many of them at once, a band
// each so often (s), once a harvester (after so long, s). Then it leaps for so long (s), so many times its own height;
// at the top you are off, and it dives, which takes all of it so long (s)
const worm_ride = {waits: 1.7, lasts: {chill: 19, normal: 17, overload: 15}, pace: 1.12, wide: 1.45, points: 90, pay: 2, flees: 165, at_once: 24, gap: 0.7, harvester: 7, leaps: 1.6, leap_pace: 640, high: 2.7, dives: 3.6};
const worm_bands = [
    ['crawler', 'crawler', 'crawler', 'crawler', 'crawler', 'crawler'],
    ['crawler', 'crawler', 'tanker', 'crawler', 'crawler'],
    ['hauler', 'crawler', 'crawler', 'crawler', 'crawler'],
    ['crawler', 'crawler', 'crawler', 'crawler', 'crawler', 'crawler', 'crawler'],
    ['tanker', 'crawler', 'crawler', 'tanker', 'crawler'],
];

const worm_colors = {sand: '#d9a066', dust: '#c98d57', line: '#ffcf7a', gold: '#ffd45e', hot: '#ff8a2e', maw: '#ff5a2a', plate: '#e2ae72', dark: '#160a08', cable: '#b9c4cf'};

arcade_tasks[worm_world] = {
    wave_start: worm_wave_start,
    update: worm_update,
    share: worm_share,
    card: worm_card,
    banner: worm_banner,
    about: {title: 'Wake the worm', line: 'It hunts your engine and swallows all that is on your line. Your guns do not mark the Marauders’ plates: lead it to them.'},
    rules: worm_rules,
    marks: worm_marks,
    cleared: worm_cleared,
    mark: worm_rank_mark,
    shape: worm_ground,
    waves: worm_stage_most,
    word: 'Stage',
    names: worm_stage_names,
    steps: [0, 6],
    again: 'from the dunes you fell in',
    wave_over: worm_wave_over,
    kept: worm_kept,
    resume: worm_resume,
    steer: worm_steer,
    plate: worm_plate,
    art: worm_art,
    ram: worm_ram,
    low: worm_low,
    stops: worm_stops,
    draws_in: worm_draws_in,
    held: worm_held,
    counts: worm_counts,
    safe: worm_rides,
    fit: worm_fit,
    push: 'IT THROWS RUNNERS OFF YOUR LINE · OR ONTO IT',
    covers: true,
    draw: {ground: worm_render_ground, under: worm_render_under, over: worm_render_over, top: worm_render_top, marks: worm_render_marks, map: worm_render_map},
    sound: worm_sound_watch,
    duel: {
        kind: 'worm',
        line: 'ITS SAW STICKS IN THE SAND AFTER A CHARGE · LEAD THE WORM OVER IT THEN',
        hull: 2.2,
        escorts: [0.5, 0],
        gun: null,
        gap: 2.2,
        cycles: [
            ['saw', 'flak', 'saw'],
            ['saw_twice', 'flak', 'saw'],
        ],
        attacks: {
            saw: {kind: 'charge', speed: 900, length: 900, width: 1.4, tell: 1.25, drop: 'dust', stall: worm_saw.stuck, spin: true},
            saw_twice: {kind: 'charge', speed: 900, length: 820, width: 1.4, tell: 1.15, drop: 'dust', stall: worm_saw.stuck, spin: true, repeat: 2},
        },
        phase2: {title: 'BLADE UNCHAINED', line: 'TWO CHARGES IN A ROW · THEN IT STICKS'},
        down: ['THE WORM HAS SWALLOWED THE SAWTOOTH', 'THE DUNES ARE YOURS'],
    },
};

function worm_rules()
{
    return ['It hunts your engine', 'It swallows what is on your line', 'No depot'];
}

// Whether the worm lives now: Dustfall in a Free run
function worm_on()
{
    return arcade_task() === arcade_tasks[worm_world];
}

// A new world's map (generate_map): a desert with a few mesas in it and nothing else; nothing at all outside Dustfall's
// Free world
function worm_generate()
{
    Object.assign(worm_run, {stage: 0, from: 1, t: 0, began: 0, worm: null, line: [], silent: 0, herd: [], herds: 0, herd_left: 0, harvester: null, meal: null, meals: [], fed: 0, total: 0, best: 0, due: 0, spot: null, over: 0, ride: null, raiders: 0, scrape_left: 0, waking: false, mesas: [], taught: new Set()});
    if (!worm_on()) {
        return;
    }
    world_zones = [];
    portals = [];
    ore_nodes = ore_nodes.filter(v => !worm_on_board(v, 160 + v.r));
    mining_fields = mining_fields.filter(v => ore_nodes.some(vv => distance(v, vv) < v.r + 60));
    drifting_debris = [];
    pickups = [];
    const random = visual_random_from_seed((arcade.seed % 1e6)*29 + 131);
    const turn = random()*Math.PI*2;
    for (let i = 0; i < worm_mesas; ++i) {
        const a = turn + (i + (random() - 0.5)*0.5)/worm_mesas*Math.PI*2;
        const far = 0.62 + random()*0.2;
        const r = 74 + random()*46;
        const mesa = ore_node_new({x: Math.round(worm_middle.x + Math.cos(a)*worm_board[0]*far), y: Math.round(worm_middle.y + Math.sin(a)*worm_board[1]*far), r, hp: 1e6, max_hp: 1e6, type: 'great', field: -1, angle: random()*Math.PI*2, flash: 0});
        worm_run.mesas.push(mesa);
        ore_nodes.push(mesa);
    }
}

// Whether a point is on the board, `edge` m wider each way
function worm_on_board(p, edge = 0)
{
    return (Math.abs(p.x - worm_middle.x) < worm_board[0] + edge) && (Math.abs(p.y - worm_middle.y) < worm_board[1] + edge);
}

// The stage an arcade run of this world begins at (arcade_update): the first, or the one a death or a save came in
// (worm_kept)
function worm_resume(kept)
{
    const s = worm_run;
    const stage = Number.isInteger(kept?.stage) ? clamp(kept.stage, 1, worm_stage_most) : 1;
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

// What a save or a retry keeps (arcade_snapshot): the stage, what was swallowed before it, and the run's numbers as the
// world began
function worm_kept()
{
    const s = worm_run;
    const {score: score0 = 0, kills: kills0 = 0, run_time: run_time0 = 0} = arcade.world_start || {};
    // (the stage begins again, so what was swallowed in it does not count)
    return {stage: s.stage || s.from, total: s.total - s.fed, best: s.best, start: {score: score0, kills: kills0, run_time: run_time0}};
}

// How many rings it has once it has swallowed so much
function worm_rings(total)
{
    return Math.min(worm_body.most, worm_body.rings + total*worm_body.each);
}

// A stage begins (arcade_wave_start): the one before it done, or started at (the world's first, a retry's, the dev
// page's &wave=n): then you are set down in the middle
function worm_wave_start(n)
{
    const s = worm_run;
    const through = (n > 1) && (s.stage === n - 1);
    s.stage = n;
    if (!through) {
        Object.assign(s, {t: 0, herd: [], line: [], meal: null, meals: [], worm: worm_new(worm_start.x + 900, worm_start.y + 500, Math.PI)});
        Object.assign(player, {x: worm_start.x, y: worm_start.y, vx: 0, vy: 0, angle: 0, swallowed: 0});
        arcade_view_begin(worm_views[n], 0.85);
        update_camera(0, true);
        if (n > 1) {
            s.worm.rings = s.worm.grown = worm_rings(s.total);
            worm_mode(s.worm, 'lost');
        }
    }
    Object.assign(s, {began: s.t, fed: 0, over: 0, ride: null, herds: 0, herd_left: through ? 1 : 0, harvester: null, runner_left: worm_runner.first, harpoon_left: worm_harpoon.first, raider_left: 14});
    s.raiders = arcade_mode_pick(worm_raiders_all)[n] + arcade_level();
    if (n === 3) {
        s.harvester = worm_harvester_new();
    }
    if (worm_stage_news[n]) {
        show_toast(...worm_stage_news[n], 4.5, 'danger');
    }
    if (through) {
        arcade_view_widen(worm_views[n]);
        // a death from here on starts again at this stage
        arcade.world_start.snapshot = arcade_snapshot();
    }
}

// How many it has to swallow in this stage; none where the stage ends with the harvester or the flagship
function worm_quota()
{
    return Math.round(arcade_mode_pick(worm_quotas)[worm_run.stage]*(1 + worm_quota_more*arcade_level()));
}

function worm_update(dt)
{
    const s = worm_run;
    if (!s.stage) {
        return;
    }
    s.t += dt;
    worm_listen(dt);
    worm_herd_update(dt);
    worm_harvester_update(dt);
    worm_move(dt);
    worm_mouth_update(dt);
    worm_swallowed_update(dt);
    worm_breath_update(dt);
    worm_wall_update(dt);
    worm_look_update(dt);
    worm_meals_update();
    worm_runners_update(dt);
    worm_harpooners_update(dt);
    worm_raiders_update(dt);
    worm_ride_update(dt);
    worm_teach_update();
    worm_stage_update(dt);
}

// Whether a place is by a mesa, where the sand carries no sound
function worm_on_stone(p)
{
    return worm_run.mesas.some(v => distance(v, p) < v.r + worm_stone_quiet);
}

// Your line grows while your engine burns
function worm_listen(dt)
{
    const s = worm_run;
    const loud = ((player.engine_thrust > 0.05) || player.turbo_active) && !(player.swallowed > 0) && !worm_on_stone(player) && !s.ride;
    s.silent = loud ? 0 : s.silent + dt;
    const last = s.line[s.line.length - 1];
    if (loud && (!last || (distance(last, player) > worm_line_step))) {
        s.line.push({x: player.x, y: player.y, at: s.t});
    }
}

// ---- the worm

// A worm asleep under the sand: where its head is and how it lies, its height (over 0 out of the sand, 1 all of it),
// its pace; what it does (mode: worm_modes) and for how long still (left); how wide its mouth is; its rings and how
// many are drawn so far (grown); the way it has gone (way: x, y and z each worm_step m, from `base` m on) and how far
// that is (d); the bites running down it (gulps: rings behind its head); the s to its next lunge, that lunge's end
// (aim), the s its fuel burns, the s it chews, the s it is in a rage and the s it is deaf; whether it comes to its
// first meal (comes)
function worm_new(x, y, a)
{
    const out = {x, y, a, z: -1, pace: 0, mode: 'sleep', left: 0, t: 0, jaws: 0, rings: worm_body.rings, grown: worm_body.rings, way: null, base: 0, d: 0, gulps: [], lunge_left: worm_lunge.first, aim: null, spot: null, burns: 0, chews: 0, rage: 0, deaf: 0, comes: false};
    worm_lie(out, x, y, a);
    return out;
}

// It lies somewhere else, straight and all of it under the sand
function worm_lie(w, x, y, a)
{
    const way = {x: [], y: [], z: []};
    const back = Math.ceil(worm_body.most*worm_body.gap*(1 + worm_body.grows)/worm_step) + 8;
    for (let i = back; i >= 0; --i) {
        way.x.push(x - Math.cos(a)*i*worm_step);
        way.y.push(y - Math.sin(a)*i*worm_step);
        way.z.push(-1);
    }
    Object.assign(w, {x, y, a, z: -1, way, base: 0, d: back*worm_step});
}

// How large it is: 1, and more with each ring
function worm_size(w)
{
    return 1 + worm_body.grows*clamp((w.grown - worm_body.rings)/(worm_body.most - worm_body.rings), 0, 1);
}

// A place on its way, d m from where that began
function worm_way_at(w, d, out)
{
    const {x, y, z} = w.way;
    const at = clamp((d - w.base)/worm_step, 0, x.length - 1);
    const i = Math.min(Math.floor(at), x.length - 2);
    const f = at - i;
    out.x = x[i] + (x[i + 1] - x[i])*f;
    out.y = y[i] + (y[i + 1] - y[i])*f;
    out.z = z[i] + (z[i + 1] - z[i])*f;
    const back = Math.max(0, i - 2);
    const ahead = Math.min(x.length - 1, i + 3);
    out.a = Math.atan2(y[ahead] - y[back], x[ahead] - x[back]);
    return out;
}

// Where its i-th ring is (0 the one behind the head), and how it lies
function worm_ring_at(w, i, out)
{
    return worm_way_at(w, w.d - (i + 1.15)*worm_body.gap*worm_size(w), out);
}

// Its mouth's middle
function worm_mouth_at(w)
{
    const ahead = worm_mouth.ahead*worm_size(w);
    return {x: w.x + Math.cos(w.a)*ahead, y: w.y + Math.sin(w.a)*ahead};
}

function worm_mode(w, mode)
{
    w.mode = mode;
    w.t = 0;
    worm_modes[mode].start?.(w);
}

// It goes on at its pace, its head turning toward `to` (rad/s), and keeps its way
function worm_go(w, to, turn, dt)
{
    if (to !== null) {
        w.a = turn_toward(w.a, to, turn*dt);
    }
    const step = w.pace*dt;
    w.x += Math.cos(w.a)*step;
    w.y += Math.sin(w.a)*step;
    worm_keep_way(w);
}

// Its way goes on to where its head is now
function worm_keep_way(w)
{
    const {way} = w;
    const last = way.x.length - 1;
    // the last point is the head's own place; it is left behind once the head is a step on
    const px = way.x[last - 1];
    const py = way.y[last - 1];
    way.x[last] = w.x;
    way.y[last] = w.y;
    way.z[last] = w.z;
    const gone = Math.hypot(w.x - px, w.y - py);
    if (gone >= worm_step) {
        const n = Math.floor(gone/worm_step);
        const a = Math.atan2(w.y - py, w.x - px);
        way.x.pop();
        way.y.pop();
        way.z.pop();
        for (let i = 1; i <= n; ++i) {
            way.x.push(px + Math.cos(a)*i*worm_step);
            way.y.push(py + Math.sin(a)*i*worm_step);
            way.z.push(w.z);
        }
        way.x.push(w.x);
        way.y.push(w.y);
        way.z.push(w.z);
    }
    w.d = w.base + (way.x.length - 2)*worm_step + Math.hypot(w.x - way.x[way.x.length - 2], w.y - way.y[way.y.length - 2]);
    const most = Math.ceil(worm_body.most*worm_body.gap*(1 + worm_body.grows)/worm_step) + 260;
    if (way.x.length > most + 200) {
        way.x.splice(0, 200);
        way.y.splice(0, 200);
        way.z.splice(0, 200);
        w.base += 200*worm_step;
    }
}

// Its height goes toward what it does
function worm_height(w, want, quick, dt)
{
    w.z += (want - w.z)*Math.min(1, dt*quick);
}

// How far the head is behind the end of a line (m), and the line's points it has come to dropped
function worm_line_gap(w, line)
{
    while ((line.length > 1) && ((distance(w, line[0]) < 46) || (distance(w, line[1]) < distance(w, line[0])))) {
        line.shift();
    }
    return line.length ? distance(w, line[0]) + (line.length - 1)*worm_line_step : 0;
}

// It takes your line up again where it is nearest to it
function worm_line_catch(w)
{
    const {line} = worm_run;
    let best = 0;
    for (let i = 1; i < line.length; ++i) {
        if (distance(w, line[i]) < distance(w, line[best])) {
            best = i;
        }
    }
    line.splice(0, best);
}

// A line's points it has come to dropped, and which way it goes on from there
function worm_line_way(w, line)
{
    worm_line_gap(w, line);
    const next = line[Math.min(2, line.length - 1)];
    return next ? Math.atan2(next.y - w.y, next.x - w.x) : w.a;
}

// The harpooners' lines in it
function worm_cables()
{
    return enemies.filter(v => (v.hp > 0) && (v.task?.part === 'harpooner') && v.task.cable);
}

// What it does, by mode: how it begins, and each frame
const worm_modes = {
    // under the sand: before it wakes the sand trembles, and a ridge comes fast to the end of the first column
    sleep: {
        frame: function (w, dt) {
            const {t} = worm_run;
            if (t < worm_opening.off) {
                w.pace = 0;
                return;
            }
            const first = worm_first_meal();
            if (!w.comes) {
                w.comes = true;
                const a = Math.atan2(first.y - player.y, first.x - player.x) + rand(-0.4, 0.4);
                worm_lie(w, first.x + Math.cos(a)*worm_opening.far, first.y + Math.sin(a)*worm_opening.far, a + Math.PI);
                sfx('worm_sink', 1, worm_heard(w));
            }
            shake = Math.max(shake, 2 + 7*clamp(1 - distance(w, first)/worm_opening.far, 0, 1));
            w.z = -0.4;
            w.pace = distance(w, first)/Math.max(0.12, worm_opening.there - t);
            worm_go(w, Math.atan2(first.y - w.y, first.x - w.x), 20, dt);
            if (t > worm_opening.there) {
                worm_wake(w, first);
            }
        },
    },
    // after you: along your line, up and down as it goes; where the line ends in silence it goes under (under)
    hunt: {
        frame: function (w, dt) {
            const s = worm_run;
            const cruise = cruise_speed();
            const {line} = s;
            const gap = worm_line_gap(w, line);
            w.lunge_left -= dt;
            if (!line.length) {
                if (s.silent > 0.6) {
                    worm_mode(w, 'lost');
                }
                worm_go(w, null, 0, dt);
                return;
            }
            const cables = worm_cables().length;
            if (cables >= worm_harpoon.holds) {
                worm_mode(w, 'tied');
                return;
            }
            if (s.silent > worm_silent_after) {
                worm_mode(w, 'under');
                return;
            }
            const want = arcade_mode_pick(worm_follow);
            const slow = ((w.chews > 0) ? 0.45 : 1)*(1 - cables*worm_harpoon.slows)*((w.rage > 0) ? 1.3 : 1);
            const own = clamp(Math.hypot(player.vx, player.vy)/cruise, worm_pace.floor, 3.3);
            const pace = cruise*slow*clamp(own + (gap - want)*worm_pace.each, worm_pace.least, worm_pace.most);
            const to = worm_line_way(w, line);
            // it slows down to turn, or it would go round and round a point of the line
            const bends = clamp(1.3 - Math.abs(worm_turn_between(w.a, to))*0.9, 0.22, 1);
            w.pace += (pace*bends - w.pace)*Math.min(1, dt*((bends < 0.8) ? 9 : 3.4));
            // it rides up and down as it goes
            worm_height(w, 0.5 + 0.62*Math.sin(w.d/215), 3.2, dt);
            w.jaws += (((w.chews > 0) ? 0.05 : (gap < want*1.25) ? 0.6 : 0.4) - w.jaws)*Math.min(1, dt*5);
            worm_go(w, to, worm_turn*Math.max(1, w.pace/cruise), dt);
            const d = distance(w, player);
            const [near, far] = worm_lunge.from;
            const ahead = Math.abs(worm_turn_between(w.a, Math.atan2(player.y - w.y, player.x - w.x))) < 1.2;
            if ((w.lunge_left <= 0) && (d > near) && (d < far) && ahead && !s.over && !(player.swallowed > 0)) {
                worm_mode(w, 'rear');
            }
        },
    },
    // silence: it runs under the sand to where the noise ended, whatever you do meanwhile, and comes up there
    under: {
        start: function (w) {
            const {line} = worm_run;
            const last = line[line.length - 1];
            w.spot = {x: last.x, y: last.y};
            w.trail = line.splice(0);
        },
        frame: function (w, dt) {
            const to = worm_line_way(w, w.trail);
            const far = distance(w, w.spot);
            const bends = clamp(1.3 - Math.abs(worm_turn_between(w.a, to))*0.9, 0.22, 1);
            w.pace += (cruise_speed()*1.9*bends*(1 - worm_cables().length*worm_harpoon.slows*0.6) - w.pace)*Math.min(1, dt*9);
            worm_height(w, (far < 420) ? -0.7 : 0.2, 5, dt);
            w.jaws += (0.3 - w.jaws)*Math.min(1, dt*5);
            worm_go(w, to, worm_turn*2, dt);
            if ((far < 60) || (w.t > 4)) {
                worm_mode(w, 'rise');
            }
        },
    },
    // it rears and roars, its mouth wide, and turns to where you are: so one step aside once its way is fixed is enough
    rear: {
        start: function (w) {
            w.left = arcade_mode_pick(worm_lunge.rears);
            w.aim = null;
            sfx('worm_roar', 1, worm_heard(w));
            shake = Math.max(shake, 7);
        },
        frame: function (w, dt) {
            w.left -= dt;
            w.pace += (cruise_speed()*0.35 - w.pace)*Math.min(1, dt*6);
            worm_height(w, 1.25, 7, dt);
            w.jaws += (1 - w.jaws)*Math.min(1, dt*7);
            const fixed = w.left < worm_lunge.fixed;
            if (!fixed || !w.aim) {
                const a = Math.atan2(player.y - w.y, player.x - w.x);
                const long = Math.min(worm_lunge.most, distance(w, player) + worm_lunge.past);
                w.aim = {a, x: w.x + Math.cos(a)*long, y: w.y + Math.sin(a)*long, long};
            }
            worm_go(w, w.aim.a, 7, dt);
            if (w.left <= 0) {
                worm_mode(w, 'lunge');
            }
        },
    },
    // straight on, all the way to where it aimed
    lunge: {
        start: function (w) {
            w.a = w.aim.a;
            w.left = distance(w, w.aim)/worm_lunge.speed;
            sfx('worm_lunge', 1, worm_heard(w));
        },
        frame: function (w, dt) {
            w.left -= dt;
            w.pace = worm_lunge.speed;
            worm_height(w, 1.1, 9, dt);
            w.jaws += (1 - w.jaws)*Math.min(1, dt*9);
            worm_go(w, w.aim.a, 9, dt);
            if (w.left <= 0) {
                worm_lunge_over(w);
            }
        },
    },
    // where the noise ended: the sand sinks, and its mouth comes up round all that stands there
    rise: {
        start: function (w) {
            w.left = worm_rise.warns;
            sfx('worm_sink', 0.9, worm_heard(w.spot));
        },
        frame: function (w, dt) {
            w.left -= dt;
            worm_height(w, -1, 8, dt);
            w.pace = distance(w, w.spot)*6;
            worm_go(w, Math.atan2(w.spot.y - w.y, w.spot.x - w.x), 12, dt);
            if (w.left <= 0) {
                worm_mode(w, 'maw');
            }
        },
    },
    maw: {
        start: function (w) {
            w.left = worm_rise.stays;
            w.jaws = 1;
            w.pace = 0;
            worm_rise_bite(w);
        },
        frame: function (w, dt) {
            w.left -= dt;
            w.jaws = clamp(w.left/worm_rise.stays*2 - 0.7, 0, 1);
            worm_height(w, -1, 1, dt);
            if (w.left <= 0) {
                w.spot = null;
                w.lunge_left = Math.max(w.lunge_left, 2.5);
                worm_line_catch(w);
                worm_mode(w, worm_run.line.length ? 'hunt' : 'lost');
            }
        },
    },
    // no noise: it circles, a ridge in the sand
    lost: {
        frame: function (w, dt) {
            w.pace += (170 - w.pace)*Math.min(1, dt*2);
            worm_height(w, -0.45, 2.5, dt);
            w.jaws += (0 - w.jaws)*Math.min(1, dt*4);
            worm_go(w, w.a + 0.9, 0.75, dt);
            w.deaf = Math.max(0, w.deaf - dt);
            if (worm_run.line.length && !worm_run.over && !(w.deaf > 0)) {
                worm_line_catch(w);
                worm_mode(w, 'hunt');
            }
        },
    },
    // tied down by the harpooners: it throws itself about until their lines are cut
    tied: {
        start: function (w) {
            w.a0 = w.a;
            w.roars = 0;
            shake = Math.max(shake, 9);
        },
        frame: function (w, dt) {
            w.roars -= dt;
            if (w.roars <= 0) {
                w.roars = 2.6;
                sfx('worm_roar', 0.8, worm_heard(w), undefined, 1.12);
            }
            w.pace = 46*Math.max(0, Math.sin(w.t*5.2));
            worm_height(w, 0.95 + 0.25*Math.sin(w.t*4.1), 6, dt);
            w.jaws += (0.45 + 0.45*Math.sin(w.t*6.3) - w.jaws)*Math.min(1, dt*9);
            worm_go(w, w.a0 + Math.sin(w.t*3.1)*0.8, 5, dt);
            if (w.t > worm_harpoon.tears) {
                worm_tears_loose(w);
            }
            if (worm_cables().length < worm_harpoon.holds) {
                worm_line_catch(w);
                w.rage = worm_harpoon.rage;
                w.lunge_left = Math.min(w.lunge_left, 1.2);
                worm_mode(w, 'hunt');
            }
        },
    },
    // the Sawtooth in its jaws: it shakes it, then throws it
    holds: {
        start: function (w) {
            w.left = 0.95;
            sfx('worm_snap', 1, worm_heard(w));
        },
        frame: function (w, dt) {
            w.left -= dt;
            w.pace = 0;
            worm_height(w, 1.2, 8, dt);
            w.jaws = 0.55 + 0.12*Math.sin(w.t*30);
            w.a += Math.sin(w.t*21)*2.6*dt;
            worm_go(w, null, 0, dt);
            worm_saw_held(w, dt);
        },
    },
    // it comes for you, under the sand, and is there in time wherever you fly
    mount: {
        start: function (w) {
            w.left = worm_ride.waits;
            sfx('worm_comes', 1, player);
        },
        frame: function (w, dt) {
            w.left -= dt;
            shake = Math.max(shake, 9*(1 - w.left/worm_ride.waits));
            worm_height(w, -0.5, 7, dt);
            w.jaws += (0 - w.jaws)*Math.min(1, dt*6);
            w.pace = distance(w, player)/Math.max(0.05, w.left);
            w.spot = {x: player.x, y: player.y};
            worm_go(w, Math.atan2(player.y - w.y, player.x - w.x), 16, dt);
            if (w.left <= 0) {
                worm_mode(w, 'ridden');
            }
        },
    },
    // you on its head: it goes where your ship points, and never stands still
    ridden: {
        start: function (w) {
            w.spot = null;
            w.a = player.angle;
            w.jaws = 1;
            w.z = 0.2;
            stop_turbo();
            shake = Math.max(shake, 24);
            hit_stop_start(0.09);
            explode(player.x, player.y, 260, worm_colors.sand, 0, 'hushed', 18, 0.2);
            ring(player.x, player.y, worm_colors.sand, 420, 0.8);
            sfx('worm_rise', 1, player);
            sfx('worm_ride', 1, player);
            show_toast('RIDE IT', 'STEER IT THROUGH THEM · TURBO IS ITS LUNGE', 4.5, 'income');
        },
        frame: function (w, dt) {
            const {ride} = worm_run;
            ride.left -= dt;
            // (round before the edge of the board, whatever the keys say)
            if (!worm_on_board(player, 60)) {
                player.angle = turn_toward(player.angle, Math.atan2(worm_middle.y - player.y, worm_middle.x - player.x), 5*dt);
            }
            const pace = Math.max(Math.hypot(player.vx, player.vy), cruise_speed()*worm_ride.pace);
            w.pace += (pace - w.pace)*Math.min(1, dt*6);
            Object.assign(player, {vx: Math.cos(player.angle)*w.pace, vy: Math.sin(player.angle)*w.pace});
            Object.assign(w, {x: player.x, y: player.y, a: turn_toward(w.a, player.angle, 9*dt)});
            worm_height(w, 0.95 + 0.3*Math.sin(w.d/215), 6, dt);
            w.jaws += (((w.chews > 0) ? 0.15 : 1) - w.jaws)*Math.min(1, dt*14);
            worm_keep_way(w);
            if (ride.left <= 0) {
                worm_mode(w, 'leap');
            }
        },
    },
    // it leaps with you, and at the top you are off
    leap: {
        start: function (w) {
            stop_turbo();
            w.left = worm_ride.leaps;
            w.a = player.angle;
            w.off = false;
            shake = Math.max(shake, 14);
            explode(w.x, w.y, 200, worm_colors.sand, 0, 'hushed', 12, 0.1);
            sfx('worm_leap', 1, player);
            arcade.slowmo = Math.max(arcade.slowmo || 0, 0.7);
        },
        frame: function (w, dt) {
            w.left -= dt;
            const k = 1 - w.left/worm_ride.leaps;
            w.pace = worm_ride.leap_pace;
            w.z = Math.max(-0.2, worm_ride.high*Math.sin(Math.PI*clamp(k, 0, 1)));
            w.jaws += (0.35 - w.jaws)*Math.min(1, dt*6);
            worm_go(w, null, 0, dt);
            if (k < 0.5) {
                Object.assign(player, {x: w.x, y: w.y, vx: Math.cos(w.a)*w.pace, vy: Math.sin(w.a)*w.pace});
            }
            else if (!w.off) {
                // up and to one side, out of the way of all the rest of it
                w.off = true;
                const a = w.a + ((Math.random() < 0.5) ? 0.9 : -0.9);
                Object.assign(player, {vx: Math.cos(a)*cruise_speed()*0.9, vy: Math.sin(a)*cruise_speed()*0.9});
                sfx('worm_spit', 0.8, player);
            }
            if (w.left <= 0) {
                worm_mode(w, 'dives');
            }
        },
    },
    // back into the sand, and all of it after its head
    dives: {
        start: function (w) {
            shake = Math.max(shake, 22);
            explode(w.x, w.y, 300, worm_colors.sand, 0, 'hushed', 18, 0.2);
            ring(w.x, w.y, worm_colors.sand, 460, 0.9);
            sfx('worm_rise', 1, worm_heard(w));
            worm_ride_over();
        },
        frame: function (w, dt) {
            worm_height(w, -1.2, 9, dt);
            w.jaws = 0;
            w.pace += (720 - w.pace)*Math.min(1, dt*2);
            worm_go(w, w.a + 0.5, 0.5, dt);
        },
    },
};

// Nobody cut it loose: its lines snap, and those who held them are gone with them
function worm_tears_loose(w)
{
    for (const v of worm_cables()) {
        v.hp = 0;
        explode(v.x, v.y, 90, worm_colors.hot, 0, 'blast', 8);
    }
    shake = Math.max(shake, 14);
    sfx('worm_roar', 1, worm_heard(w));
}

function worm_lunge_over(w)
{
    w.lunge_left = arcade_mode_pick(worm_lunge.rests)*rand(0.85, 1.15);
    w.aim = null;
    w.jaws = 0;
    worm_line_catch(w);
    worm_mode(w, 'hunt');
    sfx('worm_snap', 0.8, worm_heard(w));
}

// The least turn from one way to another (rad, signed)
function worm_turn_between(a, b)
{
    return Math.atan2(Math.sin(b - a), Math.cos(b - a));
}

function worm_move(dt)
{
    const {worm: w} = worm_run;
    w.t += dt;
    for (const key of ['burns', 'chews', 'rage']) {
        w[key] = Math.max(0, w[key] - dt);
    }
    w.grown += (w.rings - w.grown)*Math.min(1, dt*0.8);
    for (let i = w.gulps.length - 1; i >= 0; --i) {
        w.gulps[i].at += dt*16;
        if (w.gulps[i].at > w.grown) {
            w.gulps.splice(i, 1);
        }
    }
    worm_modes[w.mode].frame(w, dt);
}

// Where it wakes: the far end of the first column, which is in view (another may have come by then, that is not)
function worm_first_meal()
{
    const {herd} = worm_run;
    const [first] = herd.filter(v => !v.gone && (v.column === herd[0].column)).sort((v, vv) => distance(vv, player) - distance(v, player));
    return first || {x: player.x + 500, y: player.y};
}

// It wakes: up out of the sand under that
function worm_wake(w, first)
{
    const s = worm_run;
    s.line = [];
    w.spot = {x: first.x, y: first.y};
    worm_mode(w, 'rise');
    shake = Math.max(shake, 12);
    s.waking = true;
}

// ---- what it swallows

// Whether it can swallow this raider: all but a flagship and what is built
function worm_eats(v)
{
    return (v.hp > 0) && (v.type !== 'boss') && !v.anchor;
}

// It comes up round all within reach of its spot
function worm_rise_bite(w)
{
    const s = worm_run;
    const {spot} = w;
    const reach = worm_rise.reach*worm_size(w);
    shake = Math.max(shake, 16);
    explode(spot.x, spot.y, 150, worm_colors.sand, 0, 'hushed', 10, 0.1);
    ring(spot.x, spot.y, worm_colors.sand, reach*1.7, 0.7);
    sfx('worm_rise', 1, worm_heard(spot));
    const near = [...s.herd.filter(v => !v.gone), ...enemies.filter(worm_eats)].filter(v => distance(v, spot) < reach + v.r*0.5);
    near.sort((v, vv) => distance(v, spot) - distance(vv, spot));
    for (const v of near) {
        worm_swallow(v);
    }
    worm_harvester_rise(spot, reach);
    if (distance(player, spot) < reach*0.62) {
        worm_swallow_you();
    }
    // those it did not get are thrown off
    blast_add(spot.x, spot.y, reach*1.6, 0, 0, 380, {});
    if (s.waking) {
        s.waking = false;
        show_toast('THE WORM WAKES', 'IT HUNTS YOUR ENGINE · LEAD IT THROUGH THEM', 4.5, 'danger');
    }
}

// Its mouth, while it is open and out of the sand: what is ahead is drawn in, and what is in it is swallowed, or bitten
// where that is too large
function worm_mouth_update(dt)
{
    const s = worm_run;
    const {worm: w} = s;
    if (!['hunt', 'under', 'rear', 'lunge', 'ridden', 'leap'].includes(w.mode) || (w.z < -0.6) || (w.chews > 0.25)) {
        return;
    }
    const size = worm_size(w);
    const m = worm_mouth_at(w);
    const rides = !!s.ride;
    // what is in it goes down whole in a lunge, and when you ride it
    const lunges = (w.mode === 'lunge') || rides;
    const bite = worm_mouth.bite*size*(rides ? worm_ride.wide : lunges ? 1.2 : 1);
    const draws = worm_mouth.draws*size*(rides ? worm_ride.wide : 1);
    for (const list of [s.herd, enemies]) {
        for (const v of list) {
            if ((list === enemies) ? !worm_eats(v) : v.gone) {
                continue;
            }
            const d = distance(m, v);
            if (d < bite + v.r*0.5) {
                if (lunges || (v.bites === undefined) || (v.bites <= 1)) {
                    worm_swallow(v);
                }
                else if (!(s.t - v.bit < 0.8)) {
                    worm_bite(v);
                }
            }
            else if ((d < draws) && (rides || !(v.bites > 1)) && (Math.cos(Math.atan2(v.y - m.y, v.x - m.x) - w.a) > 0.4)) {
                const k = worm_mouth.pull*dt/d;
                v.x += (m.x - v.x)*k;
                v.y += (m.y - v.y)*k;
            }
        }
    }
    if (rides) {
        worm_ride_bite(m, bite);
        return;
    }
    worm_harvester_bite(m, bite, lunges);
    worm_saw_meet(m, bite);
    // (rearing it only aims, and under the sand it does not see you: it comes up at its spot)
    if ((distance(m, player) < bite*0.8 + player.r*0.4) && !['rear', 'under'].includes(w.mode)) {
        worm_swallow_you();
    }
}

// A piece is bitten out of one too large to swallow in passing
function worm_bite(v)
{
    const s = worm_run;
    v.bites--;
    v.bit = s.t;
    s.worm.chews = 0.35;
    s.worm.jaws = 0;
    burst(v.x, v.y, worm_colors.plate, 14, 240);
    explode(v.x, v.y, 60, worm_colors.hot, 0, 'hushed', 5);
    sfx('worm_snap', 1, worm_heard(v));
}

// One is swallowed: a gulp a note above the last, the worm a piece longer, and the meal goes on
function worm_swallow(v)
{
    const s = worm_run;
    const {worm: w} = s;
    if (s.herd.includes(v)) {
        v.gone = 'eaten';
        if (v.kind === 'tanker') {
            w.burns = worm_fire.burns;
            sfx('worm_fuel', 1, worm_heard(w));
            worm_teach('fire', 'THAT ONE CARRIED FUEL', 'IT BREATHES FIRE FOR A WHILE');
        }
    }
    else {
        v.hp = 0;
        v.eaten = true;
    }
    kills++;
    sfx('worm_gulp', 1, worm_heard(v));
    worm_meal_add(v, worm_prey[v.kind]?.worth || 1);
    w.gulps.push({at: 0, big: v.kind === 'hauler'});
    burst(v.x, v.y, worm_colors.plate, 10, 190);
    explode(v.x, v.y, 26, worm_colors.dust, 0, 'spark');
}

// Another of the meal, or one that counts as so many
function worm_meal_add(v, worth = 1)
{
    const s = worm_run;
    if (!s.meal) {
        s.meal = {n: 0, at: s.t, began: s.t, x: v.x, y: v.y, over: Infinity, points: 0, pay: 0, ride: !!s.ride};
        s.meals.push(s.meal);
    }
    const {meal} = s;
    for (let i = 0; i < worth; ++i) {
        meal.n++;
        const each = Math.min(meal.n, worm_meal.most);
        meal.points += meal.ride ? worm_ride.points : each*worm_meal.points;
        meal.pay += meal.ride ? worm_ride.pay : each*worm_meal.pay;
    }
    Object.assign(meal, {at: s.t, x: v.x, y: v.y});
    s.fed += worth;
    s.total += worth;
    if (meal.ride) {
        s.ride.n = meal.n;
    }
    else {
        s.best = Math.max(s.best, meal.n);
    }
    s.worm.rings = Math.min(worm_body.most, s.worm.rings + worth*worm_body.each);
    // the count climbs a step with each; on its back, where they are many more, with every third
    const step = Math.min(Math.floor((meal.n - 1)/(meal.ride ? 3 : 1)), worm_notes.length - 1);
    sfx('worm_note', 1, worm_heard(v), undefined, Math.pow(2, worm_notes[step]/12));
}

// A meal is over once it has had nothing for a while; the ride's with the ride
function worm_meals_update()
{
    const s = worm_run;
    const {meal} = s;
    if (meal && !meal.ride && (s.t - meal.at > worm_meal.gap)) {
        worm_meal_end();
    }
    while (s.meals.length && (s.t - s.meals[0].over > (s.meals[0].ride ? 2.6 : 1.6))) {
        s.meals.shift();
    }
}

// It is paid, and a large one leaves a repair kit
function worm_meal_end()
{
    const s = worm_run;
    const {meal} = s;
    if (!meal) {
        return;
    }
    s.meal = null;
    meal.over = s.t;
    meal.points = Math.round(meal.points);
    meal.pay = Math.round(meal.pay);
    score += meal.points;
    salvage += meal.pay;
    play_log_earn('meals', meal.pay);
    if ((meal.n >= worm_meal.kit) && !meal.ride) {
        drop_pickup(meal.x, meal.y, 'medkit');
        sfx('upgrade');
    }
}

// You are swallowed: dark for a moment, then out again ahead of it
function worm_swallow_you()
{
    const s = worm_run;
    if ((player.invincible > 0) || (player.swallowed > 0) || (state !== 'playing')) {
        return;
    }
    player.swallowed = worm_harm.dark;
    player.invincible = Math.max(player.invincible || 0, worm_harm.dark + 1.4);
    stop_turbo();
    s.line = [];
    s.gulped_for = arcade_mode_pick(worm_harm.swallowed)*hull_max();
    s.worm.gulps.push({at: 0, big: true});
    sfx('worm_gulp', 1, player, undefined, 0.6);
    hit_stop_start(0.08);
    shake = Math.max(shake, 18);
}

// Your moment in it, and out
function worm_swallowed_update(dt)
{
    const s = worm_run;
    if (!(player.swallowed > 0)) {
        return;
    }
    const {worm: w} = s;
    player.swallowed -= dt;
    Object.assign(player, {x: w.x, y: w.y, vx: 0, vy: 0});
    if (player.swallowed > 0) {
        return;
    }
    const m = worm_mouth_at(w);
    const a = w.a + rand(-0.5, 0.5);
    Object.assign(player, {swallowed: 0, x: m.x + Math.cos(a)*90, y: m.y + Math.sin(a)*90, vx: Math.cos(a)*worm_harm.spits, vy: Math.sin(a)*worm_harm.spits, angle: a});
    s.line = [];
    w.lunge_left = Math.max(w.lunge_left, 6);
    w.deaf = worm_harm.rests;
    worm_mode(w, 'lost');
    const kept = player.invincible;
    player.invincible = 0;
    damage_player(s.gulped_for, false, 'worm');
    player.invincible = Math.max(player.invincible || 0, kept);
    sfx('worm_spit', 1, player);
    explode(player.x, player.y, 60, worm_colors.sand, 0, 'hushed');
    show_toast('IT SPAT YOU OUT', 'STEP ASIDE WHEN IT REARS', 3, 'danger');
}

// Its breath while fuel burns in it: all that is ahead of its mouth burns
function worm_breath_update(dt)
{
    const s = worm_run;
    const {worm: w} = s;
    if (!(w.burns > 0) || (w.z < -0.2)) {
        return;
    }
    const m = worm_mouth_at(w);
    const reach = worm_fire.reach*worm_size(w);
    for (const list of [s.herd, enemies]) {
        for (const v of list) {
            if (((list === enemies) ? !(v.hp > 0) : v.gone) || (distance(v, m) > reach + v.r)) {
                continue;
            }
            if (Math.abs(worm_turn_between(w.a, Math.atan2(v.y - m.y, v.x - m.x))) > worm_fire.half) {
                continue;
            }
            if (list === enemies) {
                damage_enemy(v, ((v.type === 'boss') ? arcade_flagship_whole(v)*0.03 : v.max_hp*2.4)*dt, true);
                continue;
            }
            v.heat += dt*2.6/worm_prey[v.kind].bites;
            if (v.heat > 1) {
                worm_burn(v);
            }
        }
    }
}

// One burns: a tanker goes up, and those beside it with it
function worm_burn(v)
{
    const s = worm_run;
    v.gone = 'burnt';
    kills++;
    const fuel = v.kind === 'tanker';
    explode(v.x, v.y, fuel ? 170 : 70, worm_colors.hot, 0, 'blast', fuel ? 14 : 6, fuel ? 0.2 : 0);
    worm_meal_add(v, worm_prey[v.kind].worth);
    if (!fuel) {
        return;
    }
    for (const vv of s.herd) {
        if (!vv.gone && (distance(vv, v) < 190)) {
            vv.heat += 1.1;
        }
    }
    blast_add(v.x, v.y, 190, v.r, 40, 420, {});
}

// Its body out of the sand is a wall: shots stop at it, raiders break on it, and you scrape along it
function worm_wall_update(dt)
{
    const s = worm_run;
    const {worm: w} = s;
    s.scrape_left = Math.max(0, s.scrape_left - dt);
    if (w.mode === 'sleep') {
        return;
    }
    const half = worm_body.half*worm_size(w);
    const p = {x: 0, y: 0, a: 0, z: 0};
    const n = Math.floor(w.grown);
    for (let i = 1; i < n; ++i) {
        worm_ring_at(w, i, p);
        if (p.z < 0.12) {
            continue;
        }
        const wide = half*worm_taper(i, n);
        for (const b of hostile) {
            if ((b.life > 0) && (Math.abs(b.x - p.x) < wide) && (Math.abs(b.y - p.y) < wide)) {
                b.life = 0;
                burst(b.x, b.y, b.color || gold, 3, 60);
            }
        }
        if (!s.ride && !(player.swallowed > 0) && !s.scrape_left && !(player.invincible > 0) && (distance(p, player) < wide + player.r*0.7)) {
            s.scrape_left = worm_harm.every;
            const a = Math.atan2(player.y - p.y, player.x - p.x);
            player.vx = Math.cos(a)*300 + player.vx*0.3;
            player.vy = Math.sin(a)*300 + player.vy*0.3;
            damage_player(worm_harm.scrape*hull_max(), false, 'worm');
            sfx('worm_scrape', 0.9, player);
        }
        for (const v of enemies) {
            if ((v.hp > 0) && !v.task && !v.anchor && (v.type !== 'boss') && (distance(p, v) < wide + v.r*0.4)) {
                const a = Math.atan2(v.y - p.y, v.x - p.x);
                v.x = p.x + Math.cos(a)*(wide + v.r*0.4);
                v.y = p.y + Math.sin(a)*(wide + v.r*0.4);
                damage_enemy(v, v.max_hp*dt*1.5, true);
            }
        }
    }
}

// How wide its i-th ring of n is against the widest: thinner toward the tail
function worm_taper(i, n)
{
    const k = i/Math.max(1, n - 1);
    return (k < 0.5) ? 1 : 1 - (k - 0.5)*(k - 0.5)*2.7;
}

// ---- who it would take now

// Those it would swallow now glow, and are counted: on your line, in its lunge's way, or round where it will come up
function worm_look_update(dt)
{
    const s = worm_run;
    s.look_left -= dt;
    if (s.look_left <= 0) {
        s.look_left = 0.09;
        worm_look();
    }
    const k = Math.min(1, dt*10);
    for (const v of s.herd) {
        v.gold += ((v.due ? 1 : 0) - v.gold)*k;
    }
    for (const v of s.harvester ? [s.harvester, ...s.harvester.tracks] : []) {
        v.gold += ((v.due ? 1 : 0) - v.gold)*k;
    }
    for (const {task} of enemies) {
        if (task) {
            task.gold = (task.gold || 0) + ((task.due ? 1 : 0) - (task.gold || 0))*k;
        }
    }
}

// The way it will go now: from its head along your line, or its lunge's; and where it will come up, if it will
function worm_ahead()
{
    const {worm: w} = worm_run;
    const way = [];
    let spot = null;
    if (['rear', 'lunge'].includes(w.mode) && w.aim) {
        way.push(w, w.aim);
    }
    else if (['hunt', 'under'].includes(w.mode)) {
        const line = (w.mode === 'under') ? w.trail : worm_run.line;
        way.push(w);
        for (let i = 0; i < line.length; i += 3) {
            way.push(line[i]);
        }
        if (line.length) {
            way.push(line[line.length - 1]);
        }
        spot = (w.mode === 'under') ? w.spot : null;
    }
    else if (['rise', 'maw', 'mount'].includes(w.mode)) {
        ({spot} = w);
    }
    return {way, spot};
}

function worm_look()
{
    const s = worm_run;
    const {worm: w} = s;
    const size = worm_size(w);
    const {way, spot} = worm_ahead();
    const pace = Math.max(260, (w.mode === 'rear') ? worm_lunge.speed : w.pace);
    s.due = 0;
    s.spot = spot;
    // from its back all of them are yours
    if (s.ride) {
        for (const v of s.herd) {
            v.due = w.mode === 'ridden';
        }
        return;
    }
    for (const v of s.herd) {
        v.due = !v.gone && worm_would_take(v, way, spot, pace, size);
        s.due += v.due ? worm_prey[v.kind].worth : 0;
    }
    for (const v of enemies) {
        if (v.task) {
            v.task.due = worm_eats(v) && worm_would_take(v, way, spot, pace, size);
            s.due += v.task.due ? 1 : 0;
        }
    }
    // the Sawtooth, while it is stuck
    const boss = worm_saw_boss();
    const d = boss && boss_states.get(boss)?.duel;
    if (d) {
        d.due = (boss_states.get(boss).exposed > 0) && worm_would_take(boss, way, null, pace, size);
        s.due += d.due ? 1 : 0;
    }
    const {harvester} = s;
    for (const v of harvester?.tracks || []) {
        const at = worm_track_at(harvester, v);
        v.due = (v.left > 0) && worm_would_take({...at, r: worm_harvester.near}, way, null, pace, size);
    }
    if (harvester) {
        harvester.due = (harvester.stands > 0) && !harvester.gone && worm_would_take({x: harvester.x, y: harvester.y, r: worm_harvester.half[1]}, way, spot, pace, size);
    }
}

function worm_would_take(v, way, spot, pace, size)
{
    if (spot && (distance(v, spot) < worm_rise.reach*size + v.r*0.5)) {
        return true;
    }
    const bite = worm_mouth.bite*size + v.r*0.4;
    let gone = 0;
    for (let i = 1; i < way.length; ++i) {
        const at = gone/pace;
        const p = {x: v.x + (v.vx || 0)*at, y: v.y + (v.vy || 0)*at};
        if (segment_distance(p, way[i - 1], way[i]) < bite) {
            return true;
        }
        gone += distance(way[i - 1], way[i]);
    }
    return false;
}

// ---- the crawlers

function worm_prey_new(kind, x, y, a, more)
{
    const {r, bites, rests} = worm_prey[kind];
    return {kind, x, y, a, armed: kind === 'hauler', vx: 0, vy: 0, r, bites, bit: -9, gone: null, came: 0, due: false, gold: 0, shot_left: rand(0.3, 1)*arcade_mode_pick(rests), left: 0, aim: a, heat: 0, ...more};
}

// A column: crawlers one behind the other on a wide bend across the board, out of a cloud of dust; `near` m off you, or
// where there is room
function worm_column_new(near)
{
    const s = worm_run;
    const made = worm_column.made[s.stage];
    const kinds = [...made[s.herds % made.length]];
    for (let i = 0; i < Math.floor(arcade_level()/3); ++i) {
        kinds.push('crawler');
    }
    let best = null;
    for (let tries = 0; (tries < 60) && !best; ++tries) {
        const over = (Math.random() < 0.5) ? -1 : 1;
        const a = near ? over*(Math.PI/2 + rand(-0.4, 0.4)) : Math.random()*Math.PI*2;
        const far = near || 620 + Math.random()*560;
        const p = {x: player.x + Math.cos(a)*far, y: player.y + Math.sin(a)*far, a: Math.random()*Math.PI*2};
        // (the first drives over or under you across the wide side of the view, so you see it whole, and what comes for
        // it)
        if (near) {
            p.a = a + Math.PI/2;
            p.x += Math.cos(p.a)*180;
            p.y += Math.sin(p.a)*180;
        }
        const head = {x: p.x + Math.cos(p.a)*600, y: p.y + Math.sin(p.a)*600};
        if (worm_on_board(p, -150) && worm_on_board(head, -100) && s.mesas.every(v => segment_distance(v, p, head) > v.r + 110) && s.herd.every(v => v.gone || (distance(v, p) > 380))) {
            best = p;
        }
    }
    if (!best) {
        return false;
    }
    s.herds++;
    const column = {id: s.herds, a: best.a, bend: (Math.random() - 0.5)*0.055};
    for (const [i, kind] of kinds.entries()) {
        const back = i*worm_column.apart;
        s.herd.push(worm_prey_new(kind, best.x - Math.cos(best.a)*back, best.y - Math.sin(best.a)*back, best.a, {column, i, came: -i*0.12, armed: (kind === 'hauler') || (i === 0)}));
    }
    return true;
}

function worm_herd_update(dt)
{
    const s = worm_run;
    s.herd = s.herd.filter(v => !v.gone);
    const columns = [];
    for (const v of s.herd) {
        // the first of each comes first in the list
        if (!columns.includes(v.column)) {
            columns.push(v.column);
            worm_column_steer(v, dt);
        }
    }
    for (const v of s.herd) {
        v.came += dt;
        if (s.ride) {
            worm_flee(v, dt);
            continue;
        }
        worm_drive(v, dt);
        worm_prey_fire(v, dt);
    }
    if (s.over || s.ride) {
        return;
    }
    s.herd_left -= dt;
    if ((s.herd_left <= 0) && (columns.length < worm_column.at_once[s.stage])) {
        if (worm_column_new((s.herds === 0) ? 330 : 0)) {
            s.herd_left = worm_column.gap;
        }
    }
}

// A crawler drives behind the one ahead of it, the first of a column where that goes
function worm_drive(v, dt)
{
    const {speed: cruise} = worm_prey[v.kind];
    const lead = worm_run.herd.filter(vv => (vv.column === v.column) && (vv.i < v.i)).pop();
    let to = v.column.a;
    let speed = Math.min(cruise, 46);
    if (lead) {
        to = Math.atan2(lead.y - v.y, lead.x - v.x);
        speed = cruise*clamp((distance(v, lead) - worm_column.apart)/40 + 1, 0, 1.7);
    }
    v.a = turn_toward(v.a, to, 0.9*dt);
    v.vx = Math.cos(v.a)*speed;
    v.vy = Math.sin(v.a)*speed;
    v.x += v.vx*dt;
    v.y += v.vy*dt;
}

// The first of a column turns its way back onto the board, and round the mesas
function worm_column_steer(first, dt)
{
    const {column} = first;
    const ahead = {x: first.x + Math.cos(column.a)*320, y: first.y + Math.sin(column.a)*320};
    const mesa = worm_run.mesas.find(v => distance(v, ahead) < v.r + 130);
    if (mesa) {
        const side = (worm_turn_between(column.a, Math.atan2(mesa.y - first.y, mesa.x - first.x)) > 0) ? -1 : 1;
        column.a += side*0.5*dt;
    }
    else if (!worm_on_board(ahead, -60)) {
        column.a = turn_toward(column.a, Math.atan2(worm_middle.y - first.y, worm_middle.x - first.x), 0.5*dt);
    }
    else {
        column.a += column.bend*dt*3;
    }
}

// Its gun turns to you and fires, a hauler's a few in a row
function worm_prey_fire(v, dt)
{
    const {reach, shot, volley, rests} = worm_prey[v.kind];
    v.aim = turn_toward(v.aim, Math.atan2(player.y - v.y, player.x - v.x), 2.6*dt);
    v.shot_left -= dt;
    if (!v.armed || (v.shot_left > 0) || (v.came < 1.5)) {
        return;
    }
    if ((distance(v, player) > reach) || (player.swallowed > 0) || worm_run.over) {
        v.shot_left = 0.4;
        return;
    }
    v.left = v.left || volley;
    v.left--;
    v.shot_left = v.left ? 0.2 : arcade_mode_pick(rests)*rand(0.75, 1.25);
    v.fired = time;
    const {x, k} = worm_guns[v.kind];
    worm_shot({x: v.x + Math.cos(v.a)*x, y: v.y + Math.sin(v.a)*x}, k, v.aim, v.aim, shot, 'crawler');
}

// Where a vehicle's gun stands, ahead of its middle, and how many times its drawing (crawler-gun) is
const worm_guns = {crawler: {x: 0, k: 1}, tanker: {x: 0, k: 1}, hauler: {x: 17, k: 1.3}, harvester: {x: 0, k: 1.8}};

// A shot from one that is no raider of the game's list: out of the barrel of the gun at (x, y) that points along `aim`,
// drawn `k` times its drawing's size
function worm_shot({x, y}, k, aim, angle, speed, part)
{
    const muzzle = sprite_mark_at(world_art('crawler-gun'), worm_sizes['crawler-gun']*k, 'muzzle-1', x, y, aim);
    enemy_fire({x, y, r: 16*k, type: 'chaser', weapon: 'plasma', angle, hp: 1, muzzle, task: {part}}, angle, speed);
}

// ---- the harvester

// A refinery on four tracks: it crosses the desert, lets crawlers down behind it, and stands once its tracks are gone.
// It comes in from the east, where the mesas leave it the most room
function worm_harvester_new()
{
    const x = worm_middle.x + worm_board[0] - 120;
    const ways = [-260, 260, -520, 520].map(function (v) {
        const y = worm_middle.y + v;
        return {y, room: Math.min(...worm_run.mesas.map(vv => segment_distance(vv, {x, y}, {x: x - 420, y}) - vv.r))};
    });
    const {y} = ways.reduce((best, v) => (v.room > best.room) ? v : best);
    const bites = arcade_mode_pick(worm_harvester.bites);
    const tracks = worm_harvester.tracks.map(v => ({x: v[0], y: v[1], left: bites, bites, bit: -9, due: false, gold: 0, turn: 0}));
    return {x, y, a: Math.PI, vx: 0, vy: 0, came: 0, tracks, left: arcade_mode_pick(worm_harvester.hull), bit: -9, due: false, gold: 0, stands: 0, gone: null, drop_left: 3, dropped: null, guns: [{x: 70, y: 0, shot_left: 3, left: 0, aim: Math.PI}, {x: -70, y: 0, shot_left: 4.5, left: 0, aim: Math.PI}], bend: 0.02};
}

// Where one of its parts is
function worm_track_at({x, y, a}, part)
{
    return {x: x + Math.cos(a)*part.x - Math.sin(a)*part.y, y: y + Math.sin(a)*part.x + Math.cos(a)*part.y};
}

function worm_harvester_up()
{
    const {harvester} = worm_run;
    return (harvester && !harvester.gone) ? harvester : null;
}

function worm_harvester_update(dt)
{
    const s = worm_run;
    const v = worm_harvester_up();
    if (!v) {
        return;
    }
    v.came += dt;
    const left = v.tracks.filter(vv => vv.left > 0).length;
    const speed = worm_harvester.speed*(left/v.tracks.length)*Math.min(1, v.came/3);
    if (left) {
        // round the board: away from a mesa that is in its way, and back toward the middle at the edge
        const ahead = {x: v.x + Math.cos(v.a)*420, y: v.y + Math.sin(v.a)*420};
        const [mesa] = s.mesas.filter(vv => segment_distance(vv, v, ahead) < vv.r + worm_harvester.half[1] + 90).sort((a, b) => distance(a, v) - a.r - distance(b, v) + b.r);
        if (mesa) {
            v.a += ((worm_turn_between(v.a, Math.atan2(mesa.y - v.y, mesa.x - v.x)) > 0) ? -1 : 1)*0.16*dt;
        }
        else if (!worm_on_board(ahead, -80)) {
            v.a = turn_toward(v.a, Math.atan2(worm_middle.y - v.y, worm_middle.x - v.x), 0.14*dt);
        }
        else {
            v.a += v.bend*dt;
        }
    }
    else {
        v.stands += dt;
    }
    v.vx = Math.cos(v.a)*speed;
    v.vy = Math.sin(v.a)*speed;
    v.x += v.vx*dt;
    v.y += v.vy*dt;
    for (const vv of v.tracks) {
        vv.turn += speed*dt;
    }
    worm_harvester_drop(v, dt);
    for (const gun of v.guns) {
        const at = worm_track_at(v, gun);
        gun.aim = turn_toward(gun.aim, Math.atan2(player.y - at.y, player.x - at.x), 1.8*dt);
        gun.shot_left -= dt;
        if (gun.shot_left > 0) {
            continue;
        }
        if ((distance(at, player) > worm_harvester.reach) || (player.swallowed > 0) || (v.came < 3) || s.ride) {
            gun.shot_left = 0.4;
            continue;
        }
        gun.left = gun.left || worm_harvester.volley;
        gun.left--;
        gun.shot_left = gun.left ? 0.17 : arcade_mode_pick(worm_harvester.rests)*rand(0.8, 1.2);
        gun.fired = time;
        worm_shot(at, worm_guns.harvester.k, gun.aim, gun.aim + (gun.left - (worm_harvester.volley - 1)/2)*0.1, 250, 'harvester');
    }
}

// It lets a crawler down behind it, a column of its own
function worm_harvester_drop(v, dt)
{
    const s = worm_run;
    v.drop_left -= dt;
    if ((v.drop_left > 0) || (v.came < 4) || s.ride) {
        return;
    }
    v.drop_left = worm_harvester.drops;
    if (s.herd.filter(vv => vv.column.of === v).length >= worm_harvester.out) {
        return;
    }
    if (!v.dropped || !s.herd.some(vv => vv.column === v.dropped)) {
        v.dropped = {id: 1000 + s.herds, a: v.a + Math.PI + rand(-0.7, 0.7), bend: 0.02, of: v};
        s.herds++;
        v.n = 0;
    }
    const at = worm_track_at(v, {x: -worm_harvester.half[0] - 26, y: 0});
    s.herd.push(worm_prey_new((v.n % 4 === 2) ? 'tanker' : 'crawler', at.x, at.y, v.a + Math.PI, {column: v.dropped, i: v.n++}));
}

// The worm goes by: a track that is near its mouth is bitten
function worm_harvester_bite(m, bite, lunges)
{
    const s = worm_run;
    const v = worm_harvester_up();
    if (!v) {
        return;
    }
    for (const track of v.tracks) {
        if (!(track.left > 0) || (s.t - track.bit < 1)) {
            continue;
        }
        const at = worm_track_at(v, track);
        if (distance(at, m) > bite + worm_harvester.near) {
            continue;
        }
        track.bit = s.t;
        track.left = Math.max(0, track.left - (lunges ? worm_harvester.lunge : 1));
        s.worm.chews = 0.3;
        s.worm.jaws = 0;
        burst(at.x, at.y, worm_colors.plate, 16, 260);
        explode(at.x, at.y, track.left ? 60 : 130, worm_colors.hot, 0, 'hushed', track.left ? 6 : 14);
        sfx('worm_snap', 1, worm_heard(at));
        if (!track.left) {
            worm_track_gone(v, at);
        }
        return;
    }
    if (v.stands) {
        worm_hull_bite(v, m, bite, lunges);
    }
}

// It stands, and the worm goes through it: a piece is bitten out of its hull; in a lunge all of it goes down
function worm_hull_bite(v, m, bite, lunges)
{
    const s = worm_run;
    if ((s.t - v.bit < 1) || (distance(v, m) > bite + worm_harvester.half[1]*0.8)) {
        return;
    }
    v.bit = s.t;
    v.left = lunges ? 0 : v.left - 1;
    s.worm.chews = 0.3;
    s.worm.jaws = 0;
    burst(m.x, m.y, worm_colors.plate, 22, 300);
    explode(m.x, m.y, 150, worm_colors.hot, 0, 'hushed', 16);
    sfx('worm_snap', 1, worm_heard(m));
    if (v.left <= 0) {
        worm_harvester_gone(v);
        show_toast('THE HARVESTER IS GONE', lunges ? 'ONE LUNGE TOOK IT WHOLE' : 'THE WORM BIT IT TO PIECES', 5, 'income');
    }
}

function worm_track_gone(v, at)
{
    const s = worm_run;
    const left = v.tracks.filter(vv => vv.left > 0).length;
    worm_meal_add(at, 3);
    s.worm.gulps.push({at: 0, big: true});
    sfx('worm_track', 1, worm_heard(at));
    if (left) {
        show_toast('A TRACK IS GONE', `${left} STILL ${(left === 1) ? 'CARRIES' : 'CARRY'} IT`, 3, 'income');
        return;
    }
    // (not the same bite its last track)
    v.bit = s.t + 1;
    show_toast('THE HARVESTER STANDS', 'LET GO OF THE KEYS OVER IT · THE WORM COMES UP BELOW', 6, 'danger');
}

// The worm comes up where the harvester is: once that stands it goes down whole
function worm_harvester_rise(spot, reach)
{
    const s = worm_run;
    const v = worm_harvester_up();
    if (!v) {
        return;
    }
    if (distance(v, spot) > worm_harvester.whole + reach*0.4) {
        return;
    }
    if (v.tracks.some(vv => vv.left > 0)) {
        // from below it takes the track that is nearest whole
        const [near] = v.tracks.filter(vv => vv.left > 0).sort((a, b) => distance(worm_track_at(v, a), spot) - distance(worm_track_at(v, b), spot));
        near.left = 0;
        near.bit = s.t;
        const at = worm_track_at(v, near);
        explode(at.x, at.y, 130, worm_colors.hot, 0, 'hushed', 14);
        worm_track_gone(v, at);
        return;
    }
    s.worm.spot = {x: v.x, y: v.y, wide: 1.75};
    s.worm.left += 0.7;
    worm_harvester_gone(v);
    show_toast('THE HARVESTER IS GONE', 'THE WORM TOOK IT WHOLE', 5, 'income');
}

// All of it is swallowed, and its load lies about
function worm_harvester_gone(v)
{
    const s = worm_run;
    v.gone = 'eaten';
    v.over = s.t;
    s.worm.gulps.push({at: 0, big: true});
    sfx('worm_whole', 1, worm_heard(v));
    kills++;
    worm_meal_add(v, worm_harvester.worth);
    shake = Math.max(shake, 26);
    hit_stop_start(0.12);
    explode(v.x, v.y, 330, worm_colors.sand, 0.05, 'hushed', 20, 0.3);
    explode(v.x, v.y, 240, worm_colors.hot, 0.35, 'hushed', 18, 0.2);
    for (let i = 0; i < 8; ++i) {
        const a = i/8*Math.PI*2;
        drop_pickup(v.x + Math.cos(a)*120, v.y + Math.sin(a)*120, 'salvage', 14 + arcade_level()*3);
    }
}

// ---- the Sawtooth

function worm_saw_boss()
{
    return (worm_run.stage === worm_stage_most) ? enemies.find(v => (v.type === 'boss') && (v.hp > 0)) || null : null;
}

// The worm's mouth meets the Sawtooth: while that is stuck it bites; else the blade throws it off
function worm_saw_meet(m, bite)
{
    const run = worm_run;
    const v = worm_saw_boss();
    const s = v && boss_states.get(v);
    if (!s?.duel || (distance(m, v) > bite + v.r*0.7)) {
        return;
    }
    const {worm: w} = run;
    if (s.exposed > 0) {
        w.held = v;
        if (w.mode === 'lunge') {
            w.lunge_left = arcade_mode_pick(worm_lunge.rests);
            w.aim = null;
        }
        worm_mode(w, 'holds');
        return;
    }
    if (run.t - (s.duel.threw || -9) > 1.2) {
        s.duel.threw = run.t;
        burst(m.x, m.y, '#fff2c0', 26, 420);
        sfx('worm_scrape', 1, worm_heard(m));
        w.a += (Math.random() < 0.5) ? 1.4 : -1.4;
        w.chews = 0.5;
        worm_teach('blade', 'THE BLADE TURNS THE WORM OFF', 'LEAD IT OVER THE SAWTOOTH WHILE THAT IS STUCK');
    }
}

// In its jaws: shaken, then the bite is taken and it is thrown off; the last bite swallows it
function worm_saw_held(w, dt)
{
    const {held: v} = w;
    const s = v && boss_states.get(v);
    if (!s || !(v.hp > 0)) {
        worm_mode(w, 'hunt');
        return;
    }
    const m = worm_mouth_at(w);
    v.x += (m.x + Math.cos(w.a)*20 - v.x)*Math.min(1, dt*14);
    v.y += (m.y + Math.sin(w.a)*20 - v.y)*Math.min(1, dt*14);
    v.angle += Math.sin(w.t*23)*2*dt;
    s.attack = null;
    s.exposed = Math.max(s.exposed, 0.2);
    shake = Math.max(shake, 8);
    if (Math.random() < dt*22) {
        burst(m.x, m.y, '#ffe0a0', 6, 320);
    }
    if (w.left > 0) {
        return;
    }
    const bite = arcade_flagship_whole(v)*Math.min(worm_saw.most, worm_saw.bite + w.rings*worm_saw.each);
    const last = v.hp <= bite*1.08;
    w.held = null;
    s.duel.bites = (s.duel.bites || 0) + 1;
    w.jaws = 0;
    worm_run.biting = true;
    v.crushed = last;
    damage_enemy(v, last ? v.max_hp*9 : bite/Math.max(0.1, 1 - (v.armor || 0)));
    worm_run.biting = false;
    if (last) {
        w.gulps.push({at: 0, big: true});
        worm_mode(w, 'hunt');
        return;
    }
    explode(v.x, v.y, 150, worm_colors.hot, 0, 'blast', 14, 0.2);
    s.exposed = 0;
    s.gap = Math.max(s.gap, 2.4);
    const a = w.a + rand(-0.4, 0.4);
    Object.assign(s.duel, {fx: Math.cos(a)*620, fy: Math.sin(a)*620, flies: 0.8});
    show_toast('A BITE OUT OF IT', `${Math.round(bite/v.max_hp*100)}% · THE LONGER THE WORM, THE DEEPER IT BITES`, 3, 'income');
    worm_line_catch(w);
    worm_mode(w, 'hunt');
}

// The saw goes through the worm where that lies in its way: the rings behind it are lost
function worm_saw_cut(v, d)
{
    const {worm: w, t} = worm_run;
    if (t - d.cut < worm_saw.every) {
        return;
    }
    const p = {x: 0, y: 0, a: 0, z: 0};
    const n = Math.floor(w.grown);
    for (let i = 3; i < n; ++i) {
        worm_ring_at(w, i, p);
        if ((p.z < 0.1) || (distance(p, v) > v.r*0.8 + worm_body.half)) {
            continue;
        }
        d.cut = t;
        const lost = Math.min(w.rings - i, w.rings*worm_saw.cuts, w.rings - worm_saw.least);
        if (lost < 1) {
            return;
        }
        for (let k = 0; k < lost; ++k) {
            worm_ring_at(w, n - 1 - k, p);
            explode(p.x, p.y, 44, worm_colors.dust, k*0.03, 'hushed', 3);
        }
        w.rings -= lost;
        w.grown = Math.max(worm_saw.least, w.grown - lost);
        shake = Math.max(shake, 14);
        sfx('worm_roar', 1, worm_heard(w), undefined, 1.3);
        show_toast('THE SAW CUT THE WORM', `${Math.round(lost)} RINGS SHORTER · FEED IT AGAIN`, 3.5, 'danger');
        return;
    }
}

// The Sawtooth's fight here (boss_duels.js's kinds): no gun marks it while its blade turns, and none does it much harm
// at all. Its charge ends with the saw stuck in the sand: then the worm can bite it, the deeper the longer it has grown
boss_duel_kinds.worm = {
    start: function (v, s, d) {
        Object.assign(d, {flies: 0, fx: 0, fy: 0, cut: worm_run.t - 5, threw: -9, bites: 0, kit: true});
    },
    frame: function (v, s, d, dt) {
        v.portal_cd = 1;
        if (d.kit && (s.phase > 1)) {
            d.kit = false;
            drop_pickup(v.x, v.y, 'medkit');
        }
        if (d.flies > 0) {
            d.flies -= dt;
            v.x = clamp(v.x + d.fx*dt, 200, world.w - 200);
            v.y = clamp(v.y + d.fy*dt, 200, world.h - 200);
            d.fx *= Math.exp(-dt*2.2);
            d.fy *= Math.exp(-dt*2.2);
            v.angle += 7*dt;
        }
        if (s.attack && (s.attack.p.kind === 'charge') && (s.attack.phase === 'run')) {
            worm_saw_cut(v, d);
        }
    },
    // stuck or thrown it does not move of itself
    move: function (v, s, d) {
        return (s.exposed > 0) || (d.flies > 0);
    },
    factor: function (v, s) {
        return worm_run.biting ? 1 : (s.exposed > 0) ? 0.6 : 0;
    },
    open: function (v, s) {
        return s.exposed > 0;
    },
    draw: worm_saw_draw,
    over: worm_saw_over,
    // (its blade and the sand it throws up reach further than its hull)
    above: 2.4,
    card: function (v, s) {
        const {worm: w} = worm_run;
        if (w.mode === 'holds') {
            return {title: 'It has it', line: 'The longer the worm, the deeper it bites', target: v, eta: `${Math.floor(w.rings)} rings`};
        }
        if (s.exposed > 0) {
            return {title: 'Fly over it: it is stuck', line: 'The worm comes along your line', target: v, eta: `stuck ${s.exposed.toFixed(1)} s`};
        }
        if (s.attack && (s.attack.p.kind === 'charge')) {
            return {title: 'Out of its lane', line: 'Its saw sticks at the end of it', target: null, eta: 'it charges'};
        }
        const next = worm_nearest();
        return next ? {title: 'Feed the worm', line: 'The longer it is, the deeper it bites', target: next, eta: `${Math.floor(w.rings)} rings`} : {title: 'Draw its charge', line: 'Its saw sticks at the end of it', target: null, eta: `${Math.floor(w.rings)} rings`};
    },
    // (flown by worm_pilot.js)
    pilot: function () {
        return null;
    },
};

// ---- the ride

function worm_rides()
{
    return !!worm_run.ride;
}

// It has the Sawtooth: what is left of its escort is gone, the crawlers flee, and it comes for you
function worm_ride_start()
{
    const s = worm_run;
    worm_meal_end();
    s.ride = {left: arcade_mode_pick(worm_ride.lasts), n: 0, band_left: 0, harvester_left: worm_ride.harvester};
    s.line = [];
    hostile = [];
    for (const v of enemies) {
        if ((v.type !== 'boss') && (v.hp > 0)) {
            explode(v.x, v.y, 40, worm_colors.gold, 0, 'warp');
        }
    }
    enemies = enemies.filter(v => v.type === 'boss');
    show_toast('IT COMES FOR YOU', 'HOLD ON', 2.2, 'danger');
    worm_mode(s.worm, 'mount');
}

function worm_ride_update(dt)
{
    const s = worm_run;
    const {ride, worm: w} = s;
    if (!ride) {
        if ((s.stage === worm_stage_most) && boss_defeated && !(player.swallowed > 0) && (w.mode !== 'holds')) {
            worm_ride_start();
        }
        return;
    }
    if (s.meal) {
        Object.assign(s.meal, {x: player.x, y: player.y - 74});
    }
    if (!['mount', 'ridden'].includes(w.mode)) {
        return;
    }
    ride.band_left -= dt;
    if ((ride.band_left <= 0) && (s.herd.length < worm_ride.at_once) && (ride.left > 1)) {
        ride.band_left = worm_ride.gap;
        worm_band_new();
    }
    if (w.mode !== 'ridden') {
        return;
    }
    ride.harvester_left -= dt;
    if ((ride.harvester_left <= 0) && !s.harvester) {
        const at = worm_ride_ahead(820, 0.25);
        s.harvester = Object.assign(worm_harvester_new(), {x: at.x, y: at.y, a: at.a, came: 1});
        show_toast('ANOTHER HARVESTER', 'NOW IT IS ONE BITE', 3, 'danger');
    }
}

// A place so far ahead of you (m), up to so far off your way (rad); toward the middle where that would be off the board
function worm_ride_ahead(far, lean)
{
    const side = rand(-lean, lean);
    let a = player.angle + side;
    let out = {x: player.x + Math.cos(a)*far, y: player.y + Math.sin(a)*far, a};
    if (!worm_on_board(out, 60)) {
        a = Math.atan2(worm_middle.y - player.y, worm_middle.x - player.x) + side*0.7;
        out = {x: player.x + Math.cos(a)*far, y: player.y + Math.sin(a)*far, a};
    }
    return out;
}

// A band of them, close together, across your way
function worm_band_new()
{
    const s = worm_run;
    const at = worm_ride_ahead(rand(720, 920), 0.9);
    const column = {id: ++s.herds, a: at.a + ((Math.random() < 0.5) ? 1 : -1)*rand(0.9, 1.9), bend: 0};
    for (const [i, kind] of worm_bands[s.herds % worm_bands.length].entries()) {
        const a = i*2.4 + at.a;
        const far = 62*Math.sqrt(i);
        s.herd.push(worm_prey_new(kind, at.x + Math.cos(a)*far, at.y + Math.sin(a)*far, column.a + rand(-0.4, 0.4), {column, i, came: -i*0.05, armed: false, lean: rand(-0.55, 0.55)}));
    }
}

// Away from its head, each its own way
function worm_flee(v, dt)
{
    const {worm: w} = worm_run;
    const d = distance(v, w);
    const to = (d < 560) ? Math.atan2(v.y - w.y, v.x - w.x) + (v.lean || 0) : v.column.a;
    v.a = turn_toward(v.a, to, 2.4*dt);
    const speed = worm_ride.flees*((v.kind === 'hauler') ? 0.7 : 1);
    v.vx = Math.cos(v.a)*speed;
    v.vy = Math.sin(v.a)*speed;
    v.x += v.vx*dt;
    v.y += v.vy*dt;
    if (d > 1500) {
        v.gone = 'left';
    }
}

// Its mouth, with you on its head: a harvester in one bite, and not even stone stops it
function worm_ride_bite(m, bite)
{
    const s = worm_run;
    const harvester = worm_harvester_up();
    if (harvester && (distance(harvester, m) < bite + worm_harvester.half[1])) {
        worm_harvester_gone(harvester);
    }
    for (const v of s.mesas) {
        if (distance(v, m) < v.r + bite*0.7) {
            v.broken = true;
            shake = Math.max(shake, 16);
            explode(v.x, v.y, v.r*2, worm_colors.sand, 0, 'hushed', 14, 0.1);
            burst(v.x, v.y, worm_colors.plate, 40, 420);
            sfx('worm_snap', 1, worm_heard(v));
        }
    }
    s.mesas = s.mesas.filter(v => !v.broken);
    ore_nodes = ore_nodes.filter(v => !v.broken);
}

// It is back in the sand: what it swallowed from there is paid, and the world is over soon (worm_wave_over)
function worm_ride_over()
{
    const s = worm_run;
    const {n} = s.ride;
    worm_meal_end();
    s.over = 0.001;
    for (const v of s.herd) {
        v.due = false;
    }
    show_toast('THE DUNES ARE YOURS', n ? `${n} SWALLOWED FROM ITS BACK` : 'THE WORM GOES HOME', 4, 'income');
    sfx('upgrade');
}

// ---- the raiders

// The runners: plated, in single file on your line
function worm_runners_update(dt)
{
    const s = worm_run;
    s.runner_left -= dt;
    const alive = enemies.filter(v => (v.hp > 0) && (v.task?.part === 'runner'));
    for (const [i, v] of alive.entries()) {
        v.task.place = i;
    }
    if ((s.runner_left > 0) || s.over || s.ride || (s.worm.mode === 'sleep') || alive.length) {
        return;
    }
    s.runner_left = worm_runner.gap;
    const n = arcade_mode_pick(worm_runner.at_once)[s.stage] + Math.floor(arcade_level()/2);
    const back = Math.atan2(-player.vy, -player.vx || -1);
    for (let i = 0; i < n; ++i) {
        const a = back + (Math.random() - 0.5)*0.9;
        const far = 620 + i*60;
        const v = arcade_squad_warp('chaser', clamp(player.x + Math.cos(a)*far, 200, world.w - 200), clamp(player.y + Math.sin(a)*far, 200, world.h - 200), i);
        Object.assign(v, {r: worm_runner.r, armor: 0, shield: 0, max_shield: 0, arcade_scaled: true, unarmed: true, speed: cruise_speed()*worm_runner.pace, color: worm_colors.hot, hp: 60, max_hp: 60, task: {part: 'runner', place: i, gold: 0, due: false, quiet: false, hard: true}});
    }
    worm_teach('runner', 'RUNNERS ON YOUR LINE', 'YOUR GUNS DO NOT MARK THEM · THE WORM DOES');
}

// The harpooners come once a stage has gone on for a while, in twos and threes, and keep by the worm
function worm_harpooners_update(dt)
{
    const s = worm_run;
    if (s.stage !== 2) {
        return;
    }
    const alive = enemies.filter(v => (v.hp > 0) && (v.task?.part === 'harpooner'));
    for (const v of alive) {
        worm_harpoon_update(v, dt);
    }
    s.harpoon_left -= alive.length ? 0 : dt;
    if ((s.harpoon_left > 0) || s.over || alive.length) {
        return;
    }
    s.harpoon_left = worm_harpoon.gap;
    const {worm: w} = s;
    const n = arcade_mode_pick(worm_harpoon.at_once) + Math.floor(arcade_level()/3);
    const turn = Math.random()*Math.PI*2;
    for (let i = 0; i < n; ++i) {
        const a = turn + i/n*Math.PI*2;
        const v = arcade_squad_warp('shooter', clamp(player.x + Math.cos(a)*520, 260, world.w - 260), clamp(player.y + Math.sin(a)*420, 260, world.h - 260), i);
        const hull = v.max_hp*worm_harpoon.hull;
        Object.assign(v, {r: 26, armor: 0, shield: 0, max_shield: 0, unarmed: true, speed: 150, hp: hull, max_hp: hull, color: worm_colors.cable, task: {part: 'harpooner', cable: null, shot: null, left: 1.4 + i*0.5, gold: 0, due: false, hard: true}});
    }
    show_toast('HARPOONERS', 'THEY TIE THE WORM DOWN · SHOOT THEM AND IT IS LOOSE', 4, 'danger');
    if (w.mode === 'sleep') {
        s.harpoon_left = 4;
    }
}

// A harpooner's line: shot at the nearest ring that is out of the sand, and fast in it until the harpooner is gone
function worm_harpoon_update(v, dt)
{
    const {worm: w} = worm_run;
    const {task} = v;
    task.left -= dt;
    if (task.cable) {
        if (['rise', 'maw', 'sleep'].includes(w.mode) || (task.cable.ring > w.grown)) {
            task.cable = null;
            task.left = worm_harpoon.rests;
        }
        return;
    }
    if (task.shot) {
        task.shot.t += dt;
        if (task.shot.t > 0.24) {
            task.cable = {ring: task.shot.ring};
            task.shot = null;
            sfx('worm_harpoon', 1, worm_heard(v));
            worm_teach('cable', 'THE WORM IS HARPOONED', 'YOUR GUNS MARK THE HARPOONERS: CUT IT LOOSE');
        }
        return;
    }
    if ((task.left > 0) || !['hunt', 'lost', 'tied', 'rear'].includes(w.mode)) {
        return;
    }
    const near = worm_ring_near(w, v);
    if (near && (near.d < worm_harpoon.reach)) {
        task.shot = {t: 0, ring: near.i};
        sfx('worm_harpoon_shot', 1, worm_heard(v));
    }
    task.left = 0.4;
}

// The ring that is out of the sand and nearest to a place
function worm_ring_near(w, v)
{
    let out = null;
    const p = {x: 0, y: 0, a: 0, z: 0};
    for (let i = 1; i < Math.min(w.grown, 22); ++i) {
        worm_ring_at(w, i, p);
        const d = distance(p, v);
        if ((p.z > 0) && (!out || (d < out.d))) {
            out = {i, d};
        }
    }
    return out;
}

// A runner's way (arcade_role_steer): to its place on your line, or at you where there is none. A harpooner's: beside
// the worm's neck, and it stands once its line is in
function worm_steer(v, move, d)
{
    const {task} = v;
    const {line, silent, worm: w} = worm_run;
    if (task.part === 'harpooner') {
        const far = distance(v, w);
        v.angle = turn_toward(v.angle, Math.atan2(w.y - v.y, w.x - v.x), 0.05);
        return task.cable ? 0 : (far > 330) ? 1 : (far < 210) ? -0.8 : 0;
    }
    if (task.part !== 'runner') {
        return 0;
    }
    const back = Math.round((worm_runner.close + task.place*worm_runner.apart)/worm_line_step);
    const at = (silent < worm_silent_after) ? line[line.length - 1 - back] : null;
    if (at && (d < 900)) {
        v.angle = turn_toward(v.angle, Math.atan2(at.y - v.y, at.x - v.x), 0.14);
        return clamp(0.7 + distance(v, at)/130, 0.6, 1.25);
    }
    v.angle = turn_toward(v.angle, Math.atan2(player.y - v.y, player.x - v.x), 0.09);
    return (d < 170) ? 0.3 : 1.05;
}

// The drawing one of the world's own breaks into, and the length its marks go by (enemy_sprite)
function worm_art(v)
{
    const part = v.task?.part;
    return ['runner', 'harpooner'].includes(part) ? {name: world_art(part) || part, length: worm_sizes[part]*sprite_span/256} : null;
}

// What running into a raider of the world's own takes (update.js); the Sawtooth less than a flagship elsewhere, for
// here you fly close by it all the time
function worm_ram(v)
{
    return v.task ? worm_runner.ram : (v.type === 'boss') ? worm_saw.ram : null;
}

function worm_plate(v)
{
    return {runner: 'RUNNER', harpooner: 'HARPOONER'}[v.task?.part] || null;
}

// You fly over what is on the ground: a harpooner's truck, and the Sawtooth while it is stuck, held or thrown
function worm_low(v)
{
    const s = (v.type === 'boss') && boss_states.get(v);
    return (v.task?.part === 'harpooner') || (!!s?.duel && ((s.exposed > 0) || (s.duel.flies > 0)));
}

// No hit of yours does anything to a runner's plates
function worm_stops(v)
{
    return (v.task?.part === 'runner') && !v.eaten;
}

// The raiders your guns are for: few, now and then
function worm_raiders_update(dt)
{
    const s = worm_run;
    s.raider_left -= dt;
    if ((s.raider_left > 0) || (s.raiders <= 0) || s.over || s.ride) {
        return;
    }
    const alive = enemies.filter(v => (v.hp > 0) && !v.task && (v.type !== 'boss')).length;
    const wanted = arcade_mode_pick(worm_raiders)[s.stage] + Math.floor(arcade_level()/2);
    if (alive >= wanted) {
        return;
    }
    s.raider_left = worm_raider_gap;
    const size = Math.min(s.raiders, Math.max(1, wanted - alive));
    s.raiders -= size;
    arcade_squad_spawn(size);
}

// ---- the stage, its words and its end

function worm_teach(key, title, line)
{
    const {taught} = worm_run;
    if (!taught.has(key) && !worm_rides()) {
        taught.add(key);
        show_answer(title, line, 4);
    }
}

function worm_teach_update()
{
    const s = worm_run;
    if (s.worm.mode === 'rear') {
        worm_teach('lunge', 'IT REARS', 'STEP ASIDE · IT TAKES THOSE BEHIND YOU');
    }
    if ((s.stage >= 2) && s.herd.some(v => (v.kind === 'hauler') && (v.came > 1) && (distance(v, player) < 420))) {
        worm_teach('under', 'TOO LARGE FOR ONE BITE', 'LET GO OF THE KEYS OVER IT: THE WORM COMES UP BELOW');
    }
    if ((s.stage < worm_stage_most) && (s.t > 14) && worm_on_stone(player) && (player.engine_thrust > 0.05)) {
        worm_teach('stone', 'STONE IS SILENT', 'BY A MESA IT DOES NOT HEAR YOU');
    }
}

function worm_stage_update(dt)
{
    const s = worm_run;
    if (s.over) {
        s.over += dt;
        return;
    }
    const quota = worm_quota();
    if ((s.stage === worm_stage_most) || s.meal || (quota ? s.fed < quota : worm_harvester_up())) {
        return;
    }
    s.over = 0.001;
    hostile = [];
    s.line = [];
    worm_mode(s.worm, 'lost');
    // a repair kit for the stage that comes
    drop_pickup(player.x + 90, player.y, 'medkit');
    if (quota) {
        show_toast(`${s.fed} SWALLOWED`, `${Math.floor(s.worm.rings)} RINGS LONG · THE LARGEST MEAL ${s.best}`, 3.5, 'income');
    }
    sfx('upgrade');
}

function worm_wave_over()
{
    const s = worm_run;
    return s.over > ((s.stage < worm_stage_most) ? worm_breather : worm_ride.dives);
}

function worm_draws_in()
{
    return (worm_run.over > 0.5) || worm_rides();
}

function worm_held()
{
    return !!worm_run.meal;
}

function worm_counts()
{
    return worm_run.meals.length > 0;
}

function worm_heard(p)
{
    const d = distance(p, player);
    const k = Math.min(1, 520/Math.max(1, d));
    return {x: player.x + (p.x - player.x)*k, y: player.y + (p.y - player.y)*k};
}

// How far the stage has come, 0 to 1 (the HUD's bar)
function worm_share()
{
    const {fed, harvester} = worm_run;
    const quota = worm_quota();
    if (quota) {
        return Math.min(1, fed/quota);
    }
    if (worm_rides()) {
        return 1;
    }
    if (harvester) {
        const all = harvester.tracks.length*harvester.tracks[0].bites;
        const left = harvester.tracks.reduce((sum, v) => sum + Math.max(0, v.left), 0);
        return harvester.gone ? 1 : 0.7*(1 - left/all) + 0.3*(1 - harvester.left/arcade_mode_pick(worm_harvester.hull));
    }
    return 0;
}

function worm_card()
{
    const s = worm_run;
    if (!s.stage) {
        return null;
    }
    if (s.ride) {
        return worm_ride_card(s.ride, s.worm);
    }
    if (s.over || s.harvester?.gone) {
        return {title: 'It sleeps on its meal', target: null, eta: 'salvage comes in'};
    }
    if (s.stage === worm_stage_most) {
        return boss_duel_card() || {title: 'The Sawtooth is coming', target: null, eta: 'keep the engine burning'};
    }
    const quota = worm_quota();
    const count = quota ? `${Math.min(s.fed, quota)}/${quota} swallowed` : '';
    if (s.worm.mode === 'sleep') {
        return {title: 'Fly to the column', target: worm_nearest(), eta: 'no gun marks it'};
    }
    if (['rear', 'lunge'].includes(s.worm.mode)) {
        return {title: 'Step aside', target: null, eta: count || 'it takes those behind you'};
    }
    const harpooner = enemies.filter(v => (v.hp > 0) && (v.task?.part === 'harpooner')).sort((v, vv) => distance(v, player) - distance(vv, player))[0];
    if (harpooner && worm_cables().length) {
        return {title: 'Shoot the harpooners', target: harpooner, eta: 'they tie it down'};
    }
    const harvester = worm_harvester_up();
    if (harvester) {
        return worm_harvester_card(harvester);
    }
    const next = worm_nearest();
    if (next?.kind === 'hauler') {
        return {title: 'Let go over it', target: next, eta: count};
    }
    return next ? {title: 'Lead it through them', target: next, eta: count} : {title: 'They come to you', target: null, eta: count};
}

function worm_ride_card({left, n}, w)
{
    if (w.mode === 'mount') {
        return {title: 'It comes for you', target: null, eta: 'hold on'};
    }
    if (w.mode === 'ridden') {
        const [next] = worm_run.herd.filter(v => !v.gone).sort((v, vv) => distance(v, player) - distance(vv, player));
        return {title: 'Steer it through them', target: worm_harvester_up() || next || null, eta: `${n} swallowed · ${Math.ceil(left)} s`};
    }
    return {title: 'The dunes are yours', target: null, eta: `${n} from its back`};
}

function worm_harvester_card(v)
{
    const [track] = v.tracks.filter(vv => (vv.left > 0) && !vv.due).map(vv => worm_track_at(v, vv)).sort((a, b) => distance(a, player) - distance(b, player));
    const left = v.tracks.filter(vv => vv.left > 0).length;
    if (left) {
        return {title: 'Lead it over the tracks', target: track || v, eta: `${left} of ${v.tracks.length} left`};
    }
    return {title: 'Let go over it', target: v, eta: 'the worm comes up below'};
}

// The one to fly at: the nearest that is not on the line yet
function worm_nearest()
{
    let out = null;
    for (const v of worm_run.herd) {
        if (!v.gone && !v.due && (!out || (distance(v, player) < distance(out, player)))) {
            out = v;
        }
    }
    return out;
}

function worm_banner()
{
    return (arcade.task_kept?.stage > 1) ? false : {title: 'Wake the worm', line: 'It hunts your engine · it swallows all that is on your line'};
}

function worm_marks(add)
{
    const s = worm_run;
    if (s.worm && (s.worm.mode !== 'sleep')) {
        add('danger', s.worm, 'raider', worm_colors.maw, 'WORM');
    }
    const harvester = worm_harvester_up();
    if (harvester) {
        add('danger', harvester, 'objective', worm_colors.gold, 'HARVESTER');
    }
}

function worm_cleared()
{
    const s = worm_run;
    const points = s.total*worm_meal.end;
    return {points, line: `${s.total} swallowed, ${s.ride?.n || 0} from its back${points ? ` +${ui_number(points)}` : ''}`};
}

function worm_rank_mark()
{
    const {best: most} = worm_run;
    const aim = 14 + arcade_level();
    return {label: 'Largest meal', value: most, ok: most >= aim, aim: `aim ${aim} or more`};
}

// The flagship comes where you see it
function worm_fit(v)
{
    if (v.type !== 'boss') {
        return;
    }
    const a = Math.atan2(worm_middle.y - player.y, worm_middle.x - player.x);
    Object.assign(v, {x: clamp(player.x + Math.cos(a)*460, 400, world.w - 400), y: clamp(player.y + Math.sin(a)*400, 400, world.h - 400), angle: a + Math.PI});
    explode(v.x, v.y, 120, worm_colors.gold, 0, 'warp');
}
