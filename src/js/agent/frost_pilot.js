// Cryosphere's lake (js/arcade_frost.js) flown by the keys: by the autopilot of an agent (captain.js) and by the bot of
// bin/playtest, which reads this file itself. It flies to where most of those who are loaded would hit their own, lets
// go of the keys, so that they aim, and goes on by the way between their lines that is the widest; it runs time back
// once it is hit hard, and takes its turbo where there is no way out, or through a row of them. On the way it looks
// half a second ahead along each of the eight ways the keys can thrust. At the end it goes where most of them are left.
const frost_pilot = {stop_until: -9, stopped: -9, turbo_until: -9, turbo_way: null, turbo_at: -9, back_at: -9};
const frost_pilot_ways = [[1, 0], [0.7, 0.7], [0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7]];
// How long it looks before it goes on, how soon it stops again, and how long it dashes (s)
const frost_pilot_times = {look: 0.22, again: 1.1, dash: 0.45};
// The moments ahead it looks at (s)
const frost_pilot_ahead = [0.1, 0.2, 0.32, 0.45, 0.6];

// The keys to hold now
function frost_pilot_keys()
{
    const s = frost_run;
    const p = frost_pilot;
    if (!s.stage) {
        return ['KeyD'];
    }
    if (s.frozen?.told && !s.frozen.over) {
        return frost_pilot_held(frost_pilot_sweep());
    }
    frost_pilot_back();
    if (clock < p.stop_until) {
        return [];
    }
    if ((clock < p.turbo_until) && (turbo_fuel() > 0.4)) {
        return [...frost_pilot_held(p.turbo_way), 'ShiftLeft'];
    }
    const goal = frost_pilot_goal();
    if (goal.stop && (clock - p.stopped > frost_pilot_times.again)) {
        Object.assign(p, {stopped: clock, stop_until: clock + frost_pilot_times.look});
        return [];
    }
    const met = frost_pilot_met();
    let best = {way: frost_pilot_ways[0], worth: -Infinity};
    for (const way of frost_pilot_ways) {
        const worth = frost_pilot_worth(way, goal.to, met);
        best = (worth > best.worth) ? {way, worth} : best;
    }
    const row = frost_pilot_row();
    if ((turbo_fuel() > 1.6) && ((best.worth < -900) || row)) {
        Object.assign(p, {turbo_at: clock, turbo_until: clock + frost_pilot_times.dash, turbo_way: row || best.way});
        return [...frost_pilot_held(p.turbo_way), 'ShiftLeft'];
    }
    return frost_pilot_held(best.way);
}

function frost_pilot_held([x, y])
{
    const out = [];
    if (x) {
        out.push((x > 0) ? 'KeyD' : 'KeyA');
    }
    if (y) {
        out.push((y > 0) ? 'KeyS' : 'KeyW');
    }
    return out;
}

// Runs time back (Space) once so much of the hull has gone that was there three seconds ago
function frost_pilot_back()
{
    const s = frost_run;
    const before = s.hull.find(v => v.t >= s.t - frost_back.hull);
    if (before && (before.hp - player.hp > hull_max()*0.15) && (player.energy >= frost_back.least) && (clock - frost_pilot.back_at > 1)) {
        frost_pilot.back_at = clock;
        pulse();
    }
}

// Where to fly, and whether to let go here: as enough of those who are loaded would hit their own
function frost_pilot_goal()
{
    const s = frost_run;
    const kit = (player.hp < hull_max()*0.6) && pickups.filter(v => (v.type === 'medkit') && (distance(v, player) < 700)).sort(frost_pilot_nearer)[0];
    if (kit) {
        return {to: kit, stop: false};
    }
    if (s.over || s.ends) {
        return {to: pickups.filter(v => distance(v, player) < 900).sort(frost_pilot_nearer)[0] || frost_face, stop: false};
    }
    const [f] = s.figures.slice().sort((a, b) => distance(a, player) - a.men.length*30 - distance(b, player) + b.men.length*30);
    const near = f ? distance(f, player) : Infinity;
    if (s.stage > 1) {
        const to = frost_stage_card()?.target || f || frost_face;
        // (the mirror's rings are flown through, one after another)
        return {to, stop: (s.would >= ((s.stage === 3) ? 8 : 5)) || ((s.stage !== 3) && (s.would >= 3) && (distance(to, player) < 70))};
    }
    // in its midst round its heart, for time to run while they load
    const a = Math.atan2(player.y - f?.y, player.x - f?.x) + 0.8;
    const to = !f ? frost_face : (near < 60) ? {x: f.x + Math.cos(a)*46, y: f.y + Math.sin(a)*46} : f;
    return {to, stop: !!f && (s.would >= Math.max(2, Math.min(7, f.men.length*0.45)))};
}

function frost_pilot_nearer(a, b)
{
    return distance(a, player) - distance(b, player);
}

