// Obsidian's Free world: the Iron Dominion parades on a plain of black glass, in step, a shield before every man, and
// on your magnetic tether hangs a ball of iron scrap. It hits as hard as it is fast: dragged behind you it only shoves;
// in a turn it swings out, and what it meets then flies, and breaks what that meets. Space whirls it round you, and as
// you let go it flies at what you face and comes back. Four stages: the parade, and then the whole guard, block beside
// block; the rings of standing stones, each of which takes the next with it, and one row of forty; the executioner, who
// has a ball of his own, and then one in each hand; and the Iron Stair, which a blow sends through its own army and
// whose keep you knock from under it, until all the iron broken since the first swing comes to your tether. How it
// looks: arcade_ball_draw.js; how it sounds: arcade_ball_sound.js.
const ball_run = {
    stage: 0, from: 1, t: 0, began: 0,
    // the ball, and whether Space holds it (a press between two frames is kept)
    ball: null, held: false, pressed: false,
    // the army: its blocks, the men in the air; when it saw you (s), how many blocks have marched out, s to the next
    blocks: [], flying: [], alarm: 0, sorties: 0, sortie_left: 0, kinds: 0,
    stones: [], keep: 4, giant: null, storm: null,
    // the first stage's act and when it began (s); how many of the rings are up, 3 with the long row, and what of that
    // row was felled before it rose; when riders last ran you down (s); how
    // often the guard has closed round the flagship
    act: 0, act_at: 0, rings: 0, row_from: 0, row: 0, ridden: -9, squares: 0, keep_struck: -9,
    // a blow: all that one swing broke; those just over, still shown; broken in this stage, and in the world
    blow: null, blows: [], fed: 0, total: 0, best: 0, felled: 0,
    // what lies on the glass for good
    marks: [],
    raiders: 0, raider_left: 0, over: 0, striking: false, taught: new Set(),
    // when a blow last left a repair kit, and when you were last thrown off by one of the great two (s)
    kit_at: -99, thrown_at: -9,
};
const ball_world = 4;
const ball_ground = {scroll: 18000, extent: [4800, 3200], station: [0.1, 0.5], fields: 'scatter', crossings: []};
// The keep in the middle; how far the board reaches from it each way (m); where you begin
const ball_keep = {x: 2750, y: 1600, r: 205};
const ball_board = [1650, 1250];
const ball_start = {x: 1240, y: 1600};
const ball_stage_most = 4;
// how much of it is in view by stage, above and below you (m)
const ball_views = [0, 580, 640, 620, 660, 720];
const ball_stage_names = ['', 'The parade', 'The ring', 'The executioner', 'The Iron Stair'];
// What a stage is told by as it begins
const ball_stage_news = [
    null,
    null,
    ['A RING OF STONES RISES', 'HIT ONE, AND IT TAKES THE NEXT WITH IT'],
    ['THE EXECUTIONER', 'HE HAS A BALL OF HIS OWN · HIT HIM WHILE IT IS AWAY'],
    null,
];
// The second stage's rings: how many of their stones are to be felled before the long row rises, by mode
const ball_rings_quota = {chill: 24, normal: 30, overload: 38};
// The first stage's acts, by mode: the parade; so many blocks out of the gates; so many wedges of riders; and so many
// blocks of the whole guard, side by side. Each begins as so few men of those before are left, or after so long (s)
const ball_acts = {chill: [0, 5, 1, 4], normal: [0, 7, 2, 5], overload: [0, 8, 3, 6]};
const ball_act_left = 6;
const ball_act_waits = [0, 26, 24, 0];
// The whole guard: how far apart its blocks are (m), the share of them that is to be broken, and how near you they are
// as each goes on by itself (m)
const ball_guard = {gap: 330, share: 0.7, near: 480};
// The riders: how fast they run (m/s), past you by how much (m), how they wheel round (m/s, rad/s) and from how near
// they do not (m), how long they aim and hold it (s), what one takes of you and how often (s)
const ball_ride = {speed: 480, past: 480, wheels: 270, turn: 2.2, near: 420, aims: 1, fixed: 0.35, harm: 10, again: 0.45};

// The tether: how long it is and how near the ball comes at the least (m), how hard it pulls past its length (1/s2) and
// damps, the air's drag on the ball (1/s), what your turning adds to its swing (m/s2) and how fast you turn for all of
// it (rad/s), and the ball's most (m/s)
const ball_rope = {long: 190, near: 84, pulls: 90, damps: 6, drag: 0.42, adds: 520, turn: 2.4, most: 1000};
// It breaks what it meets from so much of your cruising speed on; slower, it only shoves
const ball_hot = 1.4;
// Whirled: how far from you (m), how fast (rad/s) and how soon it is (rad/s2); what that takes of the pulse's bar (% a
// s), what it takes at least to begin, what comes back on the tether (% a s) and with each one broken; how much of your
// speed is left meanwhile
const ball_whirl = {reach: 178, most: 6.2, gains: 9, drinks: 32, least: 12, back: 9, each: 4, slow: 0.62};
// Thrown: how fast (m/s), how far past what it is thrown at and how far at most (m), how fast it comes back, how it
// turns (rad/s), and how long it rests on the tether before the next (s)
const ball_throw = {speed: 1180, past: 260, most: 980, back: 1320, turn: 9, rest: 0.25, sees: 950, wide: 0.75};
// How large it is (m): yours, with the executioner's on it, and with all the iron
const ball_sizes_now = {first: 54, second: 72};
// The first seconds: it comes from behind you, so far (m), through the block ahead, and back to your tether
const ball_opening = {behind: 620, aside: 70, past: 90};

// A man: his size and how far apart they stand (m), his pace in step, at the double and when he runs (m/s), how a block
// turns (rad/s), how near it comes (m), and how long one knocked over lies (s)
const ball_man = {r: 25, gap: 62, speed: 96, quick: 176, flees: 205, turn: 0.62, near: 340, lies: 0.9};
// The ranks stamp on the music's beat (112 a minute: music.js)
const ball_beat_time = 60/112;
// A volley: how many blocks may aim at once, from how near (m), how long they aim and hold it at the end, the rest
// after it (s), and how fast the shots are (m/s)
const ball_volley = {at_once: {chill: 1, normal: 2, overload: 3}, reach: 560, aims: 1.1, fixed: 0.45, rests: {chill: 3.6, normal: 2.7, overload: 2}, shot: 600, harm: 17};
// A block that has stood before you for so long with none of it broken (s) comes on, shields first, so fast (m/s). Whom
// it reaches it throws back, for so much of the hull; it stops once it has, or once you are so far off (m)
const ball_press = {after: 8, speed: 210, harm: 8, off: 640};
// How a block stands: ranks and files; gap: a place left open in the middle for a powder cart, so many ranks and files
const ball_drills = {
    ranks: {ranks: 3, files: 5},
    column: {ranks: 6, files: 2, hole: [2, 2], cart: true},
    line: {ranks: 1, files: 9},
    square: {ranks: 4, files: 4, hole: [2, 2], cart: true},
    guard: {ranks: 2, files: 4},
    // one side of the square round the flagship
    wall: {ranks: 1, files: 7},
    // the riders' wedge: so many rows, each one longer
    wedge: {rows: 4, gap: [100, 86]},
};
// What marches out by stage, in turn; how many blocks there are at once, by mode, and s between two
const ball_sorties = [[], ['ranks', 'column', 'ranks', 'line', 'square'], ['line', 'ranks', 'square', 'column'], ['guard', 'square', 'line'], ['ranks', 'square', 'line', 'column']];
const ball_blocks_most = {chill: [0, 3, 3, 1, 2], normal: [0, 4, 4, 2, 2], overload: [0, 5, 5, 3, 3]};
const ball_sortie_gap = 3;
// So long without a blow, and the parade sees you all the same (s)
const ball_alarm_late = 9;
// One that flies: how it slows (1/s), under what speed and after how long it is down (m/s, s); from what speed on it
// breaks one it meets, what that one has of its speed and what it keeps; the least and most it is sent off with (m/s);
// and how many blasts there may be for one that lands to add another
const ball_fly = {drag: 1.35, least: 170, most: 1.1, breaks: 270, gives: 0.72, keeps: 0.45, sent: [520, 980], blasts: 12};
// A powder cart: how far it throws men (m), how fast (m/s), what it takes of you close by, and how long its fuse is (s)
const ball_cart = {r: 34, reach: 195, speed: 760, harm: 12, near: 105, fuse: 0.12};

// The standing stones: half as thick and half as wide, how high (m); how near a ship can come to its middle (m); how
// hard one is knocked over and how it goes on by itself (rad/s, rad/s2); how near the ball has to come; how far beside
// it a fallen one still breaks, and shoves (m)
const ball_stone = {thin: 15, wide: 46, high: 205, holds: 34, knock: 0.95, weight: 8.5, meets: 30, crush: 24, shoves: 90, rises: 1.3};
// Where they stand: the avenue, two rows along the way to the gate; the two rings round the keep, `each` a quarter,
// with a gate between two quarters (rad)
const ball_avenue = {from: 1500, count: 6, gap: 148, side: 292};
const ball_rings = [{r: 580, each: 5, gate: 0.5}, {r: 900, each: 8, gate: 0.36}];
// the second comes up once so few of the first still stand
const ball_ring_left = 5;
// The long row, the end of the second stage: a spiral from the edge of the plain in to the keep: so many turns, from
// how far to how near (m), how far apart its stones are (m), and the share of them that is to fall
const ball_row = {turns: 1.35, from: 1110, to: 380, gap: 152, share: 0.75};
// A stone's eye: s between two shots of the ring, how long it aims (s), from how near (m), how fast the shot (m/s)
const ball_eye = {gap: {chill: 2.4, normal: 1.5, overload: 0.9}, aims: 0.95, reach: 820, shot: 640, harm: 16};

// The executioner: his size (m), pace (m/s) and turn (rad/s), his plates by mode, how long between two blows that count
// (s), and how much faster and how long (s) he comes at you spinning once a third of them is left; his ball: how large,
// how far round him it hangs and how far it whirls (m), how fast (rad/s); how near you have to be for that, how long it
// lasts; how long he takes aim, and holds it (s); how fast and far he throws it and has it back, and how far to either
// side of his aim each of two goes (rad); what it takes of you; and how long he lies (s)
const ball_giant = {
    r: 62, speed: 92, turn: 1.3, plates: {chill: 9, normal: 12, overload: 15}, guard: 0.8, mad: 2.3, mad_lasts: 4.4,
    size: 44, hangs: 96, whirls: 205, slow: 1.7, fast: 5.4, near: 350, lasts: 2.5,
    aims: 1.1, fixed: 0.35, sent: 960, far: 820, back: 700, fork: 0.2, rests: {chill: 3, normal: 2.1, overload: 1.5}, harm: 22, stun: 2.8, falls: 2.2,
};
// Run into him, or into the Stair, and you are thrown off: back, and to one side (m/s)
const ball_thrown_off = [200, 430];

// The Stair: what a blow takes of its hull, one of its eight steps, and s between two that count; how far down it runs
// and the iron rises; how long it stands open after one (s); how a blow sends it off: how fast (m/s), how that slows
// (1/s) and for how long (s), what of its own it meets then flying before it; what it takes of you to ram it; with how
// many steps left the guard closes round it, and how far from it (m); how long it takes to come down from the keep (s)
// and how far it goes (m)
const ball_stair = {steps: 8, step: 0.0875, guard: 1.6, open: 2.8, runs: 0.3, sent: 1050, slows: 1.7, flies: 1.15, ram: 9, squares: [8, 4], square: 215, lifts: 2.4, goes: 660};
// With so many steps left it goes back up on its keep: how fast (m/s); how hard a blow on the keep has to be (m/s) to
// break a step out of it, and s between two; how much of the keep is left as it comes down with what it stood on, how
// long it lies open then (s); and after how long up there it comes down by itself (s)
const ball_perch = {steps: 5, speed: 480, hard: 190, guard: 0.6, left: 1, open: 5, stays: 24};
// All the iron: how long it takes to come (s), how large it makes the ball and how long the tether (m), how fast it can
// be and what your turning adds (m/s, m/s2), how it whirls (rad/s), how long you have it by mode (s); how many pieces
// at least; how fast the Stair runs, first and then (m/s)
const ball_storm = {comes: 3, r: 205, long: 372, near: 250, most: 1240, adds: 900, whirl: 3.1, lasts: {chill: 17, normal: 15, overload: 13}, pieces: 130, starts: 400, flees: 235, sortie: 0.75, blocks: 9, points: 60, pay: 0.42};

// A blow: over so long after its last (s); what the n-th one pays, up to the most; how many of them leave a repair kit,
// and s between two of those; what each one broken pays as the world ends; how many are a strike; and how large the
// largest is to be for the world's rank, with what each later step of a run adds (the long row in one blow, and what
// stood under it)
const ball_blow = {gap: 0.9, points: 20, pay: 0.145, most: 15, kit: 16, kit_gap: 22, end: 12, strike: 13, mark: [70, 3]};
// The notes of a blow, one for each broken, over D (semitones)
const ball_notes = [0, 2, 3, 5, 7, 8, 10, 12, 14, 15, 17, 19, 20, 22, 24];
// The raiders your guns are for: how many at once and in all, by stage and mode, and s between two squadrons
const ball_raiders = {chill: [0, 1, 1, 1, 1], normal: [0, 1, 2, 1, 1], overload: [0, 2, 3, 2, 2]};
const ball_raiders_all = {chill: [0, 2, 2, 1, 1], normal: [0, 3, 4, 2, 2], overload: [0, 5, 7, 4, 4]};
const ball_raider_gap = 8;
// What a run's later steps add, each: to all that hits you, of it; off the rests between two volleys, two shots of the
// ring and two throws of the executioner, of them; and after so many steps one more block at once, and one more that
// may aim
const ball_later = {harm: 0.3, rests: 0.06, steps: 2};
// between two stages (s), and from the last blow of all to the end of the world
const ball_breather = 3.4;
const ball_ends = 4.2;

arcade_tasks[ball_world] = {
    wave_start: ball_wave_start,
    update: ball_update,
    source: ball_no_squadron,
    crest_due: ball_no_crest,
    share: ball_share,
    card: ball_card,
    banner: ball_banner,
    about: {title: 'Swing the wrecking ball', line: 'It hits as hard as it is fast: turn, and it swings out. Your guns do nothing against the Dominion’s shields. The ball does.'},
    rules: ball_rules,
    marks: ball_marks,
    cleared: ball_cleared,
    mark: ball_rank_mark,
    shape: ball_ground,
    waves: ball_stage_most,
    word: 'Stage',
    names: ball_stage_names,
    steps: [0, 6],
    again: 'from the plain you fell on',
    wave_over: ball_wave_over,
    kept: ball_kept,
    resume: ball_resume,
    events: [],
    one_way: true,
    ram: ball_ram,
    draws_in: ball_draws_in,
    held: ball_held,
    counts: ball_counts,
    fit: ball_fit,
    space: {press: ball_space, least: ball_whirl.least, name: 'Whirl', line: 'hold it and the ball whirls round you, let go and it flies at what you face'},
    push: 'IT THROWS MEN DOWN · AND INTO EACH OTHER',
    covers: true,
    sound: ball_sound_watch,
    draw: {ground: ball_render_ground, under: ball_render_under, top: ball_render_top, map: ball_render_map},
    duel: {
        kind: 'stair',
        line: 'A BLOW TAKES A STEP OFF, AND SENDS IT FLYING · AIM IT AT THE STONES',
        hull: 2.2,
        escorts: [0, 0],
        gun: null,
        gap: 2,
        cycles: [
            ['lances', 'broadside', 'lances', 'broadside'],
            ['lances', 'broadside', 'well', 'broadside'],
        ],
        attacks: {
            lances: {kind: 'lances', mode: 'track', emitters: [[0.7, 0], [0, -0.7], [0, 0.7]], track: 0.9, lock: 0.4, stagger: 0.35, weapon: 'rail'},
            broadside: {kind: 'lances', mode: 'lanes', count: 6, spacing: 105, tell: 1.4, weapon: 'rail', stall: 1.6},
            well: {kind: 'well', count: 1, tell: 1.2, life: 3.4, reach: 320, pull: 110, core: 60, damage: 14},
        },
        phase2: {title: 'IT LOSES ITS STEPS', line: 'KEEP THE BALL FAST'},
        down: ['THE IRON STAIR IS SCRAP', 'AND ALL THE REST WITH IT'],
    },
};

