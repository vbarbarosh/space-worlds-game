// Ion Reach's task in the arcade's Free kind: catch them in lightning (each world gets a task of its own:
// arcade_tasks). Nova Forge is a way out, with your guns and your speed; here you stay, and your guns are no use: the
// raiders wear storm shields that stop every shot, blast and pulse. Only lightning goes through them, and you make it.
//
// Thirteen pylons stand in three rows. Fly through one and its live wire holds on to you; fly through the next and the
// wire is tied there, a link of lightning between the two, and goes on with you. Come back to a pylon of the chain and
// the loop closes: all inside it burns at once, and its pylons rest before they can be used again. So each loop is a
// choice: close it now on the few inside, or go round one pylon more with the crowd at your heels.
//   the wire     what it crosses stands still for a moment, and shots that meet it burn; stretched too far it snaps,
//                and the chain is lost
//   the crowd    comes straight at you, slower than you fly: fly round it and it gathers inside your turn
//   your guns    push the nearest one off, no more; the pulse holds them still, the EMP takes their shields down for a
//                while, and the push wave throws them where you want them
// Each stage is a wave of the arcade: so many raiders caught in loops, and then the whole web of pylons discharges at
// once, and clears the field. Each brings one thing of its own:
//   1  first light      the seven pylons in the middle, a small crowd
//   2  the swarm        the other six wake; twice the crowd, and gunners in it
//   3  the overcharge   the storm strikes a pylon and leaves it gold: a loop with a gold pylon strikes far outside
//                       itself too; tanks, which take two loops, or a gold one
//   4  the cutters      raiders with no shield that fly through your links and cut them: your guns' work
//   5  the Storm Wheel  the flagship: only a loop closed round it opens it to your guns
//
// A death costs a life, as anywhere, and starts again from the stage it came in. Its drawing is
// arcade_circuit_draw.js.

// The circuit as it runs: stage (1 to 5; 0 before the world begins) and from (the stage it begins at), t (s since the
// world began), the pylons, the web's edges (links: pairs of pylons beside each other) and its triangles (cells: three
// pylons and their middle), the chain (the pylons tied, in order; the wire runs from the last to you) and how far the
// wire is stretched (strain, 0 to 1), the loops that struck (strikes) and the stage's last discharge (web), as they
// burn and are drawn; caught (raiders caught in loops this stage), total and best (in all, and the most in one loop),
// loops closed; quiet (s with no raiders still to come), the clocks of what comes, bolt (the pylon the storm is about
// to strike, and for how long it has told) and struck (the last one it struck, as drawn), striking (lightning is what
// hurts right now), lesson (how much of the wire you have been shown), snapped (the last wire or link that broke, as
// drawn)
const circuit_run = {
    stage: 0,
    from: 1,
    t: 0,
    pylons: [],
    links: [],
    cells: [],
    chain: [],
    strain: 0,
    strikes: [],
    web: null,
    caught: 0,
    total: 0,
    best: 0,
    loops: 0,
    quiet: 0,
    spawn_left: 0,
    gunner_left: 0,
    tank_left: 0,
    cutter_left: 0,
    gold_left: 0,
    bolt: null,
    struck: null,
    striking: false,
    lesson: 0,
    snapped: null,
};
// the world that has it, and its shape in place of arcade_shapes' (m; its lane on a Scroll run keeps its own): the
// depot at the west end, the pylons east of it
const circuit_world = 3;
const circuit_shape = {scroll: 18000, extent: [4600, 2800], station: [0.11, 0.5], fields: 'ring', crossings: []};
const circuit_middle = {x: 2900, y: 1400};
const circuit_start = {x: 1500, y: 1400};
const circuit_stages = 5;
const circuit_stage_names = ['', 'First light', 'The swarm', 'The overcharge', 'The cutters', 'The Storm Wheel'];
const circuit_stage_news = [
    null,
    null,
    ['THE SWARM', 'SIX MORE PYLONS WAKE · A WIDER LOOP HOLDS MORE'],
    ['OVERCHARGE', 'A LOOP WITH A GOLD PYLON STRIKES FAR OUTSIDE ITSELF'],
    ['CUTTERS', 'THEY CUT YOUR LINKS · NO SHIELDS: YOUR GUNS WORK ON THEM'],
    null,
];
// The web: rows of four, five and four pylons, each circuit_step from those beside it (shaken a little by the run's
// dice): fourteen triangles, each about 6 s to fly round, on a board of 2160 by 935 m
const circuit_rows = [4, 5, 4];
const circuit_step = 540;
const circuit_shaken = 34;
// You take or tie a wire within this of a pylon (m), and it snaps past this length
const circuit_touch = 95;
const circuit_wire_most = 1150;
// The pylons of a loop that struck rest this long (s)
const circuit_rest = 5;
// A loop strikes what is inside it and this far either side of its links (m); with a gold pylon in it, this far
const circuit_side = 70;
const circuit_gold_side = 380;
// The wire and the links hold what they cross for a moment (s), and let it be for a while after; half the wire's
// width as it meets a hull or a shot (m)
const circuit_hold = 0.9;
const circuit_hold_again = 1.9;
const circuit_line_half = 9;
// a loop's raiders burn one after another, the nearest to you first, this far apart (s), all within this
const circuit_burn_gap = 0.055;
const circuit_burn_most = 0.8;
// The raiders to catch in each stage, and how many are about at once, by mode: the crowd (as the stage begins and
// circuit_grow s into it), the gunners and the tanks. All as in the run's first world: each step after it the crowd is
// larger by circuit_more and this share more are to be caught, for the ship grows too. Of the gunners one at most in
// the first world, and one more from the fourth on
const circuit_quotas = {chill: [0, 8, 18, 20, 22, 0], normal: [0, 10, 24, 26, 28, 0], overload: [0, 11, 26, 28, 30, 0]};
const circuit_crowds = {
    chill: [0, [6, 7], [8, 11], [8, 11], [8, 12], [5, 7]],
    normal: [0, [7, 9], [9, 14], [9, 14], [10, 15], [6, 8]],
    overload: [0, [7, 9], [10, 14], [10, 14], [11, 15], [5, 7]],
};
const circuit_grow = 30;
const circuit_more = {chill: 0.6, normal: 0.9, overload: 1.4};
const circuit_quota_more = 0.045;
const circuit_gunners = {chill: [0, 0, 1, 1, 1, 0], normal: [0, 0, 1, 1, 2, 1], overload: [0, 0, 1, 2, 2, 1]};
const circuit_tanks = {chill: [0, 0, 0, 1, 1, 0], normal: [0, 0, 0, 1, 1, 0], overload: [0, 0, 0, 1, 1, 0]};
// the cutters: how many at once, how fast they fly and cut (m/s), from how far off a link they start (m), how long they
// tell it (s) and rest after
const circuit_cutters = {chill: [0, 0, 0, 0, 1, 0], normal: [0, 0, 0, 0, 2, 0], overload: [0, 0, 0, 0, 3, 1]};
const circuit_cutter_paces = {chill: 150, normal: 185, overload: 205};
const circuit_cutter_cut = 640;
const circuit_cutter_off = 240;
const circuit_cutter_tell = 0.8;
const circuit_cutter_time = 0.8;
const circuit_cutter_rest = 2.6;
// The storm strikes a pylon this long apart (s, by stage, 0 for never), told this long; it stays gold for a while.
// What stands this near it as it strikes (m) is struck too, you for this much, the shield first
const circuit_gold_gaps = [0, 0, 0, 6, 11, 9];
const circuit_gold_tell = 1.6;
const circuit_gold_time = 11;
const circuit_bolt_reach = 140;
const circuit_bolt_hit = 18;
// raiders of the crowd keep this far from each other (m)
const circuit_apart = 74;
// they come this many at once, this far from you (m), this long apart (s)
const circuit_squad = 5;
const circuit_far = [620, 760];
const circuit_squad_gap = 2.4;
// a raider of the crowd flies this fast (m/s): at the run's first step, and more a step
const circuit_paces = {chill: [105, 5], normal: [128, 9], overload: [136, 9]};
// a shot of yours pushes a storm shield by this share of its damage (m/s), up to this speed
const circuit_push = 1;
const circuit_push_most = 95;
// what a loop takes of a tank's hull; its shield is down this long after (s)
const circuit_tank_share = 0.55;
const circuit_shield_down = 6;
// how far each pylon tied sounds above the first (semitones)
const circuit_tie_notes = [0, 3, 5, 7, 10, 12];
// the EMP takes the storm shields in its ring down for this long, and the pulse holds them still for this long (s)
const circuit_emp_down = 7;
const circuit_pulse_hold = 1.6;
// one of the crowd takes this much of your hull as it runs into you, and so much more a step of the run: less than
// elsewhere at first, for there are many
const circuit_rams = {chill: [8, 1], normal: [11, 2.5], overload: [12, 2.5]};
// The stage's last discharge: its front runs out from you this fast (m/s), for this long (s); then this long with no
// new raiders
const circuit_web_speed = 2200;
const circuit_web_time = 1.5;
const circuit_breather = 3.5;
// the score of a loop: this much a raider for each raider past the second in it; the world's end pays a raider caught
const circuit_loop_points = 60;
const circuit_points_end = 40;
// and its pay in salvage: this much for each raider in it times how many there are, so the world pays as well a minute
// as those with waves, and best to who dares a large loop
const circuit_loop_pay = 0.3;
// The Storm Wheel rolls from one triangle of the web to the next, this fast (m/s), and stays in each this long (s), by
// mode and by its half; it shows its way this long before it goes (s). A loop closed round it takes this
// share of its hull, twice that with a gold pylon in it, and opens it for this long (s)
const circuit_wheel_pace = 125;
const circuit_wheel_stay = {chill: [6.5, 5], normal: [5.6, 4.2], overload: [5.2, 3.8]};
const circuit_wheel_tell = 1.6;
// how long it waits between volleys, and between the shots of its gun (s)
const circuit_wheel_gaps = {chill: [2.6, 2.2], normal: [2.6, 2.2], overload: [3.8, 3]};
const circuit_wheel_share = 0.2;
const circuit_wheel_open = 6;

