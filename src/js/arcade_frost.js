// Cryosphere's Free world: time moves only when you do. Steer, and it runs; let go, and it stands: the icicles hang in
// the air, the Frost Sentinels stand in mid-turn, the music holds its breath. Your guns do not mark them: they are to
// hit each other. Each one that is loaded aims where you are as you stop, and fires as you go on, so where you stop is
// where they shoot; in the heart of a figure that is the same both ways each hits the one across from it, and who
// breaks throws splinters on. The turbo is out of time: you go and the world stands, and whom you cross breaks as time
// runs on. Space runs time back: every icicle in the air flies home. Stand too long, and the cold comes in.
// How it looks: arcade_frost_draw.js; how it sounds: arcade_frost_sound.js.
const frost_run = {
    stage: 0, from: 1, t: 0, began: 0,
    // time: how fast it runs (0 to 1) and whether it stands; s since you last steered, and that it has stood (the
    // screen's); s a press of the mouse has steered you; whether you have steered yet; s it still runs back; how far
    // the cold has come in (0 to 1)
    pace: 0, stands: true, idle: 9, stood: 0, pressed: 0, woke: false, back: 0, cold: 0, bites: 0,
    // the sentinels and their figures; what is in the air; those your turbo has cut, in their order, s to the next
    figures: [], men: [], stars: [], darts: [], shards: [], cuts: [], cut_left: 0,
    // what falls apart by itself now that a stage is done, in its order, and s to the next; whether the stage is done
    falls: [], fall_left: 0, ends: false,
    // the clock's hours, and how far its hand has come up through the ice (0 to 1); when it last struck you (s); all
    // that a line can end in now, and all that an icicle can meet: the raiders too
    hours: [], rises: 0, swept: -9, targets: [], meets: [],
    // the mirror under you with your reflections in it, and the columns of ice; the Crystal's own state; the end, when
    // only you go on
    mirror: null, columns: [], crystal: null, frozen: null, striking: false,
    // how many would fall if you stopped here, of how many lines; until when the card calls for a stop (s)
    would: 0, ready: 0, called: 0,
    // how far the view leans to the middle now (0 to 1)
    look: 0,
    // the clock's long hand (rad), and the air's own time, by which the snow falls; the way of your last dash, and when
    // it ended; pieces of ice in the air
    hand: 0, air: 0, dash: [], dash_at: -9, pieces: [],
    // the stage's act, and when it began (s)
    act: 0, act_at: 0,
    // a chain: all that one stop broke; those just over, still shown; broken in this stage, and in the world
    chain: null, chains: [], fed: 0, total: 0, best: 0,
    // what lies on the ice for good
    marks: [],
    // your hull some s ago, for time that runs back
    hull: [],
    raiders: 0, raider_left: 0, over: 0, taught: new Set(), taught_at: -9, kit_at: -99,
};
const frost_world = 5;
const frost_ground = {scroll: 18000, extent: [4800, 3200], station: [0.09, 0.14], fields: 'scatter', crossings: []};
// The clock under the ice: its middle and its face's radius (m); you begin on it
const frost_face = {x: 2400, y: 1600, r: 780};
const frost_stage_most = 4;
// how much of it is in view by stage and at the end, above and below you (m)
const frost_views = [0, 560, 640, 640, 660, 800];
// how far the view leans from you to the middle by stage, and at the end (0 to 1), and how far from its middle you may
// come (a share of half of it), then and at the end; how fast it leans (1/s)
const frost_leans = {by_stage: [0, 0, 0.3, 0.45, 0.3], end: 1, most: 0.5, end_most: 0.78, eases: 1.8};
// where a stage that is begun anew sets you down, from the middle (m)
const frost_starts = [null, [0, 0], [-150, 210], [-330, 0], [0, 430]];
const frost_stage_names = ['', 'The heart', 'The great clock', 'The mirror', 'The Frost Crystal'];

// What a stage is told by as it begins
const frost_stage_news = [null, null, ['THE GREAT CLOCK RISES', 'STAND BETWEEN TWO HOURS AS ONE STRIKES'], ['THE ICE IS A MIRROR', 'YOUR REFLECTION GOES AS YOU GO · FLY IT INTO THE COLUMNS'], null];

// Time: how fast it runs as it stands, so that nothing looks like a picture, and by when it has come to rest while you
// have not steered yet (s of the world's own), so that what is in the air as a stage begins waits for you however long
// you read; how fast it lets go and brakes (1/s); how short a gap between two keys is none, and how short a press of the
// mouse is a click (s)
const frost_time = {still: 0.015, rests: 0.16, runs: 18, brakes: 14, blink: 0.07, click: 0.3};
// Where the card says to let go: near a figure's heart (m), or wherever this share of all who stand would fall, so many at
// least and enough at most, and most of the lines there are would end in their own; it is said for a while, long enough
// to be read and done (s)
const frost_call = {near: 60, share: 0.35, least: 2, most: 7, gold: 0.6, lasts: 0.45};
// The cold: after how long standing it comes in (s, the screen's), how long until it bites, what it takes and how often
const frost_cold = {waits: {chill: 6, normal: 4.5, overload: 3.5}, comes: 3, harm: 4, again: 0.6, thaws: 1.6};
// Time run back: how long it does (s), what it costs of the pulse's bar and what it needs, how fast an icicle flies
// home (m/s), and how far back your hull is as it was (s)
const frost_back = {lasts: 0.75, costs: 50, least: 50, speed: 1050, hull: 3};
// The turbo's cut: how near you pass (m), what each takes of the turbo, and how much faster it burns here (s, s/s); s
// between two that break as time runs on
const frost_cut = {reach: 46, costs: 0.55, burns: 1.3, gap: 0.055};

// A sentinel: how large to hit (m), how long it takes to load (s), how long loaded it waits before it fires by itself,
// from, to (s), how fast it turns (rad/s) and flies to its place (m/s), from how far it shoots (m), how long it takes
// to rise from the ice (s), what running into it takes of you, and how much sooner it loads each step of a run
const frost_man = {r: 25, loads: [1.6, 2.6], waits: [3.4, 6], turn: 5, speed: 260, reach: 1000, rises: 1.1, ram: 7, sooner: 0.05};
// Some shoot three at once, so far apart (rad): in a ring of twelve the outer two meet the neighbours of the one
// across. Every so many-th of a figure does, from so many acts on (a later world of a run begins with more of them)
const frost_fan = {apart: Math.PI/12, each: 3, from: 2};
// An ice star, full of splinters: it bursts as an icicle, a splinter or your ship meets it. How large (m), how many it
// throws, all ways, and how far (m); what running into it takes of you
const frost_star = {r: 24, count: 16, far: 200, ram: 9};
// Its icicle: how fast (m/s), how large (m), how far it goes, and what it takes of you; how far beside you a line may
// go so as to meet another (m); and what it does to a raider
const frost_dart = {speed: 440, r: 6, far: 1500, harm: 11, bends: 28, raider: 70};
// Who breaks throws splinters on, the way he was hit: how many, to either side (rad), how fast (m/s), how far (m)
const frost_shard = {count: 4, spread: 0.5, speed: 460, far: 165, r: 7};
// The figures: rings of so many, so far from the heart (m), turned by so much of a step; its ice stars the same way
const frost_figures = {
    ring: {rings: [[12, 300, 0]], stars: []},
    eight: {rings: [[8, 240, 0]], stars: []},
    star: {rings: [[6, 150, 0.5], [12, 310, 0]], stars: [[1, 232, 0.083]]},
    flake: {rings: [[6, 120, 0], [6, 205, 0], [6, 290, 0], [12, 318, 0.5]], stars: [[3, 238, 0.25]]},
    // (two rows, and two arms wound about each other: frost_slots)
    ranks: {rings: [], stars: []},
    spiral: {rings: [], stars: [[2, 225, 0.31]]},
};
// How a figure goes: towards you, how near (m), how fast (m/s) and how it turns (rad/s)
const frost_few = 3;
const frost_glide = {near: 40, speed: 60, spin: 0.14};
// The first stage's figures by mode; a later world of a run leaves out the first ones and has more at the end. The next
// one rises as so few are left, or after so long (s), and how far from you
const frost_acts = {
    chill: ['ring', 'star', 'spiral', 'flake'],
    normal: ['ring', 'star', 'ranks', 'spiral', 'flake'],
    overload: ['ring', 'star', 'ranks', 'flake', 'spiral', 'flake'],
};
const frost_acts_more = ['star', 'flake'];
const frost_act_next = {left: 4, after: 20, far: 620};

// The second stage: the clock comes up. Its hours: how far from the middle (m), how large to hit and to fly into, whole
// and once broken; how many hits each takes by mode, and how many icicles it fires as the hand passes, so far apart
// (rad): seen from one hour the others stand just so far apart, so that where the middle one meets an hour the rest do
// too. How near the last one you are sent (m)
const frost_hour = {far: 640, r: 50, stump: 34, hull: {chill: 2, normal: 3, overload: 3}, fan: {chill: 5, normal: 5, overload: 7}, step: Math.PI/12, rises: 1.4, height: 96, beside: 105};
// Its hand: how long (m), how high over the ice, how wide to hit, what it takes of you and how hard it sweeps you on
// (m/s); how fast it goes (rad/s), and how much faster as so few hours are left
const frost_hand = {long: 585, height: 46, r: 12, harm: 12, sweeps: 420, speed: {chill: 0.3, normal: 0.36, overload: 0.44}, last: 4, mad: 1.7};
// Its figures: what rises next as so few are left, and s between
const frost_clock_figures = {kinds: ['ring', 'ranks', 'star', 'spiral'], left: 3, wait: 2.5};

// The third stage: the ice is a mirror. Left for right at first; once enough of the ice on it is broken it breaks too,
// and you are in it so many times more: turned round the middle by a third, then by a sixth, each of them left for
// right too, so that together you fly a star of frost. `folds`: how often it is turned; `grows`: how many columns of
// ice rise with it, by mode; `breaks`: how many of them all have to go before it breaks again
const frost_mirrors = [
    {folds: 1, grows: {chill: 13, normal: 15, overload: 17}, breaks: {chill: 5, normal: 6, overload: 7}, news: null},
    {folds: 3, grows: {chill: 11, normal: 14, overload: 17}, breaks: {chill: 17, normal: 20, overload: 24}, news: ['THE MIRROR BREAKS', 'FIVE OF YOU GO AS YOU GO · AND THE ICE GROWS']},
    {folds: 6, grows: {chill: 18, normal: 23, overload: 30}, breaks: null, news: ['IT BREAKS AGAIN', 'ELEVEN OF YOU: A WHOLE STAR OF FROST']},
];
// A reflection: how large (m), how long it takes to form (s), again after it broke; how long it loads and waits before
// it fires by itself (s), and how far apart the three of the first one fly (rad)
const frost_copy = {r: 22, forms: 0.8, again: 0.35, loads: [1.6, 2.6], waits: [3, 5.5], fan: 0.16};
// The columns of ice: how near the middle and how far off they stand, how far from each other they are looked a place
// for and at least, so that a ship goes between (m), how large and how high (m), how long they take to rise (s), what
// each counts for; how near one may stand to a ring you are sent to, and to your way there (m)
const frost_column = {near: 210, far: 740, apart: 128, least: 144, r: 44, height: 120, rises: 1.2, worth: 2, clear: 70, way: 62};
// Its figures: what rises next about you as so few are left, so many s after the last
const frost_mirror_guard = {wait: 2.5, left: 5, kinds: ['ring', 'star', 'eight', 'flake']};

// The Frost Crystal: how far out its six arms stand and how large they are, how many hits each takes and how many its
// core, how large that is (m); how fast it turns (rad/s) and how long it takes to rise (s)
const frost_crystal = {arm: 168, arm_r: 42, each: {chill: 3, normal: 4, overload: 5}, core: {chill: 16, normal: 22, overload: 28}, core_r: 62, spin: 0.2, rises: 2.2, height: 90};
// Its wreath: so many icicles that fly out and hang, how far off (m), how fast they go out (m/s), how long they hang
// before they go by themselves (s), one after another (s), and s from one wreath to the next
const frost_wreath = {count: {chill: 20, normal: 26, overload: 32}, far: 430, speed: 560, hangs: 3.4, after: 0.05, rests: {chill: 4.4, normal: 3.4, overload: 2.6}};
// The hands it grows once its arms are off: how many, how fast (rad/s), and how long (m)
const frost_crystal_hands = {count: {chill: 2, normal: 3, overload: 3}, speed: 0.42, long: 620};
// Its guard: s between two rings of it
const frost_crystal_guard = {wait: 5, left: 3};
// The end: how long only you go on by mode (s), how fast you are then, how near you pass to cut (m); s from the army's
// rise to that; how long those you cut take to break (s) and how many splinters each throws, all ways, so that it runs
// on through the rest; what each that breaks pays, and each you cut, and a second to spare
const frost_end = {lasts: {chill: 11, normal: 9, overload: 8}, haste: 2.05, reach: 50, rises: 2, breaks: 3, splinters: 6, points: 60, pay: 0.42, cut: 60, spare: 600};