function ball_no_squadron()
{
    return {size: 0};
}

function ball_no_crest()
{
    return false;
}

function ball_rules()
{
    return ['Turn, and it swings', touch_screen.matches ? 'WHIRL takes it round you' : 'Space whirls it round you', 'No depot'];
}

function ball_on()
{
    return arcade_task() === arcade_tasks[ball_world];
}

// The plain, laid as the map is made (generate_map): bare glass, the keep, and the avenue of stones to its gate
function ball_generate()
{
    Object.assign(ball_run, {stage: 0, from: 1, t: 0, beat: 0, began: 0, ball: null, held: false, pressed: false, blocks: [], flying: [], alarm: 0, sorties: 0, sortie_left: 0, kinds: 0, stones: [], keep: 4, giant: null, storm: null, blow: null, blows: [], fed: 0, total: 0, best: 0, felled: 0, marks: [], raiders: 0, raider_left: 0, over: 0, striking: false, taught: new Set(), act: 0, act_at: 0, rings: 0, row_from: 0, row: 0, ridden: -9, squares: 0, keep_struck: -9, kit_at: -99, thrown_at: -9});
    if (!ball_on()) {
        return;
    }
    world_zones = [];
    portals = [];
    ore_nodes = [];
    mining_fields = [];
    drifting_debris = [];
    pickups = [];
    spires = [];
    // the industrial planet is far off here, and does not pull (flight.js)
    world_bodies[0].x = -20000;
    const {from, count, gap, side} = ball_avenue;
    for (let i = 0; i < count; ++i) {
        for (const k of [-1, 1]) {
            ball_run.stones.push(ball_stone_new(from + i*gap, ball_keep.y + k*side, 0, false));
        }
    }
    arcade_ground_clear();
}

// Whether a point is on the board, `edge` m wider each way
function ball_on_board(p, edge = 0)
{
    return (Math.abs(p.x - ball_keep.x) < ball_board[0] + edge) && (Math.abs(p.y - ball_keep.y) < ball_board[1] + edge);
}

// The stage an arcade run of this world begins at (arcade_update): the first, or the one a death or a save came in
// (ball_kept)
function ball_resume(kept)
{
    const s = ball_run;
    const stage = Number.isInteger(kept?.stage) ? clamp(kept.stage, 1, ball_stage_most) : 1;
    if (stage > 1) {
        for (const key of ['total', 'best']) {
            s[key] = Math.max(0, Math.round(kept[key]) || 0);
        }
        // the world's numbers count from where it was first begun
        if (['score', 'kills', 'run_time'].every(v => Number.isFinite(kept.start?.[v]))) {
            Object.assign(arcade.world_start, {score: kept.start.score, kills: kept.start.kills, run_time: kept.start.run_time});
        }
        // what was broken before lies there still, somewhere
        for (let i = 0; i < Math.min(160, s.total); ++i) {
            const a = Math.random()*Math.PI*2;
            const far = rand(300, 1100);
            s.marks.push(ball_scrap_new(ball_keep.x + Math.cos(a)*far*1.2, ball_keep.y + Math.sin(a)*far));
        }
    }
    s.from = stage;
    return stage;
}

// What a save or a retry keeps (arcade_snapshot): the stage, what was broken before it, and the run's numbers as the
// world began
function ball_kept()
{
    const s = ball_run;
    const {score: score0 = 0, kills: kills0 = 0, run_time: run_time0 = 0} = arcade.world_start || {};
    // (the stage begins again, so what was broken in it does not count)
    return {stage: s.stage || s.from, total: s.total - s.fed, best: s.best, start: {score: score0, kills: kills0, run_time: run_time0}};
}

// A stage begins (arcade_wave_start): the one before it done, or started at (the world's first, a retry's, the dev
// page's &wave=n): then you are set down before the gate
function ball_wave_start(n)
{
    const s = ball_run;
    const through = (n > 1) && (s.stage === n - 1);
    s.stage = n;
    spawn_left = 0;
    if (!through) {
        Object.assign(s, {t: 0, blocks: [], flying: [], blow: null, blows: [], alarm: (n > 1) ? 0.001 : 0});
        Object.assign(player, {x: ball_start.x + ((n > 1) ? 260 : 0), y: ball_start.y, vx: 0, vy: 0, angle: 0});
        player.energy = 100;
        s.ball = ball_new((n > 3) ? ball_sizes_now.second : ball_sizes_now.first);
        arcade_view_begin(ball_views[n], 0.85);
        update_camera(0, true);
    }
    Object.assign(s, {began: s.t, fed: 0, felled: 0, over: 0, storm: null, giant: null, act: 0, act_at: s.t, squares: 0, sorties: 0, sortie_left: through ? 2 : 1, raider_left: 12, keep: 4});
    s.raiders = arcade_mode_pick(ball_raiders_all)[n] + arcade_level();
    if (n === 1) {
        ball_parade();
    }
    if (n === 2) {
        ball_ring_rise(0);
    }
    else if ((n > 2) && !through) {
        // the rings as they stood when that stage was done: a few stones are left
        ball_ring_rise(0);
        ball_ring_rise(1);
        s.stones = s.stones.filter((v, i) => v.ring && (i % 4 === 0));
        for (const v of s.stones) {
            Object.assign(v, {up: 1, waits: 0});
        }
    }
    if (n === 3) {
        s.giant = ball_giant_new();
    }
    if (ball_stage_news[n]) {
        show_toast(...ball_stage_news[n], 4.5, 'danger');
    }
    if (through) {
        arcade_view_widen(ball_views[n]);
        // a death from here on starts again at this stage
        arcade.world_start.snapshot = arcade_snapshot();
    }
}

// How many are to be broken, or felled, in this stage; none where it ends with the executioner or the flagship
function ball_quota_now()
{
    const {stage} = ball_run;
    if (stage === 2) {
        // (the rings first, and then the row by itself: what fell before it rose does not count for it)
        const {rings, row, row_from} = ball_run;
        return (rings > 2) ? row_from + Math.round(row*ball_row.share) : arcade_mode_pick(ball_rings_quota);
    }
    if (stage !== 1) {
        return 0;
    }
    // (all of the first stage but the last of the guard)
    function men(kind) {
        return ball_slots(ball_drills[kind]).length + (ball_drills[kind].cart ? 1 : 0);
    }
    const kinds = ball_sorties[1];
    let all = 4*men('ranks') + ball_act_count(2)*men('wedge') + ball_act_count(3)*men('ranks')*ball_guard.share;
    for (let i = 0; i < ball_act_count(1); ++i) {
        all += men(kinds[i % kinds.length]);
    }
    return Math.round(all);
}

// How many blocks an act of the first stage has: a run's later steps have more
function ball_act_count(act)
{
    return arcade_mode_pick(ball_acts)[act] + Math.floor(arcade_level()/((act === 2) ? 4 : 3));
}

function ball_update(dt)
{
    const s = ball_run;
    if (!s.stage) {
        return;
    }
    s.t += dt;
    s.beat += dt/ball_beat_time;
    s.held = ball_space_held();
    ball_move(dt);
    ball_army_update(dt);
    ball_flying_update(dt);
    ball_stones_update(dt);
    ball_giant_update(dt);
    ball_hits();
    ball_waves_update();
    ball_shots_stop(dt);
    ball_solid();
    ball_storm_update(dt);
    ball_blow_update();
    ball_raiders_update(dt);
    ball_teach_update();
    ball_stage_update(dt);
}

// ---- Space

// Pressed, whichever way (pulse in combat.js); how long it is held is read each frame
function ball_space()
{
    ball_run.pressed = true;
}

// The key, the mouse's right button, or the pulse button under a finger
function ball_space_held()
{
    return keys.has('Space') || pointer_right_held || touch_pulse_hold;
}

// ---- the ball

function ball_new(r)
{
    const {behind, aside} = ball_opening;
    if (ball_run.stage > 1) {
        return {x: player.x - ball_rope.long, y: player.y, px: 0, py: 0, vx: 0, vy: 0, r, mode: 'tied', t: 0, a: 0, w: 0, way: 1, far: 0, turned: 0, aim: null, from: null, hot: 0, trail: [], clash: -9, struck: -9};
    }
    // it comes from behind you: the first blow is made for you
    const from = {x: player.x - behind, y: player.y + aside};
    return {x: from.x, y: from.y, px: from.x, py: from.y, vx: ball_throw.speed, vy: 0, r, mode: 'out', t: 0, a: 0, w: 0, way: 1, far: behind + 420 + ball_opening.past, turned: 0, aim: null, from, hot: 1, trail: [], clash: -9, struck: -9};
}

function ball_speed()
{
    const {vx, vy} = ball_run.ball;
    return Math.hypot(vx, vy);
}

// Whether it is fast enough to break what it meets; thrown, and with all the iron on it, it always is
function ball_breaks()
{
    const {ball: b, storm} = ball_run;
    return !!storm || ['out', 'back'].includes(b.mode) || (ball_speed() >= cruise_speed()*ball_hot);
}

// The tether's numbers now: longer and stronger with all the iron on it
function ball_rope_now()
{
    const {storm, ball: b} = ball_run;
    if (!storm) {
        return ball_rope;
    }
    const k = clamp((b.r - ball_sizes_now.second)/(ball_storm.r - ball_sizes_now.second), 0, 1);
    function mix(from, to) {
        return from + (to - from)*k;
    }
    return {...ball_rope, long: mix(ball_rope.long, ball_storm.long), near: mix(ball_rope.near, ball_storm.near), most: ball_storm.most, adds: mix(ball_rope.adds, ball_storm.adds)};
}

function ball_move(dt)
{
    const s = ball_run;
    const {ball: b} = s;
    b.t += dt;
    b.px = b.x;
    b.py = b.y;
    const free = !!s.storm;
    if (b.mode === 'tied') {
        if (!free) {
            player.energy = Math.min(100, player.energy + ball_whirl.back*dt);
        }
        ball_swing(b, dt);
        if ((s.held || s.pressed) && (b.t > ball_throw.rest)) {
            if (s.held && (free || (player.energy > ball_whirl.least))) {
                ball_whirl_start(b);
            }
            else if (s.pressed) {
                ball_let_go(b);
            }
        }
    }
    else if (b.mode === 'whirl') {
        ball_whirling(b, dt);
        if (!free) {
            player.energy = Math.max(0, player.energy - ball_whirl.drinks*dt);
        }
        if (!s.held || (player.energy <= 0)) {
            ball_let_go(b);
        }
    }
    else if (b.mode === 'out') {
        b.x += b.vx*dt;
        b.y += b.vy*dt;
        // (off the board only as it leaves it: the first of all comes in from beyond)
        const leaves = !ball_on_board(b, 60 + b.r) && ((b.x - ball_keep.x)*b.vx + (b.y - ball_keep.y)*b.vy > 0);
        if (leaves || (Math.hypot(b.x - b.from.x, b.y - b.from.y) > b.far)) {
            ball_turn_back(b);
        }
    }
    else {
        ball_come_back(b, dt);
    }
    s.pressed = false;
    ball_keep_meet(b);
    const v = ball_speed();
    b.hot += (clamp((v/cruise_speed() - ball_hot)/0.5 + 0.5, 0, 1) - b.hot)*Math.min(1, dt*14);
    b.turned += v*dt/b.r*0.5;
    b.trail.push({x: b.x, y: b.y, hot: b.hot, t: s.t});
    while (b.trail.length && (s.t - b.trail[0].t > 0.32)) {
        b.trail.shift();
    }
}

// On the tether: a mass that goes its own way until the tether is tight; your turning swings it the way you turn
function ball_swing(b, dt)
{
    const rope = ball_rope_now();
    const turn = clamp((player.hull_turn || 0)/rope.turn, -1, 1);
    const steps = 4;
    const h = dt/steps;
    for (let i = 0; i < steps; ++i) {
        // (where you were in this part of the frame)
        const back = dt*(1 - (i + 1)/steps);
        const dx = b.x - player.x + player.vx*back;
        const dy = b.y - player.y + player.vy*back;
        const d = Math.hypot(dx, dy) || 1;
        const nx = dx/d;
        const ny = dy/d;
        const off = (b.vx - player.vx)*nx + (b.vy - player.vy)*ny;
        let pull = 0;
        if (d > rope.long) {
            pull = Math.max(0, (d - rope.long)*rope.pulls + off*rope.damps);
        }
        else if (d < rope.near) {
            pull = -(rope.near - d)*rope.pulls*0.5;
        }
        b.vx += (-nx*pull - ny*rope.adds*turn)*h;
        b.vy += (-ny*pull + nx*rope.adds*turn)*h;
        const slows = Math.exp(-rope.drag*h);
        const v = Math.hypot(b.vx, b.vy)*slows;
        const k = (v > rope.most) ? slows*rope.most/v : slows;
        b.vx *= k;
        b.vy *= k;
        b.x += b.vx*h;
        b.y += b.vy*h;
    }
}

function ball_whirl_start(b)
{
    const dx = b.x - player.x;
    const dy = b.y - player.y;
    const d = Math.hypot(dx, dy) || 1;
    // it goes on the way it swings, or the way you turn
    const along = ((b.vy - player.vy)*dx - (b.vx - player.vx)*dy)/d;
    const way = (Math.abs(along) > 40) ? Math.sign(along) : Math.sign(player.hull_turn || 0) || 1;
    Object.assign(b, {mode: 'whirl', t: 0, a: Math.atan2(dy, dx), w: along/d, way, far: d});
}

function ball_whirling(b, dt)
{
    const most = ball_run.storm ? ball_storm.whirl : ball_whirl.most;
    const reach = ball_run.storm ? ball_rope_now().long : ball_whirl.reach;
    const gains = ball_whirl.gains*dt;
    b.w += clamp(b.way*most - b.w, -gains, gains);
    b.a += b.w*dt;
    b.far += (reach - b.far)*Math.min(1, dt*7);
    const x = player.x + Math.cos(b.a)*b.far;
    const y = player.y + Math.sin(b.a)*b.far;
    b.vx = (x - b.x)/dt;
    b.vy = (y - b.y)/dt;
    b.x = x;
    b.y = y;
    // it holds you back
    const v = Math.hypot(player.vx, player.vy);
    const least = cruise_speed()*ball_whirl.slow;
    if ((v > least) && !player.turbo_active) {
        const k = 1 - (1 - least/v)*Math.min(1, dt*6);
        player.vx *= k;
        player.vy *= k;
    }
}

// Whether it whirls so fast that it stops what comes at you
function ball_guards()
{
    const {ball: b} = ball_run;
    return (b?.mode === 'whirl') && (Math.abs(b.w) > ball_whirl.most*0.55);
}

// Where a throw goes: at the most worth hitting near the way you face, or straight ahead
function ball_aim()
{
    const s = ball_run;
    let best = null;
    function see(v, worth) {
        const d = distance(v, player);
        const off = Math.abs(ball_between(player.angle, Math.atan2(v.y - player.y, v.x - player.x)));
        if ((d > ball_throw.sees) || (off > ball_throw.wide)) {
            return;
        }
        const all = worth - off*9 - d/220;
        if (!best || (all > best.worth)) {
            best = {x: v.x, y: v.y, worth: all};
        }
    }
    for (const block of s.blocks) {
        for (const v of block.men) {
            see(v, block.men.reduce((sum, vv) => sum + ((distance(vv, v) < 130) ? 1 : 0), 0) + ((v.kind === 'cart') ? 5 : 0));
        }
    }
    if (s.stage > 1) {
        for (const v of s.stones) {
            if (ball_stone_stands(v)) {
                see(v, (v.row && (v === ball_row_first())) ? 16 : 6);
            }
        }
    }
    if (s.giant && !s.giant.gone) {
        see(s.giant, 14);
    }
    const boss = ball_boss();
    if (boss) {
        see(ball_perched() ? ball_keep : boss, 14);
    }
    return best || {x: player.x + Math.cos(player.angle)*620, y: player.y + Math.sin(player.angle)*620};
}

