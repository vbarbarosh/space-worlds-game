// Obsidian's plain (js/arcade_ball.js) flown by the keys: by the autopilot of an agent (captain.js) and by the bot of
// bin/playtest, which reads this file itself. It flies round what it means to break, so that the ball swings out;
// whirls it as it comes near, and lets go when the next to break stands further off than the ring reaches; steps out of
// the sights that are laid on it; and goes at the executioner while his hands are empty. On the way it looks a second
// ahead along each of the eight ways the keys can thrust, and with none held, and takes the best.
const ball_pilot = {side: 1, turned: 0, turbo_until: 0, block: null};
const ball_pilot_ways = [[0, 0], [1, 0], [0.7, 0.7], [0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7]];
// How near it whirls the ball, from how full a bar on, and how far off a thing has to stand to be thrown at (m, %, m)
const ball_pilot_whirl = {near: 540, bar: 34, far: 300};

// The keys to hold now
function ball_pilot_keys()
{
    // (the world's first frame has no ball yet)
    if (!ball_run.ball) {
        return ['KeyD'];
    }
    const goal = ball_pilot_goal();
    const met = {
        shots: hostile.filter(v => distance(v, player) < 420),
        bands: ball_pilot_bands(),
        rings: ball_pilot_rings(),
        solids: ball_pilot_solids(),
    };
    const turbo = ball_pilot_turbo(goal.turbo);
    let best = {x: 0, y: 0, worth: -Infinity};
    for (const [x, y] of ball_pilot_ways) {
        // (turbo ends with no key held)
        if (turbo && !x && !y) {
            continue;
        }
        const worth = ball_pilot_worth(x, y, goal, met);
        best = (worth > best.worth) ? {x, y, worth} : best;
    }
    const out = [];
    if (best.x) {
        out.push((best.x > 0) ? 'KeyD' : 'KeyA');
    }
    if (best.y) {
        out.push((best.y > 0) ? 'KeyS' : 'KeyW');
    }
    if (ball_pilot_space(goal.at)) {
        out.push('Space');
    }
    if (turbo) {
        out.push('ShiftLeft');
    }
    return out;
}

// Turbo when it is wanted, and then for a second at least: not on and off with every frame's choice
function ball_pilot_turbo(wanted)
{
    if (wanted && (turbo_fuel() > 2)) {
        ball_pilot.turbo_until = time + 1;
    }
    return (time < ball_pilot.turbo_until) && (turbo_fuel() > 0.3);
}

// Whether Space is held: until the ball is fast, on while something stands in its ring, and let go at what is further
// off
function ball_pilot_space(at)
{
    const {ball: b, storm} = ball_run;
    if (storm) {
        return true;
    }
    if (!at) {
        return false;
    }
    const d = distance(at, player);
    if (b.mode === 'whirl') {
        const throws = (b.t > 0.5) && (d > ball_pilot_whirl.far) && (d < 880);
        return !throws && (player.energy > 4);
    }
    return (b.mode === 'tied') && (d < ball_pilot_whirl.near) && (player.energy > ball_pilot_whirl.bar);
}

// What to break next (at), and where to fly for it (to, and how near)
function ball_pilot_goal()
{
    const s = ball_run;
    const kit = (player.hp < hull_max()*0.6) && pickups.filter(v => (v.type === 'medkit') && (distance(v, player) < 900)).sort(ball_pilot_nearer)[0];
    if (kit) {
        return {to: kit, hold: 0, at: null, turbo: false};
    }
    if (s.over) {
        return {to: pickups.filter(v => distance(v, player) < 900).sort(ball_pilot_nearer)[0] || {x: ball_keep.x - 420, y: ball_keep.y}, hold: 0, at: null};
    }
    const boss = ball_boss();
    if (s.storm) {
        const [near] = s.blocks.slice().sort(ball_pilot_nearer);
        const at = (boss && (distance(boss, player) < 1000)) ? boss : near || boss || ball_keep;
        return {to: at, hold: 200, at, turbo: distance(at, player) > 700};
    }
    if (boss) {
        // (up on its keep: that is what to hit)
        const at = ball_perched() ? ball_keep : boss;
        return {...ball_pilot_round(at, (at === ball_keep) ? 370 : 215), at, turbo: distance(at, player) > 640};
    }
    if (s.giant && !s.giant.gone) {
        return ball_pilot_giant(s.giant);
    }
    // the long row: from beyond its first stone, along it
    const first = (s.stage === 2) && (s.rings > 2) && ball_row_first();
    if (first && ball_stone_stands(first) && (s.felled === s.row_from)) {
        const to = {x: first.x - Math.cos(first.a)*300, y: first.y - Math.sin(first.a)*300};
        const there = distance(to, player) < 130;
        return {to, hold: 0, at: there ? first : null, turbo: distance(to, player) > 620};
    }
    if (s.stage === 2) {
        const [stone] = s.stones.filter(v => v.ring && ball_stone_stands(v)).sort(ball_pilot_nearer);
        if (stone) {
            return {...ball_pilot_round(stone, 175), at: stone, turbo: distance(stone, player) > 760};
        }
    }
    const block = ball_pilot_block();
    if (block) {
        return {...ball_pilot_round(block, 180), at: block, turbo: distance(block, player) > 760};
    }
    return {to: {x: ball_keep.x - 420, y: ball_keep.y}, hold: 0, at: null};
}