// A chain: over so long after its last (s); what the n-th one pays, up to the most; how many leave a repair kit
const frost_chain = {gap: 0.9, points: 20, pay: 0.145, most: 15, kit: 14, kit_gap: 24, end: 12, strike: 12, mark: [60, 5]};
// The notes of a chain, one for each broken, over D (semitones)
const frost_notes = [0, 2, 3, 7, 9, 12, 14, 15, 19, 21, 24, 26, 27, 31, 33, 36];
// What each later step of a run adds: to the harm of an icicle, and to the salvage of all that is broken
const frost_later = {harm: 0.3, pay: 0.08};
// From the end of one stage to the start of the next (s)
const frost_breather = 3.4;
// As a stage is done, what is left falls apart, the nearest first: s to the first, and from one to the next
const frost_fall = {first: 0.25, gap: 0.07};
// Raiders for your guns: how many are here at most by stage, and how many come in all; s between them
const frost_raiders = {chill: [0, 1, 1, 1, 1], normal: [0, 2, 2, 2, 2], overload: [0, 3, 3, 3, 3]};
const frost_raiders_all = {chill: [0, 2, 3, 2, 3], normal: [0, 3, 5, 4, 5], overload: [0, 5, 8, 6, 8]};
const frost_raider_gap = 7;

arcade_tasks[frost_world] = {
    wave_start: frost_wave_start,
    update: frost_update,
    pace: frost_pace,
    // (a firmer grip than the campaign's long drift: you have to be out of twelve lines in half a second)
    flight: Object.assign({}, world_cryosphere.rules, {speed: 1.1, response: 12, thrust: 1000}),
    source: frost_no_squadron,
    crest_due: frost_no_crest,
    share: frost_share,
    card: frost_card,
    banner: frost_banner,
    about: {title: 'Stop the clock', line: 'Time moves only when you do. The Sentinels aim where you stop and fire as you go on: let them hit each other.'},
    rules: frost_rules,
    marks: frost_marks,
    cleared: frost_cleared,
    mark: frost_rank_mark,
    shape: frost_ground,
    waves: frost_stage_most,
    word: 'Stage',
    names: frost_stage_names,
    steps: [0, 6],
    again: 'from the face of the clock',
    wave_over: frost_wave_over,
    kept: frost_kept,
    resume: frost_resume,
    events: [],
    one_way: true,
    holds: frost_holds,
    fit: frost_fit,
    target: frost_target,
    haste: frost_haste,
    looks: frost_looks,
    draws_in: frost_draws_in,
    sound: frost_sound_watch,
    held: frost_held,
    counts: frost_counts,
    hushed: frost_hushed,
    space: {press: frost_space, least: frost_back.least, name: 'Rewind', line: 'time runs back: every icicle in the air flies home to who fired it'},
    push: 'IT THROWS ICICLES BACK',
    covers: true,
    draw: {ground: frost_render_ground, under: frost_render_under, top: frost_render_top, light: frost_render_light, map: frost_render_map},
    duel: {
        kind: 'crystal',
        line: 'WHAT FLIES AT YOU IS TO MEET IT · STOP BESIDE ITS ARMS',
        hull: 2.2,
        escorts: [0, 0],
        gun: null,
        cycles: [['nova'], ['nova']],
        attacks: {},
        phase2: {title: 'IT TAKES THE CLOCK’S HANDS', line: 'GO ROUND WITH THEM'},
        down: ['THE FROST CRYSTAL IS IN PIECES', 'AND TIME GOES ON'],
    },
};

function frost_no_squadron()
{
    return {size: 0};
}

function frost_no_crest()
{
    return false;
}

function frost_rules()
{
    return ['Steer, and time runs', 'Let go, and it stands', 'No depot'];
}

function frost_on()
{
    return arcade_task() === arcade_tasks[frost_world];
}

function frost_generate()
{
    Object.assign(frost_run, {stage: 0, from: 1, t: 0, began: 0, pace: 0, stands: true, idle: 9, stood: 0, pressed: 0, woke: false, back: 0, cold: 0, bites: 0, cut_left: 0, fall_left: 0, ends: false, rises: 0, swept: -9, striking: false, would: 0, ready: 0, look: 0, hand: 0, air: 0, dash_at: -9, act: 0, act_at: 0, fed: 0, total: 0, best: 0, marks: [], hull: [], raiders: 0, raider_left: 0, over: 0, taught: new Set(), taught_at: -9, kit_at: -99});
    frost_clear();
    if (!frost_on()) {
        return;
    }
    world_zones = [];
    portals = [];
    ore_nodes = [];
    mining_fields = [];
    drifting_debris = [];
    pickups = [];
    arcade_ground_clear();
}

// The lake with nothing on it: as the world is made, and as a stage is begun anew
function frost_clear()
{
    Object.assign(frost_run, {figures: [], men: [], stars: [], darts: [], shards: [], cuts: [], falls: [], hours: [], targets: [], meets: [], columns: [], pieces: [], dash: [], chains: [], mirror: null, crystal: null, frozen: null, chain: null});
}

// The stage an arcade run of this world begins at (arcade_update): the first, or the one a death or a save came in
// (frost_kept)
function frost_resume(kept)
{
    const s = frost_run;
    const stage = Number.isInteger(kept?.stage) ? clamp(kept.stage, 1, frost_stage_most) : 1;
    if (stage > 1) {
        for (const key of ['total', 'best']) {
            s[key] = Math.max(0, Math.round(kept[key]) || 0);
        }
        // the world's numbers count from where it was first begun
        if (['score', 'kills', 'run_time'].every(v => Number.isFinite(kept.start?.[v]))) {
            Object.assign(arcade.world_start, {score: kept.start.score, kills: kept.start.kills, run_time: kept.start.run_time});
        }
        // those broken before lie there still, somewhere
        for (let i = 0; i < Math.min(160, s.total); ++i) {
            const a = Math.random()*Math.PI*2;
            const far = rand(80, 700);
            frost_mark_add(frost_face.x + Math.cos(a)*far*1.2, frost_face.y + Math.sin(a)*far);
        }
    }
    s.from = stage;
    return stage;
}

// What a save or a retry keeps (arcade_snapshot): the stage, what was broken before it, and the run's numbers as the
// world began
function frost_kept()
{
    const s = frost_run;
    const {score: score0 = 0, kills: kills0 = 0, run_time: run_time0 = 0} = arcade.world_start || {};
    // (the stage begins again, so what was broken in it does not count)
    return {stage: s.stage || s.from, total: s.total - s.fed, best: s.best, start: {score: score0, kills: kills0, run_time: run_time0}};
}

// A stage begins (arcade_wave_start): the one before it done, or started at (the world's first, a retry's, the dev
// page's &wave=n): then you are set down on the clock's face, clear of what rises there
function frost_wave_start(n)
{
    const s = frost_run;
    const through = (n > 1) && (s.stage === n - 1);
    s.stage = n;
    spawn_left = 0;
    if (!through) {
        frost_clear();
        const [dx, dy] = frost_starts[n];
        Object.assign(s, {t: 0, rises: 0, swept: -9, woke: false, stands: true, idle: 9, stood: 0, cold: 0, back: 0});
        Object.assign(player, {x: frost_face.x + dx, y: frost_face.y + dy, vx: 0, vy: 0, angle: 0});
        player.energy = 100;
        arcade_view_begin(frost_views[n], 0.85);
        update_camera(0, true);
    }
    Object.assign(s, {began: s.t, fed: 0, over: 0, ends: false, act: 0, act_at: s.t, raider_left: 9});
    s.raiders = arcade_mode_pick(frost_raiders_all)[n] + arcade_level();
    if (n === 1) {
        frost_opening();
    }
    if (n === 2) {
        frost_clock_begin();
    }
    if (n === 3) {
        frost_mirror_begin();
    }
    if (frost_stage_news[n]) {
        show_toast(...frost_stage_news[n], 4.5, 'danger');
    }
    if (through) {
        arcade_view_widen(frost_views[n]);
        // a death from here on starts again at this stage
        arcade.world_start.snapshot = arcade_snapshot();
    }
}

// ---- time

// How fast time runs this frame, 0 to 1 (arcade_time_step): as you steer
function frost_pace(dt)
{
    const s = frost_run;
    if (!s.stage || (state !== 'playing') || settings_open) {
        return 1;
    }
    s.look += ((s.frozen ? frost_leans.end : frost_leans.by_stage[s.stage]) - s.look)*(1 - Math.exp(-dt*frost_leans.eases));
    if (s.frozen) {
        s.pace = 1;
        s.stands = false;
        return 1;
    }
    frost_press_update(dt);
    const steer = frost_steer();
    s.idle = steer ? 0 : s.idle + dt;
    s.woke = s.woke || (steer > 0);
    const stands = !s.over && (s.back <= 0) && (s.idle > frost_time.blink);
    if (stands !== s.stands) {
        s.stands = stands;
        if (stands) {
            frost_stops();
        }
        else {
            frost_goes();
        }
        if (s.woke && (stands || (s.stood > 0.12))) {
            sfx(stands ? 'frost_stop' : 'frost_go');
        }
    }
    const still = frost_time.still*(s.woke ? 1 : clamp(1 - s.t/frost_time.rests, 0, 1));
    const wanted = stands ? still : Math.max(0.35, steer || 1);
    s.pace += (wanted - s.pace)*(1 - Math.exp(-dt*((wanted > s.pace) ? frost_time.runs : frost_time.brakes)));
    s.stood = stands ? s.stood + dt : 0;
    if (stands) {
        // (the picture's own: a shake or a flash would last as long as time stands)
        shake = Math.max(0, shake - dt*32);
        flash = Math.max(0, flash - dt);
    }
    frost_cold_update(dt);
    return s.pace;
}

// A press of the mouse that has steered you ends as it is let go, and time stands, as with a key; a click flies on to
// its place, and time runs until you are there
function frost_press_update(dt)
{
    const s = frost_run;
    if (mouse_drive.held) {
        s.pressed += dt;
        return;
    }
    if ((s.pressed > frost_time.click) && mouse_drive.active && !mouse_drive.following) {
        mouse_drive.active = false;
    }
    s.pressed = 0;
}

// Whether you steer now, and how hard, 0 to 1: the keys, a finger, the mouse; the turbo is steering too
function frost_steer()
{
    if (player.turbo_active || ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight'].some(v => keys.has(v)) || touch_boost_hold) {
        return 1;
    }
    if (joystick.active) {
        const most = Math.hypot(joystick.dx, joystick.dy);
        return (most > 0.1) ? clamp(most*1.6, 0, 1) : 0;
    }
    if (!mouse_drive.active && !mouse_drive.following) {
        return 0;
    }
    if (!mouse_drive.following && !mouse_drive.held) {
        return 1;
    }
    // (as far from the ship on the screen as the ship begins to follow: update)
    const off = Math.hypot(mouse_drive.screen_x/zoom + camera.x - player.x, mouse_drive.screen_y/zoom + camera.y - player.y);
    const reach = (off*zoom)/(Math.min(width, height)/2);
    return clamp((reach - 0.09)*3, 0, 1);
}

// Time stands: whoever is loaded fixes his lines on you
function frost_stops()
{
    const s = frost_run;
    const claimed = new Set();
    s.would = 0;
    s.ready = 0;
    for (const v of frost_shooters()) {
        if (frost_loaded(v)) {
            v.lines = frost_lines(v, player, claimed);
            s.ready += v.lines.length;
            s.would += v.lines.filter(frost_gold).length;
        }
    }
    if (s.ready && s.woke) {
        // (the more of them will hit their own, the higher)
        sfx('frost_aim', 0.4 + 0.6*Math.min(1, s.ready/12), undefined, undefined, 1 + 0.5*s.would/s.ready);
    }
}

// It runs on: they fire, all of them
function frost_goes()
{
    for (const v of frost_shooters()) {
        if (v.lines && !v.fires) {
            v.fires = 0.02 + 0.05*Math.random();
            if (v.figure) {
                v.figure.hold = Math.max(v.figure.hold, 1.5);
            }
        }
    }
}