// The view shows this far above and below you (m), so that a loop fits the screen, and is no closer than this
// (arcade_view_begin)
const circuit_view = [560, 0.85];

const circuit_colors = {wire: '#8d9cff', core: '#e8edff', near: '#6cf8ec', gold: '#ffd27a', amber: '#ff9a1f', storm: '#ff8fe0', strain: '#ff7a5c'};

arcade_tasks[circuit_world] = {
    wave_start: circuit_wave_start,
    update: circuit_update,
    // the crowd comes by its own clock (circuit_crowd_update), not by the director's squadrons
    source: circuit_no_squadron,
    crest_due: circuit_no_crest,
    share: circuit_share,
    card: circuit_card,
    banner: circuit_banner,
    about: {title: 'Catch them in lightning', line: 'Their shields stop every gun. Fly pylon to pylon with a live wire behind you, and close the loop round them.'},
    rules: circuit_rules,
    marks: circuit_marks,
    cleared: circuit_cleared,
    mark: circuit_rank_mark,
    // what a world of another shape says of itself (arcade_tasks)
    shape: circuit_shape,
    waves: circuit_stages,
    word: 'Stage',
    names: circuit_stage_names,
    again: 'from the stage you fell in',
    wave_over: circuit_wave_over,
    fit: circuit_fit,
    kept: circuit_kept,
    resume: circuit_resume,
    // it can begin a run, as Nova Forge can (arcade_route_firsts)
    steps: [0, 6],
    events: [],
    one_way: true,
    duel: {
        kind: 'circuit',
        line: 'NO GUN OPENS IT · CLOSE A LOOP ROUND IT, THEN FIRE',
        // a loop takes its share of any hull (circuit_wheel_share); this much of it leaves your guns, in the seconds it
        // stands open, a loop or two of the five
        hull: 16,
        escorts: [0, 0],
        cycles: [['volley'], ['volley', 'volley']],
        phase2: {title: 'THE WHEEL SPINS UP', line: 'IT ROLLS FASTER · LAY THE LOOP BEFORE IT COMES'},
        down: ['THE STORM WHEEL IS DOWN', 'THE STORM IS YOURS'],
    },
    // its raiders under their storm shields (arcade_tasks)
    steer: circuit_steer,
    target: circuit_target,
    stops: circuit_stops,
    wave: circuit_wave,
    holds: circuit_holds,
    ram: circuit_ram,
    draws_in: circuit_draws_in,
    held: circuit_loop_on,
    counts: circuit_strikes_on,
    push: 'THROW THEM WHERE YOU WANT THEM · THEN CLOSE THE LOOP',
    draw: {ground: circuit_render_ground, over: circuit_render_over, top: circuit_render_top, light: circuit_render_light, marks: circuit_render_marks, map: circuit_render_map},
    sound: circuit_sound_watch,
};

function circuit_no_squadron()
{
    return {size: 0};
}

function circuit_no_crest()
{
    return false;
}

function circuit_rules()
{
    return ['Shields stop your guns', 'Thirteen pylons', 'No depot'];
}

// Whether the circuit runs now: Ion Reach in a Free run
function circuit_on()
{
    return arcade_task() === arcade_tasks[circuit_world];
}

