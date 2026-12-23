// Eclipse (js/arcade_sun.js) flown by the keys: by the autopilot of an agent (captain.js) and by the bot of
// bin/playtest, which reads this file itself. It comes at a lamp where none of its lights will be, waits in the open
// until enough shades are round it, and lets the light flare; it gets across from a Night and holds the ray there,
// keeps out of the Eye's gaze, and fetches the pieces of the sun by the shortest way round. On the way it looks half a
// second ahead along each of the eight ways the keys can thrust.
const sun_pilot = {turbo_until: -9, turbo_way: null};
const sun_pilot_ways = [[1, 0], [0.7, 0.7], [0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7]];
// The moments ahead it looks at (s)
const sun_pilot_ahead = [0.1, 0.2, 0.32, 0.45, 0.6];
// It lets the light flare for so many by stage, or for so great a share of those near, but not for fewer than the least
const sun_pilot_flare = {many: [0, 9, 16, 10, 12], share: 0.8, least: [0, 4, 7, 5, 7]};

// The keys to hold now
function sun_pilot_keys()
{
    const s = sun_run;
    const p = sun_pilot;
    if (!s.stage) {
        return ['KeyD'];
    }
    if (sun_pilot_flares()) {
        pulse();
    }
    if ((clock < p.turbo_until) && (turbo_fuel() > 0.4)) {
        return [...sun_pilot_held(p.turbo_way), 'ShiftLeft'];
    }
    const goal = sun_pilot_goal();
    const met = sun_pilot_met();
    let best = {way: null, worth: goal.stay ? sun_pilot_worth([0, 0], goal, met) + 12 : -Infinity};
    for (const way of sun_pilot_ways) {
        const worth = sun_pilot_worth(way, goal, met);
        best = (worth > best.worth) ? {way, worth} : best;
    }
    if (best.way && (best.worth < -900) && (turbo_fuel() > 1.6)) {
        Object.assign(p, {turbo_until: clock + 0.4, turbo_way: best.way});
        return [...sun_pilot_held(best.way), 'ShiftLeft'];
    }
    return best.way ? sun_pilot_held(best.way) : [];
}

function sun_pilot_held([x, y])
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

// Whether to let it flare now: for enough of them, or as some are about to bite
function sun_pilot_flares()
{
    const s = sun_run;
    if ((player.energy < sun_flare.costs) || (s.flare >= 0) || s.over || s.sun || s.dawn || (s.dark > 0.5)) {
        return false;
    }
    const near = s.shades.filter(v => (v.mode === 'leaps') && (v.leap > -0.15) && (distance(v, player) < 330)).length;
    if ((near >= 2) && (s.would >= 3)) {
        return true;
    }
    const {many, share, least} = sun_pilot_flare;
    return (s.would >= many[s.stage]) || ((s.would >= least[s.stage]) && (s.would >= s.about*share));
}

function sun_pilot_nearer(a, b)
{
    return distance(a, player) - distance(b, player);
}

// Where to fly, {to}, and whether it may stay where it is, {stay}
function sun_pilot_goal()
{
    const s = sun_run;
    const kit = (player.hp < hull_max()*0.6) && pickups.filter(v => (v.type === 'medkit') && (distance(v, player) < 800)).sort(sun_pilot_nearer)[0];
    if (kit) {
        return {to: kit};
    }
    const piece = s.shards.filter(v => !v.flies && !v.thrown).sort(sun_pilot_nearer)[0];
    if (piece) {
        return {to: piece};
    }
    if (s.over || s.dawn) {
        return {to: pickups.filter(v => distance(v, player) < 900).sort(sun_pilot_nearer)[0] || sun_crown, stay: true};
    }
    if (s.stage === 1) {
        const lamp = s.lamps.slice().sort(sun_pilot_nearer)[0];
        return lamp ? {to: lamp} : sun_pilot_open();
    }
    if (s.stage === 2) {
        const [end] = s.shades.filter(v => v.home?.column && (v.open > 0)).sort(sun_pilot_nearer);
        const [shroud] = s.shrouds.slice().sort(sun_pilot_nearer);
        return end ? {to: end} : shroud ? {to: shroud} : sun_pilot_open();
    }
    if (s.stage === 3) {
        return sun_pilot_across();
    }
    return s.eye ? sun_pilot_eye(s.eye) : {to: sun_crown, stay: true};
}

// In the open, where no stone throws a shadow for them: round the Crown
function sun_pilot_open()
{
    const a = Math.atan2(player.y - sun_crown.y, player.x - sun_crown.x) + 0.7;
    return {to: {x: sun_crown.x + Math.cos(a)*130, y: sun_crown.y + Math.sin(a)*130}, stay: true};
}

// Across from the Night that is the least way round
function sun_pilot_across()
{
    const s = sun_run;
    const mine = Math.atan2(sun_crown.y - player.y, sun_crown.x - player.x);
    const [night] = s.nights.filter(v => v.up >= 1).sort((v, vv) => Math.abs(sun_angle_to(mine, v.a)) - v.heat - Math.abs(sun_angle_to(mine, vv.a)) + vv.heat);
    if (!night) {
        return sun_pilot_open();
    }
    const lead = {a: night.a + ((s.nights.length <= sun_night.few) ? sun_night.walks*0.25 : 0)};
    return {to: sun_across(lead, 330), stay: distance(player, sun_across(lead, distance(player, sun_crown))) < 16};
}

