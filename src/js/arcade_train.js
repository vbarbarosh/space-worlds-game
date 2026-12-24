// Haven's task in the arcade's Free kind: chase the great train (each world gets a task of its own: arcade_tasks). Nova
// Forge is a way out and Ion Reach a hunt with lightning; here one long train runs round and round on rails of light, and
// you wreck it with its own wagons.
//
// One rule carries it: break a wagon, and all that hangs behind it comes loose, rolls to a stop and stands on the rails.
// Then a train comes round and runs into it. The crash takes every wagon that stood there and as many behind the engine,
// one after another; what is left closes up behind the engine and runs on, lighter and faster.
//   where you cut  the tail leaves little standing; half way down, the crash takes nearly all of it; the half next to the
//                  engine is plated and its guns ride there, until a crash shakes the plates off what is left; a train
//                  with none but plated wagons throws them off to run from you
//   together       wagons that stand beside each other go up in one crash, and the push wave rolls them along the rails
//   tugs           fly in and jump away with loose wagons, one each: shoot them before they have it
//   its laps       it leaves by its gate after so many, with what it still pulls, once nothing stands in its way; what
//                  gets away hangs behind the Crescent in the end
// Each stage is a wave of the arcade, on rails of another shape, and brings one thing of its own:
//   1  the mail       an oval, a train and then a longer one
//   2  the crossing   an eight, and two trains that thread past each other where it crosses itself, until one is cut and
//                     runs faster: then they meet there; domes that stop shots from outside them, and a wagon that sends
//                     out fighters
//   3  two rings      two trains run opposite ways round two rings; fly through a switch, and the next train changes to
//                     the other's ring and meets it head on; then two longer ones
//   4  the Crescent   the flagship pulls the last train itself: no gun opens it, only running into its own wagons does
//
// A death costs a life, as anywhere, and starts again from the stage it came in. The rails are arcade_train_rails.js, the
// drawing arcade_train_draw.js, the sound arcade_train_sound.js.

// The trains as they run: stage (1 to 4; 0 before the world begins) and from (the stage it begins at), t (s since the
// world began), way (1 or -1: which way round the first train runs), the tracks and their switches, the trains, the rakes
// (wagons cut loose, that roll or stand), the wrecks (wagons about to blow up) and the crashes they belong to, as counted
// on the screen; laid (when these rails were laid, for they draw themselves); wagons (how many the stage has), wrecked
// and lost of them; total (wrecked in all), escaped (got away in all) and best (the most in one crash); over (s since the
// stage ended, 0 while it runs); the clocks of the tugs and the fighters, and how many fighters are still to come; aim
// (what your guns keep to), shots (your shots, and the domes each was fired inside), striking (a crash is what hurts right
// now), taught (what the world has said once)
const train_run = {
    stage: 0,
    from: 1,
    t: 0,
    way: 1,
    tracks: [],
    switches: [],
    trains: [],
    rakes: [],
    wrecks: [],
    crashes: [],
    laid: 0,
    wagons: 0,
    wrecked: 0,
    lost: 0,
    total: 0,
    escaped: 0,
    best: 0,
    over: 0,
    tug_left: 0,
    fighter_left: 0,
    fighters: 0,
    aim: null,
    shots: new WeakMap(),
    striking: false,
    taught: new Set(),
};
// the world that has it, and its shape in place of arcade_shapes' (m; its lane on a Scroll run keeps its own): the depot
// at the west end, the rails east of it, you set down inside them: in the west half, where two rings run in their middle
const train_world = 0;
const train_shape = {scroll: 17000, extent: [4600, 3000], station: [0.11, 0.5], fields: 'scatter', crossings: []};
const train_middle = {x: 2700, y: 1500};
const train_starts = [null, {x: 2150, y: 1500}, {x: 2150, y: 1500}, train_middle, {x: 2150, y: 1500}];
const train_stages = 4;
const train_stage_names = ['', 'The mail', 'The crossing', 'Two rings', 'The Crescent'];
const train_stage_news = [
    null,
    null,
    ['THE CROSSING', 'TWO TRAINS MISS EACH OTHER THERE · CUT ONE AND THEY MEET'],
    ['TWO RINGS', 'FLY THROUGH A SWITCH AND ONE TRAIN RUNS INTO THE OTHER'],
    null,
];
// The rails: an oval's half axes (m), an eight's (larger for longer trains: train_lay), the outer of two rings' and how
// large the inner is against it; all of them so small that most of a lap is in view, and a train is back in some 20 s. The
// gate stands on them so far round from the east (radians), before their west end as the train runs: it comes out in your
// view and past you
const train_oval = [980, 590];
const train_eight = [1060, 500];
const train_rings = [1120, 680];
const train_inner = 0.5;
const train_gate_at = 2.62;
// What a train is made of, a letter each: its name, its hit radius (m), and how long your whole kit fires at one at the
// tail before it breaks (s; the mode's hull and a card's on top: train_hull). The engine cannot be hurt. Then its drawing,
// how wide its canvas is drawn (m) and its colour; a cargo wagon's is one of train_cargo_colors
const train_kinds = {
    e: {name: 'ENGINE', r: 46, burn: 0, art: 'train-engine', size: 160, color: '#ee7b1e'},
    c: {name: 'CARGO', r: 36, burn: 1.35, art: 'train-cargo', size: 100, color: null},
    t: {name: 'TANKER', r: 36, burn: 1, art: 'train-tanker', size: 100, color: '#ffb52e'},
    g: {name: 'GUN WAGON', r: 36, burn: 1.9, art: 'train-gun', size: 100, color: '#ef4a3a'},
    s: {name: 'DOME WAGON', r: 36, burn: 1.9, art: 'train-dome', size: 100, color: '#4fc7ff'},
    f: {name: 'FIGHTERS', r: 36, burn: 1.9, art: 'train-fighters', size: 100, color: '#a86bff'},
};
const train_cargo_colors = ['#3fb6a8', '#e2b93b', '#d25b4a', '#5f8fd6'];
// The wagons next to the engine, this share of a train, are plated: they take so many times the fire, and count as so many
// times as far when your guns choose
const train_plated = {share: 0.5, hull: 3, far: 2.4};
// Each stage's trains, from the engine back: those that come at first, and those that come later, one for each ring where
// there are two; each step of the run past the first hangs one more on each
const train_strings = [[], [['gcctcccc'], ['gcctccgcctcc']], [['gfccsccc', 'gccstccc']], [['gcccc', 'gccc'], ['gcscccgcc', 'gctfccscc']], [['gccscgctcc']]];
// what the Crescent couples once it has one left or none, and in its second half; the wagons that got away hang on its first
// train as guns, at most this many
const train_boss_strings = ['gccscc', 'gcscctcc'];
const train_boss_more = 4;
// The later trains come this long after the first, by stage (s), or once those have this many wagons left; the second on
// the eight runs a quarter of the way behind the first, so each passes the crossing between the other's laps, this far
// clear of its tail (m)
const train_second = {after: [0, 26, 0, 34], left: 2, clear: 170};
// How far behind the train's front the engine's middle is, the first wagon's, and each next one behind that (m); what a
// crash left closes up this fast (m/s)
const train_offs = [72, 196, 96];
const train_close = 250;
// How fast a full train runs (m/s), and how much faster it is with nothing left behind the engine; how fast it gains
// speed, and loose wagons lose it (m/s²); how long it stands after a crash (s)
const train_paces = {chill: 150, normal: 172, overload: 188};
const train_light = 0.55;
const train_pull = 70;
const train_brake = 46;
const train_stall = 2.4;
// The push wave rolls loose wagons along their rails: this fast from close by, half as fast from its rim (m/s)
const train_push = 260;
// Loose wagons within this of others that a train runs into go up with them (m)
const train_beside = 150;
// It stands in its gate this long before it comes (s), and leaves after this many laps, by stage; the Crescent never does
const train_wait = 1.6;
// Its horn blows this long before it comes out of its gate (s)
const train_horn_ahead = 0.9;
const train_laps = [0, 4, 5, 6, Infinity];
// its front runs into what is within this of it (m)
const train_touch = 60;
// In a crash the wagons go this far apart (s), all of them within this; a wagon's blast reaches this far (m) and does this
// much to a raider and to you in its middle, a tanker's half again; a tanker your guns break takes the wagon either side
// of it with it
const train_blow_gap = 0.12;
const train_blow_most = 1.5;
const train_blast = {reach: 175, raider: 70, you: 11, push: 420};
// How far each wagon of a crash sounds above the first (semitones)
const train_notes = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23, 24];
// A tug comes this long after wagons came loose (s), then one this long after another, so many at once by mode and stage;
// it flies this fast (m/s), takes hold this near its wagon (m), and jumps away with it this long after (s)
const train_tug_first = 6;
const train_tug_gap = 4.5;
const train_tugs = {chill: [0, 1, 1, 1, 1], normal: [0, 1, 2, 2, 1], overload: [0, 2, 2, 3, 2]};
const train_tug_pace = 175;
const train_tug_reach = 84;
const train_tug_times = {chill: 5.5, normal: 4.5, overload: 3.8};
const train_tug_burn = 0.7;
const train_tug_art = {art: 'train-tug', size: 82, color: '#ffd02e'};
// The fighters about at once, and how many come in a stage: from the wagon that sends them where the train has one, else
// beside the train as it comes in and later out of nowhere; one more of each a step of the run. Few fly with the Crescent:
// it fires too, and a run's first ship has one gun
const train_fighters = {chill: [0, 2, 3, 3, 1], normal: [0, 4, 5, 5, 2], overload: [0, 5, 6, 6, 3]};
const train_fighters_all = {chill: [0, 6, 9, 9, 6], normal: [0, 11, 13, 13, 8], overload: [0, 13, 16, 16, 10]};
const train_fighter_gap = 5;
// A gun wagon fires this many shots, this far apart (s), at you within this (m), then rests this long (s); it shows it this
// long before (s)
const train_gun_shots = 3;
const train_gun_every = 0.14;
const train_gun_reach = 720;
const train_gun_rests = {chill: 3.6, normal: 2.7, overload: 2.3};
const train_gun_tell = 0.55;
// a dome's reach (m); an EMP takes the domes down and the guns out for this long (s)
const train_dome = 200;
const train_emp_off = 7;
// A switch: you throw it this near (m), and it stays thrown for this long (s), or until you throw the other
const train_switch_reach = 85;
const train_switch_time = 12;
// Loose wagons no train will run into any more go up by themselves after this long (s)
const train_idle_most = 9;
// What a train that runs into you takes of your hull, a wagon and the engine; so much more a step of the run. It throws you
// off its rails, this fast (m/s), and no part of it hurts you again for this long (s)
const train_rams = [14, 22, 2];
const train_throw = {speed: 430, safe: 1.1};
// The breather after a stage (s)
const train_breather = 4.5;
// the score of a crash: this much for each two wagons in it; the world's end pays a wagon wrecked
const train_crash_points = 30;
const train_points_end = 60;
// and its pay in salvage: this much for each two wagons in it, so it pays best to who dares a large one; a wagon your guns
// break throws out this many pieces, each worth this much, and so much more a step of the run
const train_crash_pay = 1;
const train_loot = [3, 3, 1.5];
// The Crescent: a crash takes this share of its hull, so much more a wagon in it, at most this; and opens it for this long
// (s)
const train_boss_share = [0.08, 0.018, 0.3];
const train_boss_open = 6.5;