function ball_between(a, b)
{
    return Math.atan2(Math.sin(b - a), Math.cos(b - a));
}

function ball_let_go(b)
{
    const aim = ball_aim();
    const a = Math.atan2(aim.y - b.y, aim.x - b.x);
    Object.assign(b, {mode: 'out', t: 0, aim, from: {x: b.x, y: b.y}, far: Math.min(ball_throw.most, distance(b, aim) + ball_throw.past), vx: Math.cos(a)*ball_throw.speed, vy: Math.sin(a)*ball_throw.speed});
    shake = Math.max(shake, 5);
    sfx('ball_throw');
    ball_run.taught.add('space');
}

function ball_turn_back(b)
{
    Object.assign(b, {mode: 'back', t: 0});
    sfx('ball_call', 1, ball_heard(b));
}

// Called back: it turns and comes to your side, so that it arrives in a swing
function ball_come_back(b, dt)
{
    const rope = ball_rope_now();
    const dx = player.x - b.x;
    const dy = player.y - b.y;
    const d = Math.hypot(dx, dy) || 1;
    const side = b.way || 1;
    const to = {x: player.x - dy/d*side*rope.long*0.75, y: player.y + dx/d*side*rope.long*0.75};
    const speed = Math.min(ball_throw.back, 300 + b.t*4200);
    // (after a while it comes straight, or it would circle one who flies round it)
    const turn = (b.t < 0.15) ? 26 : ball_throw.turn + Math.max(0, b.t - 1)*20;
    const a = turn_toward(Math.atan2(b.vy, b.vx), Math.atan2(to.y - b.y, to.x - b.x), turn*dt);
    b.vx = Math.cos(a)*speed + player.vx*0.3;
    b.vy = Math.sin(a)*speed + player.vy*0.3;
    b.x += b.vx*dt;
    b.y += b.vy*dt;
    if (d < rope.long + 12) {
        const k = Math.min(1, 720/Math.hypot(b.vx, b.vy));
        Object.assign(b, {mode: 'tied', t: 0, vx: b.vx*k, vy: b.vy*k});
        shake = Math.max(shake, 4);
        sfx('ball_clunk');
    }
}

// The keep: it throws the ball back, until all the iron is on it: then a step of the keep goes with each blow
function ball_keep_meet(b)
{
    const s = ball_run;
    const reach = ball_keep_reach() + b.r*0.6;
    const d = distance(b, ball_keep) || 1;
    if (!s.keep || (d > reach)) {
        return;
    }
    if (s.storm) {
        if (s.t - s.keep_struck > 0.45) {
            s.keep_struck = s.t;
            ball_keep_break();
        }
        return;
    }
    const nx = (b.x - ball_keep.x)/d;
    const ny = (b.y - ball_keep.y)/d;
    const into = b.vx*nx + b.vy*ny;
    if (ball_perched() && (-into > ball_perch.hard) && (s.t - s.keep_struck > ball_perch.guard)) {
        s.keep_struck = s.t;
        ball_perch_struck();
    }
    b.x = ball_keep.x + nx*(reach + 1);
    b.y = ball_keep.y + ny*(reach + 1);
    if (into < 0) {
        b.vx -= nx*into*1.7;
        b.vy -= ny*into*1.7;
    }
    if (b.mode === 'whirl') {
        Object.assign(b, {mode: 'tied', t: 0});
    }
    else if (b.mode === 'out') {
        ball_turn_back(b);
    }
    if ((into < -260) && (s.t - b.clash > 0.6)) {
        b.clash = s.t;
        shake = Math.max(shake, 7);
        burst(b.x - nx*b.r, b.y - ny*b.r, '#ffd9a0', 16, 380);
        sfx('ball_clash', 0.4, ball_heard(b), undefined, 0.8);
    }
}

// Whether the Stair stands on its keep
function ball_perched()
{
    const boss = ball_boss();
    return !!boss && (boss_states.get(boss)?.duel?.perch === 'sits');
}

// A step out of the keep under it; with the last but one it comes down with all it stood on
function ball_perch_struck()
{
    const s = ball_run;
    hit_stop_start(0.1);
    ball_keep_break();
    if (s.keep > ball_perch.left) {
        const left = s.keep - ball_perch.left;
        show_toast('A STEP OUT OF THE KEEP', `${left} MORE, AND IT COMES DOWN`, 1.8, 'income');
        return;
    }
    const boss = ball_boss();
    const state = boss_states.get(boss);
    const a = Math.atan2(player.y - ball_keep.y, player.x - ball_keep.x) + 2.4;
    Object.assign(state.duel, {perch: 'done', vx: Math.cos(a)*880, vy: Math.sin(a)*880, flies: ball_stair.flies, met: true});
    state.attack = null;
    state.gap = Math.max(state.gap, ball_perch.open);
    boss_expose(boss, state, ball_perch.open);
    arcade.slowmo = Math.max(arcade.slowmo || 0, 0.6);
    explode(ball_keep.x, ball_keep.y, 280, '#ffb46a', 0, 'hushed', 20, 0.3);
    show_toast('DOWN IT COMES', 'IT LIES OPEN · HIT IT NOW', 2.6, 'income');
}

// The great blow takes a step of it down
function ball_keep_break()
{
    const s = ball_run;
    s.keep--;
    const wide = ball_keep.r*(0.6 + s.keep*0.12);
    shake = Math.max(shake, 20);
    for (let i = 0; i < 9; ++i) {
        const a = Math.random()*Math.PI*2;
        const far = rand(0.2, 1)*wide;
        const p = {x: ball_keep.x + Math.cos(a)*far, y: ball_keep.y + Math.sin(a)*far};
        explode(p.x, p.y, rand(50, 100), '#ffb46a', i*0.05, 'hushed', 4);
        ball_mark_add({kind: 'rubble', x: p.x, y: p.y, a: Math.random()*6.3, n: i, size: rand(1.4, 2.6)});
    }
    ball_count(ball_keep, 5);
    sfx('ball_wall', 1, ball_heard(ball_keep));
    if (!s.keep) {
        ball_mark_add({kind: 'ruin', x: ball_keep.x, y: ball_keep.y, a: 0, n: 0, size: 1});
        show_toast('THE KEEP IS DOWN', 'NOTHING STANDS THAT YOU DO NOT LET STAND', 3, 'income');
    }
}

function ball_heard(p)
{
    const d = distance(p, player);
    const k = Math.min(1, 520/Math.max(1, d));
    return {x: player.x + (p.x - player.x)*k, y: player.y + (p.y - player.y)*k};
}

// ---- the army

// The parade: blocks one behind the other along the avenue, their backs to you
function ball_parade()
{
    for (let i = 0; i < 4; ++i) {
        ball_block_new('ranks', ball_avenue.from + 130 + i*272, ball_keep.y, 0, 'parade');
    }
}

function ball_block_new(kind, x, y, a, mode)
{
    const s = ball_run;
    const drill = ball_drills[kind];
    const out = {id: ++s.kinds, kind, x, y, a, mode, left: 0, t: 0, still: 0, shaken: 0, stood: 0, closes: false, slots: ball_slots(drill), men: [],
        // (how fast a man keeps up with his place)
        pace: drill.rows ? 900 : (mode === 'square') ? 420 : 230, phase: 'wheels', run: 0};
    for (const [i, slot] of out.slots.entries()) {
        out.men.push(ball_man_new(drill.rows ? 'rider' : 'guard', out, i, slot));
    }
    if (drill.cart) {
        out.slots.push({x: 0, y: 0, front: false});
        out.men.push(ball_man_new('cart', out, out.slots.length - 1, {x: 0, y: 0}));
    }
    s.blocks.push(out);
    return out;
}

function ball_man_new(kind, block, slot, {x, y})
{
    const at = ball_slot_at(block, {x, y});
    return {kind, block, slot, x: at.x, y: at.y, a: block.a, vx: 0, vy: 0, r: {guard: ball_man.r, cart: ball_cart.r, rider: 32}[kind], down: 0, moves: 0};
}

// The places of a block, its middle at 0, its front ahead
function ball_slots({ranks, files, hole = [0, 0], rows, gap})
{
    const out = [];
    for (let r = 0; r < (rows || 0); ++r) {
        for (let c = 0; c <= r; ++c) {
            out.push({x: ((rows - 1)/2 - r)*gap[0], y: (c - r/2)*gap[1], front: false});
        }
    }
    for (let r = 0; r < ranks; ++r) {
        for (let c = 0; c < files; ++c) {
            const back = r - (ranks - 1)/2;
            const side = c - (files - 1)/2;
            if ((Math.abs(back) < hole[0]/2) && (Math.abs(side) < hole[1]/2)) {
                continue;
            }
            out.push({x: -back*ball_man.gap, y: side*ball_man.gap, front: r === 0});
        }
    }
    return out;
}

function ball_slot_at(block, slot)
{
    const cos = Math.cos(block.a);
    const sin = Math.sin(block.a);
    return {x: block.x + cos*slot.x - sin*slot.y, y: block.y + sin*slot.x + cos*slot.y};
}

function ball_army_update(dt)
{
    const s = ball_run;
    s.blocks = s.blocks.filter(v => v.men.length);
    if ((s.stage === 1) && !s.alarm && (s.t > ball_alarm_late)) {
        ball_alarm();
    }
    ball_sortie_update(dt);
    for (const block of s.blocks) {
        const h = dt*stasis_scale(block);
        block.t += h;
        block.still = Math.max(0, block.still - h);
        block.shaken = Math.max(0, block.shaken - h);
        if ((block.still <= 0) && (block.shaken <= 0)) {
            if (block.closes) {
                ball_close_ranks(block);
            }
            block.left -= h;
            ball_block_modes[block.mode](block, h);
        }
        for (const v of block.men) {
            ball_man_update(v, block, h);
        }
    }
}

// The parade sees you: sirens, and all of it turns about in step
function ball_alarm()
{
    const s = ball_run;
    s.alarm = s.t;
    s.sortie_left = 2.5;
    sfx('ball_siren');
}

// The next block marches out of the keep, by the gate that is nearest to you
function ball_sortie_update(dt)
{
    const s = ball_run;
    s.sortie_left -= dt;
    if ((s.sortie_left > 0) || !s.alarm || s.over || (s.giant?.gone)) {
        return;
    }
    const most = arcade_mode_pick(ball_blocks_most)[s.stage] + Math.floor(arcade_level()/ball_later.steps);
    if (s.storm) {
        ball_storm_sortie();
        return;
    }
    if ((s.stage === 1) && (s.sorties >= ball_act_count(1))) {
        ball_act_update();
        return;
    }
    if (s.blocks.length >= most) {
        return;
    }
    const kinds = ball_sorties[s.stage];
    const a = ball_gate();
    // (none on the heels of another)
    if (s.blocks.some(v => (v.mode === 'out') && (Math.abs(ball_between(v.a, a)) < 0.5) && (distance(v, ball_keep) < 360))) {
        return;
    }
    s.sortie_left = ball_sortie_gap;
    ball_block_new(kinds[s.sorties++ % kinds.length], ball_keep.x, ball_keep.y, a, 'out');
}

// The gate of the keep that is nearest to you, as an angle from its middle
function ball_gate()
{
    return Math.round(Math.atan2(player.y - ball_keep.y, player.x - ball_keep.x)/(Math.PI/2))*Math.PI/2;
}

// What a blow of theirs takes at this step of a run, and how long they rest between two
function ball_harm(v)
{
    return v*(1 + ball_later.harm*arcade_level());
}

function ball_rest(v)
{
    return v*(1 - ball_later.rests*arcade_level());
}

function ball_men_left()
{
    return ball_run.blocks.reduce((sum, v) => sum + v.men.length, 0);
}

// The first stage once the gates have sent out theirs: the riders, and then the whole guard
function ball_act_update()
{
    const s = ball_run;
    s.act = Math.max(s.act, 1);
    if ((s.act > 2) || ((ball_men_left() > ball_act_left) && (s.t - s.act_at < ball_act_waits[s.act]))) {
        return;
    }
    s.act++;
    s.act_at = s.t;
    if (s.act === 2) {
        ball_riders_come(ball_act_count(2));
    }
    else {
        ball_guard_comes();
    }
}

// Wedges of riders, each from another side, from beyond the view
function ball_riders_come(count)
{
    const s = ball_run;
    const first = Math.random()*Math.PI*2;
    let came = 0;
    for (let i = 0; (i < 24) && (came < count); ++i) {
        const a = first + i*2.4;
        const far = ball_views[s.stage]*1.9;
        const p = {x: player.x + Math.cos(a)*far, y: player.y + Math.sin(a)*far};
        if (ball_on_board(p, 120) && (distance(p, ball_keep) > ball_keep.r + 260)) {
            ball_block_new('wedge', p.x, p.y, a + Math.PI, 'ride');
            came++;
        }
    }
    show_toast('RIDERS', `HOLD ${touch_screen.matches ? 'WHIRL' : 'SPACE'}, AND LET THEM RUN INTO IT`, 3.4, 'danger');
    sfx('ball_horn');
}

// All that is left of the guard, abreast and in step: from the edge of the plain that is further from you
function ball_guard_comes()
{
    const {gap} = ball_guard;
    const count = ball_act_count(3);
    const side = (player.y > ball_keep.y) ? -1 : 1;
    const half = (count - 1)/2*gap;
    const reach = ball_board[0] - half - 130;
    const middle = clamp(player.x, ball_keep.x - reach, ball_keep.x + reach);
    for (let i = 0; i < count; ++i) {
        ball_block_new('ranks', middle - half + i*gap, ball_keep.y + side*(ball_board[1] + 130), -side*Math.PI/2, 'line');
    }
    show_toast('THE WHOLE GUARD COMES', 'SIDE BY SIDE · SEND THE BALL ALONG THEM', 4, 'danger');
    sfx('ball_siren');
}