// A new world's map (generate_map): the pylons over it, or nothing outside Ion Reach's Free world. By the run's dice,
// so a web is the same again after a death and another in the next run
function circuit_generate()
{
    const s = circuit_run;
    Object.assign(s, {stage: 0, from: 1, t: 0, pylons: [], links: [], cells: [], chain: [], strikes: [], web: null, caught: 0, total: 0, best: 0, loops: 0, lesson: 0, snapped: null, bolt: null, struck: null});
    if (!circuit_on()) {
        return;
    }
    const random = visual_random_from_seed((arcade.seed % 1e6)*17 + 905);
    for (const [row, count] of circuit_rows.entries()) {
        for (let i = 0; i < count; ++i) {
            const x = (i - (count - 1)/2)*circuit_step;
            const y = (row - 1)*circuit_step*Math.sqrt(3)/2;
            s.pylons.push({
                x: circuit_middle.x + x + (random() - 0.5)*2*circuit_shaken,
                y: circuit_middle.y + y + (random() - 0.5)*2*circuit_shaken,
                r: 24,
                // the seven in the middle wake first
                inner: Math.hypot(x, y) < circuit_step*1.1,
                state: 'asleep',
                left: 0,
                gold: 0,
                at: -Infinity,
            });
        }
    }
    for (let i = 0; i < s.pylons.length; ++i) {
        for (let j = i + 1; j < s.pylons.length; ++j) {
            if (distance(s.pylons[i], s.pylons[j]) < circuit_step*1.25) {
                s.links.push([s.pylons[i], s.pylons[j]]);
            }
        }
    }
    for (const [a, b] of s.links) {
        for (const c of s.pylons.slice(s.pylons.indexOf(b) + 1)) {
            if (circuit_linked(a, c) && circuit_linked(b, c)) {
                s.cells.push({pylons: [a, b, c], x: (a.x + b.x + c.x)/3, y: (a.y + b.y + c.y)/3});
            }
        }
    }
    // nothing on the board but the pylons: the storms and the crossings of Ion Reach's other maps are not here, nor its
    // arc pylons (pylons_generate), and its rocks stand clear of them
    world_zones = [];
    portals = [];
    ore_nodes = ore_nodes.filter(v => !circuit_board(v, 240 + v.r) && (distance(v, circuit_start) > 420));
    mining_fields = mining_fields.filter(v => ore_nodes.some(vv => distance(v, vv) < v.r + 60));
    drifting_debris = [];
    pickups = [];
}

// Whether a point is on the board: the box round the pylons, `edge` m wider each way
function circuit_board(p, edge = 0)
{
    return (Math.abs(p.x - circuit_middle.x) < circuit_step*2 + edge) && (Math.abs(p.y - circuit_middle.y) < circuit_step*Math.sqrt(3)/2 + edge);
}

// Whether two pylons stand beside each other in the web
function circuit_linked(a, b)
{
    return circuit_run.links.some(v => v.includes(a) && v.includes(b));
}

// The stage an arcade run of this world begins at (arcade_update): the first, or the one a death or a save came in
// (circuit_kept)
function circuit_resume(kept)
{
    const s = circuit_run;
    const stage = Number.isInteger(kept?.stage) ? clamp(kept.stage, 1, circuit_stages) : 1;
    if (stage > 1) {
        s.total = Math.max(0, Math.round(kept.total) || 0);
        s.best = Math.max(0, Math.round(kept.best) || 0);
        // the world's numbers count from where it was first begun
        if (['score', 'kills', 'run_time'].every(v => Number.isFinite(kept.start?.[v]))) {
            Object.assign(arcade.world_start, {score: kept.start.score, kills: kept.start.kills, run_time: kept.start.run_time});
        }
    }
    s.from = stage;
    return stage;
}

// What a save or a retry keeps of the circuit (arcade_snapshot): the stage, what was caught before it, and the run's
// numbers as the world began
function circuit_kept()
{
    const s = circuit_run;
    const {score: score0 = 0, kills: kills0 = 0, run_time: run_time0 = 0} = arcade.world_start || {};
    // (the stage begins again, so what was caught in it does not count)
    return {stage: s.stage || s.from, total: s.total - s.caught, best: s.best, start: {score: score0, kills: kills0, run_time: run_time0}};
}

// A stage begins (arcade_wave_start): the one before it done, or started at (the world's first, a retry's, the dev
// page's &wave=n): then you are set down west of the pylons
function circuit_wave_start(n)
{
    const s = circuit_run;
    const through = (n > 1) && (s.stage === n - 1);
    s.stage = n;
    s.caught = 0;
    s.web = null;
    s.spawn_left = 0;
    s.gunner_left = 4;
    s.tank_left = 6;
    s.cutter_left = 3;
    s.gold_left = 3;
    s.bolt = null;
    spawn_left = 0;
    if (!through) {
        Object.assign(s, {t: 0, chain: [], strikes: [], snapped: null, struck: null, lesson: (n > 1) ? 9 : 0});
        Object.assign(player, {x: circuit_start.x, y: circuit_start.y, vx: 0, vy: 0, angle: 0});
        arcade_view_begin(...circuit_view);
        update_camera(0, true);
    }
    let woke = false;
    for (const v of s.pylons) {
        if ((v.state === 'asleep') && (v.inner || (n > 1))) {
            v.state = 'ready';
            v.at = s.t;
            woke = true;
        }
    }
    if (woke) {
        sfx('relay_lit', 0.8);
    }
    s.quiet = through ? 1 : 1.2;
    if (circuit_stage_news[n]) {
        show_toast(...circuit_stage_news[n], 4, 'danger');
    }
    if (through) {
        // a death from here on starts again at this stage
        arcade.world_start.snapshot = arcade_snapshot();
    }
}

// The raiders to catch in this stage: none with the flagship
function circuit_quota()
{
    const quota = arcade_mode_pick(circuit_quotas)[circuit_run.stage];
    return quota && Math.round(quota*(1 + circuit_quota_more*arcade_level()));
}

// Each frame of the world after its first (arcade_update)
function circuit_update(dt)
{
    const s = circuit_run;
    if (!s.stage) {
        return;
    }
    s.t += dt;
    for (const v of s.pylons) {
        v.left = Math.max(0, v.left - dt);
        v.gold = Math.max(0, v.gold - dt);
        if ((v.state === 'rest') && !v.left) {
            v.state = 'ready';
            v.at = s.t;
        }
    }
    for (const v of enemies) {
        if (v.storm) {
            v.storm.held = Math.max(0, v.storm.held - dt);
            v.storm.safe = Math.max(0, v.storm.safe - dt);
            v.storm.down = Math.max(0, v.storm.down - dt);
        }
    }
    circuit_gold_update(dt);
    circuit_wire_update();
    circuit_cutters_update(dt);
    circuit_strikes_update(dt);
    circuit_web_update(dt);
    circuit_crowd_update(dt);
    circuit_spread();
}

// The wire: a pylon you fly through takes it, one of the chain closes the loop; stretched too far it snaps. What it or
// a link crosses is held for a moment, a shot burnt
function circuit_wire_update()
{
    const s = circuit_run;
    const near = s.pylons.find(v => distance(v, player) < circuit_touch + player.r);
    if (near && !s.web) {
        circuit_reach(near);
    }
    s.strain = s.chain.length ? distance(s.chain[s.chain.length - 1], player)/circuit_wire_most : 0;
    if (s.strain > 1) {
        circuit_snap();
    }
    const lines = circuit_lines();
    if (!lines.length) {
        return;
    }
    for (const v of enemies) {
        if (v.storm && (v.hp > 0) && !v.storm.safe && (v.type !== 'boss') && circuit_crossed(v, v.r, lines)) {
            v.storm.held = circuit_hold;
            v.storm.safe = circuit_hold_again;
            sfx('impact', 0.5, v);
        }
    }
    for (const v of hostile) {
        if ((v.life > 0) && circuit_crossed(v, v.r || 4, lines)) {
            v.life = 0;
            burst(v.x, v.y, circuit_colors.core, 5, 90);
        }
    }
}

