// How the Thorn Swarm of Verdant flies (its rules are arcade_swarm.js). A thornling is no raider but a point of the shape
// its swarm holds now, drawn after that point as by a spring: so a hundred of them turn, stretch and bunch up as one
// body, and a swarm changes its shape with nothing more than another place for each. How near they are to each other is
// all the fire asks: one lights the next within swarm_reach.

// One lights those this near (m)
const swarm_reach = 40;
// A swarm of n is so wide (m a root of n): thin as it roams or flees, so a fire in it dies out; bunched as it feeds and
// as it gathers to strike, so one spark takes it all
const swarm_wide = {roam: 33, flee: 40, feed: 10.5, gather: 11};
// a swarm in a line is so long (m a thornling): as it strikes, and as a snake
const swarm_long = {dive: 5, snake: 6.4};
// The great moth, seen from above, its nose to the right (m): its body from tail to head and the share of it that is the
// body; each vein of a wing from its root to its tip, the other wing its mirror; how much of their width folded wings
// keep, and how far their tips trail then. Open, no root is within swarm_reach of the next or of the body, so it all hangs
// together only folded
const swarm_moth_figure = {
    body: [-66, 52],
    share: 0.16,
    veins: [[86, 42, 225, 258], [50, 82, 118, 345], [0, 96, -14, 322], [-50, 82, -138, 262], [-86, 42, -228, 168]],
    fold: 0.2,
    trails: 90,
};
// The cells they are sorted into, to find who is near whom (m)
const swarm_cell = 40;

const swarm_spot = {x: 0, y: 0};
const swarm_trail_spot = {x: 0, y: 0, a: 0};
const swarm_vein_spot = {x: 0, y: 0};
const swarm_cells = new Map();

// Where a thornling's place is in its swarm's shape now
const swarm_shapes = {
    // a ball that turns about two axes, seen from outside, so it is denser in its middle; waves run through it
    cloud: function (b, v, out) {
        const x = v.u*b.turn.cos + v.w*b.turn.sin;
        const z = v.w*b.turn.cos - v.u*b.turn.sin;
        const y = v.v*b.turn.up - z*b.turn.over;
        const swell = 1 + 0.2*Math.sin(b.age*2.3 + x*4 + v.seed*2);
        swarm_turned(b, x*b.wide*swell, y*b.wide*swell + Math.sin(x*3 + b.age*1.7)*b.wide*0.3, out);
    },
    // a stream along the way it strikes, thin at its point and at its tail
    dive: function (b, v, out) {
        const x = (0.5 - v.k)*b.long;
        const taper = 0.35 + 0.65*Math.sin(Math.PI*clamp(0.08 + v.k*0.9, 0, 1));
        swarm_turned(b, x, v.v*b.wide*taper + Math.sin(v.k*9 - b.age*7)*16, out);
    },
    // a snake after its own head: its body bunches up into beads and stretches again, in waves that run along it (beat)
    snake: function (b, v, out) {
        const beads = 5;
        const bunch = b.beat*Math.sin(Math.PI*2*(v.k*beads - b.age*0.4))/(Math.PI*2*beads);
        const p = rails_trail_at(b.trail, Math.max(0, b.d - (v.k + bunch)*b.long), swarm_trail_spot);
        const taper = 0.45 + 0.55*Math.sin(Math.PI*clamp(0.16 + v.k*0.84, 0, 1));
        const off = v.v*b.wide*taper + Math.sin(v.k*14 - b.age*5)*10;
        out.x = p.x - Math.sin(p.a)*off;
        out.y = p.y + Math.cos(p.a)*off;
    },
    // a ring round where you are, that turns
    ring: function (b, v, out) {
        const a = (v.k + b.age*b.spin)*Math.PI*2;
        const r = b.radius*(1 + 0.05*Math.sin(a*3 + b.age*2.2)) + v.v*b.wide;
        out.x = b.x + Math.cos(a)*r;
        out.y = b.y + Math.sin(a)*r;
    },
    // the flagship's shell: three rings that turn against each other
    shell: function (b, v, out) {
        const layer = Math.floor(v.seed*3);
        const a = (v.k + b.age*b.spin*(layer % 2 ? -1 : 1)*(1 + layer*0.2))*Math.PI*2;
        const r = b.radius + layer*19 + v.v*7;
        out.x = b.x + Math.cos(a)*r;
        out.y = b.y + Math.sin(a)*r;
    },
    // two jaws, one either side of the way it bites; `open` from shut (0) to wide (1)
    jaws: function (b, v, out) {
        const side = (v.seed < 0.5) ? -1 : 1;
        const bend = v.k*Math.PI*0.62;
        const x = Math.sin(bend)*b.long;
        const y = (1 - Math.cos(bend))*b.long*0.42*side*(0.25 + b.open*1.5) + side*(26 + b.open*b.long*0.35)*Math.min(1, v.k*2.2)*(1 - v.k*(1 - b.open)*0.9);
        swarm_turned(b, x, y + v.v*b.wide, out);
    },
    // the great moth: the first of them its body, the others its veins, outward along all of them alike
    moth: function (b, v, out) {
        const {body: [tail, head], share, veins} = swarm_moth_figure;
        const i = Math.floor(v.k*b.count);
        const body = Math.round(b.count*share);
        if (i < body) {
            swarm_turned(b, (tail + (head - tail)*(i + 0.5)/body)*b.size, v.v*9, out);
            return;
        }
        const all = veins.length*2;
        const vein = (i - body) % all;
        swarm_vein(b, veins[vein % veins.length], (Math.floor((i - body)/all) + 0.5)*all/(b.count - body), (vein < veins.length) ? 1 : -1, swarm_vein_spot);
        swarm_turned(b, swarm_vein_spot.x + v.u*6, swarm_vein_spot.y + v.v*6, out);
    },
};