// What a block does together, by its mode
const ball_block_modes = {
    ride: ball_ride_on,
    square: ball_square_keeps,
    // on parade, marking time, until the sirens: then each one turns about where he stands
    parade: function (block) {
        const {alarm, t} = ball_run;
        if (alarm && (t - alarm > 0.7)) {
            block.a += Math.PI;
            block.mode = 'march';
            block.left = 1.4;
        }
    },
    // out of the keep's gate
    out: function (block, dt) {
        ball_block_go(block, ball_man.quick, dt);
        if (distance(block, ball_keep) > ball_keep.r + 190) {
            block.mode = 'march';
            block.left = 0.6;
        }
    },
    // side by side with the others, straight on, until they are near you or the keep is in the way
    line: function (block, dt) {
        ball_block_go(block, ball_man.quick, dt);
        const met = ball_run.blocks.some(v => (v.mode === 'line') && (distance(v, player) < ball_guard.near));
        if (met || (distance(block, ball_keep) < ball_keep.r + 260) || (block.t > 16)) {
            block.mode = 'march';
            block.left = rand(0.4, 2.4);
        }
    },
    march: function (block, dt) {
        const d = distance(block, player);
        const to = Math.atan2(player.y - block.y, player.x - block.x);
        const way = ball_way_round(block, player, to);
        block.a = turn_toward(block.a, way, ball_man.turn*(d > 800 ? 1.6 : 1)*dt);
        if (d > ball_man.near) {
            const on = Math.cos(way - block.a);
            ball_block_go(block, ((d > 760) ? ball_man.quick : ball_man.speed)*((on > 0.6) ? 1 : 0.3), dt);
        }
        else {
            ball_block_apart(block, dt);
        }
        block.stood = (d < ball_man.near + 90) ? block.stood + dt : 0;
        if ((block.stood > ball_press.after) && !ball_run.storm && !ball_run.over) {
            block.mode = 'press';
            sfx('ball_horn', 0.5, ball_heard(block), undefined, 1.5);
            return;
        }
        const aiming = ball_run.blocks.reduce((sum, v) => sum + ((v.mode === 'aim') ? 1 : 0), 0);
        if ((block.left <= 0) && (d < ball_volley.reach) && (Math.abs(ball_between(block.a, to)) < 0.3) && (aiming < arcade_mode_pick(ball_volley.at_once) + Math.floor(arcade_level()/ball_later.steps)) && block.men.some(v => ball_fires(v, block))) {
            block.mode = 'aim';
            block.left = ball_volley.aims;
            sfx('ball_aim', 1, ball_heard(block));
        }
    },
    aim: function (block, dt) {
        if (block.left > ball_volley.fixed) {
            block.a = turn_toward(block.a, Math.atan2(player.y - block.y, player.x - block.x), ball_man.turn*1.6*dt);
        }
        if (block.left > 0) {
            return;
        }
        for (const v of block.men) {
            if (ball_fires(v, block)) {
                ball_shot(v, block.a, ball_volley.shot, ball_volley.harm);
            }
        }
        sfx('ball_volley', 1, ball_heard(block));
        block.mode = 'march';
        block.left = ball_rest(arcade_mode_pick(ball_volley.rests))*rand(0.85, 1.2);
    },
    // straight at you, shields first
    press: function (block, dt) {
        const to = Math.atan2(player.y - block.y, player.x - block.x);
        block.a = turn_toward(block.a, ball_way_round(block, player, to), ball_man.turn*2.4*dt);
        ball_block_go(block, ball_press.speed, dt);
        if (ball_run_down(block, ball_press.harm, 'shields') || (distance(block, player) > ball_press.off)) {
            Object.assign(block, {mode: 'march', stood: 0, still: 0.5, left: 1.2});
        }
    },
    // away from you, and no longer in step
    flee: function (block, dt) {
        const a = Math.atan2(block.y - player.y, block.x - player.x);
        block.a = turn_toward(block.a, ball_on_board(block, -80) ? a : Math.atan2(ball_keep.y - block.y, ball_keep.x - block.x), 1.6*dt);
        block.x += Math.cos(block.a)*ball_man.flees*dt;
        block.y += Math.sin(block.a)*ball_man.flees*dt;
    },
};

// A wedge of riders: it wheels round until it faces you, takes aim, and runs through where you are and on
function ball_ride_on(block, dt)
{
    const s = ball_run;
    const d = distance(block, player);
    const to = Math.atan2(player.y - block.y, player.x - block.x);
    const ahead = {x: block.x + Math.cos(block.a)*700, y: block.y + Math.sin(block.a)*700};
    block.t += dt;
    let speed = ball_ride.wheels;
    if (block.phase === 'aims') {
        speed = 0;
        if (block.left > ball_ride.fixed) {
            block.a = turn_toward(block.a, to, 3*dt);
        }
        if (block.left <= 0) {
            Object.assign(block, {phase: 'runs', run: d + ball_ride.past});
            sfx('ball_riders', 1, ball_heard(block));
        }
    }
    else if (block.phase === 'runs') {
        speed = ball_ride.speed;
        block.run -= speed*dt;
        block.a = turn_toward(block.a, ball_way_round(block, ahead, block.a), 3*dt);
        if ((block.run <= 0) || !ball_on_board(block, 60)) {
            block.phase = 'wheels';
        }
        ball_run_down(block, ball_ride.harm, 'riders');
    }
    else {
        // (from too near it runs on first)
        const way = (d < ball_ride.near) ? block.a : ball_way_round(block, player, to);
        block.a = turn_toward(block.a, ball_on_board(block, 60) ? way : to, ball_ride.turn*dt);
        const clear = Math.abs(ball_between(ball_way_round(block, player, to), to)) < 0.05;
        if ((d > ball_ride.near) && (d < 1250) && clear && (Math.abs(ball_between(block.a, to)) < 0.14) && !s.over) {
            Object.assign(block, {phase: 'aims', left: ball_ride.aims});
        }
    }
    block.x += Math.cos(block.a)*speed*dt;
    block.y += Math.sin(block.a)*speed*dt;
}

// They run you down, or shove you back: whether one of them has reached you now
function ball_run_down(block, harm, cause)
{
    const s = ball_run;
    if ((s.t - s.ridden < ball_ride.again) || s.over) {
        return false;
    }
    const v = block.men.find(vv => (vv.down <= 0) && (distance(vv, player) < vv.r + player.r*0.7));
    if (!v) {
        return false;
    }
    s.ridden = s.t;
    damage_player(ball_harm(harm), false, cause);
    player.vx += Math.cos(block.a)*240;
    player.vy += Math.sin(block.a)*240;
    shake = Math.max(shake, 9);
    sfx('ball_shove', 1, v);
    return true;
}

// One side of the square round the flagship: it goes where that goes, its face outward
function ball_square_keeps(block, dt)
{
    const boss = ball_boss();
    if (!boss || (boss_states.get(boss)?.duel?.flies > 0)) {
        block.mode = 'march';
        block.pace = 230;
        block.left = rand(0.5, 2);
        return;
    }
    const a = block.side*Math.PI/2 + block.turn;
    const to = {x: boss.x + Math.cos(a)*ball_stair.square, y: boss.y + Math.sin(a)*ball_stair.square};
    const d = distance(block, to);
    const step = Math.min(d, 390*dt);
    if (d > 1) {
        block.x += (to.x - block.x)/d*step;
        block.y += (to.y - block.y)/d*step;
    }
    block.a = turn_toward(block.a, (d > 90) ? Math.atan2(to.y - block.y, to.x - block.x) : a, 6*dt);
}

// A block goes on in step: it moves on the beat
function ball_block_go(block, speed, dt)
{
    const step = 0.35 + 1.3*Math.max(0, Math.sin(ball_beat()*Math.PI*2));
    block.x += Math.cos(block.a)*speed*step*dt;
    block.y += Math.sin(block.a)*speed*step*dt;
    if (block.mode !== 'line') {
        ball_block_apart(block, dt);
    }
}

// It keeps clear of the others
function ball_block_apart(block, dt)
{
    for (const v of ball_run.blocks) {
        const d = distance(v, block);
        if ((v !== block) && (d < 270) && (d > 1) && (v.mode !== 'parade')) {
            const k = (270 - d)*0.6*dt/d;
            block.x += (block.x - v.x)*k;
            block.y += (block.y - v.y)*k;
        }
    }
}

// The way to a place, round the keep where that lies between
function ball_way_round(p, to, a)
{
    const clear = ball_keep.r + 130;
    const d = distance(p, ball_keep);
    if ((d < clear + 20) || (distance(p, to) < d - clear) || (segment_distance(ball_keep, p, to) > clear)) {
        return a;
    }
    const middle = Math.atan2(ball_keep.y - p.y, ball_keep.x - p.x);
    const side = Math.sign(ball_between(middle, a)) || 1;
    return middle + side*Math.asin(clear/d);
}

function ball_fires(v, block)
{
    return (v.kind === 'guard') && (v.down <= 0) && !!block.slots[v.slot]?.front;
}

// Those left close up, the front rank first
function ball_close_ranks(block)
{
    block.closes = false;
    const men = block.men.filter(v => v.kind === 'guard').sort((v, vv) => v.slot - vv.slot);
    for (const [i, v] of men.entries()) {
        v.slot = i;
    }
}

// How many beats the plain has marched: the music's own, while it plays (arcade_ball_sound.js)
function ball_beat()
{
    return ball_run.beat;
}

function ball_man_update(v, block, dt)
{
    if (v.down > 0) {
        v.down -= dt;
        v.x += v.vx*dt;
        v.y += v.vy*dt;
        const slows = Math.exp(-4*dt);
        v.vx *= slows;
        v.vy *= slows;
        return;
    }
    const to = ball_slot_at(block, block.slots[v.slot]);
    const d = distance(v, to);
    const a = Math.atan2(to.y - v.y, to.x - v.x);
    const speed = (block.still > 0) ? 0 : Math.min(block.pace, d*6);
    v.vx = Math.cos(a)*speed;
    v.vy = Math.sin(a)*speed;
    v.x += v.vx*dt;
    v.y += v.vy*dt;
    v.moves = (block.mode === 'parade') ? 20 : speed;
    v.a = turn_toward(v.a, (d > 70) ? a : block.a, 7*dt);
    // round a stone, not through it
    for (const stone of ball_run.stones) {
        const near = 58 - distance(v, stone);
        if ((near > 0) && (near < 58) && ball_stone_stands(stone)) {
            v.x += (v.x - stone.x)/(58 - near)*near;
            v.y += (v.y - stone.y)/(58 - near)*near;
        }
    }
}

// A shot from one that is no raider of the game's list
function ball_shot({x, y}, angle, speed, harm)
{
    const before = hostile.length;
    enemy_fire({x, y, r: 26, type: 'chaser', weapon: 'rail', angle, hp: 1, task: {part: 'guard'}}, angle, speed);
    for (let i = before; i < hostile.length; ++i) {
        hostile[i].damage = ball_harm(harm);
    }
}

// ---- what flies

// One is sent off, and is a ball himself from here on
function ball_fling(v, a, speed)
{
    const s = ball_run;
    const {block} = v;
    if (v.kind === 'cart') {
        ball_cart_light(v, ball_cart.fuse);
        return;
    }
    block.men = block.men.filter(vv => vv !== v);
    block.shaken = 1;
    block.stood = 0;
    block.closes = true;
    if (['aim', 'parade', 'line', 'press'].includes(block.mode)) {
        block.mode = 'march';
        block.left = 1.2;
    }
    Object.assign(v, {t: 0, turn: rand(-9, 9), z: 0, high: rand(0.8, 1.25), vx: Math.cos(a)*speed, vy: Math.sin(a)*speed, down: 0});
    s.flying.push(v);
    ball_count(v, 1);
    burst(v.x, v.y, '#ffd27a', 6, 260);
    if (!s.alarm) {
        ball_alarm();
    }
}

function ball_flying_update(dt)
{
    const s = ball_run;
    for (const v of s.flying) {
        v.t += dt;
        v.x += v.vx*dt;
        v.y += v.vy*dt;
        if (v.drawn) {
            continue;
        }
        const slows = Math.exp(-ball_fly.drag*dt);
        v.vx *= slows;
        v.vy *= slows;
        v.a += v.turn*dt;
        v.z = Math.sin(clamp(v.t/ball_fly.most, 0, 1)*Math.PI)*v.high;
        let speed = Math.hypot(v.vx, v.vy) || 1;
        for (const block of s.blocks) {
            if ((speed < ball_fly.breaks) || (distance(block, v) > 460)) {
                continue;
            }
            for (const vv of block.men) {
                const d = distance(v, vv) || 1;
                if ((d > ball_man.r + vv.r + 6) || (speed < ball_fly.breaks)) {
                    continue;
                }
                const a = Math.atan2(v.vy/speed + (vv.y - v.y)/d, v.vx/speed + (vv.x - v.x)/d);
                ball_fling(vv, a, speed*ball_fly.gives);
                v.vx *= ball_fly.keeps;
                v.vy *= ball_fly.keeps;
                speed *= ball_fly.keeps;
            }
        }
        const stone = s.stones.find(vv => ball_stone_stands(vv) && (distance(vv, v) < 42));
        if (stone || (distance(v, ball_keep) < ball_keep.r*0.9*Math.min(1, s.keep)) || (v.t > ball_fly.most) || (speed < ball_fly.least) || !ball_on_board(v, 250)) {
            v.lands = true;
        }
    }
    for (const v of s.flying.filter(vv => vv.lands)) {
        // (forty come down at once: past the first dozen a flash and sparks are enough)
        if (explosions.length < ball_fly.blasts) {
            explode(v.x, v.y, 34, '#ed97cf', 0, 'hushed', 1);
        }
        else {
            explode(v.x, v.y, 26, '#ed97cf', 0, 'spark');
            burst(v.x, v.y, '#ffd27a', 5, 260);
        }
        ball_mark_add(ball_scrap_new(v.x, v.y));
        sfx('ball_lands', 0.8, ball_heard(v));
    }
    s.flying = s.flying.filter(v => !v.lands);
    for (const block of s.blocks) {
        for (const v of block.men.filter(vv => vv.fuse !== undefined)) {
            v.fuse -= dt;
            if (v.fuse <= 0) {
                ball_cart_goes(v);
            }
        }
    }
}

// A powder cart that is hit goes up a moment later, and all that stands round it flies
function ball_cart_light(v, fuse)
{
    if (v.fuse === undefined) {
        v.fuse = fuse;
    }
}

function ball_cart_goes(v)
{
    const {block} = v;
    block.men = block.men.filter(vv => vv !== v);
    explode(v.x, v.y, 124, '#ff9a3c', 0, 'hushed', 16, 0.25);
    ring(v.x, v.y, '#ffd9a0', ball_cart.reach, 0.45);
    ball_mark_add({kind: 'burnt', x: v.x, y: v.y, a: Math.random()*6.3, n: 0, size: 1});
    sfx('ball_powder', 1, ball_heard(v));
    ball_count(v, 1);
    ball_shove(v, ball_cart.reach, ball_cart.speed);
    if (distance(player, v) < ball_cart.near) {
        damage_player(ball_harm(ball_cart.harm), true, 'powder');
    }
}

// All within reach of a place are sent off from it, the nearest hardest; another cart goes up in its turn
function ball_shove(p, reach, speed)
{
    for (const block of ball_run.blocks) {
        if (distance(block, p) > reach + 420) {
            continue;
        }
        for (const v of block.men.slice()) {
            const d = distance(v, p);
            if (d > reach) {
                continue;
            }
            if (v.kind === 'cart') {
                ball_cart_light(v, 0.1 + d/900);
            }
            else {
                ball_fling(v, Math.atan2(v.y - p.y, v.x - p.x), speed*(1 - 0.5*d/reach));
            }
        }
    }
}

function ball_scrap_new(x, y)
{
    return {kind: 'scrap', x, y, a: Math.random()*Math.PI*2, n: Math.floor(Math.random()*4), size: rand(0.85, 1.35)};
}

// Something more lies on the glass; it is painted there once (arcade_ground_add)
function ball_mark_add(mark)
{
    const {marks} = ball_run;
    marks.push(mark);
    if (marks.length > 700) {
        marks.shift();
    }
    arcade_ground_add(mark.x, mark.y, ball_mark_reach(mark), v => ball_mark_draw(v, mark));
}

// ---- a blow

// One more broken by this blow, or so many
function ball_count(at, worth)
{
    const s = ball_run;
    if (!s.blow) {
        s.blow = {n: 0, x: at.x, y: at.y, last: s.t, began: s.t, points: 0, pay: 0, over: Infinity, storm: !!s.storm};
        for (const v of s.blows) {
            v.over = Math.min(v.over, s.t - 1.2);
        }
        s.blows.push(s.blow);
        hit_stop_start(0.05);
    }
    const {blow} = s;
    for (let i = 0; i < worth; ++i) {
        blow.n++;
        const each = Math.min(blow.n, ball_blow.most);
        blow.points += blow.storm ? ball_storm.points : each*ball_blow.points;
        blow.pay += blow.storm ? ball_storm.pay : each*ball_blow.pay;
    }
    Object.assign(blow, {last: s.t, x: at.x, y: at.y});
    s.fed += worth;
    s.total += worth;
    shake = Math.max(shake, 7);
    const step = Math.min(Math.floor((blow.n - 1)/(blow.storm ? 3 : 1)), ball_notes.length - 1);
    sfx('ball_hit', 1, ball_heard(at));
    sfx('ball_note', 1, ball_heard(at), undefined, 2**(ball_notes[step]/12));
}