// All that aims at you as you stop: the sentinels, your reflections, the icicles that hang in the air
function frost_shooters()
{
    const {men, mirror, darts} = frost_run;
    return men.concat(darts.filter(v => v.hangs), mirror ? mirror.copies.filter(v => v.up >= 1) : []);
}

// Whether a line ends in one that it hurts
function frost_gold(line)
{
    return !!line.hit && !line.hit.shut;
}

// The music waits as time stands (schedule_music)
function frost_hushed()
{
    const {stands, stage} = frost_run;
    return !!stage && stands;
}

// What the view looks at: you, and from the second stage on the middle too, where all that matters turns round it
function frost_looks()
{
    const {look, frozen} = frost_run;
    const most = frozen ? frost_leans.end_most : frost_leans.most;
    const wide = W/zoom/2*most;
    const high = H/zoom/2*most;
    return {x: player.x + clamp((frost_face.x - player.x)*look, -wide, wide), y: player.y + clamp((frost_face.y - player.y)*look, -high, high)};
}

// The world's own time this frame: none while your turbo burns
function frost_dt(dt)
{
    const {back, frozen} = frost_run;
    return (player.turbo_active || (frozen && !frozen.over)) ? 0 : (back > 0) ? 0 : dt*((stasis_time > 0) ? stasis_scale_slow : 1);
}

function frost_holds()
{
    const {back, frozen} = frost_run;
    return !!player.turbo_active || (back > 0) || (!!frozen && !frozen.over);
}

// Stand too long, and the cold comes in from the edges, and then it bites. The screen's time: the world's stands
function frost_cold_update(dt)
{
    const s = frost_run;
    const waits = arcade_mode_pick(frost_cold.waits)*(s.taught.has('cold') ? 1 : 1.6);
    if (!s.woke || (s.stood < waits)) {
        s.cold = Math.max(0, s.cold - dt*frost_cold.thaws);
        s.bites = 0;
        return;
    }
    s.cold = Math.min(1, s.cold + dt/frost_cold.comes);
    if (s.cold < 1) {
        return;
    }
    s.taught.add('cold');
    s.bites -= dt;
    if (s.bites <= 0) {
        s.bites = frost_cold.again;
        player.invincible = 0;
        damage_player(frost_cold.harm, false, 'cold');
        sfx('frost_bite');
    }
}

// Space: time runs back. Every icicle in the air flies home to who fired it, and your hull is as it was
function frost_space()
{
    const s = frost_run;
    if (!s.stage || (s.back > 0) || s.over || s.frozen || (player.energy < frost_back.least)) {
        return;
    }
    player.energy -= frost_back.costs;
    s.back = frost_back.lasts;
    s.woke = true;
    s.taught.add('space');
    for (const v of s.darts) {
        if (!v.mine) {
            frost_dart_turn(v, v.a + Math.PI, frost_back.speed);
            v.home = v.from.gone ? null : v.from;
        }
    }
    for (const v of frost_shooters()) {
        v.lines = null;
        v.fires = 0;
    }
    const before = s.hull.find(v => v.t >= s.t - frost_back.hull);
    if (before && (before.hp > player.hp)) {
        player.hp = Math.min(hull_max(), before.hp);
    }
    s.hull = [];
    ring(player.x, player.y, frost_colors.gold, 520, 0.6);
    sfx('frost_back');
}

// An icicle is yours from now on, and goes this way
function frost_dart_turn(v, a, speed)
{
    Object.assign(v, {mine: true, home: null, hangs: 0, out: 0, lines: null, fires: 0, gone: 0, a, vx: Math.cos(a)*speed, vy: Math.sin(a)*speed});
}

// Your rings: the push wave throws icicles back out, an EMP has the sentinels lose what they have loaded
function frost_waves_update()
{
    const s = frost_run;
    for (const wave of pulse_waves) {
        if (wave.kind === 'push') {
            for (const v of s.darts) {
                const d = distance(v, wave);
                if (!v.mine && (d < wave.r + 12) && (d > wave.previous - 40)) {
                    frost_dart_turn(v, Math.atan2(v.y - wave.y, v.x - wave.x), frost_back.speed*0.7);
                }
            }
        }
        else if (wave.kind === 'emp') {
            for (const v of s.men) {
                if (!wave.hit.has(v) && (distance(v, wave) < wave.r + v.r)) {
                    wave.hit.add(v);
                    Object.assign(v, {load: 0, wait: 0, lines: null, fires: 0});
                }
            }
        }
    }
}

// ---- the sentinels

// The first picture: twelve round you, and their icicles half way, in the air
function frost_opening()
{
    const s = frost_run;
    const figure = frost_figure_new('ring', frost_face.x, frost_face.y, 0);
    figure.spin = 0;
    figure.hold = 3;
    for (const v of figure.men) {
        Object.assign(v, {up: 1, load: 0, loads: 2.4 + Math.random()});
        const a = Math.atan2(player.y - v.y, player.x - v.x);
        v.a = a;
        frost_dart_new(v, a, 118 + 14*Math.random());
    }
    s.act = 1;
}

// The places of a figure round its heart (m)
function frost_slots(kind)
{
    const out = [];
    if (kind === 'ranks') {
        for (let i = 0; i < 8; ++i) {
            for (const k of [-1, 1]) {
                out.push({x: k*230, y: (i - 3.5)*82});
            }
        }
        return out;
    }
    if (kind === 'spiral') {
        for (let i = 0; i < 8; ++i) {
            for (const k of [0, Math.PI]) {
                out.push({x: Math.cos(i*0.55 + k)*(105 + i*34), y: Math.sin(i*0.55 + k)*(105 + i*34)});
            }
        }
        return out;
    }
    return frost_ring_slots(frost_figures[kind].rings);
}

function frost_ring_slots(rings)
{
    const out = [];
    for (const [count, r, turned] of rings) {
        for (let i = 0; i < count; ++i) {
            const a = (i + turned)/count*Math.PI*2;
            out.push({x: Math.cos(a)*r, y: Math.sin(a)*r});
        }
    }
    return out;
}

// A figure rises from the ice about its heart, its ice stars with it
function frost_figure_new(kind, x, y, a = Math.random()*Math.PI*2)
{
    const s = frost_run;
    const level = arcade_level();
    const out = {kind, x, y, a, spin: frost_glide.spin*((Math.random() < 0.5) ? -1 : 1), hold: 0, t: 0, men: [], whole: 0};
    const fans = (s.stage > 1) || (s.act + level >= frost_fan.from);
    for (const [i, slot] of frost_slots(kind).entries()) {
        const at = frost_slot_at(out, slot);
        const man = {...at, a: Math.atan2(y - at.y, x - at.x), slot, figure: out, fan: fans && (i % frost_fan.each === 0), lines: null, fires: 0, up: -0.5*Math.random(), cut: null, seed: Math.random(), r: frost_man.r};
        frost_unload(man);
        out.men.push(man);
        s.men.push(man);
    }
    for (const slot of frost_ring_slots(frost_figures[kind].stars)) {
        s.stars.push({...frost_slot_at(out, slot), star: true, a: Math.random()*6.3, slot, figure: out, up: -0.5*Math.random(), cut: null, seed: Math.random(), r: frost_star.r});
    }
    out.whole = out.men.length;
    s.figures.push(out);
    if (s.woke) {
        sfx('frost_rise', 1, out);
    }
    return out;
}

// He has fired, or never loaded yet: how long he takes to load now, and to fire by himself then
function frost_unload(v)
{
    const soon = Math.max(0.6, 1 - frost_man.sooner*arcade_level());
    Object.assign(v, {lines: null, fires: 0, load: 0, loads: rand(...frost_man.loads)*soon, wait: 0, waits: rand(...frost_man.waits)*soon});
}

// What is left of a figure closes up into one that is the same both ways again. The last few go over to another; when
// that has no more than a few left either, they close up together, for one alone has nobody across from him
function frost_close_ranks()
{
    const s = frost_run;
    for (const f of s.figures) {
        const n = f.men.length;
        if ((n === f.whole) || !n) {
            continue;
        }
        const others = (n <= frost_few) ? s.figures.filter(v => (v !== f) && v.men.length) : [];
        const other = others.find(v => v.men.length > frost_few);
        if (!other && others.length) {
            const [next] = others;
            for (const v of f.men) {
                v.figure = next;
                next.men.push(v);
            }
            f.men = [];
            next.whole = 0;
            continue;
        }
        if (other) {
            for (const v of f.men) {
                const a = Math.atan2(v.y - other.y, v.x - other.x) - other.a;
                const r = Math.max(...other.men.map(vv => Math.hypot(vv.slot.x, vv.slot.y))) + 62;
                Object.assign(v, {figure: other, slot: {x: Math.cos(a)*r, y: Math.sin(a)*r}});
                other.men.push(v);
                other.whole++;
            }
            f.men = [];
            continue;
        }
        f.whole = n;
        const even = n - n % 2;
        const inner = (even > 12) ? 6 : 0;
        const rings = [[inner, 150], [even - inner, clamp(110 + (even - inner)*15, 130, 310)]];
        const men = f.men.slice().sort((v, vv) => frost_bearing(f, v) - frost_bearing(f, vv));
        const slots = [];
        for (const [count, r] of rings) {
            for (let i = 0; i < count; ++i) {
                const a = frost_bearing(f, men[0]) + (i + (inner ? 0.5 : 0))/count*Math.PI*2;
                slots.push({x: Math.cos(a)*r, y: Math.sin(a)*r});
            }
        }
        if (n % 2) {
            const a = frost_bearing(f, men[n - 1]);
            slots.push({x: Math.cos(a)*(rings[1][1] + 62), y: Math.sin(a)*(rings[1][1] + 62)});
        }
        // each to the nearest place that is free
        for (const v of men) {
            const at = {x: (v.x - f.x)*Math.cos(f.a) + (v.y - f.y)*Math.sin(f.a), y: (v.y - f.y)*Math.cos(f.a) - (v.x - f.x)*Math.sin(f.a)};
            slots.sort((w, ww) => distance(w, at) - distance(ww, at));
            v.slot = slots.shift();
        }
    }
}

// Which way one of a figure stands from its heart, in its own frame
function frost_bearing(f, v)
{
    return Math.atan2(v.y - f.y, v.x - f.x) - f.a;
}

function frost_slot_at(f, {x, y})
{
    const c = Math.cos(f.a);
    const n = Math.sin(f.a);
    return {x: f.x + x*c - y*n, y: f.y + x*n + y*c};
}

function frost_loaded(v)
{
    return !!v.hangs || ((v.up >= 1) && (v.load >= 1) && !v.cut && !v.fires && (distance(v, player) < frost_man.reach));
}

// The lines of one who aims at p: one, or three where he shoots three at once
function frost_lines(v, p, claimed)
{
    const out = [frost_line(v, p, claimed)];
    const apart = v.copy ? v.fan*frost_copy.fan : v.fan ? frost_fan.apart : 0;
    for (const k of apart ? [-1, 1] : []) {
        const a = out[0].a + k*apart;
        const ray = frost_ray(v, a);
        out.push({a, ...ray});
        if (ray.hit) {
            claimed.add(ray.hit);
        }
    }
    return out;
}

// His line if you stopped at p: bent a little onto one of the others who stands about behind you (or before), if one
// does; and the first of them it meets
function frost_line(v, p, claimed)
{
    const s = frost_run;
    const a0 = Math.atan2(p.y - v.y, p.x - v.x);
    const far = distance(v, p);
    let best = null;
    for (const w of s.targets) {
        if ((w === v) || w.shut || (claimed.has(w) && !w.hull)) {
            continue;
        }
        const along = (w.x - v.x)*Math.cos(a0) + (w.y - v.y)*Math.sin(a0);
        if ((along < 45) || (along > frost_dart.far)) {
            continue;
        }
        const aside = Math.abs((w.y - v.y)*Math.cos(a0) - (w.x - v.x)*Math.sin(a0));
        // (how far from you the line to him goes)
        const beside = aside*Math.min(1, far/along);
        if ((beside < frost_dart.bends + w.r - frost_man.r) && (!best || (beside < best.beside))) {
            best = {beside, a: Math.atan2(w.y - v.y, w.x - v.x)};
        }
    }
    const a = best ? best.a : a0;
    const {hit, far: ends} = frost_ray(v, a);
    if (hit) {
        claimed.add(hit);
    }
    return {a, hit, far: ends};
}

// The first of the others a line from him meets, and how far off
function frost_ray(v, a)
{
    const c = Math.cos(a);
    const n = Math.sin(a);
    let out = {hit: null, far: frost_dart.far};
    for (const w of frost_run.targets) {
        if (w === v) {
            continue;
        }
        const along = (w.x - v.x)*c + (w.y - v.y)*n;
        if ((along > 40) && (along < out.far) && (Math.abs((w.y - v.y)*c - (w.x - v.x)*n) < w.r)) {
            out = {hit: w, far: along};
        }
    }
    return out;
}

