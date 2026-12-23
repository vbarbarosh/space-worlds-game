// Dustfall's desert (js/arcade_worm.js) flown by the keys: by the autopilot of an agent (captain.js) and by the bot of
// bin/playtest, which reads this file itself. It flies along the columns, in at one end and out at the other, so that
// its line, and so the worm, goes through them; steps out of the worm's way when it rears; cuts the engine over what is
// too large for one bite; and on its head, at the end, it steers it through all that flee. On the way it looks a second
// ahead along each of the eight ways the keys can thrust, and with none held, and takes the best.
const worm_pilot = {column: null, from: null, side: 0, quiet: 0, turbo_until: 0};
const worm_pilot_ways = [[0, 0], [1, 0], [0.7, 0.7], [0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7]];

// The keys to hold now
function worm_pilot_keys()
{
    // (the world's first frame has no worm yet)
    if (!worm_run.worm) {
        return ['KeyD'];
    }
    if (worm_rides()) {
        return worm_pilot_ride();
    }
    const goal = worm_pilot_goal();
    if (goal.quiet) {
        return [];
    }
    const met = {
        hulls: enemies.filter(v => (v.hp > 0) && !arcade_low(v) && (distance(v, player) < 460)),
        shots: hostile.filter(v => distance(v, player) < 380),
        rocks: ore_nodes.filter(v => (v.hp > 0) && (distance(v, player) < 520 + v.r)),
        rings: worm_pilot_rings(),
    };
    const turbo = worm_pilot_turbo(goal.turbo);
    let best = {x: 0, y: 0, worth: -Infinity};
    for (const [x, y] of worm_pilot_ways) {
        // (turbo ends with no key held)
        if (turbo && !x && !y) {
            continue;
        }
        const worth = worm_pilot_worth(x, y, goal, met);
        best = (worth > best.worth) ? {x, y, worth} : best;
    }
    const out = [];
    if (best.x) {
        out.push((best.x > 0) ? 'KeyD' : 'KeyA');
    }
    if (best.y) {
        out.push((best.y > 0) ? 'KeyS' : 'KeyW');
    }
    if (turbo) {
        out.push('ShiftLeft');
    }
    return out;
}

// On its head: to where most of them are for the least turn, with turbo where that is far off and straight ahead
function worm_pilot_ride()
{
    const herd = worm_run.herd.filter(v => !v.gone);
    let best = null;
    for (const v of [...herd, worm_harvester_up()]) {
        if (!v) {
            continue;
        }
        const d = distance(v, player);
        const turn = Math.abs(worm_turn_between(player.angle, Math.atan2(v.y - player.y, v.x - player.x)));
        const near = v.tracks ? 9 : herd.filter(vv => distance(vv, v) < 170).length;
        const worth = near/(d + turn*330 + 150);
        best = (!best || (worth > best.worth)) ? {v, d, turn, worth} : best;
    }
    if (!best) {
        return ['KeyD'];
    }
    const out = worm_pilot_toward(best.v);
    if (worm_pilot_turbo((best.d > 380) && (best.turn < 0.3))) {
        out.push('ShiftLeft');
    }
    return out;
}

// Turbo when it is wanted, and then for a second at least: not on and off with every frame's choice
function worm_pilot_turbo(wanted)
{
    if (wanted && (turbo_fuel() > 2)) {
        worm_pilot.turbo_until = time + 1;
    }
    return (time < worm_pilot.turbo_until) && (turbo_fuel() > 0.3);
}

// The keys that point at a place
function worm_pilot_toward({x, y})
{
    const a = Math.round(Math.atan2(y - player.y, x - player.x)/(Math.PI/4))*Math.PI/4;
    const out = [];
    if (Math.abs(Math.cos(a)) > 0.3) {
        out.push((Math.cos(a) > 0) ? 'KeyD' : 'KeyA');
    }
    if (Math.abs(Math.sin(a)) > 0.3) {
        out.push((Math.sin(a) > 0) ? 'KeyS' : 'KeyW');
    }
    return out;
}

// The worm's rings that are out of the sand and near, as walls
function worm_pilot_rings()
{
    const {worm: w} = worm_run;
    const out = [];
    if (!w || (w.mode === 'sleep')) {
        return out;
    }
    for (let i = 0; i < w.grown; i += 1) {
        const p = worm_ring_at(w, i, {x: 0, y: 0, a: 0, z: 0});
        if ((p.z > -0.1) && (distance(p, player) < 520)) {
            out.push({x: p.x, y: p.y, r: worm_body.half*worm_size(w)});
        }
    }
    return out;
}