function ball_blow_update()
{
    const s = ball_run;
    const {blow} = s;
    if (blow && !blow.storm && (s.t - blow.last > ball_blow.gap)) {
        ball_blow_end();
    }
    while (s.blows.length && (s.t - s.blows[0].over > (s.blows[0].storm ? 2.6 : 1.5))) {
        s.blows.shift();
    }
}

// It is paid, and a large one leaves a repair kit
function ball_blow_end()
{
    const s = ball_run;
    const {blow} = s;
    if (!blow) {
        return;
    }
    s.blow = null;
    blow.over = s.t;
    blow.points = Math.round(blow.points);
    blow.pay = Math.round(blow.pay);
    score += blow.points;
    salvage += blow.pay;
    play_log_earn('blows', blow.pay);
    if (blow.storm) {
        return;
    }
    s.best = Math.max(s.best, blow.n);
    if ((blow.n >= ball_blow.kit) && (s.t - s.kit_at > ball_blow.kit_gap)) {
        s.kit_at = s.t;
        drop_pickup(blow.x, blow.y, 'medkit');
    }
    if (blow.n >= ball_blow.strike) {
        sfx('upgrade');
    }
}

// ---- the standing stones

function ball_stone_new(x, y, a, on_ring, waits = 0)
{
    return {x, y, a, ring: on_ring, up: on_ring ? 0 : 1, waits, falls: null, rocks: 0, eye: 0, aims: null};
}

function ball_stone_stands(v)
{
    return !v.falls && !v.sinks && (v.up > 0.6);
}

// The avenue sinks, and a ring comes up out of the glass, stone after stone in each quarter
function ball_ring_rise(n)
{
    const s = ball_run;
    s.rings = n + 1;
    for (const v of s.stones) {
        v.sinks = !v.ring && !v.falls;
    }
    const {r, each, gate} = ball_rings[n];
    const quarter = Math.PI/2 - gate;
    for (let q = 0; q < 4; ++q) {
        for (let i = 0; i < each; ++i) {
            const a = q*Math.PI/2 + gate/2 + quarter*i/(each - 1);
            s.stones.push(ball_stone_new(ball_keep.x + Math.cos(a)*r, ball_keep.y + Math.sin(a)*r, a + Math.PI/2, true, 0.5 + i*0.13));
        }
    }
    sfx('ball_rises');
    shake = Math.max(shake, 12);
}

function ball_stones_update(dt)
{
    const s = ball_run;
    for (const v of s.stones) {
        v.rocks = Math.max(0, v.rocks - dt);
        if (v.waits > 0) {
            v.waits -= dt;
        }
        else if (v.sinks) {
            v.up -= dt/ball_stone.rises;
            v.lies = v.up <= 0;
        }
        else if (v.up < 1) {
            if (!v.up) {
                ball_mark_add({kind: 'socket', x: v.x, y: v.y, a: v.a, n: 0, size: 1});
                burst(v.x, v.y, '#8a7aa8', 8, 160);
            }
            v.up = Math.min(1, v.up + dt/ball_stone.rises);
            shake = Math.max(shake, 5);
        }
        if (v.falls) {
            ball_stone_fall(v, dt);
        }
    }
    s.stones = s.stones.filter(v => !v.lies);
    if ((s.stage === 2) && (s.rings === 1) && (s.t - s.began > 4) && (s.stones.filter(v => v.ring && !v.falls).length <= ball_ring_left)) {
        ball_ring_rise(1);
        ball_riders_come(ball_act_count(2) - 1 || 1);
        show_toast('A GREATER RING RISES', 'EIGHT IN A ROW NOW · AND RIDERS', 3.5, 'danger');
    }
    if ((s.stage === 2) && (s.rings === 2) && (s.felled >= ball_quota_now()) && !s.stones.some(v => v.falls) && !s.over) {
        ball_row_rise();
    }
    ball_eyes_update(dt);
}

// The rings that still stand sink, and one long row comes up, winding in to the keep: its first stone is the one near
// you
function ball_row_rise()
{
    const s = ball_run;
    s.rings = 3;
    s.row_from = s.felled;
    for (const v of s.stones) {
        v.sinks = !v.falls;
    }
    const {turns, from, to, gap} = ball_row;
    const first = Math.atan2(player.y - ball_keep.y, player.x - ball_keep.x);
    const way = (Math.random() < 0.5) ? -1 : 1;
    const points = [];
    for (let k = 0; k <= 1; k += gap/(from + (to - from)*k)/(turns*Math.PI*2)) {
        const r = from + (to - from)*k;
        const a = first + way*k*turns*Math.PI*2;
        points.push({x: ball_keep.x + Math.cos(a)*r, y: ball_keep.y + Math.sin(a)*r});
    }
    s.row = points.length;
    for (const [i, v] of points.entries()) {
        const next = points[Math.min(i + 1, points.length - 1)];
        const last = points[Math.max(i - 1, 0)];
        s.stones.push({...ball_stone_new(v.x, v.y, Math.atan2(next.y - last.y, next.x - last.x), true, 0.8 + i*0.035), row: i + 1});
    }
    show_toast('THE LONG ROW', `HIT THE FIRST · ALL ${s.row} GO WITH IT`, 4.5, 'danger');
    sfx('ball_rises');
    shake = Math.max(shake, 14);
}

// The first of the long row that still stands
function ball_row_first()
{
    let out = null;
    for (const v of ball_run.stones) {
        if (v.row && !v.falls && !v.sinks && (!out || (v.row < out.row))) {
            out = v;
        }
    }
    return out;
}

// Knocked over, along its thin way: to one side of it or the other
function ball_stone_push(v, vx, vy)
{
    const s = ball_run;
    if (!ball_stone_stands(v)) {
        return;
    }
    const along = (vx*Math.cos(v.a) + vy*Math.sin(v.a))/(Math.hypot(vx, vy) || 1);
    let dir = Math.sign(along) || 1;
    // struck from the side it goes to where another stands, if only one of its two sides has one
    const beside = [-1, 1].filter(vv => ball_stone_beside(v, vv));
    if ((beside.length === 1) && (Math.abs(along) < 0.7)) {
        dir = beside[0];
    }
    v.falls = {a: v.a + ((dir < 0) ? Math.PI : 0), tilt: 0.04, w: ball_stone.knock, met: false};
    v.aims = null;
    if (v.ring) {
        s.felled++;
    }
    ball_count(v, 1);
    shake = Math.max(shake, 8);
    sfx('ball_stone', 1, ball_heard(v));
}

// Whether another stands where it would fall on it, to one side (1: the way it faces) or the other (-1)
function ball_stone_beside(v, k)
{
    const cos = Math.cos(v.a)*k;
    const sin = Math.sin(v.a)*k;
    return ball_run.stones.some(vv => (vv !== v) && ball_stone_stands(vv) && ball_stone_reaches(v, vv, cos, sin) && ((vv.x - v.x)*cos + (vv.y - v.y)*sin < ball_stone.high));
}

// Whether one lies ahead of another in the strip it falls along
function ball_stone_reaches(v, vv, cos, sin)
{
    const along = (vv.x - v.x)*cos + (vv.y - v.y)*sin;
    const across = Math.abs((vv.y - v.y)*cos - (vv.x - v.x)*sin);
    return (along > 0) && (across < ball_stone.wide*1.7);
}

function ball_stone_fall(v, dt)
{
    const {falls: f} = v;
    f.w += ball_stone.weight*Math.sin(f.tilt)*dt;
    f.tilt += f.w*dt;
    const reach = ball_stone.high*Math.sin(Math.min(f.tilt, Math.PI/2)) + ball_stone.thin;
    const cos = Math.cos(f.a);
    const sin = Math.sin(f.a);
    if (!f.met) {
        for (const vv of ball_run.stones) {
            if ((vv !== v) && ball_stone_stands(vv) && ball_stone_reaches(v, vv, cos, sin) && (reach > (vv.x - v.x)*cos + (vv.y - v.y)*sin - ball_stone.thin)) {
                f.met = true;
                f.w *= 0.6;
                ball_stone_push(vv, cos, sin);
                break;
            }
        }
    }
    if (f.tilt >= Math.PI/2) {
        ball_stone_lands(v, f);
    }
}

// It is down: broken are those under it, sent off those beside it; and there it lies
function ball_stone_lands(v, f)
{
    const s = ball_run;
    const {high, wide, crush, shoves} = ball_stone;
    const cos = Math.cos(f.a);
    const sin = Math.sin(f.a);
    v.lies = true;
    shake = Math.max(shake, 13);
    sfx('ball_crash', 1, ball_heard({x: v.x + cos*high/2, y: v.y + sin*high/2}));
    ball_mark_add({kind: 'stone', x: v.x, y: v.y, a: f.a, n: Math.floor(Math.random()*4), size: 1});
    for (let i = 0; i < 7; ++i) {
        const at = rand(0, high);
        const side = (Math.random() < 0.5) ? -1 : 1;
        ball_dust(v.x + cos*at - sin*side*wide, v.y + sin*at + cos*side*wide, 34, 0.9, -sin*side*110, cos*side*110);
    }
    for (const block of s.blocks) {
        if (distance(block, v) > high + 420) {
            continue;
        }
        for (const m of block.men.slice()) {
            const along = (m.x - v.x)*cos + (m.y - v.y)*sin;
            const across = (m.y - v.y)*cos - (m.x - v.x)*sin;
            if ((along < -30) || (along > high + shoves) || (Math.abs(across) > wide + shoves)) {
                continue;
            }
            if ((along < high + crush) && (Math.abs(across) < wide + crush) && (m.kind === 'guard')) {
                ball_fling(m, f.a, 60);
                m.lands = true;
                continue;
            }
            const side = Math.sign(across) || 1;
            ball_fling(m, f.a + side*((Math.abs(across) > wide) ? 1.3 : 0.2), 430);
        }
    }
    function under(p) {
        const along = (p.x - v.x)*cos + (p.y - v.y)*sin;
        return (along > 0) && (along < high + p.r) && (Math.abs((p.y - v.y)*cos - (p.x - v.x)*sin) < wide + p.r*0.7);
    }
    if (s.giant && !s.giant.gone && under(s.giant)) {
        ball_giant_hurt(2, f.a);
        ball_giant_mode('stun');
    }
    const boss = ball_boss();
    if (boss && !s.storm && under(boss)) {
        ball_stair_blow(boss, f.a);
    }
}

// The ring's eyes: one after the other takes aim at you
function ball_eyes_update(dt)
{
    const s = ball_run;
    for (const v of s.stones) {
        if (!v.aims || v.falls) {
            continue;
        }
        v.aims.left -= dt;
        if (v.aims.left > 0.3) {
            v.aims.a = Math.atan2(player.y - v.y, player.x - v.x);
        }
        if (v.aims.left <= 0) {
            ball_shot({x: v.x + Math.cos(v.aims.a)*30, y: v.y + Math.sin(v.aims.a)*30}, v.aims.a, ball_eye.shot, ball_eye.harm);
            sfx('ball_eye', 1, ball_heard(v));
            v.aims = null;
        }
    }
    s.eye_left = (s.eye_left ?? 3) - dt;
    if ((s.stage !== 2) || s.over || (s.t - s.began < 3.5) || (s.eye_left > 0)) {
        return;
    }
    const near = s.stones.filter(v => v.ring && !v.row && ball_stone_stands(v) && !v.aims && (distance(v, player) < ball_eye.reach) && (distance(v, player) > 150));
    if (near.length) {
        s.eye_left = ball_rest(arcade_mode_pick(ball_eye.gap))*rand(0.8, 1.2);
        near[Math.floor(Math.random()*near.length)].aims = {left: ball_eye.aims, a: 0};
    }
}

// ---- the executioner

function ball_giant_new()
{
    const a = ball_gate();
    const plates = arcade_mode_pick(ball_giant.plates) + 2*Math.floor(arcade_level()/3);
    return {
        x: ball_keep.x, y: ball_keep.y, r: ball_giant.r, a, vx: 0, vy: 0, plates, all: plates,
        mode: 'comes', t: 0, left: 0, struck: -9, gone: false, moves: 0, mad: false,
        balls: [ball_giant_ball_new(1)],
    };
}

// A ball of his, in his right hand (1) or his left (-1). at: held (hanging or whirled), sent, back (hauled in), loose
function ball_giant_ball_new(hand)
{
    return {x: ball_keep.x, y: ball_keep.y, vx: 0, vy: 0, r: ball_giant.size, hand, at: 'held', a: Math.random()*6, far: ball_giant.hangs, w: ball_giant.slow, turned: 0, hurts: 0};
}

function ball_giant_mode(mode)
{
    const {giant: g} = ball_run;
    Object.assign(g, {mode, t: 0});
}

function ball_giant_update(dt)
{
    const s = ball_run;
    const {giant: g} = s;
    if (!g || g.gone) {
        return;
    }
    const h = dt*stasis_scale(g);
    g.t += h;
    g.left -= h;
    const slows = Math.exp(-3.2*h);
    g.x += g.vx*h;
    g.y += g.vy*h;
    g.vx *= slows;
    g.vy *= slows;
    g.moves = 0;
    ball_giant_modes[g.mode](g, h);
    for (const [i, m] of g.balls.entries()) {
        ball_giant_ball(g, m, i, h);
    }
}

// What he does, by his mode
const ball_giant_modes = {
    // straight out of the keep's gate, wherever you have gone since
    comes: function (g, dt) {
        g.moves = ball_giant.speed*1.5;
        g.x += Math.cos(g.a)*g.moves*dt;
        g.y += Math.sin(g.a)*g.moves*dt;
        if (distance(g, ball_keep) > ball_keep.r + 120) {
            ball_giant_mode('walk');
            g.left = 1.2;
        }
    },
    walk: function (g, dt) {
        ball_giant_walk(g, 1, dt);
        const d = distance(g, player);
        if ((g.left > 0) || g.balls.some(v => v.at !== 'held')) {
            return;
        }
        if (d < (g.mad ? ball_giant.far : ball_giant.near)) {
            ball_giant_mode('spin');
            sfx('ball_chain', 1, ball_heard(g));
        }
        else if (d < ball_giant.far) {
            ball_giant_mode('aim');
            sfx('ball_wind', 1, ball_heard(g));
        }
    },
    // they whirl round him: keep out of their way, or meet one with yours
    spin: function (g, dt) {
        ball_giant_walk(g, g.mad ? ball_giant.mad : 0.7, dt);
        if (g.t > (g.mad ? ball_giant.mad_lasts : ball_giant.lasts)) {
            ball_giant_mode('walk');
            g.left = ball_rest(arcade_mode_pick(ball_giant.rests));
        }
    },
    aim: function (g, dt) {
        if (g.t < ball_giant.aims - ball_giant.fixed) {
            g.a = turn_toward(g.a, Math.atan2(player.y - g.y, player.x - g.x), 3*dt);
        }
        if (g.t <= ball_giant.aims) {
            return;
        }
        for (const [i, a] of ball_giant_lanes(g).entries()) {
            const cos = Math.cos(a);
            const sin = Math.sin(a);
            Object.assign(g.balls[i], {at: 'sent', x: g.x + cos*70, y: g.y + sin*70, vx: cos*ball_giant.sent, vy: sin*ball_giant.sent});
        }
        ball_giant_mode('sent');
        shake = Math.max(shake, 7);
        sfx('ball_throw', 1, ball_heard(g), undefined, 0.75);
    },
    // away, to the end of the chain: now he has nothing in his hands
    sent: function (g) {
        for (const m of g.balls) {
            if ((m.at === 'sent') && ((distance(m, g) > ball_giant.far) || !ball_on_board(m, 40))) {
                m.at = 'back';
            }
        }
        if (g.balls.every(v => v.at !== 'sent')) {
            ball_giant_mode('hauls');
        }
    },
    hauls: function (g) {
        if (g.balls.every(v => v.at === 'held')) {
            ball_giant_mode('walk');
            g.left = ball_rest(arcade_mode_pick(ball_giant.rests));
        }
    },
    // off his feet, the chains out of his hands
    stun: function (g) {
        if (g.t > ball_giant.stun) {
            for (const m of g.balls) {
                Object.assign(m, {at: 'held', a: Math.atan2(m.y - g.y, m.x - g.x), far: distance(m, g), w: 0});
            }
            ball_giant_mode('walk');
            g.left = 0.8;
        }
    },
    falls: function (g) {
        if (g.t > ball_giant.falls) {
            ball_giant_gone(g);
        }
    },
};