function frost_men_update(dt)
{
    const s = frost_run;
    for (const f of s.figures) {
        f.t += dt;
        f.hold = Math.max(0, f.hold - dt);
        if (f.hold <= 0) {
            f.a += f.spin*dt;
            const d = distance(f, player);
            if ((d > frost_glide.near) && !f.stays) {
                const step = Math.min(d, frost_glide.speed*dt)/d;
                f.x += (player.x - f.x)*step;
                f.y += (player.y - f.y)*step;
            }
        }
    }
    s.figures = s.figures.filter(v => v.men.length);
    if (!s.chain && !s.cuts.length) {
        frost_close_ranks();
    }
    for (const v of s.men.slice()) {
        frost_man_update(v, dt);
    }
}

function frost_man_update(v, dt)
{
    if ((v.up < 1) || frost_run.frozen) {
        v.up = Math.min(1, v.up + dt/frost_man.rises);
        return;
    }
    const at = frost_slot_at(v.figure, v.slot);
    const d = distance(at, v);
    if (d > 0.1) {
        const k = Math.min(1, dt*6 + frost_man.speed*dt/d);
        v.x += (at.x - v.x)*k;
        v.y += (at.y - v.y)*k;
    }
    if (v.cut) {
        return;
    }
    if (v.fires > 0) {
        v.fires -= dt;
        v.a = v.lines[0].a;
        if (v.fires <= 0) {
            frost_fires(v);
            frost_unload(v);
        }
        return;
    }
    v.a = turn_toward(v.a, Math.atan2(player.y - v.y, player.x - v.x), frost_man.turn*dt);
    if (v.load < 1) {
        v.load = Math.min(1, v.load + dt/v.loads);
        return;
    }
    v.wait += dt;
    // who has waited long enough fires by himself, at where you are now
    if ((v.wait > v.waits) && !v.lines && frost_loaded(v)) {
        v.lines = frost_lines(v, player, new Set());
        v.fires = 0.4;
    }
}

// An ice star keeps its place in its figure, and floats where it is once that is gone
function frost_stars_update(dt)
{
    for (const v of frost_run.stars) {
        v.a += (v.seed - 0.5)*1.4*dt;
        if (v.up < 1) {
            v.up = Math.min(1, v.up + dt/frost_man.rises);
        }
        else if (v.figure.men.length) {
            const at = frost_slot_at(v.figure, v.slot);
            const k = Math.min(1, dt*3);
            v.x += (at.x - v.x)*k;
            v.y += (at.y - v.y)*k;
        }
    }
}

// It bursts: splinters all ways
function frost_star_burst(v, a)
{
    const s = frost_run;
    const i = s.stars.indexOf(v);
    if (i < 0) {
        return;
    }
    v.gone = true;
    s.stars.splice(i, 1);
    frost_splinters(v, a, frost_star.count, Math.PI, frost_star.far);
    frost_scatter(v, a, 16, 16);
    explode(v.x, v.y, 90, '#bff1ff', 0, 'hushed', 7, 0.08);
    sfx('frost_burst', 1, v);
    frost_count(v);
}

// Along his lines, all of them
function frost_fires(v)
{
    for (const {a} of v.lines) {
        frost_dart_new(v, a);
    }
    sfx('frost_shot', 1, v);
}

function frost_dart_new(v, a, from = 30)
{
    frost_run.darts.push({x: v.x + Math.cos(a)*from, y: v.y + Math.sin(a)*from, a, vx: Math.cos(a)*frost_dart.speed, vy: Math.sin(a)*frost_dart.speed, from: v, x0: v.x, y0: v.y, gone: from, mine: false, home: null});
}

// ---- what flies

function frost_darts_update(dt, real_dt)
{
    const s = frost_run;
    for (const v of s.darts) {
        const h = v.mine ? real_dt : dt;
        if ((v.hangs || v.out) && !v.mine) {
            frost_hang(v, h);
            continue;
        }
        if (v.home) {
            v.a = Math.atan2(v.home.y - v.y, v.home.x - v.x);
            v.vx = Math.cos(v.a)*frost_back.speed;
            v.vy = Math.sin(v.a)*frost_back.speed;
        }
        const px = v.x;
        const py = v.y;
        v.x += v.vx*h;
        v.y += v.vy*h;
        v.gone += Math.hypot(v.x - px, v.y - py);
        const hit = frost_meets(px, py, v.x, v.y, frost_dart.r*0.5, (v.mine || v.loose) ? null : v.from);
        if (hit) {
            v.over = true;
            frost_strike(hit, Math.atan2(v.vy, v.vx));
            continue;
        }
        if (!v.mine && (distance(v, player) < player.r + frost_dart.r) && !player.turbo_active) {
            v.over = true;
            damage_player(frost_harm(frost_dart.harm), false, 'shot', v);
            burst(v.x, v.y, '#d8f6ff', 8, 200);
            continue;
        }
        if (v.gone > frost_dart.far) {
            v.over = true;
        }
    }
    s.darts = s.darts.filter(v => !v.over);
}

// An icicle of the wreath: it flies out to its place and hangs there, turned to you; it goes along the line it fixed as
// you stopped, or by itself after a while
function frost_hang(v, dt)
{
    if (v.out) {
        const step = Math.min(v.out, frost_wreath.speed*dt);
        v.x += Math.cos(v.a)*step;
        v.y += Math.sin(v.a)*step;
        v.out -= step;
        v.gone += step;
        if (v.out <= 0) {
            v.out = 0;
            v.hangs = v.waits;
        }
        return;
    }
    v.gone = Math.max(0, v.gone - 500*dt);
    if (v.fires > 0) {
        v.fires -= dt;
        v.a = v.lines[0].a;
        if (v.fires <= 0) {
            Object.assign(v, {hangs: 0, lines: null, gone: 0, loose: true, vx: Math.cos(v.a)*frost_dart.speed, vy: Math.sin(v.a)*frost_dart.speed});
            sfx('frost_shot', 1, v);
        }
        return;
    }
    v.a = turn_toward(v.a, Math.atan2(player.y - v.y, player.x - v.x), 9*dt);
    v.hangs = Math.max(0.001, v.hangs - dt);
    if ((v.hangs <= 0.001) && !v.lines) {
        v.lines = frost_lines(v, player, new Set());
        v.fires = 0.35;
    }
}

// The first one a thing meets on its way from p to q
function frost_meets(px, py, qx, qy, r, not)
{
    const wide = Math.hypot(qx - px, qy - py) || 0.001;
    const c = (qx - px)/wide;
    const n = (qy - py)/wide;
    let out = null;
    let near = Infinity;
    for (const w of frost_run.meets) {
        if ((w === not) || w.gone) {
            continue;
        }
        const reach = w.r + r;
        const x = w.x - px;
        const y = w.y - py;
        const along = x*c + y*n;
        if ((along < -reach) || (along > wide + reach) || (along >= near)) {
            continue;
        }
        const on = clamp(along, 0, wide);
        if ((x - c*on)**2 + (y - n*on)**2 < reach*reach) {
            out = w;
            near = along;
        }
    }
    return out;
}

// Splinters break sentinels and ice stars; ice that takes more than one blow, and a raider, take no harm of them
function frost_shards_update(dt)
{
    const s = frost_run;
    for (const v of s.shards) {
        const px = v.x;
        const py = v.y;
        v.x += v.vx*dt;
        v.y += v.vy*dt;
        v.left -= frost_shard.speed*dt;
        const hit = frost_meets(px, py, v.x, v.y, frost_shard.r, v.not);
        // (whom you have cut waits for his turn)
        if (hit && !hit.hp && !hit.cut) {
            v.left = 0;
            if (hit.figure) {
                frost_strike(hit, Math.atan2(v.vy, v.vx));
            }
        }
    }
    s.shards = s.shards.filter(v => v.left > 0);
}

// An icicle hits something, this way
function frost_strike(v, a)
{
    if (v.hour) {
        frost_hour_hit(v, a);
    }
    else if (v.copy) {
        frost_copy_breaks(v, a);
    }
    else if (v.arm || v.core) {
        frost_crystal_hit(v, a);
    }
    else if (v.star) {
        frost_star_burst(v, a);
    }
    else if (v.column) {
        burst(v.x, v.y, '#c9f4ff', 5, 160);
    }
    else if (v.figure) {
        frost_break(v, a);
    }
    else {
        frost_raider_hit(v);
    }
}

// A raider in the way of one: that is mostly the end of it, and it goes on the count
function frost_raider_hit(v)
{
    burst(v.x, v.y, '#d8f6ff', 8, 220);
    damage_enemy(v, frost_dart.raider*(1 + 0.5*arcade_level()));
    if (v.hp <= 0) {
        frost_count(v);
    }
}

// One of them breaks, hit this way
function frost_break(v, a)
{
    const s = frost_run;
    const i = s.men.indexOf(v);
    if (i < 0) {
        return;
    }
    v.gone = true;
    s.men.splice(i, 1);
    v.figure.men.splice(v.figure.men.indexOf(v), 1);
    if (s.frozen) {
        frost_splinters(v, a, frost_end.splinters, Math.PI);
    }
    else {
        frost_splinters(v, a, frost_shard.count, frost_shard.spread);
    }
    frost_scatter(v, a);
    sfx('frost_break', 1, v);
    frost_count(v);
}

// Splinters from v, so many to either side of the way it was hit (rad), so far (m)
function frost_splinters(v, a, count, spread, far = frost_shard.far)
{
    const {speed} = frost_shard;
    for (let k = 0; k < count; ++k) {
        const b = a + ((k + 0.5)/count - 0.5)*2*spread + (Math.random() - 0.5)*0.12;
        frost_run.shards.push({x: v.x, y: v.y, vx: Math.cos(b)*speed, vy: Math.sin(b)*speed, a: b, not: v, left: far*(0.85 + 0.3*Math.random())});
    }
}

// What is left of it: pieces in the air, and on the ice for good
function frost_scatter(v, a, count = 9, wide = 12)
{
    const s = frost_run;
    for (let i = 0; i < count; ++i) {
        const b = a + (Math.random() - 0.5)*2.6;
        const fast = rand(60, 330);
        s.pieces.push({x: v.x + rand(-wide, wide), y: v.y + rand(-wide, wide), vx: Math.cos(b)*fast, vy: Math.sin(b)*fast, a: Math.random()*6.3, spin: rand(-9, 9), n: i % 4, size: rand(0.7, 1.5), t: 0, life: rand(0.45, 0.95)});
    }
    frost_mark_add(v.x, v.y);
}

function frost_mark_add(x, y)
{
    const {marks} = frost_run;
    const mark = {x, y, a: Math.random()*6.3, seed: Math.random()*6, pieces: Array.from({length: 4}, () => ({x: rand(-30, 30), y: rand(-30, 30), a: Math.random()*6.3, size: rand(0.5, 0.95)}))};
    marks.push(mark);
    if (marks.length > 500) {
        marks.shift();
    }
    arcade_ground_add(x, y, 60, v => frost_mark_draw(v, mark));
}

function frost_pieces_update(dt)
{
    const s = frost_run;
    const slows = Math.exp(-2.4*dt);
    for (const v of s.pieces) {
        v.t += dt;
        v.x += v.vx*dt;
        v.y += v.vy*dt;
        v.a += v.spin*dt;
        v.vx *= slows;
        v.vy *= slows;
    }
    s.pieces = s.pieces.filter(v => v.t < v.life);
}

function frost_cuts_update(dt)
{
    const s = frost_run;
    if (player.turbo_active) {
        const from = player.previous_position;
        if (s.dash_at < s.t) {
            s.dash = [{x: from.x, y: from.y}];
        }
        s.dash_at = Infinity;
        s.dash.push({x: player.x, y: player.y});
        const a = Math.atan2(player.y - from.y, player.x - from.x);
        player.dash_time -= frost_cut.burns*dt;
        for (const v of [...s.men, ...s.stars]) {
            if ((v.up >= 1) && !v.cut && (segment_distance(v, from, player) < frost_cut.reach) && (player.dash_time > 0)) {
                v.cut = {a};
                s.cuts.push(v);
                player.dash_time -= frost_cut.costs;
                sfx('frost_cut', 1, v);
            }
        }
        for (const v of s.hours) {
            if ((v.up >= 1) && (v.hull > 0) && (v.cut_in !== s.dash) && (segment_distance(v, from, player) < v.r + 14) && (player.dash_time > 0)) {
                v.cut_in = s.dash;
                s.cuts.push(v);
                v.cut = {a};
                player.dash_time -= frost_cut.costs;
                sfx('frost_cut', 1, v, undefined, 0.75);
            }
        }
        player.dash_time = Math.max(0.01, player.dash_time);
        s.cut_left = 0.12;
        return;
    }
    if (s.dash_at === Infinity) {
        s.dash_at = s.t;
    }
    s.cut_left -= dt;
    while (s.cuts.length && (s.cut_left <= 0)) {
        const v = s.cuts.shift();
        frost_strike(v, v.cut.a);
        v.cut = null;
        s.cut_left += frost_cut.gap;
    }
}

