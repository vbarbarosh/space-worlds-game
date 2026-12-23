// Verdant's swarm (js/arcade_swarm.js) flown by the keys: by the autopilot of an agent (captain.js) and by the bot of
// bin/playtest, which reads this file itself. It keeps by a hive, or by the Beetle, off their swarms, until one glows gold
// where its fire would burn that too, then turbos through its near side and out again; on the way it looks a second ahead
// along each of the eight ways the keys can thrust, and with none held, and takes the best.
const swarm_pilot = {turbo: false, burst: 0};
const swarm_pilot_ways = [[0, 0], [1, 0], [0.7, 0.7], [0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7]];
// How far off a swarm it waits, off a warden and off the open flagship (m)
const swarm_pilot_off = {swarm: 400, warden: 360, boss: 290, moth: 470};
// It dashes at a swarm that glows from this near (m), and for no longer than this (s)
const swarm_pilot_dash = {from: 520, most: 1.1};

// The keys to hold now
function swarm_pilot_keys()
{
    const goal = swarm_pilot_goal();
    const met = {
        bugs: swarm_run.bugs.filter(v => !(v.wait > 0) && !v.fired && (distance(v, player) < 420)),
        hulls: enemies.filter(v => (v.hp > 0) && (distance(v, player) < 460)),
        shots: hostile.filter(v => distance(v, player) < 380),
        rocks: ore_nodes.filter(v => (v.hp > 0) && (distance(v, player) < 420 + v.r)),
    };
    if ((met.bugs.length > 40) && (player.energy >= 100) && (met.bugs.filter(v => distance(v, player) < 130).length > 25)) {
        pulse();
    }
    let best = {x: 0, y: 0, worth: -Infinity};
    for (const [x, y] of swarm_pilot_ways) {
        const worth = swarm_pilot_worth(x, y, goal, met);
        best = (worth > best.worth) ? {x, y, worth} : best;
    }
    const far = distance(goal, player);
    if (goal.dash) {
        const facing = Math.cos(Math.atan2(goal.y - player.y, goal.x - player.x) - Math.atan2(player.vy, player.vx));
        swarm_pilot.turbo = swarm_pilot.turbo || ((facing > 0.75) && (far < swarm_pilot_dash.from));
    }
    else {
        swarm_pilot.turbo = goal.soon && (far - goal.hold > 420) && (turbo_fuel() > 3);
    }
    const out = [];
    if (best.x) {
        out.push((best.x > 0) ? 'KeyD' : 'KeyA');
    }
    if (best.y) {
        out.push((best.y > 0) ? 'KeyS' : 'KeyW');
    }
    if (swarm_pilot.turbo) {
        out.push('ShiftLeft');
    }
    return out;
}