// A place along a vein of the moth's wing (0 its root, 1 its tip), as the moth sees it; `side` 1 or -1
function swarm_vein(b, [x0, y0, x1, y1], at, side, out)
{
    const {fold, trails} = swarm_moth_figure;
    const root = fold + (1 - fold)*b.open;
    const tip = fold + (1 - fold)*b.tip;
    out.x = (x0 + (x1 - x0)*at - (1 - b.tip)*trails*at)*b.size;
    out.y = side*(y0*root + (y1 - y0)*at*tip)*b.size;
}

// A place of a shape turned the way its swarm heads
function swarm_turned(b, x, y, out)
{
    out.x = b.x + x*b.cos - y*b.sin;
    out.y = b.y + x*b.sin + y*b.cos;
}

// A thornling of swarm b at x, y; `wait` s before it is seen, for one that comes out of a pod or a flower
function swarm_bug_new(b, x, y, wait = 0)
{
    // a point of a ball, not of its very middle
    const turn = Math.random()*Math.PI*2;
    const w = Math.random()*2 - 1;
    const r = 0.35 + 0.65*Math.cbrt(Math.random());
    const flat = Math.sqrt(1 - w*w);
    return {x, y, vx: 0, vy: 0, gx: NaN, gy: NaN, u: flat*Math.cos(turn)*r, v: flat*Math.sin(turn)*r, w: w*r, k: Math.random(), seed: Math.random(), brood: b, wait, fired: false, lit: 0, fire: null, gold: 0, golden: false, group: 0, wet: false, gone: false};
}

// The places along a line or round a ring go to its thornlings in the order they are in already (`by` says where each
// is), so a swarm flows from one shape into the next and does not tangle
function swarm_order(b, by)
{
    const mine = swarm_run.bugs.filter(v => v.brood === b);
    for (const v of mine) {
        v.order = by(v);
    }
    mine.sort((v, vv) => v.order - vv.order);
    b.count = mine.length;
    for (let i = 0; i < mine.length; ++i) {
        mine[i].k = (i + 0.5)/mine.length;
    }
}