// The executioner: near him while he has nothing in his hands; else as far off as a throw needs, or, while his ball
// whirls, as the two rings just meet
function ball_pilot_giant(g)
{
    const open = ball_giant_bare(g);
    const d = distance(g, player);
    if (open) {
        return {...ball_pilot_round(g, 195), at: g, turbo: d > 420};
    }
    return {...ball_pilot_round(g, (g.mode === 'spin') ? 400 : 440), at: g};
}

// The block that is worth the most for the way to it; the one chosen is kept while most of it stands
function ball_pilot_block()
{
    const {blocks} = ball_run;
    const kept = blocks.find(v => v === ball_pilot.block);
    if (kept && (kept.men.length > 4) && (distance(kept, player) < 900)) {
        return kept;
    }
    let best = null;
    for (const v of blocks) {
        const worth = (v.men.length + 2)/(distance(v, player) + 260);
        best = (!best || (worth > best.worth)) ? {v, worth} : best;
    }
    ball_pilot.block = best ? best.v : null;
    return ball_pilot.block;
}

// Round a place, so far from it: the ball swings out on the way
function ball_pilot_round(at, far)
{
    const d = distance(at, player);
    if (d > far*2.4) {
        return {to: at, hold: far};
    }
    // (the way it goes round is changed now and then: else it would fly one circle after another)
    if (time > ball_pilot.turned) {
        ball_pilot.turned = time + 4 + Math.random()*4;
        ball_pilot.side = (player.vy*(at.x - player.x) - player.vx*(at.y - player.y) > 0) ? -1 : 1;
    }
    const a = Math.atan2(player.y - at.y, player.x - at.x) + ball_pilot.side*0.95;
    return {to: {x: at.x + Math.cos(a)*far, y: at.y + Math.sin(a)*far}, hold: 0};
}

function ball_pilot_nearer(a, b)
{
    return distance(a, player) - distance(b, player);
}

// The sights that are laid: each a band from a place along an angle, so wide to either side, fired in so many seconds
function ball_pilot_bands()
{
    const s = ball_run;
    const out = [];
    for (const v of s.blocks) {
        if ((v.mode === 'aim') && (v.shaken <= 0) && (distance(v, player) < 760)) {
            const files = v.men.filter(vv => ball_fires(vv, v)).map(vv => Math.abs((vv.y - v.y)*Math.cos(v.a) - (vv.x - v.x)*Math.sin(v.a)));
            out.push({x: v.x, y: v.y, a: v.a, half: Math.max(0, ...files) + 16, at: v.left});
        }
    }
    for (const v of s.stones) {
        if (v.aims) {
            out.push({x: v.x, y: v.y, a: v.aims.a, half: 14, at: v.aims.left});
        }
    }
    const {giant: g} = s;
    if (g && !g.gone && (g.mode === 'aim')) {
        for (const a of ball_giant_lanes(g)) {
            out.push({x: g.x, y: g.y, a, half: ball_giant.size + 8, at: ball_giant.aims - g.t});
        }
    }
    const boss = ball_boss();
    const k = boss && boss_states.get(boss)?.attack;
    if (k?.aims && (k.p.kind === 'lances')) {
        for (const v of k.lanes || []) {
            out.push({x: v.x, y: v.y, a: k.angle, half: 16, at: k.p.tell - k.t});
        }
        for (const v of k.aims) {
            if (!v.fired) {
                const from = v.from ? boss_point(boss, v.from[0], v.from[1]) : boss;
                out.push({x: from.x, y: from.y, a: v.angle, half: 14, at: v.at - k.t});
            }
        }
    }
    return out;
}