// Which way each of his balls will fly: one straight at what he faces, two a little to either side
function ball_giant_lanes(g)
{
    return (g.balls.length < 2) ? [g.a] : [g.a - ball_giant.fork, g.a + ball_giant.fork];
}

function ball_giant_walk(g, k, dt)
{
    const to = Math.atan2(player.y - g.y, player.x - g.x);
    const way = ball_way_round(g, player, to);
    g.a = turn_toward(g.a, way, ball_giant.turn*dt);
    if (distance(g, player) > 150) {
        g.moves = ball_giant.speed*k;
        // he goes by strides, one to two beats
        const step = 0.3 + 1.1*Math.abs(Math.sin(ball_beat()*Math.PI/2));
        g.x += Math.cos(g.a)*g.moves*step*dt;
        g.y += Math.sin(g.a)*g.moves*step*dt;
    }
}

// Whether his balls are no help to him: thrown, coming back, or torn from his hands
function ball_giant_bare(g)
{
    return ['sent', 'hauls', 'stun'].includes(g.mode);
}

// One of his balls goes its way for a frame, and what it meets flies, whoever it is
function ball_giant_ball(g, m, i, dt)
{
    const from = {x: m.x, y: m.y};
    m.hurts = Math.max(0, m.hurts - dt);
    ball_giant_ball_ways[m.at](g, m, i, dt);
    const speed = Math.hypot(m.vx, m.vy);
    m.turned += speed*dt/m.r*0.5;
    if ((speed < 260) || !dt) {
        return;
    }
    for (const block of ball_run.blocks) {
        if (distance(block, m) > 420) {
            continue;
        }
        for (const v of block.men.slice()) {
            if (segment_distance(v, from, m) < m.r + v.r) {
                ball_fling(v, Math.atan2(m.vy + (v.y - m.y)*9, m.vx + (v.x - m.x)*9), clamp(speed*0.9, ...ball_fly.sent));
            }
        }
    }
    for (const v of ball_run.stones) {
        if (ball_stone_stands(v) && (segment_distance(v, from, m) < m.r + ball_stone.meets)) {
            ball_stone_push(v, m.vx, m.vy);
        }
    }
    if ((m.hurts <= 0) && !ball_run.over && (g.mode !== 'falls') && (segment_distance(player, from, m) < m.r + player.r*0.8)) {
        m.hurts = 0.9;
        damage_player(ball_harm(ball_giant.harm), false, 'ball');
        const k = 520/speed;
        player.vx += m.vx*k;
        player.vy += m.vy*k;
        shake = Math.max(shake, 14);
        sfx('ball_clash', 0.8, m, undefined, 0.9);
    }
}

const ball_giant_ball_ways = {
    // on its chain: at his side, whirling round him, or gathered to be thrown; two of them on opposite sides
    held: function (g, m, i, dt) {
        const whirls = g.mode === 'spin';
        const gathers = g.mode === 'aim';
        const far = whirls ? ball_giant.whirls : gathers ? 70 : ball_giant.hangs;
        const most = whirls ? ball_giant.fast : gathers ? 8 : ball_giant.slow;
        m.w += clamp(most - m.w, -9*dt, 7*dt);
        m.a += m.w*dt;
        if (i) {
            m.a += clamp(ball_between(m.a, g.balls[0].a + Math.PI), -4*dt, 4*dt);
        }
        m.far += (far - m.far)*Math.min(1, dt*5);
        const x = g.x + Math.cos(m.a)*m.far;
        const y = g.y + Math.sin(m.a)*m.far;
        m.vx = (x - m.x)/Math.max(dt, 0.001);
        m.vy = (y - m.y)/Math.max(dt, 0.001);
        m.x = x;
        m.y = y;
    },
    sent: function (g, m, i, dt) {
        m.x += m.vx*dt;
        m.y += m.vy*dt;
    },
    back: function (g, m, i, dt) {
        const a = Math.atan2(g.y - m.y, g.x - m.x);
        const speed = Math.min(ball_giant.back, Math.hypot(m.vx, m.vy)*0.9 + 40);
        const turn = turn_toward(Math.atan2(m.vy, m.vx), a, 12*dt);
        m.vx = Math.cos(turn)*speed;
        m.vy = Math.sin(turn)*speed;
        m.x += m.vx*dt;
        m.y += m.vy*dt;
        const d = distance(m, g);
        if (d < ball_giant.hangs + 24) {
            Object.assign(m, {at: 'held', a: Math.atan2(m.y - g.y, m.x - g.x), far: d, w: ball_giant.slow});
        }
    },
    // torn away by a clash: at the end of its chain it pulls him after it
    loose: function (g, m, i, dt) {
        const slows = Math.exp(-1.5*dt);
        m.x += m.vx*dt;
        m.y += m.vy*dt;
        m.vx *= slows;
        m.vy *= slows;
        const d = distance(m, g);
        if ((d > 250) && (g.mode === 'stun')) {
            const k = (d - 250)*24*dt/d;
            g.vx += (m.x - g.x)*k;
            g.vy += (m.y - g.y)*k;
        }
    },
};

// Yours and his meet: his goes where yours sent it and takes him along, yours comes back to you
function ball_clash(b, g, m)
{
    const s = ball_run;
    const speed = Math.hypot(b.vx - m.vx, b.vy - m.vy);
    if ((s.t - b.clash < 0.6) || (speed < 380) || ['falls', 'comes'].includes(g.mode)) {
        return;
    }
    const a = Math.atan2(b.vy, b.vx);
    const d = distance(m, b) || 1;
    if (g.mode === 'stun') {
        // he lies there: his ball rolls aside, and yours goes on to him
        m.vx = b.vx*0.6 + (m.x - b.x)/d*320;
        m.vy = b.vy*0.6 + (m.y - b.y)/d*320;
        sfx('ball_shove', 0.8, ball_heard(m), undefined, 1.3);
        return;
    }
    b.clash = s.t;
    const x = (b.x*m.r + m.x*b.r)/(b.r + m.r);
    const y = (b.y*m.r + m.y*b.r)/(b.r + m.r);
    for (const v of g.balls) {
        v.at = 'loose';
    }
    m.vx = Math.cos(a)*760 + (m.x - b.x)/d*240;
    m.vy = Math.sin(a)*760 + (m.y - b.y)/d*240;
    ball_giant_mode('stun');
    show_toast('CLANG', 'HE IS DOWN · HIT HIM NOW', 1.8, 'income');
    ball_ball_back(b);
    hit_stop_start(0.12);
    shake = Math.max(shake, 18);
    explode(x, y, 120, '#fff1d0', 0, 'hushed', 8, 0.3);
    ring(x, y, '#ffe2a0', 330, 0.5);
    burst(x, y, '#ffd27a', 34, 620);
    ball_shove({x, y}, 170, 640);
    sfx('ball_clash', 1, ball_heard(m));
}

// Yours is thrown back, whatever it was doing
function ball_ball_back(b)
{
    if (b.mode === 'whirl') {
        b.way = -b.way;
        b.w = b.way*ball_whirl.most*0.5;
    }
    else if (b.mode === 'tied') {
        b.vx *= -0.6;
        b.vy *= -0.6;
    }
    else {
        ball_turn_back(b);
    }
}

// So many plates off him, and he reels the way he was hit; with a third of them gone he takes a second ball, with a
// third left he comes spinning
function ball_giant_hurt(plates, a)
{
    const s = ball_run;
    const {giant: g} = s;
    if (g.mode === 'falls') {
        return;
    }
    g.plates = Math.max(0, g.plates - plates);
    g.struck = s.t;
    g.vx += Math.cos(a)*330;
    g.vy += Math.sin(a)*330;
    hit_stop_start(0.08);
    shake = Math.max(shake, 14);
    for (let i = 0; i < plates*2; ++i) {
        const at = a + rand(-1.2, 1.2);
        const far = rand(80, 210);
        ball_mark_add({...ball_scrap_new(g.x + Math.cos(at)*far, g.y + Math.sin(at)*far), size: rand(1.4, 2)});
    }
    burst(g.x, g.y, '#ffd27a', 26, 460);
    explode(g.x + Math.cos(a)*20, g.y + Math.sin(a)*20, 70, '#ffb46a', 0, 'hushed', 4);
    sfx('ball_plate', 1, ball_heard(g));
    if (g.plates > 0) {
        if (!g.mad && (g.plates <= g.all/3)) {
            g.mad = true;
            show_toast('HE COMES SPINNING', 'MEET HIS IRON WITH YOURS', 3.4, 'danger');
            sfx('ball_chain', 1, ball_heard(g));
        }
        else if ((g.balls.length < 2) && (g.plates <= g.all*2/3)) {
            g.balls.push({...ball_giant_ball_new(-1), at: 'back', vx: 1, vy: 0});
            show_toast('A BALL IN EACH HAND', 'HE THROWS BOTH NOW · STAND BETWEEN THEM', 3.4, 'danger');
            sfx('ball_chain', 1, ball_heard(g));
        }
        return;
    }
    ball_giant_mode('falls');
    for (const m of g.balls) {
        m.at = 'loose';
    }
    hostile = [];
    ball_count(g, 10);
    sfx('ball_giant_falls', 1, ball_heard(g));
    arcade.slowmo = Math.max(arcade.slowmo || 0, 0.7);
}

// He lies there, and what he swung goes to yours
function ball_giant_gone(g)
{
    const s = ball_run;
    g.gone = true;
    s.ball.r = ball_sizes_now.second;
    s.ball.grew = s.t;
    ball_mark_add({kind: 'giant', x: g.x, y: g.y, a: g.a, n: 0, size: 1});
    for (let i = 0; i < 10; ++i) {
        ball_mark_add({...ball_scrap_new(g.x + rand(-130, 130), g.y + rand(-130, 130)), size: rand(1.2, 2)});
    }
    explode(g.x, g.y, 150, '#ffb46a', 0, 'hushed', 14, 0.2);
    drop_pickup(g.x, g.y, 'medkit');
    for (let i = 0; i < 6; ++i) {
        const a = i/6*Math.PI*2;
        drop_pickup(g.x + Math.cos(a)*90, g.y + Math.sin(a)*90, 'salvage', 12 + arcade_level()*3);
    }
    show_toast('HIS IRON IS YOURS', 'THE BALL IS HEAVIER NOW', 3.5, 'income');
    sfx('ball_clunk', 1, undefined, undefined, 0.7);
}

// ---- what the ball meets

function ball_hits()
{
    const s = ball_run;
    const {ball: b} = s;
    const from = {x: b.px, y: b.py};
    const breaks = ball_breaks();
    const speed = Math.max(1, ball_speed());
    for (const block of s.blocks) {
        if (distance(block, b) > b.r + 460) {
            continue;
        }
        for (const v of block.men.slice()) {
            const inside = (distance(v, ball_keep) < ball_keep.r*0.9) && s.keep;
            if (inside || (segment_distance(v, from, b) > b.r + v.r)) {
                continue;
            }
            const d = distance(v, b) || 1;
            const nx = (v.x - b.x)/d;
            const ny = (v.y - b.y)/d;
            if (breaks && (block.mode === 'square') && !s.storm) {
                ball_wall_hit(block, b, speed);
                break;
            }
            if (breaks) {
                ball_fling(v, Math.atan2(b.vy/speed + ny, b.vx/speed + nx), clamp(speed*0.95, ...ball_fly.sent));
                if (!s.storm) {
                    player.energy = Math.min(100, player.energy + ball_whirl.each);
                }
            }
            else if (v.down <= 0.3) {
                v.down = ball_man.lies;
                v.vx = b.vx*0.7 + nx*90;
                v.vy = b.vy*0.7 + ny*90;
                s.shoved = (s.shoved || 0) + 1;
                sfx('ball_shove', 1, ball_heard(v));
            }
        }
    }
    for (const v of s.stones) {
        if (!ball_stone_stands(v) || (segment_distance(v, from, b) > b.r + ball_stone.meets)) {
            continue;
        }
        if (breaks) {
            ball_stone_push(v, b.vx, b.vy);
            b.vx *= 0.93;
            b.vy *= 0.93;
        }
        else if (v.rocks <= 0) {
            v.rocks = 0.8;
            s.shoved = (s.shoved || 0) + 1;
            sfx('ball_shove', 1, ball_heard(v), undefined, 0.7);
        }
    }
    for (const v of enemies) {
        if ((v.hp > 0) && (v.type !== 'boss') && breaks && (segment_distance(v, from, b) < b.r + v.r)) {
            damage_enemy(v, v.max_hp*4 + 100);
            ball_count(v, 1);
        }
    }
    ball_hits_great(b, from, speed, breaks);
}

// Whether the Stair is over the ball's reach: on its way down from the keep, up to it, or on it
function ball_stair_up(v)
{
    const d = boss_states.get(v)?.duel;
    return !d || (d.lifts < ball_stair.lifts) || (!ball_run.storm && ['goes', 'sits'].includes(d.perch));
}

// Shield to shield they throw the ball back; but that side of the square is gone
function ball_wall_hit(block, b, speed)
{
    const a = Math.atan2(b.vy, b.vx);
    for (const v of block.men.slice()) {
        ball_fling(v, a + clamp(ball_between(a, Math.atan2(v.y - b.y, v.x - b.x)), -1, 1)*0.8, clamp(speed*0.8, ...ball_fly.sent));
    }
    ring(b.x, b.y, '#ffe2a0', 240, 0.4);
    burst(b.x, b.y, '#ffd27a', 26, 520);
    shake = Math.max(shake, 13);
    sfx('ball_clash', 0.9, ball_heard(b), undefined, 1.15);
    ball_ball_back(b);
}

// The two that a blow does not break at once: the executioner and the Stair
function ball_hits_great(b, from, speed, breaks)
{
    const s = ball_run;
    const {giant: g} = s;
    const a = Math.atan2(b.vy, b.vx);
    if (g && !g.gone) {
        for (const m of g.balls) {
            if (segment_distance(m, from, b) < b.r + m.r) {
                ball_clash(b, g, m);
            }
        }
        if (breaks && (segment_distance(g, from, b) < b.r + g.r) && (s.t - g.struck > ball_giant.guard) && (g.mode !== 'comes')) {
            ball_giant_hurt(ball_giant_bare(g) ? 2 : 1, a);
            ball_ball_back(b);
        }
    }
    const boss = ball_boss();
    if (boss && breaks && !ball_stair_up(boss) && (segment_distance(boss, from, b) < b.r + boss.r*0.85)) {
        if (s.storm) {
            // (not while the iron still comes: it has its start)
            if (s.storm.t > ball_storm.comes) {
                ball_stair_ends(boss);
            }
        }
        else if (s.t - b.struck > ball_stair.guard) {
            b.struck = s.t;
            ball_stair_blow(boss, a);
            ball_ball_back(b);
        }
    }
}

// Your rings: the push wave sends men off, an EMP has them stand still
function ball_waves_update()
{
    const s = ball_run;
    for (const wave of pulse_waves) {
        if (wave.kind === 'emp') {
            for (const block of s.blocks) {
                if (!wave.hit.has(block) && (distance(block, wave) < wave.r + 90)) {
                    wave.hit.add(block);
                    block.still = 4;
                    block.mode = (block.mode === 'aim') ? 'march' : block.mode;
                }
            }
        }
        else if (wave.kind === 'push') {
            for (const block of s.blocks) {
                for (const v of block.men.slice()) {
                    const d = distance(v, wave);
                    if ((d < wave.r + 14) && (d > wave.previous - 40)) {
                        ball_fling(v, Math.atan2(v.y - wave.y, v.x - wave.x), 640*(1 - 0.45*d/wave.reach));
                    }
                }
            }
        }
    }
}

