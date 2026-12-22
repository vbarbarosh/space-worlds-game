// Ion Reach's circuit (js/arcade_circuit.js) flown by the keys: by the autopilot of an agent (captain.js) and by the
// bot of bin/playtest, which reads this file itself. It ties three pylons or more, goes round one more while the crowd
// is not in yet, and closes the loop; on the way it looks a second ahead along each of the eight ways the keys can
// thrust, and with none held, and takes the best.
const circuit_pilot = {turbo: false, web: null, loops: []};
const circuit_pilot_ways = [[0, 0], [1, 0], [0.7, 0.7], [0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7]];
// it closes on this share of the crowd, or this many; and ties no more pylons than this
const circuit_pilot_want = {share: 0.5, most: 7};
const circuit_pilot_chain = 5;

// The keys to hold now; the pulse and the push wave at a crowd close by it fires itself
function circuit_pilot_keys()
{
    circuit_pilot_waves();
    const goal = circuit_pilot_goal();
    const far = distance(goal, player);
    const met = {
        hulls: enemies.filter(v => (v.hp > 0) && (distance(v, player) < 460)),
        shots: hostile.filter(v => distance(v, player) < 380),
        rocks: ore_nodes.filter(v => (v.hp > 0) && (distance(v, player) < 420 + v.r)),
    };
    let best = {x: 0, y: 0, worth: -Infinity};
    for (const [x, y] of circuit_pilot_ways) {
        const worth = circuit_pilot_worth(x, y, goal, far, met);
        best = (worth > best.worth) ? {x, y, worth} : best;
    }
    const pressed = met.hulls.some(v => distance(v, player) < 110 + v.r);
    circuit_pilot.turbo = circuit_pilot.turbo ? (turbo_fuel() > 0.2) && (far > 200) : (turbo_fuel() > turbo_duration()*0.5) && (far > 320) && (pressed || !!goal.closes);
    const out = [];
    if (best.x) {
        out.push((best.x > 0) ? 'KeyD' : 'KeyA');
    }
    if (best.y) {
        out.push((best.y > 0) ? 'KeyS' : 'KeyW');
    }
    if (circuit_pilot.turbo) {
        out.push('ShiftLeft');
    }
    return out;
}

function circuit_pilot_waves()
{
    const close = enemies.filter(v => (v.hp > 0) && v.storm && !circuit_holds(v) && (distance(v, player) < 150)).length;
    if ((close >= 3) && (player.energy >= 100)) {
        pulse();
        return;
    }
    if ((close >= 4) && (push_ring.charges > 0)) {
        push_ring_fire();
    }
}

// The place to be next: the pylon to take, to tie or to close at; after a stage its salvage
function circuit_pilot_goal()
{
    const s = circuit_run;
    if (s.web) {
        return pickups.filter(v => distance(v, player) < 900).sort(circuit_pilot_nearer)[0] || circuit_middle;
    }
    const free = s.pylons.filter(v => v.state === 'ready');
    const boss = enemies.find(v => (v.type === 'boss') && (v.hp > 0));
    const lead = boss && circuit_pilot_wheel(boss);
    if (lead) {
        return lead;
    }
    if (!s.chain.length) {
        const starts = free.filter(v => circuit_pilot_triangle(v, free));
        return (starts.length ? starts : free).sort(circuit_pilot_nearer)[0] || circuit_middle;
    }
    const last = s.chain[s.chain.length - 1];
    const first = s.chain[0];
    const next = circuit_pilot_beside(last, free).filter(v => distance(v, first) < circuit_wire_most);
    next.sort((a, b) => circuit_pilot_tie(b, first) - circuit_pilot_tie(a, first));
    if (s.chain.length < 3) {
        return next[0] || {x: first.x, y: first.y, closes: true};
    }
    const crowd = enemies.filter(v => (v.hp > 0) && v.storm).length;
    const want = Math.min(circuit_pilot_want.most, Math.ceil(crowd*circuit_pilot_want.share));
    const enough = (circuit_catch().length >= want) || (s.chain.length >= circuit_pilot_chain);
    return (enough || !next.length || !circuit_pilot_linked(last, next[0])) ? {x: first.x, y: first.y, closes: true} : next[0];
}

// The next pylon of the loop that closes round the Storm Wheel the soonest: of all the web's loops that go on from the
// chain, one it stands in when you are back, and rolls over no link of before; null when there is none
function circuit_pilot_wheel(boss)
{
    const s = circuit_run;
    const fight = boss_states.get(boss);
    const d = fight?.duel;
    if (!d || (d.kind !== 'circuit')) {
        return null;
    }
    const speed = cruise_speed()*0.92;
    let best = null;
    for (const loop of circuit_pilot_loops()) {
        for (const way of circuit_pilot_ways_round(loop, s.chain)) {
            const ties = [];
            let t = 0;
            let at = player;
            for (const v of way.left) {
                t += Math.max(0, distance(at, v) - circuit_touch)/speed;
                at = v;
                ties.push(t);
            }
            if ((!best || (t < best.t)) && circuit_pilot_wheel_in(boss, fight, d, loop, way, ties)) {
                best = {t, x: way.left[0].x, y: way.left[0].y, closes: way.left.length === 1};
            }
        }
    }
    return best;
}