// Whether a loop is on its way, or a stage's last discharge: the streak waits for it (streak_held)
function circuit_loop_on()
{
    const s = circuit_run;
    return circuit_on() && ((s.chain.length > 0) || !!s.web || s.strikes.some(v => v.hits.some(vv => !vv.done)));
}

// Whether a loop burns now, or says how many it caught
function circuit_strikes_on()
{
    return circuit_on() && (circuit_run.strikes.length > 0);
}

// The lightning there is now, as pairs of points: the chain's links and the wire to you
function circuit_lines()
{
    const {chain} = circuit_run;
    return chain.map((v, i) => [v, chain[i + 1] || player]);
}

// Whether one of these lines of lightning crosses a thing of radius r
function circuit_crossed(v, r, lines)
{
    for (const [a, b] of lines) {
        if (segment_distance(v, a, b) < r + circuit_line_half) {
            return true;
        }
    }
    return false;
}

// You fly through a pylon
function circuit_reach(pylon)
{
    const s = circuit_run;
    const at = s.chain.indexOf(pylon);
    if (at >= 0) {
        if (at < s.chain.length - 1) {
            circuit_close(at);
        }
        return;
    }
    if (pylon.state !== 'ready') {
        return;
    }
    pylon.state = 'tied';
    pylon.at = s.t;
    s.chain.push(pylon);
    ring(pylon.x, pylon.y, circuit_colors.core, 120, 0.4);
    sfx('wire_tie', 1, null, undefined, Math.pow(2, circuit_tie_notes[Math.min(s.chain.length, circuit_tie_notes.length) - 1]/12));
    circuit_teach();
}

// The first chain of a world says each step as it comes, one in place of the other; whoever flies straight on has a
// line of pylons first, and hears that it holds nothing
function circuit_teach()
{
    const s = circuit_run;
    const step = circuit_closes() ? 4 : Math.min(3, s.chain.length);
    if (step > s.lesson) {
        s.lesson = step;
        show_answer(...[
            ['WIRE · LIVE', 'IT HOLDS ON TO YOU · FLY THROUGH THE NEXT PYLON'],
            ['WIRE · TIED', 'A THIRD PYLON BESIDE THEM MAKES A LOOP'],
            ['WIRE · IN A LINE', 'NOTHING FITS INSIDE IT · TURN TO A PYLON BESIDE IT'],
            ['WIRE · CLOSE THE LOOP', 'BACK TO THE FIRST PYLON · ALL INSIDE IT BURNS'],
        ][step - 1], 4);
    }
}

// Whether these pylons, the chain's for one, are a loop but for its last way: three or more, and not all in a line
function circuit_closes(points = circuit_run.chain)
{
    if (points.length < 3) {
        return false;
    }
    const [first] = points;
    const far = points.reduce((best, v) => (distance(v, first) > distance(best, first)) ? v : best);
    // (how far each stands off the line through these two, times its length)
    return points.some(v => Math.abs((far.x - first.x)*(v.y - first.y) - (far.y - first.y)*(v.x - first.x)) > distance(far, first)*circuit_step*0.4);
}

// The chain is gone: stretched past the wire's length, or cut
function circuit_snap()
{
    const s = circuit_run;
    s.snapped = {points: [...s.chain.map(v => ({x: v.x, y: v.y})), {x: player.x, y: player.y}], at: s.t};
    for (const v of s.chain) {
        v.state = 'ready';
        v.at = s.t;
    }
    s.chain = [];
    show_answer('WIRE · SNAPPED', `IT HOLDS UP TO ${circuit_wire_most} M FROM ITS PYLON`, 2.5);
    sfx('wire_snap');
}

// Link i of the chain is cut: what was tied before it is lost, the wire goes on from the pylon after it
function circuit_cut(i)
{
    const s = circuit_run;
    const [a, b] = [s.chain[i], s.chain[i + 1]];
    s.snapped = {points: [{x: a.x, y: a.y}, {x: b.x, y: b.y}], at: s.t};
    for (const v of s.chain.slice(0, i + 1)) {
        v.state = 'ready';
        v.at = s.t;
    }
    s.chain = s.chain.slice(i + 1);
    burst((a.x + b.x)/2, (a.y + b.y)/2, circuit_colors.strain, 24, 220);
    sfx('wire_snap', 0.9, {x: (a.x + b.x)/2, y: (a.y + b.y)/2}, undefined, 1.12);
}

// The loop from the chain's pylon `at` on closes: all inside it burns, the Storm Wheel first, then one after another
// from where you are, and its pylons rest
function circuit_close(at)
{
    const s = circuit_run;
    const loop = s.chain.slice(at);
    const gold = circuit_golden(loop);
    const hits = circuit_in_loop(loop, gold ? circuit_gold_side : circuit_side);
    hits.sort((a, b) => circuit_burn_place(a) - circuit_burn_place(b));
    const gap = Math.min(circuit_burn_gap, circuit_burn_most/Math.max(1, hits.length));
    const strike = {points: loop.map(v => ({x: v.x, y: v.y})), gold, t: 0, seed: ++s.loops, count: 0, points_won: 0, pay: 0, wheel: null, hits: hits.map((v, i) => ({v, x: v.x, y: v.y, at: 0.1 + i*gap, done: false}))};
    s.strikes.push(strike);
    for (const v of hits) {
        v.storm.held = 2;
    }
    for (const v of s.chain) {
        const used = loop.includes(v);
        v.state = used ? 'rest' : 'ready';
        v.left = used ? circuit_rest : 0;
        v.gold = 0;
        v.at = s.t;
    }
    s.chain = [];
    s.lesson = 9;
    const count = hits.filter(v => v.type !== 'boss').length;
    strike.wheel = hits.find(v => v.type === 'boss') || null;
    if (!hits.length) {
        show_answer('EMPTY LOOP', 'LET THEM COME AFTER YOU · THEN GO ROUND THEM', 2.5);
    }
    s.caught += count;
    s.total += count;
    s.best = Math.max(s.best, count);
    shake = Math.max(shake, Math.min(18, 6 + count));
    const points = Math.max(0, count - 2)*count*circuit_loop_points;
    score += points;
    strike.count = count;
    strike.points_won = points;
    strike.pay = Math.round(count*count*circuit_loop_pay);
    if (strike.pay) {
        salvage += strike.pay;
        play_log_earn('loops', strike.pay);
    }
    if (count > 3) {
        hit_stop_start(Math.min(0.16, 0.05 + count*0.007));
    }
    sfx('loop_close', Math.min(1.1, 0.6 + count*0.05), null, undefined, Math.max(0.78, 1.12 - count*0.025));
}

function circuit_burn_place(v)
{
    return (v.type === 'boss') ? -1 : distance(v, player);
}

// The raiders a loop of these points strikes: inside it, or within `side` m of a link; the flagship inside it only
function circuit_in_loop(points, side)
{
    return enemies.filter(v => (v.hp > 0) && v.storm && (circuit_inside(v, points) || ((v.type !== 'boss') && points.some((vv, i) => segment_distance(v, vv, points[(i + 1) % points.length]) < side + v.r))));
}