// No shot goes through the ball, and none through its ring as it whirls; nor through a standing stone or the keep,
// yours or theirs
function ball_shots_stop(dt)
{
    const s = ball_run;
    const {ball: b} = s;
    const stones = s.stones.filter(ball_stone_stands);
    for (const list of [hostile, bullets]) {
        for (const v of list) {
            if ((v.life > 0) && ball_shot_meets(v, stones, dt)) {
                v.life = 0;
                burst(v.x, v.y, '#c9b4ff', 4, 120);
            }
        }
    }
    const guards = ball_guards();
    const near = b.far - b.r*0.6;
    const far = b.far + b.r;
    let stopped = null;
    for (const v of hostile) {
        const d = distance(v, player);
        const ringed = guards && (d < far) && (d > near) && ((v.x - player.x)*v.vx + (v.y - player.y)*v.vy < 0);
        if (ringed || (distance(v, b) < b.r + v.r)) {
            v.life = 0;
            v.stopped = true;
            stopped = v;
            burst(v.x, v.y, '#bff1ff', 5, 200);
        }
    }
    if (stopped) {
        hostile = hostile.filter(v => !v.stopped);
        sfx('ball_ting', 1, stopped);
    }
}

// Whether a shot came into a stone or into the keep in its last step. One that began in there, a stone's own or the
// Stair's from its keep, goes out
function ball_shot_meets(v, stones, dt)
{
    const x = v.px ?? (v.x - v.vx*dt);
    const y = v.py ?? (v.y - v.vy*dt);
    const {keep} = ball_run;
    if (keep) {
        const reach = ball_keep_reach();
        if ((distance(v, ball_keep) < reach) && (distance({x, y}, ball_keep) >= reach)) {
            return true;
        }
    }
    for (const {x: sx, y: sy, a} of stones) {
        if ((Math.abs(v.x - sx) > 90) || (Math.abs(v.y - sy) > 90)) {
            continue;
        }
        const cos = Math.cos(a);
        const sin = Math.sin(a);
        function inside(px, py) {
            return (Math.abs((px - sx)*cos + (py - sy)*sin) < ball_stone.thin + v.r) && (Math.abs((py - sy)*cos - (px - sx)*sin) < ball_stone.wide + v.r);
        }
        if (!inside(x, y) && (inside(v.x, v.y) || inside((x + v.x)/2, (y + v.y)/2))) {
            return true;
        }
    }
    return false;
}

// How far from its middle the keep stands, by what is left of it (m)
function ball_keep_reach()
{
    return ball_keep.r*(0.55 + ball_run.keep*0.1);
}

// The keep and a standing stone hold you, and the raiders; the executioner holds you
function ball_solid()
{
    const s = ball_run;
    const stones = s.stones.filter(ball_stone_stands);
    for (const v of [player, ...enemies]) {
        if ((v.hp <= 0) || (v.type === 'boss')) {
            continue;
        }
        if (s.keep) {
            ball_hold(v, ball_keep, ball_keep_reach() + v.r);
        }
        for (const stone of stones) {
            ball_hold(v, stone, ball_stone.holds + v.r);
        }
    }
    if (s.giant && !s.giant.gone && (s.giant.mode !== 'comes')) {
        ball_throw_off(s.giant, s.giant.r*0.8 + player.r);
        ball_hold(player, s.giant, s.giant.r*0.8 + player.r);
    }
    const boss = ball_boss();
    if (boss && !s.storm && !ball_stair_up(boss)) {
        ball_throw_off(boss, boss.r + player.r + 3);
    }
}

// Who runs into one of the great two is thrown off to one side: and the ball that came behind swings round into it
function ball_throw_off(p, reach)
{
    const s = ball_run;
    if ((distance(p, player) >= reach) || (s.t - s.thrown_at < 0.7)) {
        return;
    }
    s.thrown_at = s.t;
    const a = Math.atan2(player.y - p.y, player.x - p.x);
    const side = Math.sign(player.vy*Math.cos(a) - player.vx*Math.sin(a)) || 1;
    player.push_vx += Math.cos(a)*ball_thrown_off[0] - Math.sin(a)*side*ball_thrown_off[1];
    player.push_vy += Math.sin(a)*ball_thrown_off[0] + Math.cos(a)*side*ball_thrown_off[1];
}

// A ship is held off a thing, so far from its middle (m), and keeps the part of its way that goes round it
function ball_hold(v, p, reach)
{
    const d = distance(v, p);
    if ((d >= reach) || !d) {
        return;
    }
    const nx = (v.x - p.x)/d;
    const ny = (v.y - p.y)/d;
    v.x = p.x + nx*reach;
    v.y = p.y + ny*reach;
    const into = v.vx*nx + v.vy*ny;
    if (into < 0) {
        v.vx -= nx*into*1.1;
        v.vy -= ny*into*1.1;
    }
}

// ---- the Iron Stair

function ball_boss()
{
    return (ball_run.stage === ball_stage_most) ? enemies.find(v => (v.type === 'boss') && (v.hp > 0)) || null : null;
}

// Against the keep it goes no further, and that takes one more step off it
function ball_stair_wall(v, s)
{
    const {keep} = ball_run;
    const {duel: d} = s;
    const reach = ball_keep_reach() + v.r*0.9;
    const far = distance(v, ball_keep) || 1;
    if (!keep || (far > reach)) {
        return;
    }
    const nx = (v.x - ball_keep.x)/far;
    const ny = (v.y - ball_keep.y)/far;
    const into = d.vx*nx + d.vy*ny;
    v.x = ball_keep.x + nx*(reach + 1);
    v.y = ball_keep.y + ny*(reach + 1);
    if (into >= 0) {
        return;
    }
    d.vx -= nx*into*1.5;
    d.vy -= ny*into*1.5;
    if (!d.met && (into < -300) && ball_stair_steps(v)) {
        d.met = true;
        ball_stair_step_off(v, s, Math.atan2(ny, nx));
        show_toast('INTO ITS OWN KEEP', 'ONE MORE STEP OFF', 1.8, 'income');
    }
}

// Its steps that are left
function ball_stair_steps(v)
{
    return clamp(Math.ceil((v.hp/v.max_hp - ball_stair.runs)/ball_stair.step - 0.02), 0, ball_stair.steps);
}

// A blow: a step off it, and it flies the way it was hit, through whatever stands there
function ball_stair_blow(v, a)
{
    const s = boss_states.get(v);
    if (!s?.duel) {
        return;
    }
    ball_stair_step_off(v, s, a);
    s.attack = null;
    s.gap = Math.max(s.gap, 2);
    Object.assign(s.duel, {vx: Math.cos(a)*ball_stair.sent, vy: Math.sin(a)*ball_stair.sent, flies: ball_stair.flies, met: false});
    hit_stop_start(0.1);
    explode(v.x, v.y, 150, '#ffb46a', 0, 'hushed', 10, 0.2);
    const left = ball_stair_steps(v);
    if (left) {
        show_toast('A STEP OFF', `${left} LEFT`, 1.8, 'income');
    }
}

function ball_stair_step_off(v, s, a)
{
    const run = ball_run;
    run.striking = true;
    damage_enemy(v, Math.min(v.max_hp*ball_stair.step/Math.max(0.1, 1 - (v.armor || 0)), Math.max(1, v.hp - v.max_hp*0.05)));
    run.striking = false;
    boss_expose(v, s, ball_stair.open);
    shake = Math.max(shake, 17);
    for (let i = 0; i < 6; ++i) {
        const at = a + rand(-0.9, 0.9);
        const far = rand(110, 330);
        ball_mark_add({...ball_scrap_new(v.x + Math.cos(at)*far, v.y + Math.sin(at)*far), size: rand(1.5, 2.4)});
    }
    burst(v.x, v.y, '#ffd27a', 34, 560);
    sfx('ball_plate', 1, ball_heard(v), undefined, 0.8);
}

// The guard closes round it: four rows out of the keep, each to its side
function ball_square_new(v)
{
    const s = ball_run;
    s.squares++;
    const turn = Math.atan2(player.y - v.y, player.x - v.x);
    for (let i = 0; i < 4; ++i) {
        const way = Math.atan2(v.y - ball_keep.y, v.x - ball_keep.x) + (i - 1.5)*0.3;
        const block = ball_block_new('wall', ball_keep.x + Math.cos(way)*90, ball_keep.y + Math.sin(way)*90, way, 'square');
        Object.assign(block, {side: i, turn});
    }
    show_toast('THE GUARD CLOSES ROUND IT', 'THEY THROW THE BALL BACK ONCE · THEN GO IN', 3, 'danger');
    sfx('ball_horn');
}

// It flies: men go before it, stones go over, and the first of those takes one more step off it
function ball_stair_flies(v, s, dt)
{
    const {duel: d} = s;
    d.flies -= dt;
    const from = {x: v.x, y: v.y};
    v.x += d.vx*dt;
    v.y += d.vy*dt;
    const slows = Math.exp(-ball_stair.slows*dt);
    d.vx *= slows;
    d.vy *= slows;
    const speed = Math.hypot(d.vx, d.vy);
    const reach = v.r*0.9;
    if ((d.perch !== 'done') || (d.flies < ball_stair.flies - 0.4)) {
        ball_stair_wall(v, s);
    }
    for (const block of ball_run.blocks) {
        if (distance(block, v) > 460) {
            continue;
        }
        for (const m of block.men.slice()) {
            const far = segment_distance(m, from, v);
            if (far < reach + m.r) {
                ball_fling(m, Math.atan2(d.vy/speed + (m.y - v.y)/reach*0.8, d.vx/speed + (m.x - v.x)/reach*0.8), clamp(speed, ...ball_fly.sent));
            }
        }
    }
    for (const m of ball_run.stones) {
        if (!ball_stone_stands(m) || (segment_distance(m, from, v) > reach + ball_stone.meets)) {
            continue;
        }
        ball_stone_push(m, d.vx, d.vy);
        if (!d.met && ball_stair_steps(v)) {
            d.met = true;
            ball_stair_step_off(v, s, Math.atan2(d.vy, d.vx));
            show_toast('INTO THE STONES', 'ONE MORE STEP OFF', 1.8, 'income');
        }
        d.vx *= 0.8;
        d.vy *= 0.8;
    }
}

// All the iron meets it
function ball_stair_ends(v)
{
    const run = ball_run;
    hit_stop_start(0.16);
    run.striking = true;
    damage_enemy(v, v.max_hp*20);
    run.striking = false;
    ball_count(v, 20);
    shake = Math.max(shake, 26);
    ring(v.x, v.y, '#fff1d0', 700, 0.8);
    sfx('ball_clash', 1, ball_heard(v), undefined, 0.6);
}

// The Stair's fight here (boss_duels.js's kinds): your guns do it little harm, a blow of the ball takes a step off it;
// at the last step it runs, and all the iron rises
boss_duel_kinds.stair = {
    start: function (v, s, d) {
        Object.assign(d, {flies: 0, vx: 0, vy: 0, met: false, kit: true, lifts: 0, perch: '', out: Math.atan2(player.y - v.y, player.x - v.x)});
    },
    frame: function (v, s, d, dt) {
        const run = ball_run;
        v.portal_cd = 1;
        d.lifts += dt;
        if (d.kit && (s.phase > 1)) {
            d.kit = false;
            drop_pickup(v.x, v.y, 'medkit');
        }
        if (d.flies > 0) {
            ball_stair_flies(v, s, dt);
        }
        if (run.storm) {
            s.attack = null;
            s.gap = 9;
        }
        const free = !run.storm && !(d.flies > 0) && (d.lifts > ball_stair.lifts);
        if (free && !d.perch && (ball_stair_steps(v) <= ball_perch.steps) && (run.keep > ball_perch.left)) {
            d.perch = 'goes';
            s.attack = null;
            show_toast('IT GOES BACK UP', 'KNOCK THE KEEP FROM UNDER IT', 3.4, 'danger');
            sfx('ball_horn');
        }
        if (free && !['goes', 'sits'].includes(d.perch) && (ball_stair_steps(v) <= ball_stair.squares[run.squares])) {
            ball_square_new(v);
        }
        if (['goes', 'sits'].includes(d.perch) && !run.storm) {
            v.shield = 0;
            return;
        }
        // off the keep, and on the board
        const far = distance(v, ball_keep) || 1;
        const clear = ball_keep.r + 150;
        if (run.keep && (far < clear) && (d.lifts > ball_stair.lifts)) {
            const k = Math.min(1, dt*3)*(clear - far)/far;
            v.x += (v.x - ball_keep.x)*k;
            v.y += (v.y - ball_keep.y)*k;
        }
        v.x = clamp(v.x, ball_keep.x - ball_board[0] + 60, ball_keep.x + ball_board[0] - 60);
        v.y = clamp(v.y, ball_keep.y - ball_board[1] + 60, ball_keep.y + ball_board[1] - 60);
    },
    move: function (v, s, d, dt) {
        const {storm} = ball_run;
        if (d.lifts < ball_stair.lifts) {
            // down from the keep, and out onto the plain
            v.angle = turn_toward(v.angle, d.out, 2*dt);
            v.x += Math.cos(d.out)*ball_stair.goes/ball_stair.lifts*dt;
            v.y += Math.sin(d.out)*ball_stair.goes/ball_stair.lifts*dt;
            return true;
        }
        if (!storm && (d.perch === 'goes')) {
            const left = distance(v, ball_keep);
            const step = Math.min(left, ball_perch.speed*dt);
            v.angle = turn_toward(v.angle, Math.atan2(ball_keep.y - v.y, ball_keep.x - v.x), 5*dt);
            v.x += (ball_keep.x - v.x)/Math.max(1, left)*step;
            v.y += (ball_keep.y - v.y)/Math.max(1, left)*step;
            if (left < 14) {
                Object.assign(d, {perch: 'sits', sat: 0});
                shake = Math.max(shake, 10);
                sfx('ball_wall', 0.7, ball_heard(v));
            }
            return true;
        }
        if (!storm && (d.perch === 'sits')) {
            const to = Math.atan2(player.y - v.y, player.x - v.x);
            v.angle = turn_toward(v.angle, to, 1.6*dt);
            d.sat += dt;
            if (d.sat > ball_perch.stays) {
                // nobody brings it down: it comes for you by itself
                Object.assign(d, {perch: 'done', lifts: 0, out: to});
                sfx('ball_horn');
            }
            return true;
        }
        if (!storm) {
            return d.flies > 0;
        }
        // it runs, round the keep and along the edge
        let a = Math.atan2(v.y - player.y, v.x - player.x);
        if (!ball_on_board(v, -260)) {
            const middle = Math.atan2(ball_keep.y - v.y, ball_keep.x - v.x);
            const side = Math.sign(ball_between(middle, a)) || 1;
            a = middle + side*1.25;
        }
        v.angle = turn_toward(v.angle, a, 2.2*dt);
        const speed = (storm.t < 0.4) ? 60 : (storm.t < ball_storm.comes) ? ball_storm.starts : ball_storm.flees;
        v.x += Math.cos(v.angle)*speed*dt;
        v.y += Math.sin(v.angle)*speed*dt;
        return true;
    },
    factor: function (v, s) {
        const run = ball_run;
        if (['goes', 'sits'].includes(s.duel.perch)) {
            return 0;
        }
        return run.striking ? 1 : (run.storm || (v.hp <= v.max_hp*(ball_stair.runs + 0.02))) ? 0 : (s.exposed > 0) ? 0.5 : 0.25;
    },
    open: function (v, s) {
        return (s.exposed > 0) || !!ball_run.storm;
    },
    draw: ball_stair_draw,
    over: ball_stair_over,
    above: 2.2,
    card: function (v, s, d) {
        if (ball_run.storm) {
            return ball_storm_card();
        }
        const eta = `${ball_stair_steps(v)}/${ball_stair.steps} steps`;
        if (d.perch === 'sits') {
            return {title: 'Knock the keep from under it', line: 'Each hard blow breaks a step out of it · a thrown ball does it best', target: ball_keep, eta: `${ball_run.keep - ball_perch.left} to go`};
        }
        if (d.flies > 0) {
            return {title: 'It flies', target: v, eta};
        }
        return {title: 'Knock its steps off', line: 'Send it into the stones: that takes one more', target: v, eta};
    },
    // (flown by ball_pilot.js)
    pilot: function () {
        return null;
    },
};