const train_colors = {rail: '#ffcf7a', core: '#fff1cf', tie: '#a4672a', mark: '#ffb347', hot: '#ff7a3d', loose: '#ffe38a', tug: '#ff5b6e', dome: '#6fd8ff', switch: '#7dffb0'};

arcade_tasks[train_world] = {
    wave_start: train_wave_start,
    update: train_update,
    share: train_share,
    card: train_card,
    banner: train_banner,
    about: {title: 'Chase the great train', line: 'Shoot a wagon and all behind it comes loose. It stands on the rails, and the train comes round into it.'},
    rules: train_rules,
    marks: train_marks,
    cleared: train_cleared,
    mark: train_rank_mark,
    // what a world of another shape says of itself (arcade_tasks)
    shape: train_shape,
    waves: train_stages,
    word: 'Line',
    names: train_stage_names,
    again: 'from the line you fell on',
    wave_over: train_wave_over,
    fit: train_fit,
    kept: train_kept,
    resume: train_resume,
    // its raiders of another kind, the wagons and the tugs (arcade_tasks)
    steer: train_steer,
    target: train_target,
    threat: train_threat,
    art: train_art,
    stops: train_stops,
    wave: train_wave,
    ram: train_ram,
    plate: train_plate,
    draws_in: train_draws_in,
    held: train_held,
    counts: train_counts,
    push: 'IT THROWS RAIDERS ABOUT · AND ROLLS LOOSE WAGONS ALONG THE RAILS',
    draw: {ground: train_render_ground, under: train_render_under, over: train_render_over, top: train_render_top, marks: train_render_marks, map: train_render_map},
    sound: train_sound_watch,
    duel: {
        kind: 'train',
        line: 'NO GUN OPENS IT · LET IT RUN INTO ITS OWN WAGONS, THEN FIRE',
        hull: 1.5,
        escorts: [0.5, 0],
        // its guns are its wagons', and its fighters fire too, so it fires less than its design does, and stands stunned
        // while it is open
        gun: null,
        gap: 3.2,
        cycles: [
            ['fan'],
            ['fan_wide', 'crescent', 'fan'],
        ],
        attacks: {
            fan: {kind: 'fan', emitters: [[-0.3, -0.95], [-0.3, 0.95]], count: 3, spread: 0.45, weapon: 'plasma', speed: 150, volleys: 2, every: 0.45, tell: 0.6},
            fan_wide: {kind: 'fan', emitters: [[-0.3, -0.95], [-0.3, 0.95]], count: 4, spread: 0.65, weapon: 'plasma', speed: 155, volleys: 2, every: 0.4, tell: 0.6},
            crescent: {kind: 'ring', count: 16, gap: 1.3, weapon: 'plasma', speed: 125, rings: 1, every: 0.6, tell: 0.8, stall: 1.6},
        },
        phase2: {title: 'FULL STEAM', line: 'A LONGER TRAIN · CUT IT AT THE FRONT'},
        down: ['THE CRESCENT IS DOWN', 'THE LINE IS YOURS'],
    },
};

function train_rules()
{
    return ['One long train', 'Its wagons stop it', 'No depot'];
}

// Whether the trains run now: Haven in a Free run
function train_on()
{
    return arcade_task() === arcade_tasks[train_world];
}

// A new world's map (generate_map): nothing on the board but the rails, which each stage lays (train_lay); nothing at all
// outside Haven's Free world
function train_generate()
{
    Object.assign(train_run, {stage: 0, from: 1, t: 0, tracks: [], switches: [], trains: [], rakes: [], wrecks: [], crashes: [], laid: 0, wagons: 0, wrecked: 0, lost: 0, total: 0, escaped: 0, best: 0, over: 0, fighters: 0, aim: null, striking: false, taught: new Set()});
    if (!train_on()) {
        return;
    }
    world_zones = [];
    portals = [];
    ore_nodes = ore_nodes.filter(v => !train_board(v, 120 + v.r));
    mining_fields = mining_fields.filter(v => ore_nodes.some(vv => distance(v, vv) < v.r + 60));
    drifting_debris = [];
    pickups = [];
}

// Whether a point is on the board: the widest the rails run, `edge` m wider each way
function train_board(p, edge = 0)
{
    return (Math.abs(p.x - train_middle.x) < train_rings[0]*1.15 + edge) && (Math.abs(p.y - train_middle.y) < train_rings[1]*1.15 + edge);
}