// Whether p lies inside the loop of these points (even-odd: a loop that crosses itself has two insides)
function circuit_inside(p, points)
{
    let inside = false;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const a = points[i];
        const b = points[j];
        if (((a.y > p.y) !== (b.y > p.y)) && (p.x < (b.x - a.x)*(p.y - a.y)/(b.y - a.y) + a.x)) {
            inside = !inside;
        }
    }
    return inside;
}

// The pylons of the loop that closes where its mark stands, at the first of them: the whole chain, so all it can hold;
// with the Storm Wheel about, the part of it round the Wheel, the one that closes the nearest to you
function circuit_loop_now()
{
    const {chain} = circuit_run;
    const wheel = circuit_wheel();
    const round = wheel ? chain.filter((v, i) => circuit_inside(wheel.v, chain.slice(i))) : [];
    round.sort((a, b) => distance(a, player) - distance(b, player));
    return round.length ? chain.slice(chain.indexOf(round[0])) : chain;
}

// The raiders it would strike if you closed it now, for the marks and the pilot's eye: a loop is its pylons, wherever
// you fly between them, so what the mark says is what burns
function circuit_catch()
{
    const loop = circuit_loop_now();
    return (loop.length < 2) ? [] : circuit_in_loop(loop, circuit_golden(loop) ? circuit_gold_side : circuit_side);
}

function circuit_golden(loop)
{
    return loop.some(v => v.gold > 0);
}

// The Storm Wheel and its fight (boss_duel_live), null with none about
function circuit_wheel()
{
    return (circuit_run.stage === circuit_stages) ? boss_duel_live() : null;
}

// The loops that struck burn their raiders one after another
function circuit_strikes_update(dt)
{
    const s = circuit_run;
    for (const strike of s.strikes) {
        strike.t += dt;
        for (const hit of strike.hits) {
            if (!hit.done && (strike.t >= hit.at)) {
                hit.done = true;
                hit.x = hit.v.x;
                hit.y = hit.v.y;
                circuit_burn(hit.v, strike.gold);
            }
        }
    }
    s.strikes = s.strikes.filter(v => v.t < 1.7);
}

// Lightning strikes a raider: one of the crowd dies; a tank loses a share of its hull, all of it to a gold loop, and
// its shield for a while; the flagship a share, and it stands open
function circuit_burn(v, gold = false)
{
    if (v.hp <= 0) {
        return;
    }
    v.storm.held = Math.min(v.storm.held, 0.3);
    if (v.type === 'boss') {
        circuit_wheel_struck(v, gold);
        return;
    }
    v.storm.down = Math.max(v.storm.down, circuit_shield_down);
    const heavy = (v.type === 'tank') && !gold;
    v.shield = 0;
    v.armor = 0;
    circuit_run.striking = true;
    chain_striking = true;
    damage_enemy(v, heavy ? v.max_hp*circuit_tank_share : v.hp + 1);
    chain_striking = false;
    circuit_run.striking = false;
}

// The stage's last discharge: the whole web at once, its front running out from you
function circuit_web_update(dt)
{
    const s = circuit_run;
    if (!s.web) {
        const done = circuit_quota() ? (s.caught >= circuit_quota()) : (boss_defeated && (s.stage === circuit_stages));
        if (done && !s.strikes.some(v => v.hits.some(vv => !vv.done))) {
            circuit_web_start();
        }
        return;
    }
    s.web.t += dt;
    const reach = s.web.t*circuit_web_speed;
    for (const v of enemies.slice()) {
        if (v.storm && (v.hp > 0) && (v.type !== 'boss') && (distance(v, s.web) < reach)) {
            circuit_burn(v, true);
        }
    }
}

function circuit_web_start()
{
    const s = circuit_run;
    s.web = {x: player.x, y: player.y, t: 0, seed: s.stage};
    s.chain = [];
    s.quiet = Infinity;
    hostile = [];
    for (const v of s.pylons) {
        v.state = 'rest';
        v.left = circuit_web_time + 0.8;
        v.gold = 0;
    }
    shake = 20;
    s.bolt = null;
    if (s.stage < circuit_stages) {
        show_toast('THE WHOLE WEB DISCHARGES', 'THE FIELD IS CLEAR · THE SALVAGE COMES TO YOU', 3);
    }
    sfx('web_burst');
}

// Whether the stage is over (arcade_update): its raiders caught, the web's discharge done and the breather after it
function circuit_wave_over()
{
    const s = circuit_run;
    return !!s.web && (s.web.t > circuit_web_time + circuit_breather);
}

// How many of the crowd are wanted now
function circuit_crowd()
{
    const [from, to] = arcade_mode_pick(circuit_crowds)[circuit_run.stage];
    return Math.round(from + (to - from)*Math.min(1, arcade.wave_clock/circuit_grow) + arcade_mode_pick(circuit_more)*arcade_level());
}

// The largest crowd a stage of this world has
function circuit_crowd_most()
{
    return Math.round(Math.max(...arcade_mode_pick(circuit_crowds).flat()) + arcade_mode_pick(circuit_more)*arcade_level());
}

// How many gunners are wanted now
function circuit_gunners_wanted()
{
    const count = arcade_mode_pick(circuit_gunners)[circuit_run.stage];
    return arcade_level() ? count + (((count > 0) && (arcade_level() > 2)) ? 1 : 0) : Math.min(1, count);
}

// The raiders come: the crowd in squadrons while it is smaller than the stage wants; a gunner, a tank and a cutter each
// by its own clock
function circuit_crowd_update(dt)
{
    const s = circuit_run;
    s.quiet = Math.max(0, s.quiet - dt);
    if (s.quiet || s.web) {
        return;
    }
    s.spawn_left -= dt;
    s.gunner_left -= dt;
    s.tank_left -= dt;
    s.cutter_left -= dt;
    const alive = {swarm: 0, shooter: 0, tank: 0, cutter: 0};
    for (const v of enemies) {
        if ((v.hp > 0) && v.storm) {
            alive[v.storm.kind] += 1;
        }
    }
    const short = circuit_crowd() - alive.swarm;
    if ((short > 0) && (s.spawn_left <= 0)) {
        circuit_arrive('chaser', Math.min(circuit_squad, Math.max(2, short)));
        s.spawn_left = circuit_squad_gap;
    }
    if ((alive.shooter < circuit_gunners_wanted()) && (s.gunner_left <= 0)) {
        circuit_arrive('shooter', 1);
        s.gunner_left = 5;
    }
    if ((alive.tank < arcade_mode_pick(circuit_tanks)[s.stage]) && (s.tank_left <= 0)) {
        circuit_arrive('tank', 1);
        s.tank_left = 9;
    }
    if ((alive.cutter < arcade_mode_pick(circuit_cutters)[s.stage]) && (s.cutter_left <= 0)) {
        circuit_arrive('lancer', 1);
        s.cutter_left = 5;
    }
}