// What strikes all within its reach: the executioner's balls as they whirl or fly, a powder cart, the shields of a
// block that comes on, a well
function ball_pilot_rings()
{
    const s = ball_run;
    const out = [];
    const {giant: g} = s;
    if (g && !g.gone && !['stun', 'falls'].includes(g.mode)) {
        if (g.mode === 'spin') {
            out.push({x: g.x, y: g.y, vx: 0, vy: 0, r: ball_giant.whirls + ball_giant.size + 14});
        }
        for (const v of g.balls) {
            out.push({x: v.x, y: v.y, vx: (v.at === 'held') ? 0 : v.vx, vy: (v.at === 'held') ? 0 : v.vy, r: v.r + 14});
        }
    }
    for (const v of s.blocks) {
        for (const vv of v.men) {
            if ((vv.kind === 'cart') && (distance(vv, player) < 400)) {
                out.push({x: vv.x, y: vv.y, vx: 0, vy: 0, r: ball_cart.near});
            }
            else if ((v.mode === 'press') && (distance(vv, player) < 260)) {
                out.push({x: vv.x, y: vv.y, vx: vv.vx, vy: vv.vy, r: vv.r + 8});
            }
        }
    }
    const boss = ball_boss();
    if (boss && !s.storm && !ball_stair_up(boss)) {
        out.push({x: boss.x, y: boss.y, vx: 0, vy: 0, r: boss.r + 12});
    }
    return out;
}

function ball_pilot_solids()
{
    const s = ball_run;
    const out = s.stones.filter(v => ball_stone_stands(v) && (distance(v, player) < 420)).map(v => ({x: v.x, y: v.y, r: 40}));
    if (s.keep) {
        out.push({x: ball_keep.x, y: ball_keep.y, r: ball_keep.r});
    }
    if (s.giant && !s.giant.gone) {
        out.push({x: s.giant.x, y: s.giant.y, r: s.giant.r});
    }
    return out;
}

// How good a second and a half of thrust one way is: the way made to where it means to go, less how far off that ends,
// less what the ship meets on it, the sooner the worse
function ball_pilot_worth(ax, ay, goal, met)
{
    const speed = cruise_speed()*(player.turbo_active ? 1.8 : 1);
    const thrust = speed*3;
    let x = player.x;
    let y = player.y;
    let vx = player.vx + (player.push_vx || 0);
    let vy = player.vy + (player.push_vy || 0);
    let harm = 0;
    let off = 0;
    function left_at(px, py) {
        return Math.abs(Math.hypot(goal.to.x - px, goal.to.y - py) - goal.hold);
    }
    const start = left_at(x, y);
    let least = start;
    for (let t = 0.1; t < 1.45; t += 0.1) {
        vx += ax*thrust*0.1;
        vy += ay*thrust*0.1;
        const v0 = Math.hypot(vx, vy);
        if (v0 > speed) {
            vx *= speed/v0;
            vy *= speed/v0;
        }
        if (!ax && !ay) {
            vx *= 0.55;
            vy *= 0.55;
        }
        x += vx*0.1;
        y += vy*0.1;
        const left = left_at(x, y);
        least = Math.min(least, left);
        off += left*0.1;
        const soon = 1.6 - t;
        for (const v of met.shots) {
            harm += (Math.hypot(x - v.x - v.vx*t, y - v.y - v.vy*t) - player.r < 24) ? 34*soon : 0;
        }
        for (const v of met.bands) {
            // (in it as it is fired, and for as long as the shot takes)
            if ((t < v.at - 0.15) || (t > v.at + 0.7)) {
                continue;
            }
            const along = (x - v.x)*Math.cos(v.a) + (y - v.y)*Math.sin(v.a);
            const across = Math.abs((y - v.y)*Math.cos(v.a) - (x - v.x)*Math.sin(v.a));
            harm += ((along > -20) && (across < v.half + player.r + 10)) ? 46 : 0;
        }
        for (const v of met.rings) {
            harm += (Math.hypot(x - v.x - v.vx*t, y - v.y - v.vy*t) < v.r + player.r) ? 90*soon : 0;
        }
        for (const v of met.solids) {
            harm += (Math.hypot(x - v.x, y - v.y) < v.r + player.r) ? 60*soon : 0;
        }
        harm += ((x < 200) || (y < 200) || (x > world.w - 200) || (y > world.h - 200)) ? 60*soon : 0;
    }
    return (start - least)*1.2 + (start*1.4 - off)*0.9 - harm - ((ax || ay) ? 0 : 40);
}