// You run into one, or into an ice star
function frost_touch()
{
    const s = frost_run;
    if (player.turbo_active || s.frozen) {
        return;
    }
    const a = Math.atan2(player.vy, player.vx);
    for (const v of s.men.slice()) {
        if ((v.up >= 1) && !v.cut && (distance(v, player) < v.r*0.8 + player.r)) {
            damage_player(frost_harm(frost_man.ram), false, 'ram', v);
            frost_break(v, a);
        }
    }
    for (const v of s.stars.slice()) {
        if ((v.up >= 1) && !v.cut && (distance(v, player) < v.r*0.8 + player.r)) {
            damage_player(frost_harm(frost_star.ram), false, 'ram', v);
            frost_star_burst(v, a);
        }
    }
}

function frost_harm(v)
{
    return v*(1 + frost_later.harm*arcade_level());
}

// ---- the clock

// The twelve hours rise, each on its numeral, and the hand comes up through the ice
function frost_clock_begin()
{
    const s = frost_run;
    const hull = arcade_mode_pick(frost_hour.hull);
    s.hours = [];
    for (let i = 0; i < 12; ++i) {
        const a = i/12*Math.PI*2 - Math.PI/2;
        s.hours.push({hour: i || 12, x: frost_face.x + Math.cos(a)*frost_hour.far, y: frost_face.y + Math.sin(a)*frost_hour.far, a: i/12*Math.PI*2, r: frost_hour.r, hull, all: hull, up: -0.12*i, struck: -9, hit: -9});
    }
}

// The hand goes on, or back; an hour it passes strikes
function frost_clock_update(turns)
{
    const s = frost_run;
    const standing = s.hours.filter(v => v.hull > 0);
    const mad = (s.stage === 2) && standing.length && (standing.length <= frost_hand.last) ? frost_hand.mad : 1;
    const before = s.hand;
    s.hand += turns*arcade_mode_pick(frost_hand.speed)*mad;
    for (const v of s.hours) {
        v.up = Math.min(1, v.up + Math.max(0, turns)/frost_hour.rises);
    }
    if (s.stage !== 2) {
        return;
    }
    s.rises = Math.min(1, s.rises + Math.max(0, turns)/2);
    if (s.rises < 1) {
        return;
    }
    for (const v of standing) {
        const off = ((v.a - before) % (Math.PI*2) + Math.PI*2) % (Math.PI*2);
        if ((turns > 0) && (v.up >= 1) && (off > 0) && (off <= s.hand - before)) {
            frost_hour_strikes(v);
        }
    }
    frost_hand_sweeps(turns);
}

function frost_hand_tip()
{
    const a = frost_run.hand - Math.PI/2;
    return {x: frost_face.x + Math.cos(a)*frost_hand.long, y: frost_face.y + Math.sin(a)*frost_hand.long};
}

// What the hand meets, it breaks, or sweeps on
function frost_hand_sweeps(turns)
{
    const s = frost_run;
    const tip = frost_hand_tip();
    const a = s.hand + ((turns < 0) ? Math.PI : 0);
    for (const v of s.men.slice()) {
        if ((v.up >= 1) && (segment_distance(v, frost_face, tip) < v.r + frost_hand.r)) {
            frost_break(v, a);
        }
    }
    if (turns && !player.turbo_active && (s.t - s.swept > 0.8) && (segment_distance(player, frost_face, tip) < player.r + frost_hand.r)) {
        s.swept = s.t;
        damage_player(frost_harm(frost_hand.harm), false, 'hand');
        player.push_vx += Math.cos(a)*frost_hand.sweeps;
        player.push_vy += Math.sin(a)*frost_hand.sweeps;
        shake = Math.max(shake, 12);
        sfx('frost_hand_hit');
    }
}

// The hand passes an hour: it rings, and fires its fan at you
function frost_hour_strikes(v)
{
    const s = frost_run;
    v.struck = s.t;
    ring(v.x, v.y, frost_colors.gold, 130, 0.5);
    sfx('frost_hour', 1, v);
    const count = arcade_mode_pick(frost_hour.fan);
    const a = frost_line(v, player, new Set()).a;
    for (let i = 0; i < count; ++i) {
        frost_dart_new(v, a + (i - (count - 1)/2)*frost_hour.step, 60);
    }
}

// An icicle, or your turbo, takes one of its hits
function frost_hour_hit(v, a)
{
    const s = frost_run;
    if (v.hull <= 0) {
        return;
    }
    v.hull--;
    v.hit = s.t;
    frost_scatter(v, a, 7, 26);
    shake = Math.max(shake, 5);
    if (v.hull > 0) {
        sfx('frost_chip', 1, v);
        frost_count(v);
        return;
    }
    v.gone = true;
    sfx('frost_falls', 1, v);
    frost_splinters(v, a, 14, Math.PI);
    frost_scatter(v, a, 26, 40);
    explode(v.x, v.y, 110, '#bff1ff', 0, 'hushed', 10, 0.12);
    frost_count(v, 5);
    hit_stop_start(0.06);
    if (!s.hours.some(vv => vv.hull > 0)) {
        frost_clock_ends();
    }
}

// All twelve are down: the hand flies apart
function frost_clock_ends()
{
    const s = frost_run;
    const a = s.hand - Math.PI/2;
    for (let i = 1; i < 8; ++i) {
        const at = {x: frost_face.x + Math.cos(a)*frost_hand.long*i/8, y: frost_face.y + Math.sin(a)*frost_hand.long*i/8};
        frost_scatter(at, a, 14, 30);
        frost_splinters(at, a, 6, Math.PI);
    }
    s.rises = 0;
    s.ends = true;
    frost_fall_begin(frost_face);
    shake = Math.max(shake, 20);
    arcade.slowmo = Math.max(arcade.slowmo || 0, 0.7);
    explode(frost_face.x, frost_face.y, 200, '#bff1ff', 0, 'hushed', 16, 0.2);
    show_toast('THE CLOCK HAS STOPPED', 'AND TAKES THEM WITH IT', 3, 'income');
    sfx('frost_clock_ends');
}

function frost_clock_figures_update()
{
    const s = frost_run;
    const {kinds, left, wait} = frost_clock_figures;
    if ((s.men.length > left) || (s.rises < 1) || s.ends) {
        s.act_at = s.t;
        return;
    }
    if (s.t - s.act_at > wait) {
        frost_figure_new(kinds[s.act % kinds.length], clamp(player.x, frost_face.x - 260, frost_face.x + 260), clamp(player.y, frost_face.y - 260, frost_face.y + 260));
        s.act++;
        s.act_at = s.t;
    }
}

// What stands on the lake holds you, and the raiders: the hours and their stumps, the columns, the Crystal; and the
// raiders go round a Sentinel and an ice star too, which break when you fly into them (frost_touch)
function frost_solid()
{
    const s = frost_run;
    if (player.turbo_active) {
        return;
    }
    for (const v of s.hours) {
        if (v.up >= 1) {
            for (const w of [player, ...enemies]) {
                bodies_hold(w, v, ((v.hull > 0) ? v.r + 2 : frost_hour.stump) + w.r);
            }
        }
    }
    for (const v of s.columns) {
        if ((v.up >= 1) && !v.gone) {
            for (const w of [player, ...enemies]) {
                bodies_hold(w, v, v.r + w.r);
            }
        }
    }
    const raiders = enemies.filter(v => (v.type !== 'boss') && (v.hp > 0));
    if (s.crystal && !s.crystal.core.gone && !s.frozen) {
        for (const w of [player, ...raiders]) {
            // (as it rises it moves you off, and does not throw you)
            bodies_hold(w, s.crystal.core, (s.crystal.core.r + w.r + 4)*s.crystal.up);
            for (const v of s.crystal.arms) {
                if (!v.gone && (s.crystal.up >= 1)) {
                    bodies_hold(w, v, v.r*0.8 + w.r);
                }
            }
        }
    }
    for (const w of raiders) {
        for (const v of [...s.men, ...s.stars]) {
            if (v.up >= 1) {
                bodies_hold(w, v, v.r*0.8 + w.r);
            }
        }
    }
}

// What holds a ship stops a shot too, yours and a raider's, and none harms it: a Sentinel, an hour and what is left of
// one, a column, the Crystal. An ice star bursts
function frost_shots_stop(dt)
{
    const s = frost_run;
    const shots = [...bullets, ...hostile].filter(v => v.life > 0);
    if (!shots.length || s.frozen) {
        return;
    }
    const stands = s.targets.filter(v => !v.copy).concat(s.hours.filter(v => (v.up >= 1) && (v.hull <= 0)));
    for (const v of shots) {
        const from = {x: v.x - v.vx*dt, y: v.y - v.vy*dt};
        const met = stands.find(vv => (!vv.gone || (vv.hull <= 0)) && (Math.abs(vv.x - v.x) < 120) && (Math.abs(vv.y - v.y) < 120) && (segment_distance(vv, from, v) < ((vv.hull <= 0) ? frost_hour.stump : vv.r)));
        if (!met) {
            continue;
        }
        v.life = 0;
        if (v.missile) {
            missile_detonate(v);
        }
        if (met.star) {
            frost_star_burst(met, Math.atan2(v.vy, v.vx));
            continue;
        }
        burst(v.x, v.y, '#c9f4ff', 3, 90);
        explode(v.x, v.y, 8, '#c9f4ff', 0, 'spark');
        sfx('impact', 0.5, v);
    }
}

// ---- the count

// One more broken, there, or a thing that counts for more: while each comes soon after the last it is one chain
function frost_count(at, worth = 1)
{
    const s = frost_run;
    if (!s.chain) {
        s.chain = {n: 0, x: at.x, y: at.y, last: s.t, popped: clock, points: 0, pay: 0, over: Infinity, end: !!s.frozen};
        s.chains.push(s.chain);
        hit_stop_start(0.05);
    }
    const {chain} = s;
    const later = 1 + frost_later.pay*arcade_level();
    for (let i = 0; i < worth; ++i) {
        chain.n++;
        const each = Math.min(chain.n, frost_chain.most);
        chain.points += chain.end ? frost_end.points : each*frost_chain.points;
        chain.pay += (chain.end ? frost_end.pay : each*frost_chain.pay)*later;
    }
    Object.assign(chain, {last: s.t, popped: clock, x: at.x, y: at.y});
    sfx('frost_note', 1, at, undefined, frost_note_pitch(chain));
    s.fed += worth;
    s.total += worth;
    shake = Math.max(shake, 5);
}

function frost_chain_update()
{
    const s = frost_run;
    if (s.chain && (s.t - s.chain.last > frost_chain.gap)) {
        frost_chain_end();
    }
    while (s.chains.length && (clock - s.chains[0].over > (s.chains[0].end ? 3 : 1.5))) {
        s.chains.shift();
    }
}

// It is paid, and a large one leaves a repair kit
function frost_chain_end()
{
    const s = frost_run;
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
    play_log_earn('stops', chain.pay);
    if (chain.end) {
        return;
    }
    s.best = Math.max(s.best, chain.n);
    if ((chain.n >= frost_chain.kit) && (s.t - s.kit_at > frost_chain.kit_gap)) {
        s.kit_at = s.t;
        drop_pickup(chain.x, chain.y, 'medkit');
    }
    if (chain.n >= frost_chain.strike) {
        sfx('upgrade');
    }
}

// ---- the mirror

// The columns rise over the clock's face, and across from you your reflection forms
function frost_mirror_begin()
{
    const s = frost_run;
    s.hours = [];
    s.rises = 0;
    s.columns = [];
    frost_columns_grow(0);
    frost_mirror_new(0);
    sfx('frost_mirror');
}

// The columns that rise with the mirror's n-th state
function frost_columns_grow(n)
{
    for (let i = 0, end = arcade_mode_pick(frost_mirrors[n].grows); i < end; ++i) {
        const {x, y} = frost_column_place();
        frost_run.columns.push({column: true, shut: true, x, y, a: Math.random()*6.3, r: frost_column.r, up: -0.06*i, gone: false});
    }
}