// The stage an arcade run of this world begins at (arcade_update): the first, or the one a death or a save came in
// (train_kept)
function train_resume(kept)
{
    const s = train_run;
    const stage = Number.isInteger(kept?.stage) ? clamp(kept.stage, 1, train_stages) : 1;
    if (stage > 1) {
        for (const key of ['total', 'escaped', 'best']) {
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

// What a save or a retry keeps (arcade_snapshot): the stage, what was wrecked and what got away before it, and the run's
// numbers as the world began
function train_kept()
{
    const s = train_run;
    const {score: score0 = 0, kills: kills0 = 0, run_time: run_time0 = 0} = arcade.world_start || {};
    // (the stage begins again, so what was wrecked or got away in it does not count)
    return {stage: s.stage || s.from, total: s.total - s.wrecked, escaped: s.escaped - s.lost, best: s.best, start: {score: score0, kills: kills0, run_time: run_time0}};
}

// A stage begins (arcade_wave_start): the one before it done, or started at (the world's first, a retry's, the dev page's
// &wave=n): then you are set down inside the rails
function train_wave_start(n)
{
    const s = train_run;
    const through = (n > 1) && (s.stage === n - 1);
    s.stage = n;
    if (!through) {
        Object.assign(s, {t: 0, crashes: []});
        Object.assign(player, {x: train_starts[n].x, y: train_starts[n].y, vx: 0, vy: 0, angle: 0});
        arcade_view_begin(560, 0.85);
        update_camera(0, true);
    }
    Object.assign(s, {trains: [], rakes: [], wrecks: [], wagons: 0, wrecked: 0, lost: 0, over: 0, tug_left: 0, fighter_left: train_wait + 1.2, aim: null});
    s.fighters = arcade_mode_pick(train_fighters_all)[n] + arcade_level();
    train_lay(n);
    if (train_stage_news[n]) {
        show_toast(...train_stage_news[n], 4.5, 'danger');
    }
    if (through) {
        // a death from here on starts again at this stage
        arcade.world_start.snapshot = arcade_snapshot();
    }
}

// The stage's rails, by the run's dice, and the trains on them: the same again after a death, others in the next run
function train_lay(n)
{
    const s = train_run;
    const random = visual_random_from_seed((arcade.seed % 1e6)*19 + 401 + n*37);
    const way = (random() < 0.5) ? 1 : -1;
    const from = way*train_gate_at;
    const waves = [[2, (random() - 0.5)*0.14, random()*Math.PI*2], [3, 0.03 + random()*((n === train_stages) ? 0.09 : 0.05), random()*Math.PI*2]];
    s.laid = s.t;
    s.switches = [];
    const more = 'c'.repeat(arcade_level());
    const groups = train_strings[n].map(v => v.map(vv => vv + more));
    if (n === 2) {
        const turn = (random() - 0.5)*0.24;
        const eight = rails_eight(train_middle, ...train_eight, turn, from);
        // a quarter of it holds the longest train and room behind
        const grow = Math.max(1, 4*(train_length(Math.max(...groups[0].map(v => v.length))) + train_second.clear)/eight.length);
        s.tracks = [(grow > 1) ? rails_eight(train_middle, ...train_eight.map(v => v*grow), turn, from) : eight];
    }
    else {
        s.tracks = [rails_oval(train_middle, ...((n === 3) ? train_rings : train_oval), waves, from)];
    }
    s.way = way;
    if (n === 3) {
        s.tracks.push(rails_oval(train_middle, ...train_rings.map(v => v*train_inner), waves, from + Math.PI));
        // (into the smaller ring by a long way round, or its rails would bend too sharply for a wagon)
        train_switch_lay(0, 1, way, 0.36, 700);
        train_switch_lay(1, 0, -way, 0.4, 300);
    }
    sfx('train_rails');
    if (n === train_stages) {
        // the flagship pulls it: its train is made as it comes (train_fit)
        return;
    }
    for (const [k, group] of groups.entries()) {
        for (const [i, string] of group.entries()) {
            const train = train_new(s.tracks[(n === 3) ? i : 0], ((n === 3) && i) ? -way : way, string, k ? Infinity : train_wait);
            if (i) {
                train.wait += (n === 2) ? train.track.length/4/train.pace : 1.4;
            }
            s.trains.push(train);
        }
    }
    s.wagons = s.trains.reduce((sum, v) => sum + v.cars.length, 0);
}

// How long a train of n wagons is, from its front to the end of its last one (m)
function train_length(n)
{
    return train_offs[1] + (n - 0.5)*train_offs[2];
}

// A switch from one ring to the other, for a train that runs `way` round the first: `share` of a lap past its gate, met by
// the other ring this far on (m)
function train_switch_lay(i, j, way, share, on)
{
    const s = train_run;
    const track = s.tracks[i];
    const other = s.tracks[j];
    const at = rails_wrap(track, way*share*track.length);
    const from = rails_at(track, at);
    const {s: to_s} = rails_nearest(other, rails_at(track, at + way*on));
    const to = rails_at(other, to_s);
    const back = (way > 0) ? 0 : Math.PI;
    const link = rails_link({...from, a: from.a + back}, {...to, a: to.a + back});
    s.switches.push({track, s: at, way, to: other, to_s, link, x: from.x, y: from.y, a: from.a + back, thrown: 0, near: false, used: -Infinity});
}

// A train of these wagons (letters), standing in its track's gate; it comes after `wait` s, or once it is called
// (Infinity: train_second_update)
function train_new(track, way, string, wait)
{
    const gate = rails_at(track, 0);
    const a = gate.a + ((way > 0) ? 0 : Math.PI);
    const out = {track, way, s: 0, d: 0, round: 0, laps: 0, speed: 0, pace: arcade_mode_pick(train_paces), wait, called: false, stall: 0, out: Infinity, trail: rails_trail(), nose: {x: gate.x, y: gate.y, a}, gate: {x: gate.x, y: gate.y, a}, engine: null, cars: [], full: 0, closing: false, then: null, boss: null, opened: false};
    out.engine = train_car('e', train_offs[0], out.gate);
    train_couple(out, string);
    return out;
}

// One of a train: the engine or a wagon, `off` m behind its front; its body is among the raiders while it is in the world
// and hangs on its train
function train_car(kind, off, {x, y, a})
{
    return {
        kind,
        off,
        x,
        y,
        a,
        // one of those next to the engine (train_couple); how fast it closes up to it after a crash (m/s)
        plated: false,
        rush: 0,
        color: train_kinds[kind].color,
        seed: Math.random(),
        body: null,
        // out of the gate, and away through it again; not before `from` (s of the world), for one that is coupled later
        came: false,
        gone: false,
        from: 0,
        gun: (kind === 'g') ? {a, left: rand(1, 2.2), shots: 0, told: false, fired: [-Infinity, -Infinity]} : null,
        // an EMP has it out for so long (s); a shot has just struck its dome
        off_line: 0,
        struck: 0,
    };
}

// These wagons hang on behind what it has; `every` s apart where they come out of nowhere behind it
function train_couple(train, string, every = 0)
{
    const s = train_run;
    const at = train.cars.length;
    for (const [i, kind] of [...string].entries()) {
        const car = train_car(kind, train_offs[1] + (at + i)*train_offs[2], train.gate);
        car.color = car.color || train_cargo_colors[(at + i) % train_cargo_colors.length];
        car.from = every ? s.t + every*(i + 1) : 0;
        train.cars.push(car);
    }
    train.full = train.cars.length;
    for (const [i, car] of train.cars.entries()) {
        // (one it had already stays as it is)
        car.plated = (i < at) ? car.plated : i < Math.floor(train.full*train_plated.share);
    }
}

// A wagon's hull: so many s of your whole kit's fire, more for a plated one, by the mode and a card's factor
function train_hull(car)
{
    return Math.max(1, Math.round(arcade_base_kit_damage()*train_kinds[car.kind].burn*(car.plated ? train_plated.hull : 1)*arcade_mode().hull*arcade_card_k.raider_hull));
}

// Its body among the raiders: heavy, unarmed, with no armour and no shield, and moved by its train alone (train_place)
function train_body(train, car)
{
    const v = spawn_enemy('tank');
    // (a raider's ring where it came from is not a wagon's)
    rings.pop();
    const engine = car.kind === 'e';
    Object.assign(v, {x: car.x, y: car.y, r: train_kinds[car.kind].r, color: car.color, armor: 0, max_shield: 0, shield: 0, unarmed: true, anchor: true, arcade_scaled: true, task: {part: engine ? 'engine' : 'wagon', quiet: true, hard: engine, car, train}});
    v.hp = v.max_hp = engine ? 1e12 : train_hull(car);
    car.body = v;
}

// Out of the raiders again, with no kill and no show
function train_body_off(car)
{
    const i = enemies.indexOf(car.body);
    if (i >= 0) {
        enemies.splice(i, 1);
    }
    car.body = null;
}

// Each frame of the world after its first (arcade_update)
function train_update(dt)
{
    const s = train_run;
    if (!s.stage) {
        return;
    }
    s.t += dt;
    train_broken_update();
    train_bare_update();
    train_second_update();
    for (const train of s.trains) {
        train_drive(train, dt);
        train_close_up(train, dt);
        train_place(train);
    }
    train_push_update();
    train_throw_update();
    train_rakes_update(dt);
    train_meet_update();
    train_wrecks_update(dt);
    train_switches_update(dt);
    train_guns_update(dt);
    train_domes_update(dt);
    train_tugs_update(dt);
    train_fighters_update(dt);
    train_teach_update();
    train_stage_update(dt);
    s.crashes = s.crashes.filter(v => (v.done < v.n) || (s.t - v.over < 2));
}

// A train runs on: from its gate, slower as it comes and as it stands after a crash, the faster the fewer wagons it pulls;
// over a switch thrown for it to the other ring; a lap past its gate, or out through it
function train_drive(train, dt)
{
    if (train.wait > 0) {
        train.wait -= dt;
        if (!train.called && (train.wait < train_horn_ahead)) {
            train.called = true;
            sfx('train_horn', 1, train_call(train.gate));
        }
        if (train.wait <= 0) {
            // it comes from somewhere: at speed
            train.speed = train_pace(train)*0.9;
            sfx('train_gate', 1, train_call(train.gate));
        }
        return;
    }
    const slow = train.engine.body ? stasis_scale(train.engine.body) : 1;
    train.stall = Math.max(0, train.stall - dt*slow);
    const want = train.stall ? 0 : train_pace(train);
    const change = (want < train.speed) ? train_brake*4 : train_pull;
    train.speed += clamp(want - train.speed, -change*dt, change*dt);
    let step = train.speed*slow*dt;
    train.d += step;
    const points = train_run.switches.find(v => (v.track === train.track) && (v.way === train.way) && (rails_wrap(v.track, (v.s - train.s)*v.way) <= step));
    if (points && points.thrown) {
        step -= rails_wrap(points.track, (points.s - train.s)*points.way);
        Object.assign(train, {track: points.link, s: 0, way: 1, round: -Infinity, then: {track: points.to, s: points.to_s, way: points.way}});
        points.thrown = 0;
        points.used = train_run.t;
        train_switched(train, points);
    }
    if (train.then && (train.s + step >= train.track.length)) {
        step -= train.track.length - train.s;
        Object.assign(train, train.then, {then: null});
    }
    train.s = rails_wrap(train.track, train.s + train.way*step);
    train.round += step;
    if (train.round >= train.track.length) {
        train.round -= train.track.length;
        train_lap(train);
    }
    const {trail} = train;
    while (trail.x.length*rails_trail_step <= train.d) {
        const p = rails_at(train.track, train.s - train.way*(train.d - trail.x.length*rails_trail_step));
        trail.x.push(p.x);
        trail.y.push(p.y);
    }
    rails_trail_at(trail, train.d, train.nose);
}

// The stage's later trains are called: the first ones are all but done with, or have been about for long enough; and
// nothing stands by a gate or passes it until the whole train is out of it: two that nobody has cut never meet
function train_second_update()
{
    const s = train_run;
    const later = s.trains.filter(v => v.wait === Infinity);
    if (!later.length || s.over) {
        return;
    }
    const others = s.trains.filter(v => v.wait < Infinity);
    const left = others.reduce((sum, v) => sum + v.cars.length, 0);
    if ((s.t - s.laid < train_second.after[s.stage]) && (left > train_second.left)) {
        return;
    }
    const parts = [...others.flatMap(v => [v.engine, ...v.cars]), ...s.rakes.flatMap(v => v.cars)].filter(v => v.came);
    function busy(v) {
        const clear = 2.5 + train_length(v.cars.length)/v.pace;
        return parts.some(vv => distance(vv, v.gate) < 260) || others.some(vv => (vv.track === v.track) && (vv.out === Infinity) && (rails_wrap(vv.track, -vv.s*vv.way) < train_pace(vv)*clear));
    }
    if (later.some(busy)) {
        return;
    }
    for (let i = 0; i < later.length; ++i) {
        later[i].wait = 0.8 + i*0.9;
    }
    show_toast((later.length > 1) ? 'TWO MORE TRAINS' : 'THE NEXT TRAIN', `${later.map(v => v.cars.length).join(' AND ')} WAGONS`, 3.5, 'danger');
}

// A train with nothing left but plated wagons, and none loose for it to run into, throws its plates off to run from you:
// there is always a wagon worth a shot
function train_bare_update()
{
    const s = train_run;
    if (s.rakes.length || s.wrecks.length || s.over) {
        return;
    }
    for (const {cars, engine} of s.trains) {
        if (cars.length && cars.every(v => v.plated)) {
            for (const v of cars) {
                train_unplate(v);
            }
            sfx('train_couple', 0.9, cars[0]);
            label(engine.x, engine.y - 60, 'ITS PLATES ARE OFF', train_colors.mark);
        }
    }
}

// What a crash left behind the engine closes up to it
function train_close_up(train, dt)
{
    let closing = false;
    for (const [i, car] of train.cars.entries()) {
        const off = train_offs[1] + i*train_offs[2];
        car.rush = (car.off > off) ? train_close : 0;
        car.off = Math.max(off, car.off - car.rush*dt);
        closing = closing || (car.off > off);
    }
    if (train.closing && !closing) {
        sfx('train_couple', 0.9, train.cars[0] || train.engine);
    }
    train.closing = closing;
}

// How fast a train wants to run: the lighter, the faster, yet never so fast that you could not gain on it
function train_pace(train)
{
    const light = 1 - train.cars.length/Math.max(1, train.full);
    return train.pace*(1 + train_light*light);
}

// A train passes its gate: its laps flown and nothing standing on its rails, it leaves by it
function train_lap(train)
{
    const s = train_run;
    train.laps++;
    const most = train_laps[s.stage];
    if (train.boss) {
        return;
    }
    if ((train.laps >= most) && !s.rakes.some(v => v.marks?.get(train.track)?.length)) {
        train.out = train.d - train.round;
        sfx('train_gate', 1, train_call(train.gate));
        show_toast('THE TRAIN LEAVES', `${train.cars.length} WAGON${(train.cars.length === 1) ? '' : 'S'} STILL BEHIND IT · THEY COME BACK WITH THE CRESCENT`, 3.5, 'danger');
        return;
    }
    if (train.laps === most - 1) {
        train.opened = true;
        show_toast('ITS LAST LAP', 'IT LEAVES BY ITS GATE THE NEXT TIME ROUND', 3, 'danger');
        sfx('train_horn', 0.9, train_call(train.engine));
    }
}

// Every part of a train in its place on the trail: out of the gate as its place comes past it, away as it goes back in
function train_place(train)
{
    const s = train_run;
    for (const car of [train.engine, ...train.cars]) {
        const place = train.d - car.off;
        if ((place < 0) || (car.from > s.t) || car.gone) {
            continue;
        }
        if (place >= train.out) {
            train_car_out(train, car);
            continue;
        }
        rails_trail_at(train.trail, place, car);
        if (!car.came) {
            car.came = true;
            if (!train.boss || (car.kind !== 'e')) {
                train_body(train, car);
            }
            if (car.from) {
                explode(car.x, car.y, 40, '#a8e4ff', 0, 'warp');
                sfx('train_couple', 0.8, car);
            }
        }
        const v = car.body;
        if (v) {
            v.x = car.x;
            v.y = car.y;
            v.angle = car.a;
            // (as fast as it runs, for whoever it runs into: crash_ram, crashes_update)
            v.push_vx = Math.cos(car.a)*(train.speed + car.rush);
            v.push_vy = Math.sin(car.a)*(train.speed + car.rush);
            v.portal_cd = 1;
        }
    }
    train.cars = train.cars.filter(v => !v.gone);
}

// One of a train that leaves goes into the gate: a wagon has got away
function train_car_out(train, car)
{
    const s = train_run;
    car.gone = true;
    if (car.body) {
        train_body_off(car);
    }
    explode(train.gate.x, train.gate.y, 40, '#a8e4ff', 0, 'warp');
    if (car.kind !== 'e') {
        s.lost++;
        s.escaped++;
    }
}

// The wagons your guns, a blast or a crash broke since the last frame
function train_broken_update()
{
    for (const train of train_run.trains) {
        for (let i = train.cars.length - 1; i >= 0; --i) {
            const {body} = train.cars[i] || {};
            if (body && (body.hp <= 0)) {
                train_break(train, i);
            }
        }
    }
}

// A train that runs over you throws you off its rails, to the side you are on; it has hurt you once (update), and its next
// wagons do not while you are in its way
function train_throw_update()
{
    for (const train of train_run.trains) {
        for (const car of [train.engine, ...train.cars]) {
            if (!car.came || car.gone || (distance(car, player) > 120)) {
                continue;
            }
            const cos = Math.cos(car.a);
            const sin = Math.sin(car.a);
            const along = (player.x - car.x)*cos + (player.y - car.y)*sin;
            const aside = (player.y - car.y)*cos - (player.x - car.x)*sin;
            const {r} = train_kinds[car.kind];
            if ((Math.abs(along) > r + player.r + 14) || (Math.abs(aside) > r + player.r + 3)) {
                continue;
            }
            const side = (aside < 0) ? -1 : 1;
            const thrown = side*train_throw.speed;
            Object.assign(player, {push_vx: -sin*thrown, push_vy: cos*thrown});
            if (player.invincible > 0) {
                player.invincible = Math.max(player.invincible, train_throw.safe);
            }
        }
    }
}

// A wagon of a running train is broken, a tanker with the one either side of it: its cargo is thrown your way, and what
// hung behind comes loose
function train_break(train, i)
{
    const s = train_run;
    const car = train.cars[i];
    const tanker = car.kind === 't';
    const first = Math.max(0, tanker ? i - 1 : i);
    const gone = train.cars.splice(first, Math.min(train.cars.length - 1, tanker ? i + 1 : i) - first + 1);
    train_count(gone.length);
    for (const v of gone) {
        if (v === car) {
            // (its kill, its blast and its score are a raider's)
            v.body = null;
            train_loot_throw(v);
            train_burst(v);
        }
        else {
            train_body_off(v);
            train_wreck(v, 0.16, null, train.speed*0.6);
        }
    }
    hit_stop_start(0.05);
    const rake = train_loosen(train, first);
    if (rake) {
        const n = rake.cars.length;
        label(car.x, car.y - 40, `${n} CUT LOOSE`, train_colors.loose);
        sfx('train_cut', 1, car);
        train_teach('cut', `${n} WAGON${(n === 1) ? '' : 'S'} CUT LOOSE`, `THE TRAIN COMES ROUND INTO ${(n === 1) ? 'IT' : 'THEM'} · KEEP THE TUGS OFF`);
    }
    else if (train.cars.length) {
        train_teach('tail', 'THE LAST WAGON', 'NOTHING HUNG BEHIND IT · SHOOT ONE FARTHER UP');
    }
}

// So many wagons more are wrecked
function train_count(n)
{
    train_run.wrecked += n;
    train_run.total += n;
}

// What hangs behind place i of a train comes loose: it rolls on along the train's trail until it stands; `struck` when
// another train is in it already
function train_loosen(train, i, struck = false)
{
    const s = train_run;
    const cars = train.cars.splice(i).filter(v => v.came || !v.from);
    if (!cars.length) {
        return null;
    }
    for (const v of cars) {
        if (v.body) {
            train_body_off(v);
        }
    }
    const out = {trail: train.trail, d: train.d, speed: train.speed, cars, at: s.t, marks: null, due: Infinity, idle: 0, bell: 0, told: false};
    if (!s.rakes.length) {
        s.tug_left = train_tug_first;
    }
    s.rakes.push(out);
    if (!struck) {
        sfx('train_brakes', 0.9, cars[0]);
    }
    return out;
}

// The front of a push wave reaches loose wagons: they roll along their rails, away from where it was fired
function train_push_update()
{
    const s = train_run;
    for (const wave of pulse_waves) {
        if (wave.kind !== 'push') {
            continue;
        }
        for (const rake of s.rakes) {
            const car = !wave.hit.has(rake) && rake.cars.find(v => v.came && pulse_wave_reaches(wave, {x: v.x, y: v.y, r: 36}));
            if (!car) {
                continue;
            }
            wave.hit.add(rake);
            const x = rake.cars.reduce((sum, v) => sum + v.x, 0)/rake.cars.length - wave.x;
            const y = rake.cars.reduce((sum, v) => sum + v.y, 0)/rake.cars.length - wave.y;
            const way = (x*Math.cos(car.a) + y*Math.sin(car.a) < 0) ? -1 : 1;
            Object.assign(rake, {speed: way*train_push*(1 - 0.5*Math.min(1, distance(wave, car)/wave.reach)), marks: null, due: Infinity});
            burst(car.x, car.y, train_colors.loose, 12, 220);
            sfx('train_couple', 0.9, car);
            sfx('train_brakes', 0.6, car);
        }
    }
}

// Loose wagons roll on, slower and slower: all of them out of their gate first; no farther than their rails were run, nor
// into the train they hung on, or others that stand
function train_roll(rake, dt)
{
    const s = train_run;
    const first = rake.cars[0];
    const last = rake.cars[rake.cars.length - 1];
    const least = last.off + 50;
    const own = s.trains.find(v => v.trail === rake.trail);
    const tail = own && (own.cars[own.cars.length - 1] || own.engine);
    const most = own ? own.d - tail.off - train_offs[2] + first.off : (rake.trail.x.length - 2)*rails_trail_step;
    const slow = Math.min(Math.abs(rake.speed), train_brake*dt);
    rake.speed -= Math.sign(rake.speed)*slow;
    if ((rake.d < least) && (rake.speed >= 0)) {
        rake.speed = Math.max(90, rake.speed);
    }
    const to = rake.d + rake.speed*dt;
    if ((rake.speed > 0) && (to > most)) {
        rake.speed = own ? Math.min(rake.speed, own.speed) : 0;
        rake.d = Math.max(rake.d, most);
    }
    else if ((rake.speed < 0) && (to < least)) {
        rake.speed = 0;
        rake.d = Math.max(least, Math.min(rake.d, to));
    }
    else {
        rake.d = to;
    }
    const lead = (rake.speed < 0) ? last : first;
    if (rake.speed && s.rakes.some(v => (v !== rake) && v.marks && v.cars.some(vv => distance(vv, lead) < train_offs[2]))) {
        rake.speed = 0;
        sfx('train_couple', 0.9, lead);
    }
    for (const car of rake.cars) {
        if (rake.d - car.off >= 0) {
            car.came = true;
            rails_trail_at(rake.trail, rake.d - car.off, car);
        }
    }
}

// The loose wagons: they roll to a stop, and wait for a train, which rings its way (due: s until one is there). No train
// on its way to them, they go up by themselves
function train_rakes_update(dt)
{
    const s = train_run;
    for (const rake of s.rakes) {
        if (!rake.marks) {
            train_roll(rake, dt);
            if (!rake.speed) {
                rake.marks = new Map(s.tracks.map(v => [v, rake.cars.flatMap(vv => rails_passes(v, vv, 56))]));
            }
            continue;
        }
        rake.due = train_due(rake);
        rake.idle = (rake.due === Infinity) ? rake.idle + dt : 0;
        if ((rake.due < 6) && (s.t > rake.bell)) {
            rake.bell = s.t + clamp(rake.due/9, 0.28, 0.7);
            sfx('train_bell', 0.8, train_call(rake.cars[0]));
        }
    }
    for (const rake of s.rakes.filter(v => (v.idle > train_idle_most) || (v.marks && !train_any_left()))) {
        s.rakes.splice(s.rakes.indexOf(rake), 1);
        train_count(rake.cars.length);
        for (let i = 0; i < rake.cars.length; ++i) {
            train_wreck(rake.cars[i], 0.2 + i*train_blow_gap, null, 0);
        }
    }
}

// Whether a train is still on the rails, or yet to come
function train_any_left()
{
    return train_run.trains.some(v => v.out === Infinity);
}

// How long until a train runs into these wagons (s): the nearest on its way over the place where one of them stands
function train_due(rake)
{
    let out = Infinity;
    for (const train of train_run.trains) {
        const marks = rake.marks.get(train.track);
        if (!marks || (train.out !== Infinity)) {
            continue;
        }
        for (const mark of marks) {
            const far = Math.max(0, rails_wrap(train.track, (mark - train.s)*train.way) - train_touch);
            out = Math.min(out, Math.max(0, train.wait) + train.stall + far/Math.max(60, train_pace(train)));
        }
    }
    return out;
}

// A train's front runs into loose wagons, or into another train: into its side or its tail as into wagons that stand there;
// where two fronts meet both go
function train_meet_update()
{
    const s = train_run;
    for (const train of s.trains.slice()) {
        if ((train.speed < 20) || (train.out !== Infinity) || !s.trains.includes(train)) {
            continue;
        }
        const {nose} = train;
        for (const rake of s.rakes) {
            const hit = rake.cars.find(v => v.came && (distance(v, nose) < train_touch));
            if (hit) {
                train_crash(train, rake, hit);
                break;
            }
        }
        for (const other of s.trains) {
            if ((other === train) || (other.out !== Infinity) || !other.engine.came || !train.speed) {
                continue;
            }
            if ((distance(other.nose, nose) < train_touch*1.8) || (distance(other.engine, nose) < train_touch)) {
                train_head_on(train, other);
                break;
            }
            const at = other.cars.findIndex(v => v.came && (distance(v, nose) < train_touch));
            if (at >= 0) {
                const hit = other.cars[at];
                train_crash(train, train_loosen(other, at, true), hit);
                show_toast('INTO THE OTHER TRAIN', 'WHAT IS LEFT OF BOTH RUNS ON', 3, 'income');
                break;
            }
        }
    }
}

// The loose wagons that go up with these: all that stand beside them, and beside those in turn
function train_together(rake)
{
    const out = [rake];
    for (const v of out) {
        for (const vv of train_run.rakes) {
            if (!out.includes(vv) && train_stands_beside(vv, v)) {
                out.push(vv);
            }
        }
    }
    return out;
}

// Whether two strings of loose wagons stand beside each other
function train_stands_beside(a, b)
{
    return a.cars.some(v => v.came && b.cars.some(vv => distance(v, vv) < train_beside));
}

// A train runs into wagons that stand there: all of them, those beside them and as many behind its engine go up, from where
// it struck outwards. The engine stands a while, what is left closes up to it, and it goes on; the Crescent stands open
function train_crash(train, rake, hit)
{
    const s = train_run;
    const rakes = train_together(rake);
    s.rakes = s.rakes.filter(v => !rakes.includes(v));
    const stood = rakes.flatMap(v => v.cars).sort((a, b) => distance(a, hit) - distance(b, hit));
    const own = train.cars.splice(0, stood.length);
    for (const v of train.cars) {
        train_unplate(v);
    }
    const speed = train.speed;
    train.speed = 0;
    train.stall = train.boss ? train_boss_open : train_stall;
    const cars = [];
    for (let i = 0; i < Math.max(stood.length, own.length); ++i) {
        cars.push(...[stood[i], own[i]].filter(Boolean));
    }
    train_crash_start(hit, cars, speed, train.boss);
    if (train.boss) {
        train_boss_struck(train, cars.length);
    }
}

// The crash shakes the plates off a wagon that is left: from then on it takes no more fire than any other
function train_unplate(car)
{
    if (!car.plated) {
        return;
    }
    car.plated = false;
    if (car.body) {
        const share = car.body.hp/car.body.max_hp;
        car.body.max_hp = train_hull(car);
        car.body.hp = share*car.body.max_hp;
    }
    if (car.came) {
        hull_break_add('worlds/haven/train-plates', null, train_kinds.c.size*sprite_span/256, car.x, car.y, car.a, {x: rand(-90, 90), y: rand(-90, 90)}, 2, 0);
    }
}

// Two trains meet: both go, engines first, then their wagons to the last
function train_head_on(a, b)
{
    const s = train_run;
    const cars = [a.engine, b.engine];
    for (let i = 0; i < Math.max(a.cars.length, b.cars.length); ++i) {
        cars.push(...[a.cars[i], b.cars[i]].filter(Boolean));
    }
    s.trains = s.trains.filter(v => (v !== a) && (v !== b));
    train_crash_start({x: (a.nose.x + b.nose.x)/2, y: (a.nose.y + b.nose.y)/2}, cars, Math.max(a.speed, b.speed));
    show_toast('HEAD ON', 'BOTH TRAINS ARE GONE', 3, 'income');
}

// These go up in a crash at p, one after another, the first ones thrown the farthest; what it is worth is said as the last
// one goes (train_crash_over)
function train_crash_start(p, cars, speed, boss = null)
{
    const s = train_run;
    const wagons = cars.filter(v => v.kind !== 'e').length;
    // (its count stands clear of what the flagship says over itself)
    const text = boss ? {x: boss.x, y: boss.y - boss.r*1.6 - 78} : {x: p.x, y: p.y};
    const crash = {x: p.x, y: p.y, text, n: cars.length, wagons, done: 0, at: s.t, over: Infinity, points: 0, pay: 0};
    s.crashes.push(crash);
    train_teach('first', 'ONE FOR ONE', 'A CRASH TAKES WHAT STOOD THERE AND AS MANY OFF THE TRAIN');
    const gap = Math.min(train_blow_gap, train_blow_most/cars.length);
    for (let i = 0; i < cars.length; ++i) {
        if (cars[i].body) {
            train_body_off(cars[i]);
        }
        train_wreck(cars[i], 0.05 + i*gap, crash, speed*(1 - i/cars.length*0.6));
    }
    train_count(wagons);
    s.best = Math.max(s.best, wagons);
    shake = Math.max(shake, Math.min(24, 10 + wagons*1.2));
    flash = Math.max(flash, 0.25);
    hit_stop_start(Math.min(0.18, 0.07 + wagons*0.008));
    if (wagons > 7) {
        arcade.slowmo = Math.max(arcade.slowmo || 0, 0.7);
    }
    sfx('train_crash', Math.min(1.15, 0.8 + wagons*0.03), train_call(p), undefined, Math.max(0.8, 1.08 - wagons*0.02));
}

// A wagon that goes up in `delay` s: until then it slides on, thrown off the rails, at `speed` m/s
function train_wreck(car, delay, crash, speed)
{
    const aside = (Math.random() - 0.5)*speed*0.9;
    train_run.wrecks.push({car, at: train_run.t + delay, crash, vx: Math.cos(car.a)*speed*0.55 - Math.sin(car.a)*aside, vy: Math.sin(car.a)*speed*0.55 + Math.cos(car.a)*aside, spin: (Math.random() - 0.5)*speed*0.03});
}

function train_wrecks_update(dt)
{
    const s = train_run;
    for (const wreck of s.wrecks) {
        const {car} = wreck;
        const drag = Math.pow(0.12, dt);
        car.x += wreck.vx*dt;
        car.y += wreck.vy*dt;
        car.a += wreck.spin*dt;
        wreck.vx *= drag;
        wreck.vy *= drag;
        if (s.t >= wreck.at) {
            train_blow(wreck);
        }
    }
    s.wrecks = s.wrecks.filter(v => s.t < v.at);
}

// A wagon goes up: its blast hurts and throws what is near, and each of a crash sounds a note above the last
function train_blow({car, crash, vx, vy})
{
    if (!car.came) {
        // it was still in the gate
        car.x += rand(-60, 60);
        car.y += rand(-60, 60);
    }
    const big = (car.kind === 't') || (car.kind === 'e');
    const {reach, raider, you, push} = train_blast;
    const k = big ? 1.5 : 1;
    const drawn = train_drawn(train_kinds[car.kind]);
    explode(car.x, car.y, big ? 104 : 74, big ? train_colors.hot : train_colors.mark, 0, 'blast', big ? 9 : 5, big ? 0.14 : 0.06);
    hull_break_add(drawn.name, car.color, drawn.length, car.x, car.y, car.a, {x: vx*0.6, y: vy*0.6}, big ? 3 : 2, 0);
    blast_add(car.x, car.y, reach*k, raider*k*(1 + arcade_level()*0.35), you*k*arcade_mode().blast, push*k, {cause: 'ship blast'});
    train_burst(car);
    if (!crash) {
        sfx('wreck', 1, car, undefined, 0.8);
        sfx('cargo_loose', 1, car);
        return;
    }
    const note = train_notes[Math.min(crash.done, train_notes.length - 1)];
    crash.done++;
    sfx('train_blow', big ? 1 : 0.8, car, undefined, big ? 0.85 : 1);
    sfx('train_note', 0.7, null, undefined, Math.pow(2, note/12));
    shake = Math.max(shake, 9);
    if (crash.done === crash.n) {
        train_crash_over(crash);
    }
}

// Its cargo flies about: containers in their colours, sparks
function train_burst(car)
{
    burst(car.x, car.y, car.color, 22, 330);
    burst(car.x, car.y, train_colors.core, 10, 220);
    ring(car.x, car.y, train_colors.hot, 150, 0.4);
}

// The crash is over: its score and its salvage
function train_crash_over(crash)
{
    const n = crash.wagons;
    crash.over = train_run.t;
    crash.points = n*(n - 1)*train_crash_points;
    crash.pay = Math.round(n*n*train_crash_pay*(1 + arcade_level()*0.25));
    score += crash.points;
    if (crash.pay) {
        salvage += crash.pay;
        play_log_earn('crashes', crash.pay);
    }
}

// A wagon your guns broke throws some of its cargo your way
function train_loot_throw(car)
{
    const [pieces, value, more] = train_loot;
    const a = Math.atan2(player.y - car.y, player.x - car.x);
    for (let i = 0; i < pieces; ++i) {
        const turn = a + (i - (pieces - 1)/2)*0.6;
        drop_pickup(car.x + Math.cos(turn)*70, car.y + Math.sin(turn)*70, 'artifact', Math.round(value + more*arcade_level()));
    }
}

// The gun wagons: each turns its gun to you, shows that it will fire, fires a few shots and rests; out while an EMP holds it
function train_guns_update(dt)
{
    const speed = 215;
    for (const car of train_wagons('g')) {
        const {gun, body} = car;
        const step = dt*stasis_scale(body);
        car.off_line = Math.max(0, car.off_line - dt);
        const far = distance(car, player);
        const aim = raider_aim(body, player, speed);
        gun.a += clamp(Math.atan2(Math.sin(aim - gun.a), Math.cos(aim - gun.a)), -3.2*step, 3.2*step);
        if (car.off_line || (far > train_gun_reach) || train_run.over) {
            Object.assign(gun, {left: Math.max(gun.left, train_gun_tell + 0.3), shots: 0, told: false});
            continue;
        }
        gun.left -= step;
        if ((gun.left < train_gun_tell) && !gun.told) {
            gun.told = true;
            sfx('enemy_beam', 0.4, body);
        }
        if (gun.left <= 0) {
            train_gun_fire(car, speed);
            gun.shots++;
            gun.left = train_gun_every;
            if (gun.shots >= train_gun_shots) {
                Object.assign(gun, {left: arcade_mode_pick(train_gun_rests)*rand(0.85, 1.15), shots: 0, told: false});
            }
        }
    }
}

// Its two barrels take turns: the shot leaves the end of one, which kicks back (train_gun_pose)
function train_gun_fire(car, speed)
{
    const {gun, body} = car;
    const side = (gun.fired[0] > gun.fired[1]) ? 1 : 0;
    gun.fired[side] = time;
    body.muzzle = sprite_mark_at(world_art('train-turret'), train_turret_size, `muzzle-${side + 1}`, car.x, car.y, gun.a);
    enemy_fire(body, gun.a, speed);
}

// How far each barrel of a gun wagon is back from its last shot, as the pose of its drawing (sprite_pose_draw); null while
// both are at rest
function train_gun_pose(gun)
{
    const guns = gun.fired.map(v => 7*turret_kick(time - v, 0.22));
    return guns.some(Boolean) ? {guns} : null;
}

// The wagons of this kind that hang on a running train and are in the world
function train_wagons(kind)
{
    return train_run.trains.flatMap(v => v.cars.filter(vv => (vv.kind === kind) && vv.body && (vv.body.hp > 0)));
}

// A dome stops a shot of yours that comes into it from outside; one fired inside it flies on
function train_domes_update(dt)
{
    const s = train_run;
    const all = train_wagons('s');
    for (const car of all) {
        car.off_line = Math.max(0, car.off_line - dt);
        car.struck = Math.max(0, car.struck - dt);
    }
    const domes = all.filter(v => !v.off_line);
    if (!domes.length) {
        return;
    }
    for (const b of bullets) {
        if (b.life <= 0) {
            continue;
        }
        const from = s.shots.get(b);
        if (!from) {
            s.shots.set(b, domes.filter(v => distance(b, v) < train_dome + 10));
            continue;
        }
        const dome = domes.find(v => !from.includes(v) && (distance(b, v) < train_dome));
        if (dome) {
            b.life = 0;
            dome.struck = 0.3;
            explode(b.x, b.y, 9, train_colors.dome, 0, 'spark');
            if (b.missile) {
                missile_detonate(b);
            }
            train_teach('dome', 'A DOME STOPS YOUR SHOTS', 'FLY IN UNDER IT AND SHOOT FROM THERE · AN EMP TAKES IT DOWN');
        }
    }
}

// The wagon whose dome lies between you and this one; null when your shots reach it. You are in as soon as your ship touches
// the dome
function train_dome_over(v)
{
    return train_wagons('s').find(vv => !vv.off_line && (distance(v, vv) < train_dome - 6) && (distance(player, vv) >= train_dome + player.r)) || null;
}

// The tugs: they come for loose wagons, one after another; each takes the end of a string that is nearest it, holds on, and
// jumps away with that wagon
function train_tugs_update(dt)
{
    const s = train_run;
    const standing = s.rakes.filter(v => v.marks);
    const tugs = enemies.filter(v => (v.hp > 0) && (v.task?.part === 'tug'));
    if (standing.length && !s.over) {
        s.tug_left -= dt;
        if ((s.tug_left <= 0) && (tugs.length < arcade_mode_pick(train_tugs)[s.stage])) {
            s.tug_left = train_tug_gap;
            train_tug_come(standing[0].cars[0]);
        }
    }
    for (const v of tugs) {
        const {task} = v;
        const rake = task.car && standing.find(vv => vv.cars.includes(task.car));
        if (!rake) {
            task.car = null;
            task.hold = 0;
            let near = Infinity;
            // (another tug may have had the last of a string a moment ago)
            for (const car of standing.filter(vv => vv.cars.length).flatMap(vv => [vv.cars[0], vv.cars[vv.cars.length - 1]])) {
                if ((distance(v, car) < near) && !tugs.some(vv => (vv !== v) && (vv.task.car === car))) {
                    near = distance(v, car);
                    task.car = car;
                }
            }
            // nothing left for it: it jumps away
            task.idle = task.car ? 0 : task.idle + dt;
            if (task.idle > 1.5) {
                explode(v.x, v.y, 30, '#a8e4ff', 0, 'warp');
                enemies.splice(enemies.indexOf(v), 1);
            }
            continue;
        }
        if (distance(v, task.car) > train_tug_reach) {
            task.hold = Math.max(0, task.hold - dt);
            continue;
        }
        if (!task.hold) {
            sfx('train_tug', 0.9, v);
        }
        task.hold += dt*stasis_scale(v);
        if (task.hold >= arcade_mode_pick(train_tug_times)) {
            train_tug_take(v, rake);
        }
    }
}

// A tug warps in, off to the side of the rails these wagons stand on, away from you
function train_tug_come(car)
{
    const side = car.a + Math.PI/2*((Math.random() < 0.5) ? 1 : -1);
    const spots = [side, side + Math.PI].map(vv => ({x: clamp(car.x + Math.cos(vv)*620, 60, world.w - 60), y: clamp(car.y + Math.sin(vv)*620, 60, world.h - 60)}));
    spots.sort((a, b) => distance(b, player) - distance(a, player));
    const v = arcade_squad_warp('chaser', spots[0].x, spots[0].y, 0);
    Object.assign(v, {r: 24, color: train_tug_art.color, armor: 0, shield: 0, max_shield: 0, speed: train_tug_pace, unarmed: true, arcade_scaled: true, task: {part: 'tug', car: null, hold: 0, idle: 0}});
    v.hp = v.max_hp = Math.max(1, Math.round(arcade_base_kit_damage()*train_tug_burn*arcade_mode().hull*arcade_card_k.raider_hull));
    train_teach('tug', 'A TUG COMES', 'IT TAKES YOUR WAGONS OFF THE RAILS · SHOOT IT DOWN');
}

// It jumps away with its wagon
function train_tug_take(v, rake)
{
    const s = train_run;
    const {car} = v.task;
    rake.cars.splice(rake.cars.indexOf(car), 1);
    rake.marks = new Map(s.tracks.map(vv => [vv, rake.cars.flatMap(vvv => rails_passes(vv, vvv, 56))]));
    if (!rake.cars.length) {
        s.rakes.splice(s.rakes.indexOf(rake), 1);
    }
    enemies.splice(enemies.indexOf(v), 1);
    s.lost++;
    s.escaped++;
    explode(car.x, car.y, 60, '#a8e4ff', 0, 'warp');
    explode(v.x, v.y, 30, '#a8e4ff', 0.05, 'warp');
    label(car.x, car.y - 30, 'TOWED AWAY', train_colors.tug);
    sfx('portal', 0.9, car);
}

// The fighters: from the wagon that sends them while it hangs on its train; where no train has one, in with the train and
// later out of nowhere. No more once the stage's are out, or that wagon is gone
function train_fighters_update(dt)
{
    const s = train_run;
    s.fighter_left -= dt;
    if ((s.fighter_left > 0) || (s.fighters <= 0) || s.over || (s.stage === train_stages && !boss_duel_live())) {
        return;
    }
    const alive = enemies.filter(v => (v.hp > 0) && !v.task && (v.type !== 'boss')).length;
    const wanted = arcade_mode_pick(train_fighters)[s.stage] + arcade_level();
    if (alive >= wanted) {
        return;
    }
    const senders = train_wagons('f').filter(v => distance(v, player) < 1500);
    if (!senders.length && s.trains.some(v => v.cars.some(vv => vv.kind === 'f'))) {
        return;
    }
    s.fighter_left = train_fighter_gap;
    const size = Math.min(s.fighters, Math.max(2, Math.min(4, wanted - alive)));
    s.fighters -= size;
    const from = senders[0] || ((s.t < 9) && s.trains[0]?.engine.came && s.trains[0].engine) || null;
    arcade_squad_spawn(size, from && {
        place: function (enemy, i) {
            const side = from.a + ((i % 2) ? 1 : -1)*Math.PI/2;
            const off = 90 + Math.floor(i/2)*56;
            enemy.x = clamp(from.x + Math.cos(side)*off, 40, world.w - 40);
            enemy.y = clamp(from.y + Math.sin(side)*off, 40, world.h - 40);
            enemy.angle = side;
            explode(enemy.x, enemy.y, 26, '#a8e4ff', i*0.05, 'warp');
        },
    });
    if (senders.length) {
        sfx('train_couple', 0.7, from);
    }
}

// The switches: fly through one and it is thrown for a while; the train that comes over it then changes to the other ring.
// One at a time: with both thrown the trains would change places and never meet
function train_switches_update(dt)
{
    const s = train_run;
    for (const v of s.switches) {
        v.thrown = Math.max(0, v.thrown - dt);
        const near = distance(v, player) < train_switch_reach;
        if (near && !v.near && !s.over && train_switch_train(v)) {
            for (const vv of s.switches) {
                vv.thrown = (vv === v) ? train_switch_time : 0;
            }
            ring(v.x, v.y, train_colors.switch, 150, 0.45);
            sfx('train_switch', 1, v);
            const due = train_switch_due(v);
            show_answer('SWITCH THROWN', (due < train_switch_time) ? `THE TRAIN IS THERE IN ${Math.ceil(due)} S` : `IT HOLDS ${train_switch_time} S · THE TRAIN IS ${Math.ceil(due)} S OFF: COME BACK FOR IT`, 2.5);
        }
        v.near = near;
    }
}

// The train a switch would send at another: the next one there on its ring; null with none, or none to meet on the other
function train_switch_train(v)
{
    const {trains} = train_run;
    const here = trains.filter(vv => (vv.track === v.track) && (vv.way === v.way) && (vv.out === Infinity) && (vv.wait < Infinity));
    here.sort((a, b) => train_switch_far(v, a) - train_switch_far(v, b));
    return (here.length && trains.some(vv => (vv.track === v.to) && (vv.out === Infinity) && (vv.wait < Infinity))) ? here[0] : null;
}

// Where two trains on one ring will meet head on, and in how long (t, s); null when none are to
function train_meeting()
{
    const running = train_run.trains.filter(v => (v.out === Infinity) && (v.wait <= 0));
    for (const a of running) {
        const b = running.find(v => (v !== a) && (v.track === a.track) && (v.way !== a.way));
        if (b) {
            const pace = Math.max(60, a.speed) + Math.max(60, b.speed);
            const t = rails_wrap(a.track, (b.s - a.s)*a.way)/pace;
            return {...rails_at(a.track, a.s + a.way*Math.max(60, a.speed)*t), t};
        }
    }
    return null;
}

// How long until this train is at the switch (s)
function train_switch_far(v, train)
{
    return Math.max(0, train.wait) + train.stall + rails_wrap(v.track, (v.s - train.s)*v.way)/Math.max(60, train_pace(train));
}

// How long until the switch sends a train at another (s)
function train_switch_due(v)
{
    const train = train_switch_train(v);
    return train ? train_switch_far(v, train) : Infinity;
}

// A train took a switch
function train_switched(train, points)
{
    sfx('train_horn', 1, train_call(train.engine), undefined, 1.06);
    ring(points.x, points.y, train_colors.switch, 220, 0.6);
    show_toast('ON THE WRONG TRACK', train_run.trains.some(v => (v !== train) && (v.track === points.to)) ? 'IT RUNS AT THE OTHER TRAIN' : 'IT RUNS ROUND THE OTHER RING NOW', 3, 'income');
}

// What the world says once, as it first matters: one in place of the other
function train_teach(key, title, line)
{
    const {taught} = train_run;
    if (!taught.has(key)) {
        taught.add(key);
        show_answer(title, line, 4);
    }
}

function train_teach_update()
{
    const s = train_run;
    if ((s.stage === 1) && !s.total && s.trains.some(v => v.cars.some(vv => vv.came && (distance(vv, player) < 700)))) {
        train_teach('shoot', 'SHOOT A WAGON', 'ALL THAT HANGS BEHIND IT COMES LOOSE');
    }
    if (s.rakes.some(v => v.due < 4.5)) {
        train_teach('due', 'HERE IT COMES', 'GET OFF THE RAILS AND WATCH');
    }
    // (its hint of the run's first crowd is said here: arcade_update)
    if ((push_ring.charges > 0) && s.taught.has('first') && s.rakes.some(v => v.marks && (v.due > 6) && (distance(v.cars[0], player) < push_ring_reach))) {
        arcade.push_hint = true;
        train_teach('push', touch_screen.matches ? 'PUSH LOOSE WAGONS TOGETHER' : 'V PUSHES LOOSE WAGONS TOGETHER', 'THE PUSH WAVE ROLLS THEM ALONG THE RAILS · ONE CRASH TAKES THEM ALL');
    }
}

// The trains that are done with go, and the stage with the last of them: an engine with nothing left behind it and nothing
// on the rails before it blows up; one that left is forgotten once it is all through its gate
function train_stage_update(dt)
{
    const s = train_run;
    if (s.over) {
        s.over += dt;
        return;
    }
    for (const train of s.trains.slice()) {
        if (train.boss) {
            if (train.boss.hp <= 0) {
                train_boss_down(train);
            }
        }
        else if (train.engine.gone && !train.cars.length) {
            s.trains.splice(s.trains.indexOf(train), 1);
        }
        else if (!train.cars.length && !s.rakes.length && !s.wrecks.length && (train.out === Infinity) && (train.wait <= 0)) {
            train_engine_down(train);
        }
    }
    const done = (s.stage < train_stages) ? !s.trains.length : (boss_defeated && !s.trains.length);
    if (done && !s.rakes.length && !s.wrecks.length) {
        train_stage_over();
    }
}

// The last wagon's blast takes the engine too
function train_engine_down(train)
{
    const s = train_run;
    const {engine} = train;
    s.trains.splice(s.trains.indexOf(train), 1);
    train_body_off(engine);
    train_wreck(engine, 0.12, null, train.speed);
    explode(engine.x, engine.y, 120, train_colors.hot, 0.2, 'blast', 18, 0.35);
    sfx('train_crash', 0.9, train_call(engine), undefined, 0.8);
}

// Nothing of the stage's trains is left on the rails: what is still in the air is gone, the salvage comes to you
function train_stage_over()
{
    const s = train_run;
    s.over = 0.001;
    hostile = [];
    if (s.stage === train_stages) {
        return;
    }
    if (s.stage === train_stages - 1) {
        // a repair kit from the wreck for the last of them
        drop_pickup(player.x + 90, player.y, 'medkit');
    }
    const title = s.lost ? `${s.wrecked} OF ${s.wagons} WAGONS WRECKED` : `ALL ${s.wagons} WAGONS WRECKED`;
    show_toast(title, s.lost ? `${s.lost} GOT AWAY · THEY COME BACK WITH THE CRESCENT` : 'NONE GOT AWAY', 3.5, s.lost ? 'danger' : 'income');
    sfx('upgrade');
}

// Whether the stage is over (arcade_update): its trains gone, and the breather after it
function train_wave_over()
{
    return train_run.over > train_breather;
}

// Whether the salvage comes to you from anywhere: after a stage (update_pickups)
function train_draws_in()
{
    return train_run.over > 0.5;
}

// Whether the streak waits: while a train is on its way to wagons that stand (streak_held)
function train_held()
{
    return train_run.rakes.length + train_run.wrecks.length > 0;
}

// Whether a crash says its own count, so the chain's is not shown (pulse_chain_update)
function train_counts()
{
    return train_run.crashes.length > 0;
}

// A raider that warps in needs no more (arcade_squad_warp); the flagship comes as the engine of the last train, the wagons
// that got away hung on it as guns
function train_fit(v)
{
    const s = train_run;
    if (v.type !== 'boss') {
        return;
    }
    const more = 'g'.repeat(Math.min(train_boss_more, Math.ceil(s.escaped/3)));
    const train = train_new(s.tracks[0], s.way, train_strings[train_stages][0][0] + more, 0.4);
    train.boss = v;
    train.engine.body = v;
    train.engine.came = true;
    s.trains.push(train);
    s.wagons = train.cars.length;
    Object.assign(v, {x: train.gate.x, y: train.gate.y, angle: train.gate.a});
    explode(v.x, v.y, 120, '#a8e4ff', 0, 'warp');
}

// How a part of a train steers (arcade_role_steer): a wagon not at all, its train has it; a tug to the side of its wagon,
// and holds there
function train_steer(v, move, d)
{
    const {task} = v;
    if (task.part !== 'tug') {
        v.angle = task.car.a;
        return 0;
    }
    if (!task.car) {
        v.angle = Math.atan2(v.y - player.y, v.x - player.x);
        return 0.6;
    }
    const {car} = task;
    const side = ((v.x - car.x)*-Math.sin(car.a) + (v.y - car.y)*Math.cos(car.a) < 0) ? -1 : 1;
    const x = car.x - Math.sin(car.a)*side*66;
    const y = car.y + Math.cos(car.a)*side*66;
    const far = Math.hypot(x - v.x, y - v.y);
    if (far < 10) {
        v.angle = Math.atan2(car.y - v.y, car.x - v.x);
        return 0;
    }
    v.angle = Math.atan2(y - v.y, x - v.x);
    return Math.min(1, far/70);
}

// What the guns aim at here (update): the nearest they can hurt, but they keep to what they have begun on until something
// is twice as near; a tug counts as nearer than it is, a plated wagon as farther; the wagon you point at before all; null
// when there is nothing
function train_target()
{
    const s = train_run;
    const pointed = pointer.active && (time - pointer.last < 2) && !mouse_drive.active && !mouse_drive.following;
    let out = null;
    let near = Infinity;
    for (const v of enemies) {
        const part = v.task?.part;
        if ((v.hp <= 0) || (part === 'engine') || !in_view(v, 30) || ((v.type === 'boss') && !(boss_states.get(v)?.exposed > 0)) || ((part === 'wagon') && train_dome_over(v))) {
            continue;
        }
        const far = distance(v, player);
        if (pointed && (part === 'wagon') && (far < gun_reach()) && (distance(pointer, v) < v.r*1.3)) {
            s.aim = v;
            return v;
        }
        const counts = far*((v === s.aim) ? 0.5 : (part === 'tug') ? 0.6 : 1)*(v.task?.car?.plated ? train_plated.far : 1);
        if (counts < near) {
            near = counts;
            out = v;
        }
    }
    s.aim = out;
    return out;
}

// The raider the brackets and the card name (hud_threat): what the guns keep to, else the nearest near you that is no part
// of a train
function train_threat()
{
    const {aim} = train_run;
    if (aim && (aim.hp > 0) && (distance(aim, player) < 900)) {
        return aim;
    }
    let out = null;
    for (const v of enemies) {
        if ((v.hp > 0) && !v.task?.quiet && (distance(v, player) < (out ? distance(out, player) : 900))) {
            out = v;
        }
    }
    return out;
}

// A part's drawing by its name and length, for the pieces it breaks into (enemy_sprite)
function train_art(v)
{
    return train_drawn((v.task.part === 'tug') ? train_tug_art : train_kinds[v.task.car.kind]);
}

// The same for one of train_kinds, or the tug's: made once and kept, for it is asked for every frame
function train_drawn(kind)
{
    kind.drawn = kind.drawn || {name: `worlds/haven/${kind.art}`, length: kind.size*sprite_span/256};
    return kind.drawn;
}

// How many wagons hang behind this one: what breaking it cuts loose
function train_behind(v)
{
    const {task} = v;
    if (task?.part !== 'wagon') {
        return 0;
    }
    const {cars} = task.train;
    const i = cars.indexOf(task.car);
    return cars.length - 1 - i - (((task.car.kind === 't') && (i < cars.length - 1)) ? 1 : 0);
}

// Whether a hit of yours does nothing (damage_enemy; hit_with_weapon, with the shot): the engine's plates turn all of them
function train_stops(v, shot = null)
{
    if (v.task?.part !== 'engine') {
        return false;
    }
    if (shot) {
        explode(shot.x, shot.y, 8, train_colors.core, 0, 'spark');
        train_teach('engine', 'NO GUN BREAKS THE ENGINE', 'SHOOT ITS WAGONS · IT RUNS INTO THEM');
    }
    return true;
}

// A ring of yours over a part of a train (pulse_hit), and the share of its damage that is done: an EMP takes a dome down and
// a gun out, and breaks nothing; the pulse does half to a wagon
function train_wave(v, kind)
{
    const {task} = v;
    if (!task || (task.part === 'tug')) {
        return 1;
    }
    if (kind === 'emp') {
        task.car.off_line = train_emp_off;
    }
    return (kind === 'pulse') ? 0.5 : 0;
}

// What running into a part of a train takes of your hull (update)
function train_ram(v)
{
    const [wagon, engine, more] = train_rams;
    return v.task && (v.task.part !== 'tug') ? ((v.task.part === 'engine') ? engine : wagon) + more*arcade_level() : null;
}

// Its name on its plate (target_plate_name): what it is, and what comes loose with it
function train_plate(v)
{
    const {task} = v;
    if (!task) {
        return null;
    }
    if (task.part === 'tug') {
        return 'TUG';
    }
    if (task.part === 'engine') {
        return 'ENGINE';
    }
    const n = train_behind(v);
    const name = `${task.car.plated ? 'PLATED ' : ''}${train_kinds[task.car.kind].name}`;
    return n ? `${name} · ${n} BEHIND IT` : name;
}

// How far the stage has come, 0 to 1 (the HUD's bar)
function train_share()
{
    const s = train_run;
    return s.wagons ? Math.min(1, (s.wrecked + s.lost)/s.wagons) : 0;
}

// What the card says: the stage's count, and the next thing to do
function train_card()
{
    const s = train_run;
    if (!s.stage) {
        return null;
    }
    if (s.over || (boss_defeated && (s.stage === train_stages))) {
        return {title: 'The line is clear', target: null, eta: 'salvage comes in'};
    }
    // the flagship's stage has its duel's own card
    if (s.stage === train_stages) {
        return boss_duel_card() || {title: 'The Crescent is coming', target: null, eta: ''};
    }
    return train_next();
}

// The next thing to do, its short text short enough for one line of the card: a tug at work; two trains about to meet;
// loose wagons to guard while a train is on its way to them, and to stand clear of as it comes; a switch to throw in
// time; else a wagon to shoot, one with most of the train behind it
function train_next()
{
    const s = train_run;
    const tugs = enemies.filter(v => (v.hp > 0) && (v.task?.part === 'tug') && v.task.car);
    tugs.sort((a, b) => b.task.hold - a.task.hold);
    if (tugs.length && ((tugs[0].task.hold > 0) || (distance(tugs[0], player) < 900))) {
        const left = Math.max(0, arcade_mode_pick(train_tug_times) - tugs[0].task.hold);
        return {title: 'Shoot the tug', target: tugs[0], eta: tugs[0].task.hold ? `gone in ${left.toFixed(1)} s` : 'tug'};
    }
    const meeting = train_meeting();
    if (meeting) {
        return {title: 'Stand clear', target: meeting, eta: `crash in ${Math.ceil(meeting.t)} s`};
    }
    const cars = s.trains.reduce((sum, v) => sum + v.cars.length, 0);
    const rake = s.rakes.slice().sort((a, b) => a.due - b.due)[0];
    if (rake && (!s.best || !cars || (rake.due < 12))) {
        return {title: (rake.due < 4) ? 'Stand clear' : 'Guard the loose wagons', target: rake.cars[Math.floor(rake.cars.length/2)], eta: (rake.due < Infinity) ? `train in ${Math.ceil(rake.due)} s` : `${rake.cars.length} loose`};
    }
    const points = train_points();
    if (points) {
        return {title: points.thrown ? 'The switch is thrown' : 'Throw the switch', target: points, eta: `train in ${Math.ceil(train_switch_due(points))} s`};
    }
    const best = train_best();
    if (best) {
        const dome = train_dome_over(best);
        return {title: dome ? 'Fly in under the dome' : 'Shoot a wagon', target: dome ? train_ahead(dome) : best, eta: `${s.wrecked}/${s.wagons} down`};
    }
    const waiting = s.trains.find(v => v.cars.length);
    return {title: 'Shoot a wagon', target: waiting ? waiting.gate : null, eta: 'on its way'};
}

// Where you meet a wagon that runs: the first place on its way that you reach before it does. A chase from behind gains
// little on a light train, across its ring you are there first
function train_ahead(car)
{
    const train = train_run.trains.find(v => v.cars.includes(car));
    if (!train) {
        return car;
    }
    const out = {x: car.x, y: car.y};
    for (let t = 0.4; t < 12; t += 0.4) {
        rails_at(train.track, rails_wrap(train.track, train.s + train.way*(train.speed*t - car.off)), out);
        if (distance(out, player) < 240*t) {
            break;
        }
    }
    return out;
}

// The switch that matters now: the one that is thrown for a train on its way, else the nearest you can be at in time;
// null when there is none
function train_points()
{
    const {switches} = train_run;
    const thrown = switches.find(v => v.thrown);
    if (thrown) {
        return (train_switch_due(thrown) < thrown.thrown) ? thrown : null;
    }
    const open = switches.filter(v => (train_switch_due(v) < train_switch_time - 1) && (distance(v, player)/260 < train_switch_due(v)));
    return open.sort((a, b) => distance(a, player) - distance(b, player))[0] || null;
}

// The wagon to shoot: of the nearest train the first behind the plated ones, or the next back that no dome covers
function train_best()
{
    const trains = train_run.trains.filter(v => v.cars.some(vv => vv.body) && (v.out === Infinity));
    trains.sort((a, b) => distance(a.engine, player) - distance(b.engine, player));
    for (const {cars} of trains) {
        const plain = cars.findIndex(v => !v.plated);
        const from = (plain < 0) ? cars.length : plain;
        const order = [...cars.slice(from), ...cars.slice(0, from).reverse()].filter(v => v.body);
        const free = order.find(v => !train_dome_over(v)) || order[0];
        if (free) {
            return free;
        }
    }
    return null;
}

function train_banner()
{
    return (arcade.task_kept?.stage > 1) ? false : {title: 'Chase the great train', line: 'Shoot a wagon · all behind it comes loose · the train comes round into it'};
}

function train_marks(add)
{
    const s = train_run;
    for (const train of s.trains) {
        if (train.engine.came && !train.engine.gone && !train.boss) {
            add('danger', train.engine, 'transport', train_colors.mark, 'THE TRAIN', {angle: train.engine.a + Math.PI/2});
        }
    }
    for (const rake of s.rakes) {
        add('danger', rake.cars[Math.floor(rake.cars.length/2)], 'objective', train_colors.loose, 'LOOSE', {small: true});
    }
    for (const v of s.switches) {
        add('danger', v, 'waypoint', train_colors.switch, 'SWITCH', {small: true});
    }
}

// What the world pays as it is cleared, in score, and its words for the cleared screen
function train_cleared()
{
    const s = train_run;
    const points = s.total*train_points_end;
    return {points, line: `${s.total} wagons wrecked, ${s.best} at once${points ? ` +${ui_number(points)}` : ''}`};
}

// The world's third mark for its rank: a crash larger than one train gives, of two head on or of wagons pushed together
function train_rank_mark()
{
    const {best: most} = train_run;
    const aim = 12 + arcade_level()*2;
    return {label: 'Most in one crash', value: most, ok: most >= aim, aim: `aim ${aim} or more`};
}

// The Crescent runs into its own wagons: a share of its hull, the more the more there were, and it stands open
function train_boss_struck(train, n)
{
    const v = train.boss;
    const s = boss_states.get(v);
    const [least, more, most] = train_boss_share;
    train_run.striking = true;
    damage_enemy(v, arcade_flagship_whole(v)*Math.min(most, least + n*more)/Math.max(0.1, 1 - (v.armor || 0)));
    train_run.striking = false;
    if (s && (v.hp > 0)) {
        boss_expose(v, s, train_boss_open);
        shake = Math.max(shake, 16);
    }
}

// The Crescent is down: what it pulled goes with it, and what stands on the rails
function train_boss_down(train)
{
    const s = train_run;
    const cars = [...train.cars, ...s.rakes.flatMap(v => v.cars)].filter(v => v.came);
    s.trains.splice(s.trains.indexOf(train), 1);
    s.rakes = [];
    for (let i = 0; i < cars.length; ++i) {
        if (cars[i].body) {
            train_body_off(cars[i]);
        }
        train_wreck(cars[i], 0.5 + i*train_blow_gap, null, 60);
    }
    train_count(cars.length);
}

// The Crescent's fight here (boss_duels.js's kinds): it runs on the rails as its train's engine (train_place has it), fires
// as it goes, and couples new wagons once it has one left or none. No gun hurts it until it has run into its own wagons
boss_duel_kinds.train = {
    start: function (v, s, d) {
        d.train = train_run.trains.find(vv => vv.boss === v) || null;
        d.bare = 0;
        d.kit = true;
    },
    frame: function (v, s, d, dt) {
        const {train} = d;
        v.portal_cd = 1;
        if (s.exposed > 0) {
            s.attack = null;
            s.gap = Math.max(s.gap, 1.2);
        }
        // half way through, a repair kit breaks out of it
        if (d.kit && (s.phase > 1)) {
            d.kit = false;
            drop_pickup(v.x, v.y, 'medkit');
        }
        if (!train || (train.cars.length > 1) || train_run.rakes.length || train_run.wrecks.length || (s.exposed > 0)) {
            d.bare = 0;
            return;
        }
        d.bare += dt;
        if (d.bare > 1.4) {
            d.bare = 0;
            const string = train_boss_strings[(s.phase > 1) ? 1 : 0];
            train_couple(train, string, 0.22);
            train_run.wagons += string.length;
            show_toast('IT COUPLES NEW WAGONS', 'CUT THEM LOOSE · AS CLOSE TO IT AS YOU CAN', 3, 'danger');
        }
    },
    move: function (v, s, d) {
        if (d.train) {
            v.angle = d.train.engine.a;
        }
        return true;
    },
    // (a crash's own share of its hull comes past this: train_boss_struck)
    factor: function (v, s) {
        return train_run.striking ? 1 : (s.exposed > 0) ? boss_exposed_factor : 0;
    },
    open: function (v, s) {
        return s.exposed > 0;
    },
    draw: train_boss_draw,
    over: train_boss_over,
    card: function (v, s) {
        if (s.exposed > 0) {
            return {title: 'Fire: it stands open', line: 'It runs on again soon', target: v, eta: `open ${s.exposed.toFixed(1)} s`};
        }
        const next = train_next();
        return {...next, target: next.target || v, eta: next.eta || 'coupling up', line: 'No gun opens it, its own wagons do', marked: !!next.target};
    },
    // (flown by train_pilot.js)
    pilot: function () {
        return null;
    },
};
