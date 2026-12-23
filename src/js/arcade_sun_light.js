// How light falls in Eclipse (arcade_sun.js): from a place, as far as it reaches, and no further than what stands in
// its way. One outline serves the eye and the rules: what is drawn as lit is lit.

// How far apart the rays of a light are where nothing stands (rad); by a corner two more go past it, so close (rad)
const sun_ray = {step: 0.1, beside: 0.0004};
// How strong a light is near its middle (more than 1 is as bright as can be): it falls off to nothing at its reach
const sun_light_strong = 1.25;

// A light at p that reaches so far (m) into a part of the circle: `span` of it from `from` on (rad). `blocks` stop it:
// shapes with their corners in order round them (points), all within r of their middle. The light is its outline, by
// the angle: turns, how far past `from` each corner of it lies (rad), and points
function sun_light_make(p, reach, blocks, from = 0, span = Math.PI*2)
{
    const near = blocks.filter(v => distance(v, p) < reach + v.r);
    const turns = [];
    const count = Math.ceil(span/sun_ray.step);
    for (let i = 0; i <= count; ++i) {
        turns.push(span*i/count);
    }
    for (const {points} of near) {
        for (const q of points) {
            const turn = sun_turn(Math.atan2(q.y - p.y, q.x - p.x) - from);
            for (const at of [turn - sun_ray.beside, turn, turn + sun_ray.beside]) {
                if ((at > 0) && (at < span)) {
                    turns.push(at);
                }
            }
        }
    }
    turns.sort((v, vv) => v - vv);
    const points = [];
    for (const turn of turns) {
        const c = Math.cos(from + turn);
        const s = Math.sin(from + turn);
        const far = sun_ray_far(p, c, s, near, reach);
        points.push({x: p.x + c*far, y: p.y + s*far});
    }
    return {x: p.x, y: p.y, reach, from, span, turns, points};
}

// An angle as one between 0 and a whole turn
function sun_turn(a)
{
    const whole = Math.PI*2;
    return ((a % whole) + whole) % whole;
}

// How far a ray from p goes (its way c, s) before one of these stops it, at most `far`
function sun_ray_far(p, c, s, blocks, far)
{
    let out = far;
    for (const {x, y, r, points} of blocks) {
        const along = (x - p.x)*c + (y - p.y)*s;
        if ((along < -r) || (along > out + r) || (Math.abs((x - p.x)*s - (y - p.y)*c) > r)) {
            continue;
        }
        for (let i = 0; i < points.length; ++i) {
            const a = points[i];
            const b = points[(i + 1) % points.length];
            const side_x = b.x - a.x;
            const side_y = b.y - a.y;
            const across = c*side_y - s*side_x;
            if (Math.abs(across) < 1e-9) {
                continue;
            }
            const ax = a.x - p.x;
            const ay = a.y - p.y;
            const t = (ax*side_y - ay*side_x)/across;
            const u = (ax*s - ay*c)/across;
            if ((t >= 0) && (t < out) && (u >= 0) && (u <= 1)) {
                out = t;
            }
        }
    }
    return out;
}

// How bright a light is at q, 0 (dark, or in a shadow) to 1
function sun_light_at(light, q)
{
    const d = distance(light, q);
    if (d >= light.reach) {
        return 0;
    }
    if (d < 1) {
        return 1;
    }
    const {turns, points} = light;
    const turn = sun_turn(Math.atan2(q.y - light.y, q.x - light.x) - light.from);
    if (turn > light.span) {
        return 0;
    }
    // the two corners of the outline it lies between
    let low = 0;
    let high = turns.length - 1;
    while (high - low > 1) {
        const mid = (low + high) >> 1;
        if (turns[mid] <= turn) {
            low = mid;
        }
        else {
            high = mid;
        }
    }
    const a = points[low];
    const b = points[high];
    const side_x = b.x - a.x;
    const side_y = b.y - a.y;
    const mine = side_x*(q.y - a.y) - side_y*(q.x - a.x);
    const its = side_x*(light.y - a.y) - side_y*(light.x - a.x);
    return (mine*its < 0) ? 0 : Math.min(1, sun_light_strong*(1 - d/light.reach));
}

// The shape of a stone: a slab so wide and deep (m), turned by a, its corners cut off by so much each
function sun_slab(x, y, a, wide, deep, cuts)
{
    const out = [];
    const c = Math.cos(a);
    const s = Math.sin(a);
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (let i = 0; i < 4; ++i) {
        const [kx, ky] = corners[i];
        const cut = cuts[i];
        const px = kx*wide/2;
        const py = ky*deep/2;
        // (round the slab the same way at every corner)
        const ends = (i % 2) ? [[px - kx*cut, py], [px, py - ky*cut]] : [[px, py - ky*cut], [px - kx*cut, py]];
        for (const [qx, qy] of cut ? ends : [[px, py]]) {
            out.push({x: x + qx*c - qy*s, y: y + qx*s + qy*c});
        }
    }
    return out;
}

// A round shape as one with corners
function sun_round(x, y, r, corners = 14)
{
    return Array.from({length: corners}, (_, i) => ({x: x + Math.cos(i/corners*Math.PI*2)*r, y: y + Math.sin(i/corners*Math.PI*2)*r}));
}

// The way from the outline of a shape to q, straight out of its nearest side: {d, how far (m, below 0 inside), x, y}
function sun_shape_gap({points}, q)
{
    let near = null;
    let inside = true;
    for (let i = 0; i < points.length; ++i) {
        const a = points[i];
        const b = points[(i + 1) % points.length];
        const side_x = b.x - a.x;
        const side_y = b.y - a.y;
        const long = side_x*side_x + side_y*side_y;
        inside = inside && (side_x*(q.y - a.y) - side_y*(q.x - a.x) >= 0);
        const k = clamp(((q.x - a.x)*side_x + (q.y - a.y)*side_y)/long, 0, 1);
        const x = q.x - a.x - side_x*k;
        const y = q.y - a.y - side_y*k;
        const d = Math.hypot(x, y);
        if (!near || (d < near.d)) {
            near = {d, x, y, side_x, side_y};
        }
    }
    if (inside || (near.d < 0.001)) {
        const long = Math.hypot(near.side_x, near.side_y);
        return {d: inside ? -near.d : 0, x: near.side_y/long, y: -near.side_x/long};
    }
    return {d: near.d, x: near.x/near.d, y: near.y/near.d};
}