// The raiders of the crowd keep off each other: where each is pushed to, for its next frame's way (circuit_steer)
function circuit_spread()
{
    const crowd = enemies.filter(v => (v.hp > 0) && (v.storm?.kind === 'swarm'));
    for (const v of crowd) {
        let x = 0;
        let y = 0;
        for (const other of crowd) {
            const dx = v.x - other.x;
            const dy = v.y - other.y;
            const gap = Math.hypot(dx, dy);
            if ((other !== v) && (gap < circuit_apart) && gap) {
                x += dx/gap*(1 - gap/circuit_apart);
                y += dy/gap*(1 - gap/circuit_apart);
            }
        }
        v.storm.x = x;
        v.storm.y = y;
    }
}

// The storm strikes a pylon now and then, a word before: a gold ring closing on it. What stands near it is struck as
// well; the pylon stays gold for a while
function circuit_gold_update(dt)
{
    const s = circuit_run;
    if (!circuit_gold_gaps[s.stage] || s.web || s.quiet) {
        return;
    }
    if (!s.bolt) {
        s.gold_left -= dt;
        const near = (s.gold_left > 0) ? [] : s.pylons.filter(v => ['ready', 'tied'].includes(v.state) && !v.gold && (distance(v, player) > 260) && (distance(v, player) < 1100));
        if (near.length) {
            s.bolt = {pylon: near[Math.floor(Math.random()*near.length)], t: 0};
            sfx('storm_gather', 1, s.bolt.pylon);
        }
        return;
    }
    const {pylon} = s.bolt;
    s.bolt.t += dt;
    if (s.bolt.t < circuit_gold_tell) {
        return;
    }
    s.bolt = null;
    s.gold_left = circuit_gold_gaps[s.stage];
    s.struck = {x: pylon.x, y: pylon.y, at: s.t};
    pylon.gold = circuit_gold_time;
    ring(pylon.x, pylon.y, circuit_colors.gold, circuit_bolt_reach, 0.5);
    shake = Math.max(shake, 7);
    sfx('storm', 1, pylon);
    for (const v of enemies.slice()) {
        if (v.storm && (v.hp > 0) && (v.type !== 'boss') && (distance(v, pylon) < circuit_bolt_reach + v.r)) {
            circuit_burn(v);
        }
    }
    if (distance(player, pylon) < circuit_bolt_reach) {
        damage_player(circuit_bolt_hit, false, 'lightning');
    }
}

// The cutters: each picks the link nearest it and keeps to it while it stands, flies to its side of it, shows its way
// across and dashes through; with no link up they keep off you and wait for one
function circuit_cutters_update(dt)
{
    const s = circuit_run;
    for (const v of enemies) {
        const storm = v.storm;
        if (!storm || (storm.kind !== 'cutter') || (v.hp <= 0)) {
            continue;
        }
        storm.t -= dt*stasis_scale(v);
        // its own way of charging (update) waits for ever
        v.charge_cd = 99;
        if (storm.phase === 'cut') {
            const cut = s.chain.findIndex((a, i) => (i < s.chain.length - 1) && (segment_distance(v, a, s.chain[i + 1]) < v.r + 8));
            if (cut >= 0) {
                circuit_cut(cut);
            }
            if (storm.t <= 0) {
                Object.assign(storm, {phase: 'seek', t: circuit_cutter_rest, move: 1});
            }
            continue;
        }
        if (storm.phase === 'tell') {
            if (storm.t <= 0) {
                Object.assign(storm, {phase: 'cut', t: circuit_cutter_time, move: circuit_cutter_cut/v.speed});
                sfx('cutter_dash', 1, v);
            }
            continue;
        }
        // (kept: between two links as near, one picked anew each frame would send it to and fro)
        storm.link = (storm.t > 0) ? null : circuit_link_stands(storm.link) ? storm.link : circuit_link_near(v);
        const {link} = storm;
        const to = link ? circuit_cutter_place(v, link) : {x: player.x + Math.cos(v.phase + s.t*0.3)*520, y: player.y + Math.sin(v.phase + s.t*0.3)*520};
        storm.way = Math.atan2(to.y - v.y, to.x - v.x);
        storm.move = Math.min(1, Math.hypot(to.x - v.x, to.y - v.y)/60);
        if (link && (Math.hypot(to.x - v.x, to.y - v.y) < 70)) {
            const middle = {x: (link[0].x + link[1].x)/2, y: (link[0].y + link[1].y)/2};
            Object.assign(storm, {phase: 'tell', t: circuit_cutter_tell, way: Math.atan2(middle.y - v.y, middle.x - v.x), move: 0});
            sfx('enemy_beam', 0.5, v);
        }
    }
}

// Whether the chain still ties these two pylons, one after the other
function circuit_link_stands(link)
{
    const {chain} = circuit_run;
    return !!link && chain.includes(link[0]) && (chain[chain.indexOf(link[0]) + 1] === link[1]);
}

// The tied link nearest a cutter, or null
function circuit_link_near(v)
{
    let out = null;
    let near = Infinity;
    for (const link of circuit_lines().slice(0, -1)) {
        const far = segment_distance(v, link[0], link[1]);
        if (far < near) {
            near = far;
            out = link;
        }
    }
    return out;
}

// Where a cutter starts from: off the link's middle, on its own side of it
function circuit_cutter_place(v, [a, b])
{
    const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const nx = -(b.y - a.y)/length;
    const ny = (b.x - a.x)/length;
    const side = ((v.x - a.x)*nx + (v.y - a.y)*ny < 0) ? -1 : 1;
    return {x: (a.x + b.x)/2 + nx*side*circuit_cutter_off, y: (a.y + b.y)/2 + ny*side*circuit_cutter_off};
}

// A squadron warps in, close together, at a side of the board where there is room for it
function circuit_arrive(type, size)
{
    const at = {x: 0, y: 0};
    for (let tries = 0; tries < 24; ++tries) {
        const a = Math.random()*Math.PI*2;
        const far = rand(...circuit_far);
        at.x = player.x + Math.cos(a)*far;
        at.y = player.y + Math.sin(a)*far;
        if (circuit_board(at, 380)) {
            break;
        }
    }
    for (let i = 0; i < size; ++i) {
        const a = i*2.4;
        const off = 34*Math.sqrt(i);
        arcade_squad_warp(type, at.x + Math.cos(a)*off, at.y + Math.sin(a)*off, i);
    }
}

// Each raider as it warps in (arcade_squad_warp): its storm shield, and one of the crowd its pace and no gun; a cutter
// has no shield at all, and lightning does not hold it. The flagship comes in at the web's far end
function circuit_fit(v)
{
    const kind = {chaser: 'swarm', lancer: 'cutter'}[v.type] || v.type;
    const cutter = kind === 'cutter';
    v.storm = {kind, held: 0, safe: cutter ? Infinity : 0, down: cutter ? Infinity : 0, x: 0, y: 0, phase: 'seek', t: 0, way: v.angle, move: 1, link: null};
    v.shield = v.max_shield = 0;
    if (cutter) {
        v.speed = arcade_mode_pick(circuit_cutter_paces);
        v.armor = 0;
        v.unarmed = true;
    }
    if (v.type === 'boss') {
        const cell = circuit_run.cells.reduce((best, vv) => (vv.x > best.x) ? vv : best);
        Object.assign(v, {x: Math.min(world.w - 120, cell.x + 700), y: cell.y, angle: Math.PI});
    }
    if (v.type === 'chaser') {
        const [pace, more] = arcade_mode_pick(circuit_paces);
        v.speed = (pace + more*arcade_level())*rand(0.88, 1.12);
        v.unarmed = true;
    }
}