// Each thornling after its place: by a spring that takes in how fast that moves (b.lead of it), at most so fast (b.top), and
// out of your ship's way unless its swarm strikes; a lit one tumbles; one an EMP holds hangs still
function swarm_fly(dt)
{
    const s = swarm_run;
    for (const b of s.broods) {
        b.age += dt*b.pace;
        b.cos = Math.cos(b.a);
        b.sin = Math.sin(b.a);
        Object.assign(b.turn, {cos: Math.cos(b.age*0.9), sin: Math.sin(b.age*0.9), up: Math.cos(b.age*0.63), over: Math.sin(b.age*0.63)});
    }
    const slow = (stasis_time > 0) ? stasis_scale_slow : 1;
    for (const v of s.bugs) {
        const b = v.brood;
        if (v.wait > 0) {
            v.wait -= dt;
            continue;
        }
        if (b.still > 0) {
            v.vx *= Math.exp(-6*dt);
            v.vy *= Math.exp(-6*dt);
            v.x += v.vx*dt;
            v.y += v.vy*dt;
            continue;
        }
        const step = dt*slow;
        swarm_shapes[b.shape](b, v, swarm_spot);
        // (how fast its place moves, so it does not trail behind a swarm in full flight)
        const known = Number.isFinite(v.gx) && (step > 0);
        const gx = known ? clamp((swarm_spot.x - v.gx)/step, -b.top, b.top) : 0;
        const gy = known ? clamp((swarm_spot.y - v.gy)/step, -b.top, b.top) : 0;
        v.gx = swarm_spot.x;
        v.gy = swarm_spot.y;
        let ax = (v.gx - v.x)*b.pull + (gx*b.lead - v.vx)*b.damp;
        let ay = (v.gy - v.y)*b.pull + (gy*b.lead - v.vy)*b.damp;
        const dx = v.x - player.x;
        const dy = v.y - player.y;
        const near = dx*dx + dy*dy;
        if (b.shy && (near < 4900)) {
            const d = Math.sqrt(near) + 1;
            ax += dx/d*1100;
            ay += dy/d*1100;
        }
        if (v.lit > 0) {
            ax += Math.cos(v.seed*40 + s.t*30)*1300;
            ay += Math.sin(v.seed*90 + s.t*26)*1300;
        }
        v.vx += ax*step;
        v.vy += ay*step;
        const speed = Math.hypot(v.vx, v.vy);
        if (speed > b.top) {
            v.vx *= b.top/speed;
            v.vy *= b.top/speed;
        }
        v.x += v.vx*step;
        v.y += v.vy*step;
    }
}

// The thornlings sorted into cells, for swarm_near
function swarm_sort()
{
    for (const list of swarm_cells.values()) {
        list.length = 0;
    }
    for (const v of swarm_run.bugs) {
        if (v.wait > 0) {
            continue;
        }
        const key = Math.floor(v.x/swarm_cell)*4096 + Math.floor(v.y/swarm_cell);
        const list = swarm_cells.get(key);
        if (list) {
            list.push(v);
        }
        else {
            swarm_cells.set(key, [v]);
        }
    }
}

// Calls `each` for the thornlings within r of a point (r no more than a cell or two); as they were last sorted
function swarm_near(x, y, r, each)
{
    const from_x = Math.floor((x - r)/swarm_cell);
    const to_x = Math.floor((x + r)/swarm_cell);
    const from_y = Math.floor((y - r)/swarm_cell);
    const to_y = Math.floor((y + r)/swarm_cell);
    for (let i = from_x; i <= to_x; ++i) {
        for (let j = from_y; j <= to_y; ++j) {
            const list = swarm_cells.get(i*4096 + j);
            if (!list) {
                continue;
            }
            for (const v of list) {
                const dx = v.x - x;
                const dy = v.y - y;
                if (dx*dx + dy*dy < r*r) {
                    each(v);
                }
            }
        }
    }
}

// Who hangs together: the thornlings a fire would run through from any one of them, group by group, the largest first.
// Those of a group large enough glow gold (swarm_gold_from)
function swarm_groups()
{
    const s = swarm_run;
    const out = [];
    for (const v of s.bugs) {
        v.group = 0;
    }
    for (const v of s.bugs) {
        if (v.group || !swarm_burns(v)) {
            continue;
        }
        const group = {id: out.length + 1, n: 0, x: 0, y: 0, all: [v], gold: false, hive: null, over: 0};
        v.group = group.id;
        for (let i = 0; i < group.all.length; ++i) {
            const from = group.all[i];
            swarm_near(from.x, from.y, swarm_reach, function (vv) {
                if (!vv.group && swarm_burns(vv)) {
                    vv.group = group.id;
                    group.all.push(vv);
                }
            });
        }
        group.n = group.all.length;
        for (const vv of group.all) {
            group.x += vv.x/group.n;
            group.y += vv.y/group.n;
        }
        out.push(group);
    }
    out.sort((v, vv) => vv.n - v.n);
    return out;
}