// How many of them a stage has in all
function frost_columns_all()
{
    return frost_mirrors.reduce((v, vv) => v + arcade_mode_pick(vv.grows), 0);
}

// A place for one more column: of a few, the one furthest from the others; clear of the middle, and of you. More are
// looked at while none of them leaves a ship's way to the next column
function frost_column_place()
{
    const {near, far, apart, least} = frost_column;
    let out = null;
    let best = -Infinity;
    for (let i = 0; (i < 24) || ((best < least) && (i < 900)); ++i) {
        const a = Math.random()*Math.PI*2;
        const r = Math.sqrt(rand(near**2, far**2));
        const at = {x: frost_face.x + Math.cos(a)*r, y: frost_face.y + Math.sin(a)*r};
        const free = Math.min(distance(at, player) - 60, ...frost_run.columns.filter(v => !v.gone).map(v => distance(v, at)));
        if (free > best) {
            best = free;
            out = at;
        }
        if (free > apart*1.5) {
            break;
        }
    }
    return out;
}

// The mirror as it is broken so many times: a reflection for each way it is turned, but for you as you are
function frost_mirror_new(n)
{
    const {folds} = frost_mirrors[n];
    const copies = [];
    for (let i = 0; i < folds; ++i) {
        for (const over of [true, false]) {
            if (i || over) {
                const copy = {copy: true, turn: i/folds*Math.PI*2, over, fan: folds === 1, r: frost_copy.r, up: -0.06*copies.length, seed: Math.random(), hit: -9, x: 0, y: 0, a: 0};
                frost_copy_goes(copy);
                frost_copy_unload(copy);
                copies.push(copy);
            }
        }
    }
    frost_run.mirror = {n, folds, copies, path: [], turned: frost_run.t};
}

// Where a reflection of p is: left for right if it is turned over, then turned about the middle
function frost_mirrored(copy, p)
{
    const c = Math.cos(copy.turn);
    const n = Math.sin(copy.turn);
    const x = (p.x - frost_face.x)*(copy.over ? -1 : 1);
    const y = p.y - frost_face.y;
    return {x: frost_face.x + x*c - y*n, y: frost_face.y + x*n + y*c};
}

// And where you have to be for it to be at p
function frost_unmirrored(copy, p)
{
    const c = Math.cos(copy.turn);
    const n = Math.sin(copy.turn);
    const x = p.x - frost_face.x;
    const y = p.y - frost_face.y;
    return {x: frost_face.x + (x*c + y*n)*(copy.over ? -1 : 1), y: frost_face.y + y*c - x*n};
}

function frost_copy_goes(v)
{
    Object.assign(v, frost_mirrored(v, player), {a: (v.over ? Math.PI - player.angle : player.angle) + v.turn});
}

function frost_copy_unload(v)
{
    Object.assign(v, {lines: null, fires: 0, load: 0, loads: rand(...frost_copy.loads), wait: 0, waits: rand(...frost_copy.waits)});
}

function frost_mirror_update(dt)
{
    const s = frost_run;
    const {mirror: m} = s;
    for (const v of s.columns) {
        v.up = Math.min(1, v.up + dt/frost_column.rises);
    }
    if (!m) {
        return;
    }
    frost_path_add(m.path, 70);
    for (const v of m.copies) {
        frost_copy_update(v, dt);
    }
    const {breaks} = frost_mirrors[m.n];
    if (breaks && (s.columns.filter(v => v.gone).length >= arcade_mode_pick(breaks))) {
        const next = frost_mirrors[m.n + 1];
        frost_columns_grow(m.n + 1);
        frost_mirror_new(m.n + 1);
        shake = Math.max(shake, 14);
        hit_stop_start(0.1);
        ring(frost_face.x, frost_face.y, frost_colors.white, 900, 0.8);
        show_toast(...next.news, 3.4, 'danger');
        sfx('frost_mirror_breaks');
    }
}

// Your way over the ice, a point each few metres, and no more than so many
function frost_path_add(path, most)
{
    const last = path[path.length - 1];
    if (last && (distance(last, player) < 22)) {
        return;
    }
    path.push({x: player.x, y: player.y});
    if (path.length > most) {
        path.shift();
    }
}

function frost_copy_update(v, dt)
{
    const s = frost_run;
    const before = {x: v.x, y: v.y};
    frost_copy_goes(v);
    if (v.up < 1) {
        v.up = Math.min(1, v.up + dt/frost_copy.forms);
        return;
    }
    const a = Math.atan2(v.y - before.y, v.x - before.x);
    const met = s.columns.find(vv => !vv.gone && (vv.up >= 1) && (segment_distance(vv, before, v) < vv.r + v.r*0.7));
    if (met) {
        frost_column_burst(met, a);
        frost_count(met, frost_column.worth);
        hit_stop_start(0.05);
        frost_copy_breaks(v, a);
        return;
    }
    // whom it crosses, it breaks
    for (const w of s.meets) {
        if ((w.figure || w.hp) && !w.gone && (w.hp !== 0) && (segment_distance(w, before, v) < w.r + v.r*0.7)) {
            frost_strike(w, a);
        }
    }
    frost_copy_fire(v, dt);
}

// It aims as the others do
function frost_copy_fire(v, dt)
{
    if (v.fires > 0) {
        v.fires -= dt;
        if (v.fires <= 0) {
            frost_fires(v);
            frost_copy_unload(v);
        }
        return;
    }
    if (v.load < 1) {
        v.load = Math.min(1, v.load + dt/v.loads);
        return;
    }
    v.wait += dt;
    if ((v.wait > v.waits) && !v.lines) {
        v.lines = frost_lines(v, player, new Set());
        v.fires = 0.4;
    }
}

// It breaks on a column, or of an icicle, and forms anew
function frost_copy_breaks(v, a)
{
    frost_splinters(v, a, 5, 1.2);
    frost_scatter(v, a, 12, 16);
    frost_copy_unload(v);
    Object.assign(v, {up: -frost_copy.again/frost_copy.forms, hit: frost_run.t});
    sfx('frost_break', 0.8, v, undefined, 0.8);
}

// A column of ice goes: splinters all ways
function frost_column_burst(v, a)
{
    v.gone = true;
    frost_splinters(v, a, 14, Math.PI);
    frost_scatter(v, a, 30, 44);
    sfx('frost_falls', 1, v);
    explode(v.x, v.y, 110, '#bff1ff', 0, 'hushed', 10, 0.12);
    shake = Math.max(shake, 9);
}

// The last column is gone: the mirror goes too
function frost_mirror_ends()
{
    const s = frost_run;
    for (const v of s.mirror.copies) {
        if (v.up >= 1) {
            frost_scatter(v, v.a, 20, 20);
        }
    }
    s.mirror = null;
    s.ends = true;
    s.darts = [];
    frost_fall_begin(player);
    arcade.slowmo = Math.max(arcade.slowmo || 0, 0.6);
    shake = Math.max(shake, 18);
    show_toast('THE MIRROR IS BROKEN', 'ONLY YOU ARE LEFT', 3, 'income');
    sfx('frost_mirror_breaks', 1, undefined, undefined, 0.84);
}

function frost_mirror_guard_update()
{
    const s = frost_run;
    const {wait, left, kinds} = frost_mirror_guard;
    if ((s.men.length > left) || s.ends) {
        s.act_at = s.t;
        return;
    }
    if (s.t - s.act_at > wait) {
        frost_figure_new(kinds[s.act % kinds.length], player.x, player.y);
        s.act++;
        s.act_at = s.t;
    }
}

// ---- the Frost Crystal

function frost_boss()
{
    return (frost_run.stage === frost_stage_most) ? enemies.find(v => (v.type === 'boss') && (v.hp > 0)) || null : null;
}

function frost_crystal_begin(v)
{
    const s = frost_run;
    const each = arcade_mode_pick(frost_crystal.each);
    const core = arcade_mode_pick(frost_crystal.core);
    Object.assign(s, {hours: [], columns: [], mirror: null});
    s.crystal = {
        boss: v, a: 0, up: 0, t: 0, wreath: 2.6, guard: 1, hands: 0, turn: 0, kit: true,
        arms: Array.from({length: 6}, (_, i) => ({arm: true, i, x: v.x, y: v.y, r: frost_crystal.arm_r, hull: each, all: each, hit: -9, gone: false})),
        core: {core: true, shut: true, x: v.x, y: v.y, r: frost_crystal.core_r, hull: core, all: core, hit: -9, gone: false},
        hits: each*6 + core,
    };
    sfx('frost_crystal_rises');
}

function frost_crystal_update(dt)
{
    const s = frost_run;
    const {crystal: c} = s;
    if (!c || !frost_boss()) {
        return;
    }
    c.t += dt;
    c.up = Math.min(1, c.up + dt/frost_crystal.rises);
    c.a += frost_crystal.spin*dt*(c.core.shut ? 1 : 2.4);
    for (const v of c.arms) {
        const a = c.a + v.i*Math.PI/3;
        v.x = c.core.x + Math.cos(a)*frost_crystal.arm;
        v.y = c.core.y + Math.sin(a)*frost_crystal.arm;
    }
    if ((c.up < 1) || s.frozen) {
        return;
    }
    // its wreath: icicles that fly out and hang
    c.wreath -= dt;
    if (c.wreath <= 0) {
        c.wreath = arcade_mode_pick(frost_wreath.rests) + 3;
        sfx('frost_wreath', 1, c.core);
        const count = arcade_mode_pick(frost_wreath.count);
        const turn = Math.random();
        for (let i = 0; i < count; ++i) {
            const a = (i + turn)/count*Math.PI*2;
            frost_dart_new(c.core, a, 70);
            Object.assign(s.darts[s.darts.length - 1], {out: frost_wreath.far - 70 + (i % 2)*46, hangs: 0, waits: frost_wreath.hangs + i*frost_wreath.after, lines: null, fires: 0});
        }
    }
    // its guard
    if (s.men.length > frost_crystal_guard.left) {
        c.guard = frost_crystal_guard.wait;
    }
    c.guard -= dt;
    if (c.guard <= 0) {
        c.guard = frost_crystal_guard.wait;
        const f = frost_figure_new('ring', c.core.x, c.core.y);
        f.stays = true;
        for (const v of f.men) {
            v.slot.x *= 1.75;
            v.slot.y *= 1.75;
            Object.assign(v, frost_slot_at(f, v.slot));
        }
    }
    if (!c.core.shut) {
        c.hands = Math.min(1, c.hands + dt/1.4);
        c.turn += frost_crystal_hands.speed*dt;
        frost_crystal_hands_sweep(c);
    }
    if (c.kit && !c.core.shut) {
        c.kit = false;
        drop_pickup(c.core.x + 240, c.core.y, 'medkit');
    }
}

function frost_crystal_hand_at(c, i)
{
    const a = c.turn + i/arcade_mode_pick(frost_crystal_hands.count)*Math.PI*2;
    return {a, x: c.core.x + Math.cos(a)*frost_crystal_hands.long*c.hands, y: c.core.y + Math.sin(a)*frost_crystal_hands.long*c.hands};
}

function frost_crystal_hands_sweep(c)
{
    const s = frost_run;
    for (let i = 0; i < arcade_mode_pick(frost_crystal_hands.count); ++i) {
        const tip = frost_crystal_hand_at(c, i);
        for (const v of s.men.slice()) {
            if ((v.up >= 1) && (segment_distance(v, c.core, tip) < v.r + 8)) {
                frost_break(v, tip.a + Math.PI/2);
            }
        }
        if (!player.turbo_active && (c.hands >= 1) && (s.t - s.swept > 0.8) && (segment_distance(player, c.core, tip) < player.r + 9)) {
            s.swept = s.t;
            damage_player(frost_harm(frost_hand.harm), false, 'hand');
            player.push_vx -= Math.sin(tip.a)*frost_hand.sweeps;
            player.push_vy += Math.cos(tip.a)*frost_hand.sweeps;
            shake = Math.max(shake, 12);
            sfx('frost_hand_hit');
        }
    }
}