// Where to go next: to a place, or along a line from one place to another (from, to)
function worm_pilot_goal()
{
    const s = worm_run;
    const {worm: w} = s;
    if (s.over) {
        return {to: pickups.filter(v => distance(v, player) < 900).sort(worm_pilot_nearer)[0] || worm_middle};
    }
    if (['rear', 'lunge'].includes(w.mode) && w.aim) {
        return worm_pilot_aside(w.aim.a);
    }
    if (!s.stage || (worm_saw_boss() === null)) {
        worm_pilot.side = 0;
    }
    const boss = worm_saw_boss();
    const saw = boss && worm_pilot_saw(boss, boss_states.get(boss));
    if (saw) {
        return saw;
    }
    // the harpooners, for the guns
    const [harpooner] = enemies.filter(v => (v.hp > 0) && (v.task?.part === 'harpooner') && v.task.cable).sort(worm_pilot_nearer);
    if (harpooner) {
        return {to: harpooner, hold: 260};
    }
    // over one too large for a bite: silence, until the worm has come up
    const large = !['under', 'rise', 'maw'].includes(w.mode) && worm_pilot_large();
    if (large) {
        const far = distance(large, player);
        if ((far < 70) || ((worm_pilot.quiet > 0) && (far < 700))) {
            worm_pilot.quiet = (worm_pilot.quiet > 0) ? worm_pilot.quiet - 1/60 : 0.6;
            return {quiet: worm_pilot.quiet > 0, to: large};
        }
        return {to: large};
    }
    worm_pilot.quiet = 0;
    // the harvester's tracks, along the side with one left that is nearest
    const harvester = worm_harvester_up();
    if (harvester) {
        const [track] = harvester.tracks.filter(v => (v.left > 0) && !v.due).sort((v, vv) => distance(worm_track_at(harvester, v), player) - distance(worm_track_at(harvester, vv), player));
        if (track) {
            const from = worm_track_at(harvester, {x: track.x*1.5, y: track.y});
            const to = worm_track_at(harvester, {x: -track.x*2.4, y: track.y});
            return {from, to};
        }
    }
    const column = worm_pilot_column();
    if (column) {
        return column;
    }
    // nothing to fly along: round the middle, so that those behind come onto the line
    const a = Math.atan2(player.y - worm_middle.y, player.x - worm_middle.x) + 0.8;
    return {to: {x: worm_middle.x + Math.cos(a)*620, y: worm_middle.y + Math.sin(a)*480}};
}

// Out of a lane that points along `angle`: to the side it moves to already, and it keeps to that
function worm_pilot_aside(angle)
{
    if (!worm_pilot.side) {
        worm_pilot.side = (player.vy*Math.cos(angle) - player.vx*Math.sin(angle) >= 0) ? 1 : -1;
    }
    const a = angle + worm_pilot.side*Math.PI/2;
    return {to: {x: player.x + Math.cos(a)*520, y: player.y + Math.sin(a)*520}, away: true};
}

// The Sawtooth's stage: out of its lane while it charges; over it while it is stuck, unless the worm's way goes there
// already; else nothing of its own (then the worm is fed)
function worm_pilot_saw(v, s)
{
    if (!s) {
        return null;
    }
    const k = s.attack;
    if (k && (k.p.kind === 'charge')) {
        return worm_pilot_aside(k.angle);
    }
    worm_pilot.side = 0;
    if ((s.exposed > 0.6) && !s.duel.due && (worm_run.worm.mode !== 'holds')) {
        const a = Math.atan2(v.y - player.y, v.x - player.x);
        return {from: {x: v.x, y: v.y}, to: {x: v.x + Math.cos(a)*300, y: v.y + Math.sin(a)*300}, turbo: distance(v, player) > 330};
    }
    return null;
}

// A hauler near by, or the harvester once it stands; the Sawtooth is bitten in passing
function worm_pilot_large()
{
    const harvester = worm_harvester_up();
    if (harvester && !harvester.tracks.some(v => v.left > 0)) {
        return harvester;
    }
    return worm_run.herd.filter(v => !v.gone && (v.bites > 1) && (distance(v, player) < 800)).sort(worm_pilot_nearer)[0] || null;
}