// The Stair stands on the keep until its wave: from there it comes
function ball_fit(v)
{
    if (v.type === 'boss') {
        Object.assign(v, {x: ball_keep.x, y: ball_keep.y, angle: Math.atan2(player.y - ball_keep.y, player.x - ball_keep.x)});
        shake = Math.max(shake, 10);
        return;
    }
    // a raider warps in where nothing stands
    const d = distance(v, ball_keep);
    if (d < ball_keep.r + 60) {
        const k = (ball_keep.r + 60)/Math.max(1, d);
        v.x = ball_keep.x + (v.x - ball_keep.x)*k;
        v.y = ball_keep.y + (v.y - ball_keep.y)*k;
    }
}

function ball_ram(v)
{
    return (v.type === 'boss') ? ball_stair.ram : null;
}

// ---- all the iron

// The last step is off: whatever is of iron on this plain comes to your tether
function ball_storm_start()
{
    const s = ball_run;
    const {ball: b} = s;
    ball_blow_end();
    hostile = [];
    for (const v of enemies) {
        if ((v.type !== 'boss') && (v.hp > 0)) {
            explode(v.x, v.y, 40, '#ffd45e', 0, 'hushed');
        }
    }
    enemies = enemies.filter(v => v.type === 'boss');
    const pieces = s.marks.filter(v => v.kind === 'scrap');
    s.marks = s.marks.filter(v => v.kind !== 'scrap');
    while (pieces.length < ball_storm.pieces) {
        const a = Math.random()*Math.PI*2;
        const far = rand(420, 1500);
        pieces.push(ball_scrap_new(b.x + Math.cos(a)*far, b.y + Math.sin(a)*far));
    }
    arcade_ground_clear();
    s.storm = {t: 0, left: arcade_mode_pick(ball_storm.lasts), n: 0, came: 0, all: pieces.length, from: b.r, over: false, pieces: pieces.map(v => ({...v, wait: Math.min(1.5, distance(v, b)/1100) + Math.random()*0.35, speed: 0, z: 0}))};
    if (b.mode !== 'tied') {
        ball_turn_back(b);
    }
    // the army is of iron too
    for (const block of s.blocks) {
        for (const v of block.men.slice()) {
            if (v.kind === 'cart') {
                ball_cart_light(v, 0.4);
                continue;
            }
            ball_fling(v, Math.random()*6.3, 60);
            v.drawn = true;
        }
    }
    s.sortie_left = ball_storm.comes;
    arcade.slowmo = Math.max(arcade.slowmo || 0, 0.9);
    arcade_view_widen(ball_views[5]);
    show_toast('ALL THE IRON COMES TO YOU', 'SWING IT THROUGH ALL THAT IS LEFT', 3.6, 'danger');
    sfx('ball_storm');
}

function ball_storm_update(dt)
{
    const s = ball_run;
    const boss = ball_boss();
    if (boss && !s.storm && (boss.hp <= boss.max_hp*ball_stair.runs)) {
        ball_storm_start();
    }
    const {storm, ball: b} = s;
    if (!storm || storm.over) {
        return;
    }
    storm.t += dt;
    for (const v of storm.pieces) {
        v.wait -= dt;
        if (v.wait > 0) {
            continue;
        }
        ball_drawn_in(v, b, dt);
        v.a += 6*dt;
    }
    for (const v of s.flying) {
        if (v.drawn) {
            v.speed = v.speed || 0;
            ball_drawn_in(v, b, dt);
            v.a += 8*dt;
        }
    }
    const came = storm.pieces.filter(v => v.came).length;
    if (came) {
        storm.pieces = storm.pieces.filter(v => !v.came);
        storm.came += came;
        shake = Math.max(shake, 5);
        sfx('ball_note', 0.7, undefined, undefined, 2**(-1 + 2*storm.came/storm.all));
    }
    s.flying = s.flying.filter(v => !(v.drawn && v.came));
    const large = storm.from + (ball_storm.r - storm.from)*Math.sqrt(storm.came/storm.all);
    b.r += (large - b.r)*Math.min(1, dt*6);
    if (storm.t < ball_storm.comes) {
        return;
    }
    storm.left -= dt;
    if (s.blow) {
        Object.assign(s.blow, {x: player.x, y: player.y - 90});
        storm.n = s.blow.n;
    }
    if (storm.left > 0) {
        return;
    }
    if (boss) {
        // the time is up and it still runs: the last throw finds it
        if (b.mode !== 'out') {
            ball_let_go(b);
        }
        const a = Math.atan2(boss.y - b.y, boss.x - b.x);
        Object.assign(b, {vx: Math.cos(a)*ball_storm.most, vy: Math.sin(a)*ball_storm.most, far: 9999, from: {x: b.x, y: b.y}});
        return;
    }
    ball_storm_over(b);
}

// To the ball, faster and faster
function ball_drawn_in(v, b, dt)
{
    const d = distance(v, b) || 1;
    v.speed = Math.min(1500, v.speed + 1500*dt);
    const step = Math.min(d, v.speed*dt);
    v.x += (b.x - v.x)/d*step;
    v.y += (b.y - v.y)/d*step;
    v.z = Math.min(1, (v.z || 0) + dt*1.6);
    v.came = d < b.r*0.7 + 10;
}

// Those that are left run from it: they come into view as you fly after them
function ball_storm_sortie()
{
    const s = ball_run;
    s.sortie_left = ball_storm.sortie;
    if ((s.storm.left < 1.5) || (s.blocks.length >= ball_storm.blocks)) {
        return;
    }
    const kinds = ['ranks', 'square', 'ranks', 'column', 'wedge'];
    for (let i = 0; i < 12; ++i) {
        const a = player.angle + rand(-1, 1)*(0.7 + i*0.22);
        // (just beyond the edge of the view)
        const far = Math.min(W/zoom/2/Math.max(0.01, Math.abs(Math.cos(a))), H/zoom/2/Math.max(0.01, Math.abs(Math.sin(a)))) + 190;
        const p = {x: camera.x + W/zoom/2 + Math.cos(a)*far, y: camera.y + H/zoom/2 + Math.sin(a)*far};
        if (ball_on_board(p, 60) && (!s.keep || (distance(p, ball_keep) > ball_keep.r + 180)) && !s.blocks.some(v => distance(v, p) < 260)) {
            ball_block_new(kinds[s.sorties++ % kinds.length], p.x, p.y, a, 'flee');
            return;
        }
    }
}

// It falls apart: a heap of all there was
function ball_storm_over(b)
{
    const s = ball_run;
    const {storm} = s;
    storm.over = true;
    storm.n = s.blow?.n || storm.n;
    ball_blow_end();
    s.over = 0.001;
    for (let i = 0; i < 60; ++i) {
        const a = Math.random()*Math.PI*2;
        const far = b.r*1.7*Math.sqrt(Math.random());
        ball_mark_add({...ball_scrap_new(b.x + Math.cos(a)*far, b.y + Math.sin(a)*far), size: rand(1, 2.2)});
    }
    explode(b.x, b.y, 260, '#ffb46a', 0, 'hushed', 20, 0.3);
    b.r = ball_sizes_now.second;
    sfx('ball_heap', 1, ball_heard(b));
    sfx('upgrade');
    show_toast('THE DOMINION IS SCRAP', storm.n ? `${storm.n} BROKEN WITH ALL ITS IRON` : 'AND IT IS ALL YOUR WORK', 4, 'income');
}

function ball_storm_card()
{
    const {storm, blocks} = ball_run;
    if (storm.t < ball_storm.comes) {
        return {title: 'All the iron comes to you', target: ball_boss(), eta: 'hold on'};
    }
    if (storm.over) {
        return {title: 'The plain is yours', target: null, eta: 'all of it'};
    }
    const [next] = blocks.slice().sort((v, vv) => distance(v, player) - distance(vv, player));
    return {title: 'Swing it through all of it', target: ball_boss() || next || null, eta: `${Math.max(0, Math.ceil(storm.left))} s left`};
}

// ---- the raiders

// The raiders your guns are for: few, now and then
function ball_raiders_update(dt)
{
    const s = ball_run;
    s.raider_left -= dt;
    if ((s.raider_left > 0) || (s.raiders <= 0) || s.over || s.storm || !s.alarm) {
        return;
    }
    const alive = enemies.filter(v => (v.hp > 0) && (v.type !== 'boss')).length;
    const wanted = arcade_mode_pick(ball_raiders)[s.stage] + Math.floor(arcade_level()/2);
    if (alive >= wanted) {
        return;
    }
    s.raider_left = ball_raider_gap;
    const size = Math.min(s.raiders, Math.max(1, wanted - alive));
    s.raiders -= size;
    arcade_squad_spawn(size);
}

// ---- the stage, its words and its end

function ball_teach(key, title, line)
{
    const {taught, storm} = ball_run;
    if (!taught.has(key) && !storm) {
        taught.add(key);
        show_answer(title, line, 4.5);
    }
}

function ball_teach_update()
{
    const s = ball_run;
    if (s.shoved > 2) {
        ball_teach('slow', 'TOO SLOW: IT ONLY SHOVES', 'TURN, AND IT SWINGS OUT · FAST, IT IS HOT');
    }
    if (s.alarm && (s.t - s.alarm > 5)) {
        ball_teach('space', touch_screen.matches ? 'HOLD THE WHIRL BUTTON' : 'HOLD SPACE: IT WHIRLS ROUND YOU', 'LET GO, AND IT FLIES AT WHAT YOU FACE');
    }
    if (s.blocks.some(v => (v.mode === 'aim') && (v.left < 0.8))) {
        ball_teach('volley', 'THEY TAKE AIM', 'CROSS THEIR SIGHTS, OR BREAK THEM FIRST');
    }
    if (s.blocks.some(v => v.mode === 'press')) {
        ball_teach('press', 'THEY COME ON, SHIELDS FIRST', 'A BLOW STOPS THEM');
    }
    if (s.blocks.some(v => (v.mode !== 'out') && v.men.some(vv => (vv.kind === 'cart') && (distance(vv, player) < 480)))) {
        ball_teach('cart', 'A POWDER CART', 'HIT IT, AND ITS WHOLE BLOCK FLIES');
    }
    if (s.giant?.mode === 'spin') {
        ball_teach('clash', 'HIT HIS BALL WITH YOURS', 'IT TAKES HIM OFF HIS FEET');
    }
}

function ball_stage_update(dt)
{
    const s = ball_run;
    if (s.over) {
        s.over += dt;
        return;
    }
    const quota = ball_quota_now();
    const done = (s.stage === 1) ? (s.fed >= quota) || ((s.act > 2) && !s.blocks.length) : (s.stage === 2) ? (s.rings > 2) && ((s.felled >= quota) || !ball_row_first()) : s.giant?.gone;
    if ((s.stage === ball_stage_most) || !done || s.blow || s.stones.some(v => v.falls)) {
        return;
    }
    s.over = 0.001;
    hostile = [];
    // a repair kit for the stage that comes
    drop_pickup(player.x + 90, player.y, 'medkit');
    if (s.stage < 3) {
        show_toast((s.stage === 1) ? `${s.fed} BROKEN` : `${s.felled} STONES DOWN`, `THE LARGEST BLOW ${s.best}`, 3, 'income');
    }
    sfx('upgrade');
}

function ball_wave_over()
{
    const {stage, over} = ball_run;
    return over > ((stage < ball_stage_most) ? ball_breather : ball_ends);
}

function ball_draws_in()
{
    return ball_run.over > 0.5;
}

function ball_held()
{
    return !!ball_run.blow;
}

function ball_counts()
{
    return ball_run.blows.length > 0;
}

// How far the stage has come, 0 to 1 (the HUD's bar)
function ball_share()
{
    const {stage, fed, felled, giant, storm} = ball_run;
    if (stage === 1) {
        return Math.min(1, fed/ball_quota_now());
    }
    if (stage === 2) {
        // (the rings are its first half, the row its second)
        const {rings, row_from} = ball_run;
        const from = (rings > 2) ? row_from : 0;
        return ((rings > 2) ? 0.5 : 0) + 0.5*clamp((felled - from)/(ball_quota_now() - from), 0, 1);
    }
    if (giant) {
        return 1 - giant.plates/giant.all;
    }
    return storm ? 1 : 0;
}

function ball_card()
{
    const s = ball_run;
    if (!s.stage) {
        return null;
    }
    if (s.storm) {
        return ball_storm_card();
    }
    if (s.over) {
        return {title: 'They fall back', target: null, eta: 'salvage comes in'};
    }
    if (s.stage === ball_stage_most) {
        return boss_duel_card() || {title: 'The Iron Stair rises', target: null, eta: 'keep the ball fast'};
    }
    if (s.stage === 2) {
        const from = (s.rings > 2) ? s.row_from : 0;
        const wanted = ball_quota_now() - from;
        const eta = `${clamp(s.felled - from, 0, wanted)}/${wanted} down`;
        if ((s.rings > 2) && (s.felled === from)) {
            return {title: 'Hit the first stone', target: ball_row_first(), eta};
        }
        return {title: 'Topple the stones', target: ball_nearest_stone(), eta};
    }
    if (s.stage === 3) {
        return ball_giant_card(s.giant);
    }
    return {title: 'Swing it through them', target: ball_nearest_block(), eta: `${Math.min(s.fed, ball_quota_now())}/${ball_quota_now()} down`};
}

function ball_giant_card(g)
{
    const eta = `${g.plates}/${g.all} plates`;
    if (ball_giant_bare(g)) {
        return {title: 'Hit him now', target: g, eta};
    }
    if (g.mode === 'aim') {
        return {title: 'Out of his line', target: null, eta};
    }
    return {title: 'Break the executioner', target: g, eta};
}

function ball_nearest_block()
{
    const [out = null] = ball_run.blocks.slice().sort((v, vv) => distance(v, player) - distance(vv, player));
    return out;
}

function ball_nearest_stone()
{
    const [out = null] = ball_run.stones.filter(v => v.ring && !v.falls).sort((v, vv) => distance(v, player) - distance(vv, player));
    return out;
}

function ball_banner()
{
    return (arcade.task_kept?.stage > 1) ? false : {title: 'Swing the wrecking ball', line: 'It hits as hard as it is fast · turn, and it swings out'};
}

function ball_marks(add)
{
    const {giant, stage, stones} = ball_run;
    if (giant && !giant.gone) {
        add('danger', giant, 'objective', '#ff8a3d', 'EXECUTIONER');
    }
    if (stage === 2) {
        for (const v of stones) {
            if (v.ring && ball_stone_stands(v)) {
                add('danger', v, 'raider', '#ed97cf', '');
            }
        }
    }
}

function ball_cleared()
{
    const {total, best} = ball_run;
    const points = total*ball_blow.end;
    return {points, line: `${total} broken, ${best} at one blow${points ? ` +${ui_number(points)}` : ''}`};
}

function ball_rank_mark()
{
    const {best: most} = ball_run;
    const [first, more] = ball_blow.mark;
    const aim = first + more*arcade_level();
    return {label: 'Largest blow', value: most, ok: most >= aim, aim: `aim ${aim} or more`};
}