// A hit on an arm, or on its bare core
function frost_crystal_hit(v, a)
{
    const s = frost_run;
    const {crystal: c} = s;
    const boss = frost_boss();
    if (!c || !boss || (v.hull <= 0) || s.frozen) {
        return;
    }
    v.hit = s.t;
    if (v.shut) {
        burst(v.x, v.y, '#c9f4ff', 5, 160);
        return;
    }
    v.hull--;
    s.striking = true;
    damage_enemy(boss, Math.min(boss.max_hp*0.94/c.hits/Math.max(0.1, 1 - (boss.armor || 0)), Math.max(1, boss.hp - boss.max_hp*0.05)));
    s.striking = false;
    frost_scatter(v, a, 6, 24);
    frost_count(v);
    shake = Math.max(shake, 6);
    sfx('frost_crystal_hit', 1, v);
    if (v.hull > 0) {
        return;
    }
    hit_stop_start(0.07);
    if (v.arm) {
        v.gone = true;
        frost_splinters(v, c.a + v.i*Math.PI/3, 12, 1.2);
        frost_scatter(v, a, 24, 40);
        explode(v.x, v.y, 110, '#bff1ff', 0, 'hushed', 10, 0.12);
        const left = c.arms.filter(vv => !vv.gone).length;
        sfx(left ? 'frost_falls' : 'frost_mirror_breaks', 1, v);
        if (left) {
            show_toast('AN ARM OFF', `${left} LEFT`, 1.6, 'income');
        }
        else {
            c.core.shut = false;
            show_toast('ITS HEART LIES BARE', 'NOW EVERY ICICLE THAT MEETS IT COUNTS', 3.4, 'danger');
        }
        return;
    }
    frost_end_begin();
}

// ---- the end: it stops the clock, but not for you

// Its heart gives way: it calls an army, and stops the clock
function frost_end_begin()
{
    const s = frost_run;
    const {crystal: c} = s;
    frost_chain_end();
    s.darts = [];
    s.shards = [];
    s.stars = [];
    // (the hands it took fall to pieces)
    for (let i = 0; c.hands && (i < arcade_mode_pick(frost_crystal_hands.count)); ++i) {
        const tip = frost_crystal_hand_at(c, i);
        for (let k = 1; k < 9; ++k) {
            frost_scatter({x: c.core.x + (tip.x - c.core.x)*k/9, y: c.core.y + (tip.y - c.core.y)*k/9}, tip.a, 9, 20);
        }
    }
    c.hands = 0;
    for (const v of enemies) {
        if ((v.type !== 'boss') && (v.hp > 0)) {
            explode(v.x, v.y, 40, '#bff1ff', 0, 'hushed');
        }
    }
    enemies = enemies.filter(v => v.type === 'boss');
    hostile = [];
    const f = {kind: 'army', x: c.core.x, y: c.core.y, a: 0, spin: 0, hold: 0, t: 0, men: [], whole: 0, stays: true};
    for (const at of frost_army_slots()) {
        f.men.push({x: c.core.x + at.x, y: c.core.y + at.y, a: Math.atan2(-at.y, -at.x), slot: at, figure: f, fan: false, lines: null, fires: 0, load: 0, loads: 1, wait: 0, waits: 99, up: -Math.hypot(at.x, at.y)/900, cut: null, seed: Math.random(), r: frost_man.r});
    }
    for (const v of s.men) {
        Object.assign(v, {figure: f, lines: null, fires: 0, load: 0});
        f.men.push(v);
    }
    s.men = f.men.slice();
    s.figures = [f];
    s.cuts = [];
    s.dash = [];
    s.frozen = {t: 0, rises: frost_end.rises, left: arcade_mode_pick(frost_end.lasts), n: 0, over: false, told: false, next: 0.35, gap: 0, runs: false, done: false};
    s.cold = 0;
    arcade_view_widen(frost_views[5]);
    show_toast('IT CALLS THEM ALL', 'AND STOPS THE CLOCK', 2, 'danger');
    sfx('frost_army');
}

// The army of the end: a star of frost as wide as the lake, a man at each of its joints
function frost_army_slots()
{
    const out = [];
    for (let i = 0; i < 6; ++i) {
        const a = i*Math.PI/3;
        const c = Math.cos(a);
        const n = Math.sin(a);
        for (let r = 250; r <= 740; r += 61) {
            out.push({x: c*r, y: n*r});
        }
        for (const [at, count] of [[311, 2], [433, 4], [555, 3], [677, 1]]) {
            for (const side of [-1, 1]) {
                const b = a + side*Math.PI/3;
                for (let k = 1; k <= count; ++k) {
                    out.push({x: c*at + Math.cos(b)*k*61, y: n*at + Math.sin(b)*k*61});
                }
            }
        }
    }
    return out;
}

function frost_end_update(dt)
{
    const s = frost_run;
    const {frozen: z} = s;
    if (!z) {
        return;
    }
    z.t += dt;
    if (z.over) {
        frost_end_breaks(dt);
        return;
    }
    if (z.t < z.rises) {
        for (const v of s.men) {
            v.up = Math.min(1, v.up + dt*1.5);
        }
        return;
    }
    if (!z.told) {
        z.told = true;
        for (const v of s.men) {
            v.up = 1;
        }
        frost_mirror_new(frost_mirrors.length - 1);
        for (const v of s.mirror.copies) {
            v.up = 1;
        }
        show_toast('TIME STANDS. YOU DO NOT', 'NOR DO YOUR REFLECTIONS · CUT THROUGH THEM ALL', 3.4, 'danger');
        ring(player.x, player.y, frost_colors.white, 900, 0.7);
        sfx('frost_frozen');
    }
    z.left -= dt;
    frost_end_cuts();
    if ((z.left <= 0) || (z.n >= s.men.length)) {
        Object.assign(z, {over: true, t: 0, gap: Math.min(0.09, frost_end.breaks/Math.max(1, z.n))});
        const left = Math.round(Math.max(0, z.left)*frost_end.spare);
        score += left;
        arcade.slowmo = Math.max(arcade.slowmo || 0, 0.5);
        sfx('frost_on');
        show_toast('TIME GOES ON', left ? `ALL ${z.n} CUT · ${z.left.toFixed(1)} S TO SPARE · +${ui_number(left)}` : `${z.n} CUT WHILE IT STOOD`, 2.4, 'income');
    }
}

// Whom you cross, and your reflections with you: they stand there cut until time goes on
function frost_end_cuts()
{
    const s = frost_run;
    const {frozen: z, mirror: m} = s;
    const from = player.previous_position || player;
    frost_path_add(m.path, 600);
    const ways = [{from, to: player}];
    for (const v of m.copies) {
        const before = {x: v.x, y: v.y};
        frost_copy_goes(v);
        ways.push({from: before, to: v});
    }
    for (const w of ways) {
        w.a = Math.atan2(w.to.y - w.from.y, w.to.x - w.from.x);
        for (const v of s.men) {
            if (!v.cut && (segment_distance(v, w.from, w.to) < frost_end.reach)) {
                v.cut = {a: w.a};
                s.cuts.push(v);
                z.n++;
                score += frost_end.cut;
                // (each a little higher than the one before, over an octave)
                sfx('frost_cut', 0.8, v, undefined, 0.75*2**(z.n/s.men.length));
            }
        }
    }
}

// Time goes on: all you have cut break, in your order, and their splinters run on through the rest; the Crystal last
function frost_end_breaks(dt)
{
    const s = frost_run;
    const {frozen: z, crystal: c} = s;
    if (z.done) {
        return;
    }
    if (!z.runs && (z.next <= dt)) {
        z.runs = true;
        sfx('frost_avalanche');
    }
    z.next -= dt;
    while (s.cuts.length && (z.next <= 0)) {
        const v = s.cuts.shift();
        frost_break(v, v.cut.a);
        z.next += z.gap;
    }
    if (s.cuts.length || (z.next > -0.25)) {
        return;
    }
    z.done = true;
    s.mirror = null;
    for (const v of s.men) {
        frost_scatter(v, Math.random()*6.3, 5);
    }
    s.men = [];
    s.figures = [];
    c.core.gone = true;
    frost_splinters(c.core, 0, 24, Math.PI);
    frost_scatter(c.core, 0, 60, 90);
    explode(c.core.x, c.core.y, 260, '#d8f6ff', 0, 'hushed', 24, 0.4);
    sfx('frost_ends');
    const boss = frost_boss();
    if (boss) {
        s.striking = true;
        damage_enemy(boss, boss.max_hp*20);
        s.striking = false;
    }
    hit_stop_start(0.16);
    arcade.slowmo = Math.max(arcade.slowmo || 0, 1);
    s.over = 0.001;
}

boss_duel_kinds.crystal = {
    start: function (v) {
        frost_crystal_begin(v);
    },
    frame: function (v, s) {
        v.portal_cd = 1;
        v.shield = 0;
        s.attack = null;
        s.gap = 9;
        Object.assign(v, {x: frost_face.x, y: frost_face.y});
    },
    move: function () {
        return true;
    },
    factor: function () {
        return frost_run.striking ? 1 : 0;
    },
    open: function () {
        return false;
    },
    draw: function () {},
    over: function () {},
    card: frost_crystal_card,
    // (flown by frost_pilot.js)
    pilot: function () {
        return null;
    },
};

function frost_crystal_card()
{
    const {crystal: c, frozen: z, men} = frost_run;
    if (z) {
        const near = z.over ? null : men.filter(v => !v.cut).sort((v, vv) => distance(v, player) - distance(vv, player))[0];
        return {title: z.over ? 'Time goes on' : 'Cut through them all', target: near || c.core, eta: z.over ? `${z.n} cut` : `${z.n} cut · ${Math.max(0, Math.ceil(z.left))} s`};
    }
    const arms = c.arms.filter(v => !v.gone).length;
    const eta = arms ? `${arms}/6 arms` : `${c.core.hull}/${c.core.all} hits`;
    // beside it, so that what flies at you meets it
    const a = Math.atan2(player.y - c.core.y, player.x - c.core.x);
    const far = arms ? 255 : 170;
    return {title: arms ? 'Stop beside its arms' : 'Stop beside its heart', target: {x: c.core.x + Math.cos(a)*far, y: c.core.y + Math.sin(a)*far}, eta};
}

function frost_fit(v)
{
    if (v.type === 'boss') {
        Object.assign(v, {x: frost_face.x, y: frost_face.y, angle: 0, task: {part: 'crystal', hard: true}});
        return;
    }
    const d = distance(v, frost_face);
    if ((frost_run.stage === frost_stage_most) && (d < 320)) {
        v.x = frost_face.x + (v.x - frost_face.x)*320/Math.max(1, d);
        v.y = frost_face.y + (v.y - frost_face.y)*320/Math.max(1, d);
    }
}

// What your guns aim at: not the Crystal, they do nothing to it
function frost_target(v)
{
    return (v.type === 'boss') ? null : v;
}

// How much faster you are: at the end, as only you go on
function frost_haste()
{
    const {frozen: z} = frost_run;
    return (z && z.told && !z.over && !player.turbo_active) ? frost_end.haste : 1;
}

// All that a line can end in now
function frost_targets()
{
    const {men, stars, hours, columns, mirror, crystal: c, frozen} = frost_run;
    const out = men.filter(v => v.up >= 1);
    if (frozen) {
        return out;
    }
    out.push(...stars.filter(v => v.up >= 1));
    out.push(...hours.filter(v => (v.up >= 1) && (v.hull > 0)));
    out.push(...columns.filter(v => (v.up >= 1) && !v.gone));
    if (mirror) {
        out.push(...mirror.copies.filter(v => v.up >= 1));
    }
    if (c && (c.up >= 1)) {
        out.push(...c.arms.filter(v => !v.gone), c.core);
    }
    return out;
}

// ---- the stage

// A frame of the lake. `dt` is the game's, already slowed as you stand (arcade_time_step); h is the world's own, none
// while your turbo burns or time runs back
function frost_update(dt)
{
    const s = frost_run;
    if (!s.stage) {
        return;
    }
    s.back = Math.max(0, s.back - dt);
    const h = frost_dt(dt);
    s.t += h;
    if (!s.hull.length || (s.t - s.hull[s.hull.length - 1].t > 0.25)) {
        s.hull.push({t: s.t, hp: player.hp});
        s.hull = s.hull.slice(-16);
    }
    const turns = (s.back > 0) ? -3*dt : h;
    s.air += turns;
    s.targets = frost_targets();
    s.meets = s.targets.concat(enemies.filter(v => (v.hp > 0) && (v.type !== 'boss')));
    frost_clock_update(turns);
    frost_men_update(h);
    frost_stars_update(h);
    frost_waves_update();
    frost_darts_update(h, dt);
    frost_shards_update((s.back > 0) ? dt : h);
    frost_pieces_update((s.back > 0) ? dt : h);
    if (s.stage === 3) {
        // (your reflections go as you go, in your turbo too)
        frost_mirror_update(h);
        frost_mirror_guard_update();
    }
    if (s.stage === frost_stage_most) {
        frost_crystal_update(h);
        frost_end_update(dt);
    }
    if (!s.frozen) {
        frost_cuts_update(dt);
    }
    frost_touch();
    frost_solid();
    frost_shots_stop(dt);
    frost_falls_update(h);
    frost_chain_update();
    frost_would_update();
    if (s.stage === 1) {
        frost_act_update();
    }
    if (s.stage === 2) {
        frost_clock_figures_update();
    }
    frost_raiders_update(h);
    frost_teach_update();
    frost_stage_update(dt);
}