// The way along a column: from its end nearest to you through to beyond the other
function worm_pilot_column()
{
    const left = worm_run.herd.filter(v => !v.gone && !v.due);
    const own = left.filter(v => v.column === worm_pilot.column);
    if (own.length < 1) {
        const [near] = left.sort(worm_pilot_nearer);
        worm_pilot.column = near ? near.column : null;
        worm_pilot.from = null;
    }
    const on = left.filter(v => v.column === worm_pilot.column).sort((v, vv) => v.i - vv.i);
    if (!on.length) {
        return null;
    }
    const ends = [on[0], on[on.length - 1]];
    if (!worm_pilot.from) {
        worm_pilot.from = (distance(ends[0], player) < distance(ends[1], player)) ? 'head' : 'tail';
    }
    const [from, to] = (worm_pilot.from === 'head') ? ends : [ends[1], ends[0]];
    const a = (from === to) ? Math.atan2(from.y - player.y, from.x - player.x) : Math.atan2(to.y - from.y, to.x - from.x);
    return {from, to: {x: to.x + Math.cos(a)*160, y: to.y + Math.sin(a)*160}, turbo: !!worm_run.meal && (distance(from, player) > 420)};
}

function worm_pilot_nearer(a, b)
{
    return distance(a, player) - distance(b, player);
}

// How good a second and a half of thrust one way is: the way made along the line to fly, less how far off it that ends,
// less what the ship meets on it, the sooner the worse
function worm_pilot_worth(ax, ay, goal, met)
{
    const speed = cruise_speed()*(player.turbo_active ? 1.8 : 1);
    const thrust = speed*1.3;
    let x = player.x;
    let y = player.y;
    let vx = player.vx + (player.push_vx || 0);
    let vy = player.vy + (player.push_vy || 0);
    let harm = 0;
    let off = 0;
    const w = worm_run.worm;
    const start = worm_pilot_way_left(goal, x, y);
    let least = start;
    for (let t = 0.1; t < 1.45; t += 0.1) {
        vx += ax*thrust*0.1;
        vy += ay*thrust*0.1;
        const v0 = Math.hypot(vx, vy);
        if (v0 > speed) {
            vx *= speed/v0;
            vy *= speed/v0;
        }
        x += vx*0.1;
        y += vy*0.1;
        const left = worm_pilot_way_left(goal, x, y);
        least = Math.min(least, left);
        off += left*0.1;
        const soon = 1.6 - t;
        for (const v of met.shots) {
            const gap = Math.hypot(x - v.x - v.vx*t, y - v.y - v.vy*t) - player.r;
            harm += (gap < 26) ? 30*soon : 0;
        }
        for (const v of met.rocks) {
            const gap = Math.hypot(x - v.x, y - v.y) - v.r - player.r;
            harm += (gap < 24) ? 200*soon : 0;
        }
        for (const v of met.rings) {
            const gap = Math.hypot(x - v.x, y - v.y) - v.r - player.r;
            harm += (gap < 10) ? 50*soon : 0;
        }
        for (const v of met.hulls) {
            const gap = Math.hypot(x - v.x - (v.vx || 0)*t, y - v.y - (v.vy || 0)*t) - v.r - player.r;
            harm += (gap < 12) ? 90*soon : 0;
        }
        if (w && (w.mode !== 'sleep') && !goal.away) {
            const gap = Math.hypot(x - w.x - Math.cos(w.a)*w.pace*t, y - w.y - Math.sin(w.a)*w.pace*t) - 90;
            harm += (gap < 40) ? 260*soon : 0;
        }
        // where it is about to come up
        if (w?.spot && (t > 0.5) && (Math.hypot(x - w.spot.x, y - w.spot.y) < worm_rise.reach*worm_size(w)*0.75)) {
            harm += 120*soon;
        }
        harm += ((x < 200) || (y < 200) || (x > world.w - 200) || (y > world.h - 200)) ? 60*soon : 0;
    }
    return (start - least)*1.2 + (start*1.4 - off)*0.9 - harm - ((ax || ay) ? 0 : 40);
}

// What is left of the way (m): to its beginning and along it, each m beside it as three
function worm_pilot_way_left({from, to, hold = 0}, x, y)
{
    const straight = Math.abs(Math.hypot(to.x - x, to.y - y) - hold);
    if (!from) {
        return straight;
    }
    const long = Math.max(1, distance(from, to));
    const ux = (to.x - from.x)/long;
    const uy = (to.y - from.y)/long;
    const at = (x - from.x)*ux + (y - from.y)*uy;
    const side = Math.abs((x - from.x)*uy - (y - from.y)*ux);
    // before its beginning: to that first
    return (at < 0) ? Math.hypot(x - from.x, y - from.y) + long : Math.abs(long - at) + side*2.2;
}