// How a raider of the circuit steers (arcade_role_steer): the crowd straight at you, each weaving a little and keeping
// off the others; a cutter its own way (circuit_cutters_update); the rest as anywhere
function circuit_steer(v, move, d)
{
    const {storm} = v;
    if (storm.kind === 'cutter') {
        v.angle = storm.way;
        return storm.move;
    }
    if (storm.kind !== 'swarm') {
        return move;
    }
    const a = Math.atan2(player.y - v.y, player.x - v.x) + Math.sin(v.age*1.4 + v.phase)*0.35*Math.min(1, d/320);
    v.angle = Math.atan2(Math.sin(a) + storm.y*1.3, Math.cos(a) + storm.x*1.3);
    return 1;
}

// Whether a raider is held by the lightning: it neither moves nor fires (stasis_scale)
function circuit_holds(v)
{
    return !!v.storm && (v.storm.held > 0);
}

// Whether a storm shield stops this hit (damage_enemy): all but lightning, while it is up; the Storm Wheel's is up but
// for the seconds a loop opens it
function circuit_shield_stops(v)
{
    if (!v.storm || circuit_run.striking) {
        return false;
    }
    return (v.type === 'boss') ? !(boss_states.get(v)?.exposed > 0) : !v.storm.down;
}

// Whether a hit of yours does nothing (arcade_tasks): a shot on a storm shield pushes the raider off
function circuit_stops(v, shot = null)
{
    const out = circuit_shield_stops(v);
    if (out && shot) {
        circuit_shot_push(v, shot);
    }
    return out;
}

// A shot of yours on a storm shield: the raider is pushed off along its way; one the push wave throws faster than shots
// can is not slowed by them
function circuit_shot_push(v, shot)
{
    const speed = Math.hypot(shot.vx, shot.vy) || 1;
    const push = shot.damage*circuit_push/crash_weight(v);
    const most = Math.max(circuit_push_most, Math.hypot(v.push_vx, v.push_vy));
    v.push_vx += shot.vx/speed*push;
    v.push_vy += shot.vy/speed*push;
    const now = Math.hypot(v.push_vx, v.push_vy);
    if (now > most) {
        v.push_vx *= most/now;
        v.push_vy *= most/now;
    }
    shield_impact(v, shot, v.r + 11);
}

// A ring of yours over a storm shield (pulse_hit): the pulse holds the raider still, and the EMP takes its shield down
// for a while, so your guns hurt what is under it; the push wave throws it, as anywhere
function circuit_wave(v, kind)
{
    if (!v.storm || (v.type === 'boss')) {
        return;
    }
    if (kind === 'pulse') {
        v.storm.held = Math.max(v.storm.held, circuit_pulse_hold);
    }
    if (kind === 'emp') {
        v.storm.down = Math.max(v.storm.down, circuit_emp_down);
        v.storm.held = Math.max(v.storm.held, circuit_hold);
    }
}

// What one of the crowd takes of your hull as it runs into you (update); null for another raider: as anywhere
function circuit_ram(v)
{
    if (v.storm?.kind !== 'swarm') {
        return null;
    }
    const [ram, more] = arcade_mode_pick(circuit_rams);
    return ram + more*arcade_level();
}

// Whether the salvage comes to you from anywhere: after a stage's discharge (update_pickups)
function circuit_draws_in()
{
    return !!circuit_run.web && (circuit_run.web.t > 0.7) && circuit_on();
}

// What the guns aim at in place of a raider whose storm shield is up (update): the nearest in reach that they can hurt;
// the same one when there is none
function circuit_target(target)
{
    if (!target.storm || !circuit_shield_stops(target)) {
        return target;
    }
    let out = target;
    let near = gun_reach();
    for (const v of enemies) {
        const far = distance(v, player);
        if ((v.hp > 0) && v.storm && !circuit_shield_stops(v) && (far < near)) {
            near = far;
            out = v;
        }
    }
    return out;
}

// How far the stage has come, 0 to 1 (the HUD's bar)
function circuit_share()
{
    const quota = circuit_quota();
    return quota ? Math.min(1, circuit_run.caught/quota) : 0;
}

// What the card says: the next step of the wire, and the stage's count
function circuit_card()
{
    const s = circuit_run;
    const quota = circuit_quota();
    if (!s.stage) {
        return null;
    }
    if (s.web || (boss_defeated && (s.stage === circuit_stages))) {
        return {title: 'The field is clear', target: null, eta: 'salvage comes in'};
    }
    const eta = s.chain.length ? `${s.chain.length} tied` : 'no wire';
    // the flagship's stage has its duel's own card, its arrow at the Wheel or the pylon that closes the loop round it
    if (s.stage === circuit_stages) {
        return boss_duel_card() || {title: 'The Storm Wheel is coming', target: null, eta};
    }
    const title = s.loops ? `Caught ${Math.min(s.caught, quota)} of ${quota}` : '';
    if (!s.chain.length) {
        const free = s.pylons.filter(v => v.state === 'ready').sort((a, b) => distance(a, player) - distance(b, player))[0];
        return {title: title || 'Fly through a pylon', target: free || null, eta};
    }
    if (!circuit_closes()) {
        return {title: title || 'Tie the wire to the next', target: circuit_next(), eta};
    }
    return {title: title || 'Close the loop', target: s.chain[0], eta};
}

// The pylon to tie next, for the card and the marks: the nearest free one beside the last, not back the way you came;
// with the Storm Wheel about, the next of the three round it (circuit_next_round)
function circuit_next()
{
    const s = circuit_run;
    const last = s.chain[s.chain.length - 1];
    const first = s.chain[0];
    const wheel = circuit_wheel();
    const beside = s.pylons.filter(v => (v.state === 'ready') && s.links.some(vv => vv.includes(v) && vv.includes(last)));
    if (wheel) {
        return circuit_next_round(wheel, last, beside);
    }
    // with two tied, the third is the one that stands beside both
    beside.sort((a, b) => (distance(a, player) + distance(a, first)) - (distance(b, player) + distance(b, first)));
    return beside[0] || null;
}

// The next of the three pylons round the Wheel, where it stands or rolls to. The side it rolls in over stays open, for
// it cuts the links it crosses: the loop begins at one end of that side, takes the third pylon and ends at the other.
// Null once they are tied, or while the last link would lie in its way
function circuit_next_round({v: wheel, d}, last, beside)
{
    const {chain} = circuit_run;
    const cell = d.next || d.cell;
    const door = circuit_wheel_door(wheel, cell);
    const left = cell.pylons.filter(v => !chain.includes(v));
    if (left.length < 2) {
        return left.find(v => (v.state === 'ready') && !(door.includes(v) && door.includes(last))) || null;
    }
    const begun = cell.pylons.includes(last);
    const from = last || player;
    const near = left.filter(v => (v.state === 'ready') && (!last || (distance(v, last) < circuit_wire_most)));
    // (from outside: to an end of that side; from there: to the third pylon)
    const off = near.filter(v => door.length && (begun ? door.includes(v) && door.includes(last) : !door.includes(v)));
    near.sort((a, b) => (off.includes(a) - off.includes(b)) || (distance(a, from) - distance(b, from)));
    beside.sort((a, b) => distance(a, cell) - distance(b, cell));
    return near[0] || beside[0] || null;
}