// How many lines would end in one of theirs if you stopped here
function frost_would_update()
{
    const s = frost_run;
    if (s.stands || s.frozen) {
        return;
    }
    const claimed = new Set();
    const all = frost_shooters();
    let n = 0;
    let ready = 0;
    for (const v of all) {
        if (frost_loaded(v)) {
            const lines = frost_lines(v, player, claimed);
            ready += lines.length;
            n += lines.filter(frost_gold).length;
        }
    }
    s.would = n;
    s.ready = ready;
    const least = Math.min(frost_call.least, all.length);
    if ((n >= Math.max(1, clamp(all.length*frost_call.share, least, frost_call.most))) && (n >= ready*frost_call.gold)) {
        s.called = clock + frost_call.lasts;
    }
}

// The raiders your guns are for: few, now and then
function frost_raiders_update(dt)
{
    const s = frost_run;
    s.raider_left -= dt;
    if ((s.raider_left > 0) || (s.raiders <= 0) || s.ends || s.frozen) {
        return;
    }
    const alive = enemies.filter(v => (v.hp > 0) && (v.type !== 'boss')).length;
    const wanted = arcade_mode_pick(frost_raiders)[s.stage] + Math.floor(arcade_level()/3);
    if (alive >= wanted) {
        return;
    }
    s.raider_left = frost_raider_gap;
    const size = Math.min(s.raiders, wanted - alive);
    s.raiders -= size;
    arcade_squad_spawn(size);
}

// ---- lessons: each once, as it first matters, one at a time

function frost_teach(key, title, line)
{
    const s = frost_run;
    if (s.taught.has(key) || s.frozen || s.ends || (clock - s.taught_at < 4.6)) {
        return;
    }
    s.taught.add(key);
    s.taught_at = clock;
    show_answer(title, line, 4.5);
}

function frost_teach_update()
{
    const s = frost_run;
    const phone = touch_screen.matches;
    if (s.cold > 0.2) {
        frost_teach('cold_comes', 'THE COLD COMES IN', 'GO ON BEFORE IT BITES');
    }
    if (s.stage === 1) {
        if (s.t > 1) {
            frost_teach('stop', 'LET GO, AND TIME STANDS', 'IN THEIR MIDST: THEY AIM WHERE YOU STOP');
        }
        if (s.stands && (s.would > 2)) {
            frost_teach('gold', 'GOLD LINES HIT THEIR OWN', 'GO ON, OUT OF THE LINES, AND THEY ALL FIRE');
        }
        if (s.act > 1) {
            frost_teach('turbo', 'TURBO: YOU GO, TIME STANDS', phone ? 'CUT THROUGH THEM' : 'SHIFT: CUT THROUGH THEM');
        }
    }
    if ((s.act > 2) || (s.stage > 1)) {
        if ((player.energy >= frost_back.least) && s.darts.some(v => !v.mine && !v.hangs && (distance(v, player) < 260))) {
            frost_teach('space', phone ? 'REWIND: TIME RUNS BACK' : 'SPACE: TIME RUNS BACK', 'THEIR ICICLES FLY HOME, YOUR HULL IS AS IT WAS');
        }
    }
    if (s.stars.some(v => (v.up >= 1) && (distance(v, player) < 420))) {
        frost_teach('star', 'AN ICE STAR', 'HIT IT, AND IT BURSTS AMONG THEM');
    }
    if ((s.stage === 2) && (s.rises >= 1)) {
        frost_teach('hand', 'THE HAND SWEEPS THE FACE', 'GO ROUND WITH IT, OR THROUGH IT IN TURBO');
    }
    if ((s.stage === 3) && (s.columns[0]?.up >= 1)) {
        frost_teach('rings', 'FLY THROUGH THE RINGS', 'THERE YOUR REFLECTION MEETS A COLUMN');
    }
    if ((s.stage === frost_stage_most) && s.darts.some(v => v.hangs)) {
        frost_teach('wreath', 'THEY HANG, AND AIM AS YOU STOP', 'STOP WITH THE CRYSTAL IN THEIR WAY');
    }
}

function frost_act_update()
{
    const s = frost_run;
    const acts = frost_acts_now();
    if (s.ends || (s.act >= acts.length) || ((s.men.length > frost_act_next.left) && (s.t - s.act_at < frost_act_next.after))) {
        return;
    }
    // it rises so far from you, on the side of the lake's middle
    const a = Math.atan2(frost_face.y - player.y, frost_face.x - player.x) + rand(-0.8, 0.8);
    const x = clamp(player.x + Math.cos(a)*frost_act_next.far, 520, world.w - 520);
    const y = clamp(player.y + Math.sin(a)*frost_act_next.far, 460, world.h - 460);
    frost_figure_new(acts[s.act], x, y);
    s.act++;
    s.act_at = s.t;
}

// The first stage's figures in this mode and at this step of a run
function frost_acts_now()
{
    const less = Math.min(2, Math.floor(arcade_level()/2));
    return arcade_mode_pick(frost_acts).slice(less).concat(frost_acts_more.slice(0, less));
}

// A stage is done: what is left of them falls apart, the nearest to p first
function frost_fall_begin(p)
{
    const s = frost_run;
    s.falls = [...s.men, ...s.stars].sort((v, vv) => distance(v, p) - distance(vv, p));
    s.fall_left = frost_fall.first;
}

function frost_falls_update(dt)
{
    const s = frost_run;
    s.fall_left -= dt;
    while (s.falls.length && (s.fall_left <= 0)) {
        const v = s.falls.shift();
        if (v.gone) {
            continue;
        }
        s.fall_left += frost_fall.gap;
        frost_strike(v, Math.random()*6.3);
    }
}

function frost_stage_update(dt)
{
    const s = frost_run;
    if (s.over) {
        s.over += dt;
        return;
    }
    if ((s.stage === 3) && s.mirror && !s.ends && !frost_mirrors[s.mirror.n].breaks && s.columns.every(v => v.gone)) {
        frost_mirror_ends();
    }
    if ((s.stage === 1) && (s.act >= frost_acts_now().length) && (s.men.length < 2) && !s.chain && !s.ends) {
        s.ends = true;
        frost_fall_begin(player);
    }
    // it is over once the last of it has fallen, and is counted
    if (!s.ends || s.falls.length || s.chain || (s.stage === frost_stage_most)) {
        return;
    }
    s.over = 0.001;
    hostile = [];
    s.darts = [];
    // a repair kit for the stage that comes
    drop_pickup(player.x + 90, player.y, 'medkit');
    show_toast(`${s.fed} BROKEN`, `THE MOST AT ONE STOP ${s.best}`, 3, 'income');
    sfx('upgrade');
}

function frost_wave_over()
{
    const {stage, over} = frost_run;
    return over > ((stage < frost_stage_most) ? frost_breather : 4.2);
}

function frost_draws_in()
{
    return frost_run.over > 0.5;
}

function frost_held()
{
    return !!frost_run.chain;
}

function frost_counts()
{
    return frost_run.chains.length > 0;
}

function frost_share()
{
    const {act, men, stage, hours, columns} = frost_run;
    if (stage === 3) {
        return columns.filter(v => v.gone).length/frost_columns_all();
    }
    if (stage === frost_stage_most) {
        return 1;
    }
    if (stage === 2) {
        return 1 - hours.reduce((v, vv) => v + vv.hull, 0)/Math.max(1, hours.reduce((v, vv) => v + vv.all, 0));
    }
    return clamp((act - men.length/20)/frost_acts_now().length, 0, 1);
}

function frost_banner()
{
    return {title: 'Time moves only when you do', line: 'Steer: get out of their lines, and let them hit each other'};
}

function frost_card()
{
    const card = frost_stage_card();
    const title = card ? frost_call_title() : null;
    return title ? {...card, title, target: null} : card;
}

// What the stage asks of you: where to fly, and how much of it is done
function frost_stage_card()
{
    const s = frost_run;
    if (!s.stage) {
        return null;
    }
    if (s.over || s.ends) {
        return {title: 'They fall back', target: null, eta: 'salvage comes in'};
    }
    const cards = [null, frost_heart_card, frost_clock_card, frost_mirror_card, boss_duel_card];
    return cards[s.stage]() || {title: 'The Frost Crystal rises', target: null, eta: 'out of the ice'};
}

// When to go and when to let go, the same in every stage: go on once they aim at you, stop where most of them would hit
// their own; null: neither, and the stage says where to fly
function frost_call_title()
{
    const s = frost_run;
    if (s.frozen || s.over || s.ends) {
        return null;
    }
    if (s.stands) {
        return (s.darts.some(v => !v.mine && !v.hangs) || frost_shooters().some(v => v.lines)) ? 'Go: out of their lines' : null;
    }
    return (s.called > clock) ? 'Let go: stop the clock' : null;
}

// Into the heart of the first figure
function frost_heart_card()
{
    const s = frost_run;
    const [f] = s.figures;
    const eta = `${s.fed} broken`;
    const near = !!f && (distance(f, player) < frost_call.near);
    if (!s.stands && near && ((s.would >= frost_call.least) || (s.ready >= Math.min(frost_few, s.men.length)))) {
        return {title: 'Let go: stop the clock', target: null, eta};
    }
    // (nobody aims yet, and they load only as time runs)
    if (f && (near || s.stands)) {
        return {title: 'Keep moving: they load', target: null, eta};
    }
    return {title: 'Into its heart', target: f || null, eta};
}

// To the ring on the ice where a reflection meets a column
function frost_mirror_card()
{
    const {mirror: m, columns} = frost_run;
    const eta = `${columns.filter(v => v.gone).length}/${frost_columns_all()}`;
    return {title: (m?.n > 0) ? 'Fly them into the ice' : 'Fly it into the ice', target: frost_mirror_ring(), eta};
}

// The nearest place where one of your reflections meets a column: none stands there, nor on your way to it
function frost_mirror_ring()
{
    const {columns, mirror: m} = frost_run;
    const standing = columns.filter(v => !v.gone);
    let out = null;
    let best = Infinity;
    for (const copy of m?.copies || []) {
        for (const v of standing) {
            const at = frost_unmirrored(copy, v);
            if (standing.some(vv => distance(vv, at) < frost_column.clear)) {
                continue;
            }
            // (one with ice in the way only if there is no other)
            const blocked = standing.some(vv => segment_distance(vv, player, at) < frost_column.way);
            const far = distance(at, player) + (blocked ? 1e4 : 0);
            if (far < best) {
                best = far;
                out = at;
            }
        }
    }
    return out;
}

// Between the hour the hand comes to next and one across
function frost_clock_card()
{
    const s = frost_run;
    const standing = s.hours.filter(v => v.hull > 0);
    const eta = `${12 - standing.length}/12 hours`;
    if (!standing.length || (s.rises < 1)) {
        return {title: 'The clock rises', target: null, eta};
    }
    const next = frost_hour_next();
    const across = standing.filter(v => v !== next).sort((v, vv) => distance(vv, next) - distance(v, next))[0];
    if (!across || !next) {
        // (beside it, on the middle's side: those across from you hit it)
        const [last] = standing;
        const a = Math.atan2(frost_face.y - last.y, frost_face.x - last.x);
        return {title: 'Stop beside the last hour', target: {x: last.x + Math.cos(a)*frost_hour.beside, y: last.y + Math.sin(a)*frost_hour.beside}, eta};
    }
    const k = 0.62;
    return {title: 'Between two hours', target: {x: next.x + (across.x - next.x)*k, y: next.y + (across.y - next.y)*k}, eta};
}

// The hour the hand comes to next
function frost_hour_next()
{
    const {hours, hand} = frost_run;
    let out = null;
    let near = Infinity;
    for (const v of hours) {
        const off = ((v.a - hand) % (Math.PI*2) + Math.PI*2) % (Math.PI*2);
        if ((v.hull > 0) && (off < near) && (off > 0.02)) {
            out = v;
            near = off;
        }
    }
    return out;
}

function frost_marks()
{
}

function frost_cleared()
{
    const {total, best} = frost_run;
    const points = total*frost_chain.end;
    return {points, line: `${total} broken, ${best} at one stop${points ? ` +${ui_number(points)}` : ''}`};
}

function frost_rank_mark()
{
    const {best: most} = frost_run;
    const [first, more] = frost_chain.mark;
    const aim = first + more*arcade_level();
    return {label: 'Longest chain', value: most, ok: most >= aim, aim: `aim ${aim} or more`};
}