// What can meet you: the icicles in the air and those that are about to be fired, ice you would run into, the hands
function frost_pilot_met()
{
    const s = frost_run;
    const darts = s.darts.filter(v => !v.mine && !v.hangs && !v.out && (distance(v, player) < 520));
    for (const v of frost_shooters()) {
        for (const {a} of v.lines || []) {
            darts.push({x: v.x + Math.cos(a)*8, y: v.y + Math.sin(a)*8, vx: Math.cos(a)*frost_dart.speed, vy: Math.sin(a)*frost_dart.speed});
        }
    }
    const {crystal: c} = s;
    const solids = [
        ...[...s.men, ...s.stars].filter(v => (v.up >= 1) && !v.cut),
        ...s.hours.filter(v => v.up >= 1),
        ...s.columns.filter(v => (v.up >= 1) && !v.gone),
        ...((c && !c.core.gone) ? [c.core, ...c.arms.filter(v => !v.gone)] : []),
    ].filter(v => distance(v, player) < 420);
    const hands = [];
    if ((s.stage === 2) && (s.rises >= 1)) {
        hands.push({a: s.hand - Math.PI/2, turns: arcade_mode_pick(frost_hand.speed)*1.3, long: frost_hand.long});
    }
    for (let i = 0; c?.hands && (i < arcade_mode_pick(frost_crystal_hands.count)); ++i) {
        hands.push({a: frost_crystal_hand_at(c, i).a, turns: frost_crystal_hands.speed, long: frost_crystal_hands.long*c.hands});
    }
    return {darts, solids, hands};
}

// What it is worth to go this way for the next half a second: how much nearer it comes to where it wants to be, less
// what it would meet
function frost_pilot_worth([x, y], to, {darts, solids, hands})
{
    const speed = cruise_speed();
    let out = 0;
    let before = 0;
    let at = player;
    for (const t of frost_pilot_ahead) {
        // (it takes a tenth of a second or so to turn)
        const turned = Math.min(1, t*7);
        at = {x: at.x + (player.vx*(1 - turned) + x*speed*turned)*(t - before), y: at.y + (player.vy*(1 - turned) + y*speed*turned)*(t - before)};
        before = t;
        for (const v of darts) {
            const d = Math.hypot(v.x + v.vx*t - at.x, v.y + v.vy*t - at.y);
            out -= (d < 34) ? 700 : (d < 60) ? (60 - d)*4 : 0;
        }
        for (const v of solids) {
            const d = distance(v, at) - (v.r || 20) - player.r;
            out -= (d < 0) ? 300 : 0;
        }
        for (const v of hands) {
            const a = v.a + v.turns*t;
            out -= (segment_distance(at, frost_face, {x: frost_face.x + Math.cos(a)*v.long, y: frost_face.y + Math.sin(a)*v.long}) < 46) ? 500 : 0;
        }
    }
    out += to ? distance(player, to) - distance(at, to) : 0;
    // (the lake's shore)
    out -= Math.max(0, 200 - at.x, 200 - at.y, at.x - world.w + 200, at.y - world.h + 200)*4;
    return out;
}

// The way a dash cuts through a row of them, if one does and the turbo is good for it
function frost_pilot_row()
{
    const s = frost_run;
    if ((turbo_fuel() < 4) || (clock - frost_pilot.turbo_at < 9) || s.ends || (s.stage === 3)) {
        return null;
    }
    let out = null;
    let most = 3;
    for (const way of frost_pilot_ways) {
        const end = {x: player.x + way[0]*430, y: player.y + way[1]*430};
        const n = s.men.filter(v => (v.up >= 1) && !v.cut && (segment_distance(v, player, end) < frost_cut.reach - 6)).length;
        if (n > most) {
            most = n;
            out = way;
        }
    }
    return out;
}

// The end: the way that cuts the most of those who are left, by you and by your reflections; else to the nearest
function frost_pilot_sweep()
{
    const s = frost_run;
    const left = s.men.filter(v => !v.cut);
    const [near] = left.slice().sort(frost_pilot_nearer);
    const at = near || frost_face;
    let out = frost_pilot_ways[0];
    let best = -Infinity;
    for (const way of frost_pilot_ways) {
        const end = {x: player.x + way[0]*230, y: player.y + way[1]*230};
        let n = left.filter(v => segment_distance(v, player, end) < frost_end.reach).length;
        for (const copy of s.mirror?.copies || []) {
            const to = frost_mirrored(copy, end);
            n += left.filter(v => segment_distance(v, copy, to) < frost_end.reach).length;
        }
        const worth = n + ((at.x - player.x)*way[0] + (at.y - player.y)*way[1])/Math.max(1, distance(at, player));
        if (worth > best) {
            best = worth;
            out = way;
        }
    }
    return out;
}