// By the Eye, round from where it looks; as the sun, after it
function sun_pilot_eye(e)
{
    if (sun_run.sun) {
        return {to: e, stay: distance(e, player) < 350};
    }
    const mine = Math.atan2(player.y - e.y, player.x - e.x);
    const off = sun_angle_to(e.a, mine);
    const side = (off < 0) ? -1 : 1;
    const a = mine + ((Math.abs(off) < 1.7) ? side*0.7 : 0);
    return {to: {x: e.x + Math.cos(a)*340, y: e.y + Math.sin(a)*340}, stay: (Math.abs(off) > 1.9) && (distance(e, player) < 430)};
}

// What can meet you: those that leap, shots, the lines of a lamp or the Eye about to fire; and the lights to keep out
// of
function sun_pilot_met()
{
    const s = sun_run;
    const darts = [];
    for (const v of s.shades) {
        if ((v.mode === 'leaps') && (distance(v, player) < 560)) {
            const a = (v.leap < 0) ? Math.atan2(player.y - v.y, player.x - v.x) : Math.atan2(v.vy, v.vx);
            darts.push({x: v.x, y: v.y, vx: Math.cos(a)*sun_shade.leaps, vy: Math.sin(a)*sun_shade.leaps, wait: Math.max(0, -v.leap), wide: v.r + player.r + 8});
        }
    }
    for (const v of hostile) {
        if (distance(v, player) < 420) {
            darts.push({x: v.x, y: v.y, vx: v.vx, vy: v.vy, wait: 0, wide: player.r + 14});
        }
    }
    const lines = [];
    for (const v of s.lamps) {
        if (v.holds) {
            lines.push({x: v.x, y: v.y, a: v.a + v.by*Math.PI*2/v.cones});
        }
    }
    const lights = s.lamps.flatMap(v => v.lights.map(vv => ({x: v.x, y: v.y, a: vv.from + vv.span/2, turns: v.holds ? 0 : v.side*sun_lamp.turns, half: sun_lamp.half + 0.06, long: sun_lamp.long, cost: v.holds ? 60 : 160, light: vv})));
    if (s.eye?.light && !s.sun) {
        // (in the eclipse there is little left for it to put out)
        lights.push({x: s.eye.x, y: s.eye.y, a: s.eye.a, turns: 0, half: sun_eye.half + 0.1, long: sun_eye.long, cost: s.eye.out ? 8 : 220, light: s.eye.light});
        if (s.eye.stays > 0.4) {
            lines.push({x: s.eye.x, y: s.eye.y, a: s.eye.a});
        }
    }
    const solids = [...s.stones, ...s.nights].filter(v => distance(v, player) < v.r + 330);
    const ships = enemies.filter(v => (v.hp > 0) && (v.type !== 'boss') && (distance(v, player) < 300));
    return {darts, lines, lights, solids, ships};
}

// What it is worth to go this way for the next half a second: how much nearer it comes to where it wants to be, less
// what it would meet
function sun_pilot_worth([x, y], {to}, {darts, lines, lights, solids, ships})
{
    const speed = cruise_speed();
    let worth = distance(player, to);
    let before = 0;
    let at = player;
    for (const t of sun_pilot_ahead) {
        // (it takes a tenth of a second or so to turn)
        const turned = Math.min(1, t*7);
        at = {x: at.x + (player.vx*(1 - turned) + x*speed*turned)*(t - before), y: at.y + (player.vy*(1 - turned) + y*speed*turned)*(t - before)};
        before = t;
        for (const v of darts) {
            const flown = Math.max(0, t - v.wait);
            const d = Math.hypot(v.x + v.vx*flown - at.x, v.y + v.vy*flown - at.y);
            worth -= (d < v.wide) ? 420 : (d < v.wide + 26) ? (v.wide + 26 - d)*4 : 0;
        }
        for (const v of lines) {
            const off = Math.abs((at.x - v.x)*Math.sin(v.a) - (at.y - v.y)*Math.cos(v.a));
            worth -= (off < 34) ? 110 : 0;
        }
        for (const v of lights) {
            const off = Math.abs(sun_angle_to(v.a + v.turns*t, Math.atan2(at.y - v.y, at.x - v.x)));
            // (not where a stone shades it, as it falls now)
            worth -= ((off < v.half) && (distance(v, at) < v.long) && ((off > 0.24) || (sun_light_at(v.light, at) > 0))) ? v.cost : 0;
        }
        for (const v of solids) {
            worth -= (sun_shape_gap(v, at).d < player.r + 4) ? 260 : 0;
        }
        for (const v of ships) {
            worth -= (distance(v, at) < v.r + player.r + 12) ? 260 : 0;
        }
        const {w, h} = world;
        worth -= ((at.x < 60) || (at.x > w - 60) || (at.y < 60) || (at.y > h - 60)) ? 300 : 0;
    }
    return worth - distance(at, to);
}