// The side of a triangle that the Wheel rolls in over, its two pylons; none once it is in
function circuit_wheel_door(wheel, {pylons: [a, b, c]})
{
    const sides = [[a, b], [b, c], [c, a]];
    sides.sort((one, two) => segment_distance(wheel, ...one) - segment_distance(wheel, ...two));
    const clear = circuit_inside(wheel, [a, b, c]) && (segment_distance(wheel, ...sides[0]) > wheel.r);
    return clear ? [] : sides[0];
}

function circuit_banner()
{
    return (arcade.task_kept?.stage > 1) ? false : {title: 'Catch them in lightning', line: 'Their shields stop your guns · fly pylon to pylon · close the loop round them'};
}

function circuit_marks(add)
{
    for (const v of circuit_run.pylons) {
        if (v.state === 'ready') {
            add('danger', v, 'waypoint', v.gold ? circuit_colors.gold : circuit_colors.wire, '', {small: true});
        }
    }
}

// What the world pays as it is cleared, in score, and its words for the cleared screen
function circuit_cleared()
{
    const s = circuit_run;
    const points = s.total*circuit_points_end;
    return {points, line: `${s.total} caught, ${s.best} at once${points ? ` +${ui_number(points)}` : ''}`};
}

// The world's third mark for its rank: a whole crowd in one loop, as large as its stages have it
function circuit_rank_mark()
{
    const {best: most} = circuit_run;
    const aim = circuit_crowd_most();
    return {label: 'Most in one loop', value: most, ok: most >= aim, aim: `aim ${aim} or more`};
}

// The Storm Wheel's fight here (boss_duels.js's kinds): it rolls from one of the web's triangles to the next, a line
// showing the way before it goes, and cuts every link it crosses; between them it stays a while and fires. No gun hurts
// it until a loop closes round it: then it stands open for a few seconds
boss_duel_kinds.circuit = {
    start: function (v, s, d) {
        const [gap, every] = arcade_mode_pick(circuit_wheel_gaps);
        s.design.gap = gap;
        s.design.gun = {...s.design.gun, every};
        d.cell = circuit_run.cells.reduce((best, vv) => (vv.x > best.x) ? vv : best);
        d.from = null;
        d.next = null;
        d.rolls = true;
        d.left = 0;
        d.turn = 0;
        d.kit = true;
    },
    frame: function (v, s, d, dt) {
        d.turn += dt*((s.exposed > 0) ? 0.3 : d.rolls ? 2.6 : 1.1);
        // half way through, by a loop or by your guns, a repair kit breaks out of it
        if (d.kit && (s.phase > 1)) {
            d.kit = false;
            drop_pickup(v.x, v.y, 'medkit');
        }
        if (s.exposed > 0) {
            return;
        }
        d.left -= dt;
        if (!d.rolls && !d.next && (d.left < circuit_wheel_tell)) {
            d.next = circuit_wheel_next(d);
            // its drive winds up as it shows its way
            sfx('juggernaut_charge', 0.9, v, undefined, 0.85);
        }
        if (!d.rolls && (d.left <= 0)) {
            d.from = d.cell;
            d.cell = d.next;
            d.next = null;
            d.rolls = true;
        }
        const {chain} = circuit_run;
        const cut = chain.findIndex((a, i) => (i < chain.length - 1) && (segment_distance(v, a, chain[i + 1]) < v.r*0.8));
        if (cut >= 0) {
            circuit_cut(cut);
            show_answer('A LINK IS CUT', 'THE WHEEL ROLLED OVER IT', 1.6);
        }
    },
    move: function (v, s, d, dt) {
        const far = Math.hypot(d.cell.x - v.x, d.cell.y - v.y);
        if (d.rolls && (s.exposed <= 0)) {
            const step = Math.min(far, circuit_wheel_pace*((s.phase > 1) ? 1.25 : 1)*dt);
            v.x += far ? (d.cell.x - v.x)/far*step : 0;
            v.y += far ? (d.cell.y - v.y)/far*step : 0;
            if (far < 6) {
                d.rolls = false;
                d.left = arcade_mode_pick(circuit_wheel_stay)[s.phase - 1];
            }
        }
        return true;
    },
    // (a loop's own share of its hull comes past this: circuit_wheel_struck)
    factor: function (v, s) {
        return circuit_run.striking ? 1 : (s.exposed > 0) ? boss_exposed_factor : 0;
    },
    open: function (v, s) {
        return s.exposed > 0;
    },
    draw: circuit_wheel_draw,
    over: circuit_wheel_over,
    card: function (v, s, d) {
        if (s.exposed > 0) {
            return {title: 'Fire: it stands open', line: 'It closes again soon', target: v, eta: `open ${s.exposed.toFixed(1)} s`};
        }
        // the arrow leads round it, never into it: to the next pylon of the loop, then to the one that closes it; both
        // have marks of their own (circuit_render_marks)
        const {chain} = circuit_run;
        const caught = circuit_catch().includes(v);
        const next = caught ? null : circuit_next();
        const laid = !caught && !next && (d.rolls || !!d.next) && (d.next || d.cell).pylons.filter(vv => chain.includes(vv)).length > 1;
        return {
            title: caught ? 'Close the loop now' : laid ? 'Wait: it rolls in' : d.next ? 'It rolls on: tie where it goes' : 'Close a loop round it',
            line: 'It cuts every link it rolls over',
            target: caught ? circuit_loop_now()[0] : laid ? null : next || v,
            marked: caught || !!next,
            eta: d.rolls ? 'rolling' : `stays ${Math.max(0, d.left).toFixed(0)} s`,
        };
    },
    // (flown by circuit_pilot.js)
    pilot: function () {
        return null;
    },
};

// The triangle it rolls to next: one beside its own, rather towards you, and seldom back where it came from
function circuit_wheel_next({cell, from})
{
    const beside = circuit_run.cells.filter(v => (v !== cell) && (v.pylons.filter(vv => cell.pylons.includes(vv)).length === 2));
    const choice = beside.filter(v => v !== from);
    choice.sort((a, b) => distance(a, player) - distance(b, player));
    return ((choice.length > 1) && (Math.random() < 0.35)) ? choice[1] : choice[0] || beside[0];
}

// A loop closed round the Wheel
function circuit_wheel_struck(v, gold)
{
    const s = boss_states.get(v);
    circuit_run.striking = true;
    damage_enemy(v, v.max_hp*circuit_wheel_share*(gold ? 2 : 1)/Math.max(0.1, 1 - (v.armor || 0)));
    circuit_run.striking = false;
    if (s && (v.hp > 0)) {
        boss_expose(v, s, circuit_wheel_open);
        shake = Math.max(shake, 14);
    }
}