// The place to be next and how far off it to hold: the flagship that stands open; a golden thornling, the nearest, to dash
// through, once its fire would burn its hive or the Beetle, or neither is near; a warden; else beside the hive or the
// Beetle, on the far side from its swarm. After a stage its salvage
function swarm_pilot_goal()
{
    const s = swarm_run;
    if (s.over) {
        return {...(pickups.filter(v => distance(v, player) < 900).sort(swarm_pilot_nearer)[0] || swarm_middle), hold: 0};
    }
    const boss = swarm_boss();
    if (boss && (boss_states.get(boss)?.exposed > 0)) {
        return {x: boss.x, y: boss.y, hold: swarm_pilot_off.boss, soon: true};
    }
    // a fire that runs is let run
    const burning = s.fires.some(v => v.over === Infinity);
    if (!burning && (turbo_fuel() > 1.6)) {
        let near = null;
        let far = 900;
        for (const group of s.groups.filter(v => v.gold && swarm_pilot_worth_it(v, boss))) {
            for (const v of group.all) {
                // (never one so close to the Beetle that the ship would run into its hull)
                if (v.golden && !v.fired && (distance(v, player) < far) && (!boss || (distance(v, boss) > boss.r + 36))) {
                    near = v;
                    far = distance(v, player);
                }
            }
        }
        if (near) {
            return {x: near.x + near.vx*0.25, y: near.y + near.vy*0.25, hold: 0, dash: true};
        }
    }
    const [warden] = enemies.filter(v => (v.hp > 0) && (v.task?.part === 'warden')).sort(swarm_pilot_nearer);
    if (warden) {
        return {x: warden.x, y: warden.y, hold: swarm_pilot_off.warden};
    }
    // clear of the great moth's wings, until it folds them
    const moth = s.moth?.b;
    if (moth?.n) {
        return {x: moth.x, y: moth.y, hold: swarm_pilot_off.moth};
    }
    // on the far side of the hive, or of the Beetle, from its swarm, so that comes at you over it
    const home = boss || swarm_hives_up().filter(v => v.awake).sort(swarm_pilot_nearer)[0];
    if (home) {
        const b = boss ? s.broods.find(v => v.mode !== 'shell') : home.brood;
        const a = b ? Math.atan2(home.y - b.y, home.x - b.x) : Math.atan2(player.y - home.y, player.x - home.x);
        const off = boss ? b ? 190 : 330 : 170;
        return {x: home.x + Math.cos(a)*off, y: home.y + Math.sin(a)*off, hold: 0};
    }
    return {...swarm_middle, hold: 200};
}

// Whether a fire through this group is worth it now: it would take most of its hive, or open the Beetle; or there is no
// hive near it, or your hull is low
function swarm_pilot_worth_it(group, boss)
{
    if (boss) {
        return swarm_reaches_boss(group, boss);
    }
    return swarm_group_ready(group) || !swarm_hives_up().some(v => v.awake && (distance(v, group) < 700)) || (player.hp < hull_max()*0.35);
}

function swarm_pilot_nearer(a, b)
{
    return distance(a, player) - distance(b, player);
}

// How good a second of thrust one way is: the way made to the place, less what the ship meets on it, the sooner the worse
function swarm_pilot_worth(ax, ay, goal, met)
{
    const speed = cruise_speed()*((player.turbo_active || goal.dash) ? 1.7 : 1);
    const far = Math.abs(distance(goal, player) - goal.hold);
    let x = player.x;
    let y = player.y;
    let vx = player.vx + (player.push_vx || 0);
    let vy = player.vy + (player.push_vy || 0);
    let nearest = far;
    let harm = 0;
    for (let t = 0.1; t < 1.05; t += 0.1) {
        vx += (ax*speed - vx)*0.3;
        vy += (ay*speed - vy)*0.3;
        x += vx*0.1;
        y += vy*0.1;
        nearest = Math.min(nearest, Math.abs(Math.hypot(goal.x - x, goal.y - y) - goal.hold));
        const soon = 1.2 - t;
        if (!goal.dash) {
            for (const v of met.bugs) {
                const gap = Math.hypot(x - v.x - v.vx*t, y - v.y - v.vy*t) - player.r;
                harm += (gap < 26) ? 26*soon : (gap < 70) ? (70 - gap)*0.16*soon : 0;
            }
        }
        for (const v of met.hulls) {
            const gap = Math.hypot(x - v.x, y - v.y) - v.r - player.r;
            harm += (gap < 12) ? 220*soon : (gap < 50) ? (50 - gap)*1.4*soon : 0;
        }
        for (const v of met.shots) {
            const gap = Math.hypot(x - v.x - v.vx*t, y - v.y - v.vy*t) - player.r;
            harm += (gap < 26) ? 80*soon : 0;
        }
        for (const v of met.rocks) {
            const gap = Math.hypot(x - v.x, y - v.y) - v.r - player.r;
            harm += (gap < 14) ? 200*soon : 0;
        }
        harm += ((x < 200) || (y < 200) || (x > world.w - 200) || (y > world.h - 200)) ? 60*soon : 0;
    }
    const end = Math.abs(Math.hypot(goal.x - x, goal.y - y) - goal.hold);
    return (far - nearest)*1.4 + (far - end)*0.8 - harm;
}