// Whether a loop holds the Wheel as it closes, and none of its links lies in the Wheel's way before
function circuit_pilot_wheel_in(boss, fight, d, loop, way, ties)
{
    const close = ties[ties.length - 1];
    if (!circuit_inside(circuit_pilot_wheel_at(boss, fight, d, close), loop)) {
        return false;
    }
    const points = [...way.tied, ...way.left];
    for (let t = 0; t < close; t += 0.4) {
        const v = circuit_pilot_wheel_at(boss, fight, d, t);
        const done = way.tied.length + ties.filter(vv => vv <= t).length;
        for (let i = 1; i < done; ++i) {
            if (segment_distance(v, points[i - 1], points[i]) < boss.r) {
                return false;
            }
        }
    }
    return true;
}

// Where the Wheel is in t seconds, as far as it has told: where it stands, on its way, or in the triangle it goes to
function circuit_pilot_wheel_at(boss, fight, d, t)
{
    const wait = Math.max(0, fight.exposed) + (d.rolls ? 0 : Math.max(0, d.left));
    const to = d.rolls ? d.cell : d.next;
    if (!to || (t < wait)) {
        return boss;
    }
    const far = distance(boss, to) || 1;
    const k = Math.min(1, (t - wait)*circuit_wheel_pace/far);
    return {x: boss.x + (to.x - boss.x)*k, y: boss.y + (to.y - boss.y)*k};
}

// The ways round a loop that go on from the chain: the pylons of the loop tied already, and those left with the first
// one again at the end
function circuit_pilot_ways_round(loop, chain)
{
    const out = [];
    const n = loop.length;
    for (const step of [1, -1]) {
        for (let i = 0; i < n; ++i) {
            const order = loop.map((v, k) => loop[(i + step*k + n*2) % n]);
            const from = chain.length ? chain.indexOf(order[0]) : -1;
            const tied = (from < 0) ? [] : chain.slice(from);
            if ((chain.length && (from < 0)) || tied.some((v, k) => v !== order[k]) || (tied.length > n)) {
                continue;
            }
            const left = order.slice(tied.length);
            if (left.every(v => v.state === 'ready')) {
                out.push({tied, left: [...left, order[0]]});
            }
        }
    }
    return out;
}

// All the loops of three to six pylons in the web, found once a map
function circuit_pilot_loops()
{
    const s = circuit_run;
    if (circuit_pilot.web === s.pylons) {
        return circuit_pilot.loops;
    }
    circuit_pilot.web = s.pylons;
    circuit_pilot.loops = [];
    for (const v of s.pylons) {
        circuit_pilot_loops_from([v]);
    }
    return circuit_pilot.loops;
}

function circuit_pilot_loops_from(way)
{
    const {pylons: all} = circuit_run;
    const first = all.indexOf(way[0]);
    for (const v of circuit_pilot_beside(way[way.length - 1], all)) {
        // each loop once: from its first pylon in the web's order, one way round
        if ((v === way[0]) && (way.length > 2) && (all.indexOf(way[1]) < all.indexOf(way[way.length - 1]))) {
            circuit_pilot.loops.push(way.slice());
        }
        if (!way.includes(v) && (all.indexOf(v) > first) && (way.length < 6)) {
            circuit_pilot_loops_from([...way, v]);
        }
    }
}

// How good a pylon is to tie next: near, near the first one too, and with raiders inside the loop it would make
function circuit_pilot_tie(v, first)
{
    const s = circuit_run;
    const inside = circuit_in_loop([...s.chain, v], 0).length;
    return inside*120 - distance(v, player) - distance(v, first)*0.6;
}

// Whether a triangle can be tied from this pylon: two free ones beside it stand beside each other
function circuit_pilot_triangle(v, free)
{
    const beside = circuit_pilot_beside(v, free);
    return beside.some(vv => circuit_pilot_beside(vv, beside).length > 0);
}

function circuit_pilot_beside(v, among)
{
    return among.filter(vv => circuit_pilot_linked(v, vv));
}

function circuit_pilot_linked(a, b)
{
    return circuit_run.links.some(v => v.includes(a) && v.includes(b)) && (a !== b);
}

function circuit_pilot_nearer(a, b)
{
    return distance(a, player) - distance(b, player);
}

// How good a second of thrust one way is: the way made to the place, less what the ship meets on it, the sooner the
// worse
function circuit_pilot_worth(ax, ay, goal, far, met)
{
    const speed = cruise_speed()*(player.turbo_active ? 1.7 : 1);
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
        nearest = Math.min(nearest, Math.hypot(goal.x - x, goal.y - y));
        const soon = 1.2 - t;
        for (const v of met.hulls) {
            // the crowd comes at you as you go
            const held = circuit_holds(v);
            const dx = player.x - v.x;
            const dy = player.y - v.y;
            const d = Math.hypot(dx, dy) || 1;
            const step = held ? 0 : Math.min(d, v.speed*t);
            const gap = Math.hypot(x - v.x - dx/d*step, y - v.y - dy/d*step) - v.r - player.r;
            harm += (gap < 12) ? 260*soon : (gap < 60) ? (60 - gap)*1.6*soon : 0;
        }
        for (const v of met.shots) {
            const gap = Math.hypot(x - v.x - v.vx*t, y - v.y - v.vy*t) - player.r;
            harm += (gap < 26) ? 70*soon : 0;
        }
        for (const v of met.rocks) {
            const gap = Math.hypot(x - v.x, y - v.y) - v.r - player.r;
            harm += (gap < 14) ? 200*soon : 0;
        }
    }
    const end = Math.hypot(goal.x - x, goal.y - y);
    return (far - nearest)*1.4 + (far - end)*0.6 - harm;
}
