// How Obsidian's plain looks (its rules: arcade_ball.js): a floor of black glass in slabs, on which all that is broken
// stays; the Dominion's ranks; the standing stones and the keep, which are high, so that they have sides; the wrecking
// ball on your tether; the executioner and his; and what is said over them.

// The slabs: how far apart (m) and how far off its place each is, of that; the floor's shading is painted once, so many
// px a metre; the seams are kept in pieces so many m wide
const ball_floor_slabs = {step: 214, off: 0.23, shade: 0.4, piece: 800};
// What is high is seen from over the middle of the view, from so high up (m): its top lies further out than its foot
const ball_camera = 1350;
const ball_look = {x: 0, y: 0};
// A sight: from how far before who aims to how far it is drawn, and the shot's own size (m)
const ball_sight = {from: 30, far: 820, r: 5};
let ball_floor = null;
let ball_light = null;
// what lies on the keep once so many of its steps are left, painted once each
const ball_wrecks = [];
let ball_dusts = [];
let ball_dust_art = null;
// when the last picture was drawn, and the time since then (s), by which dust is thrown up
const ball_frame = {at: 0, dt: 0};
// its drawings (src/sprites/worlds/obsidian/): how wide each is drawn (m)
const ball_sizes = {'wrecking-ball': 112, 'wrecking-ball-hot': 112, 'guard': 74, 'guard-shield': 74, 'guard-foot': 74, 'powder-cart': 104, 'rider': 152, 'executioner': 214, 'iron-star': 118};
const ball_colors = {floor: '#15121b', seam: '#ed97cf', dark: '#07060a', gold: '#ffd45e', hot: '#ff9a3c', white: '#fff1d0', tether: '#8fe9ff', aim: '#ff5baf', iron: '#a3a8ba', steel: '#c9cedd'};
// The glass of the stones and of the keep, from its dark side to its lit one, and the steel of the Stair's steps
const ball_glass = ball_ramp([[0, 9, 7, 14], [0.35, 38, 32, 52], [0.7, 98, 86, 124], [1, 186, 172, 214]]);
// where the light comes from: the top left, and above
const ball_sun = {x: -0.45, y: -0.6, z: 0.66};
// What broken iron looks like: the outlines of its pieces, and their colours
const ball_scrap_shapes = [
    [[-17, -9], [9, -13], [16, 4], [-6, 12]],
    [[-3, -20], [6, -11], [8, 1], [2, 19], [-6, 16], [-1, 2], [-3, -8], [-9, -17]],
    [[-14, -5], [15, -7], [16, 1], [-13, 4]],
    [[-9, -9], [4, -11], [10, 2], [1, 10], [-11, 5]],
];
const ball_scrap_colors = ['#4a4c5c', '#6d7084', '#3d3e4c', '#6b5a55'];
// The keep's steps: how far out each reaches (m) and how high it stands
const ball_keep_steps = [[205, 34], [166, 68], [128, 102], [92, 136]];

// A colour for each of 24 shades between those given: [how light, red, green, blue]
function ball_ramp(stops)
{
    const out = [];
    for (let i = 0; i < 24; ++i) {
        const k = i/23;
        const next = Math.max(1, stops.findIndex(v => v[0] >= k));
        const from = stops[next - 1];
        const to = stops[next];
        const mix = (k - from[0])/(to[0] - from[0]);
        out.push(`rgb(${[1, 2, 3].map(v => Math.round(from[v] + (to[v] - from[v])*mix)).join(', ')})`);
    }
    return out;
}

// The shade of a face that looks this way
function ball_shade(nx, ny, nz)
{
    const light = 0.2 + 0.8*Math.max(0, nx*ball_sun.x + ny*ball_sun.y + nz*ball_sun.z);
    return ball_glass[Math.round(clamp(light, 0, 1)*23)];
}

// Where a point so high over the ground is seen
function ball_up(x, y, z)
{
    const k = z/(ball_camera - z);
    return {x: x + (x - ball_look.x)*k, y: y + (y - ball_look.y)*k};
}

// How much larger a thing looks at a height
function ball_near(z)
{
    return ball_camera/(ball_camera - z);
}

function ball_shape(points)
{
    ctx.beginPath();
    for (const [i, v] of points.entries()) {
        ctx[i ? 'lineTo' : 'moveTo'](v.x, v.y);
    }
    ctx.closePath();
}

// ---- the floor

// The glass, all of it, painted once: slabs, each with its own tone and sheen; and the seams between them
function ball_floor_get()
{
    if (ball_floor) {
        return ball_floor;
    }
    const [wide, high] = ball_ground.extent;
    const random = visual_random_from_seed(9137);
    const {step, off, shade, piece} = ball_floor_slabs;
    const sites = [];
    const rows = Math.ceil(high/(step*0.866)) + 3;
    const cols = Math.ceil(wide/step) + 3;
    for (let r = 0; r < rows; ++r) {
        for (let c = 0; c < cols; ++c) {
            sites.push({x: (c - 1 + (r % 2)/2 + (random() - 0.5)*off*2)*step, y: (r - 1 + (random() - 0.5)*off*2)*step*0.866, r, c});
        }
    }
    const slabs = [];
    for (const v of sites) {
        let points = [[v.x - 400, v.y - 400], [v.x + 400, v.y - 400], [v.x + 400, v.y + 400], [v.x - 400, v.y + 400]];
        for (const vv of sites) {
            if ((vv !== v) && (Math.abs(vv.r - v.r) < 3) && (Math.abs(vv.c - v.c) < 3)) {
                points = ball_half(points, v, vv);
            }
        }
        slabs.push({points, x: v.x, y: v.y, tone: random(), turn: random()});
    }
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(wide*shade);
    canvas.height = Math.ceil(high*shade);
    const draw = canvas.getContext('2d', {alpha: false});
    draw.scale(shade, shade);
    draw.fillStyle = ball_colors.floor;
    draw.fillRect(0, 0, wide, high);
    const seams = {};
    for (const v of slabs) {
        ball_slab_paint(draw, v);
        for (let i = 0; i < v.points.length; ++i) {
            const [ax, ay] = v.points[i];
            const [bx, by] = v.points[(i + 1) % v.points.length];
            // each seam lies between two slabs: it is kept once
            if ((ax < bx) || ((ax === bx) && (ay < by))) {
                const key = `${Math.floor((ax + bx)/2/piece)},${Math.floor((ay + by)/2/piece)}`;
                seams[key] = seams[key] || new Path2D();
                seams[key].moveTo(ax, ay);
                seams[key].lineTo(bx, by);
            }
        }
    }
    ball_floor = {canvas, seams};
    return ball_floor;
}

// The part of a shape that is nearer to a than to b
function ball_half(points, a, b)
{
    const out = [];
    const mx = (a.x + b.x)/2;
    const my = (a.y + b.y)/2;
    const nx = b.x - a.x;
    const ny = b.y - a.y;
    function side(p) {
        return (p[0] - mx)*nx + (p[1] - my)*ny;
    }
    for (let i = 0; i < points.length; ++i) {
        const p = points[i];
        const q = points[(i + 1) % points.length];
        const sp = side(p);
        const sq = side(q);
        if (sp <= 0) {
            out.push(p);
        }
        if ((sp < 0) !== (sq < 0)) {
            const k = sp/(sp - sq);
            out.push([p[0] + (q[0] - p[0])*k, p[1] + (q[1] - p[1])*k]);
        }
    }
    return out;
}

// A slab of glass: its own tone, and a sheen across it where the light lies
function ball_slab_paint(draw, {points, x, y, tone, turn})
{
    draw.save();
    draw.beginPath();
    for (const [px, py] of points) {
        draw.lineTo(px, py);
    }
    draw.closePath();
    draw.clip();
    draw.fillStyle = `hsl(${262 + tone*40}, ${13 + tone*11}%, ${7.5 + tone*4.6}%)`;
    draw.fillRect(x - 260, y - 260, 520, 520);
    const a = -0.9 + turn*0.7;
    const at = 0.25 + turn*0.4;
    const g = draw.createLinearGradient(x - Math.cos(a)*150, y - Math.sin(a)*150, x + Math.cos(a)*150, y + Math.sin(a)*150);
    g.addColorStop(0, '#b9a6e000');
    g.addColorStop(at, `#b9a6e0${Math.round(18 + tone*36).toString(16).padStart(2, '0')}`);
    g.addColorStop(Math.min(1, at + 0.05), '#b9a6e00a');
    g.addColorStop(1, '#0000003c');
    draw.fillStyle = g;
    draw.fillRect(x - 260, y - 260, 520, 520);
    draw.restore();
}

// What lies on the glass in a part of it: the seams, and all that was broken there
function ball_floor_details(draw, box, beyond)
{
    const {piece} = ball_floor_slabs;
    const {seams} = ball_floor_get();
    draw.lineCap = 'butt';
    for (let i = Math.floor(box.x/piece) - 1; i <= (box.x + box.w)/piece + 1; ++i) {
        for (let j = Math.floor(box.y/piece) - 1; j <= (box.y + box.h)/piece + 1; ++j) {
            const path = seams[`${i},${j}`];
            if (path) {
                draw.strokeStyle = ball_colors.dark;
                draw.lineWidth = 6.5;
                draw.stroke(path);
                draw.strokeStyle = `${ball_colors.seam}30`;
                draw.lineWidth = 1.6;
                draw.stroke(path);
            }
        }
    }
    for (const v of beyond ? [] : ball_run.marks) {
        const r = ball_mark_reach(v);
        if ((v.x + r > box.x) && (v.x - r < box.x + box.w) && (v.y + r > box.y) && (v.y - r < box.y + box.h)) {
            ball_mark_draw(draw, v);
        }
    }
}

// ---- what lies there for good

// how far from its place a mark reaches (m)
function ball_mark_reach(v)
{
    return {scrap: 34, burnt: 190, socket: 90, stone: 330, rubble: 40, ruin: 300, giant: 190}[v.kind]*v.size;
}

function ball_mark_draw(draw, v)
{
    draw.save();
    draw.translate(v.x, v.y);
    draw.rotate(v.a);
    draw.scale(v.size, v.size);
    draw.lineJoin = 'round';
    ball_mark_kinds[v.kind](draw, v);
    draw.restore();
}

const ball_mark_kinds = {
    scrap: function (draw, v) {
        ball_scrap_piece(draw, v.n % 4);
    },
    // scorched by a powder cart
    burnt: function (draw) {
        const g = draw.createRadialGradient(0, 0, 8, 0, 0, 150);
        g.addColorStop(0, '#000000d8');
        g.addColorStop(0.45, '#0a0508a0');
        g.addColorStop(1, '#0a050800');
        draw.fillStyle = g;
        draw.fillRect(-150, -150, 300, 300);
        ball_cracks(draw, 9, 40, 150, 3);
    },
    // where a stone came up
    socket: function (draw) {
        ball_cracks(draw, 6, 40, 84, 5);
        draw.fillStyle = '#050408';
        draw.fillRect(-ball_stone.thin - 6, -ball_stone.wide - 6, ball_stone.thin*2 + 12, ball_stone.wide*2 + 12);
    },
    // a stone that fell: in three pieces, along x from its foot
    stone: function (draw, v) {
        const {high, wide, thin} = ball_stone;
        const random = visual_random_from_seed(v.n*71 + 5);
        draw.fillStyle = '#04030699';
        draw.fillRect(-4, -wide + 10, high + 24, wide*2 + 8);
        ball_cracks(draw, 11, high*0.35, 190, 9 + v.n, high*0.55, 0);
        const breaks = [0, 0.36 + random()*0.08, 0.7 + random()*0.08, 1];
        for (let i = 0; i < 3; ++i) {
            const from = breaks[i]*high + thin + i*5;
            const to = breaks[i + 1]*high + thin + i*5 - 3;
            const jag = [random()*16 - 8, random()*16 - 8, random()*16 - 8, random()*16 - 8];
            draw.save();
            draw.translate((from + to)/2, (random() - 0.5)*9);
            draw.rotate((random() - 0.5)*0.1);
            const half = (to - from)/2;
            const g = draw.createLinearGradient(0, -wide, 0, wide);
            g.addColorStop(0, '#6e628a');
            g.addColorStop(0.12, '#463d5c');
            g.addColorStop(0.6, '#2a2439');
            g.addColorStop(1, '#15111f');
            draw.fillStyle = g;
            draw.strokeStyle = '#08060c';
            draw.lineWidth = 3;
            draw.beginPath();
            draw.moveTo(-half + (i ? jag[0] : 0), -wide);
            draw.lineTo(half + ((i < 2) ? jag[1] : 0), -wide);
            draw.lineTo(half + ((i < 2) ? -jag[1] : 0), 0);
            draw.lineTo(half + ((i < 2) ? jag[2] : 0), wide);
            draw.lineTo(-half + (i ? jag[3] : 0), wide);
            draw.lineTo(-half + (i ? -jag[3] : 0), 0);
            draw.closePath();
            draw.fill();
            draw.stroke();
            draw.strokeStyle = '#b5a8d455';
            draw.lineWidth = 2;
            draw.beginPath();
            draw.moveTo(-half + 5, -wide + 4);
            draw.lineTo(half - 5, -wide + 4);
            draw.stroke();
            // its rune, out
            draw.strokeStyle = '#7a4a6a';
            draw.lineWidth = 3;
            draw.beginPath();
            draw.moveTo(-half + 9, 0);
            draw.lineTo(half - 9, 0);
            draw.stroke();
            draw.restore();
        }
        for (let i = 0; i < 12; ++i) {
            const x = random()*(high + 40);
            const y = (random() < 0.5 ? -1 : 1)*(wide + 6 + random()*34);
            draw.save();
            draw.translate(x, y);
            draw.rotate(random()*6.3);
            ball_shard(draw, 5 + random()*9);
            draw.restore();
        }
    },
    rubble: function (draw, v) {
        draw.fillStyle = '#04030688';
        draw.fillRect(-14, -8, 34, 28);
        ball_shard(draw, 20, v.n);
    },
    // where the keep stood
    ruin: function (draw) {
        const random = visual_random_from_seed(311);
        draw.fillStyle = '#060409cc';
        draw.beginPath();
        for (let i = 0; i < 24; ++i) {
            const r = 190 + random()*40;
            draw.lineTo(Math.cos(i/24*Math.PI*2)*r, Math.sin(i/24*Math.PI*2)*r);
        }
        draw.fill();
        ball_cracks(draw, 14, 170, 290, 21);
        for (let i = 0; i < 90; ++i) {
            const a = random()*Math.PI*2;
            const r = 215*Math.sqrt(random());
            draw.save();
            draw.translate(Math.cos(a)*r, Math.sin(a)*r);
            draw.rotate(random()*6.3);
            ball_shard(draw, 12 + random()*28, i);
            draw.restore();
        }
    },
    // the executioner, where he fell
    giant: function (draw) {
        draw.fillStyle = '#030205aa';
        draw.beginPath();
        draw.ellipse(14, 18, 96, 82, 0, 0, Math.PI*2);
        draw.fill();
        ball_cracks(draw, 10, 70, 185, 33);
        sprite_draw_box(world_art('executioner') || '', null, ball_sizes.executioner, 0, 0, 0, 1, 0, draw);
        draw.fillStyle = '#07050a8c';
        draw.beginPath();
        draw.ellipse(0, 0, 92, 84, 0, 0, Math.PI*2);
        draw.fill();
    },
};

// Cracks in the glass from a place outward: how many, from how far to how far (m)
function ball_cracks(draw, count, from, to, seed, x = 0, y = 0)
{
    const random = visual_random_from_seed(seed*13 + 7);
    draw.beginPath();
    for (let i = 0; i < count; ++i) {
        let a = (i + random()*0.7)/count*Math.PI*2;
        let r = from*(0.5 + random()*0.5);
        draw.moveTo(x + Math.cos(a)*r, y + Math.sin(a)*r);
        const end = from + (to - from)*(0.4 + random()*0.6);
        while (r < end) {
            r += (to - from)*(0.16 + random()*0.2);
            a += (random() - 0.5)*0.5;
            draw.lineTo(x + Math.cos(a)*r, y + Math.sin(a)*r);
        }
    }
    draw.lineCap = draw.lineJoin = 'round';
    draw.strokeStyle = '#050308cc';
    draw.lineWidth = 3.4;
    draw.stroke();
    draw.strokeStyle = '#b7a7dd30';
    draw.lineWidth = 1;
    draw.stroke();
}

// A splinter of glass so large (m)
function ball_shard(draw, r, n = 0)
{
    draw.fillStyle = ['#4a4060', '#332b45', '#6a5d86', '#241e33'][n % 4];
    draw.strokeStyle = '#08060c';
    draw.lineWidth = Math.min(2.4, r*0.16);
    draw.beginPath();
    draw.moveTo(-r, -r*0.3);
    draw.lineTo(r*0.2, -r*0.8);
    draw.lineTo(r, r*0.1);
    draw.lineTo(r*0.1, r*0.7);
    draw.closePath();
    draw.fill();
    draw.stroke();
    draw.strokeStyle = '#c3b6e444';
    draw.beginPath();
    draw.moveTo(-r*0.8, -r*0.3);
    draw.lineTo(r*0.2, -r*0.66);
    draw.stroke();
}

// A piece of broken iron, some 30 m long
function ball_scrap_piece(draw, n)
{
    const points = ball_scrap_shapes[n];
    draw.fillStyle = '#03020599';
    ball_outline(draw, points, 4, 5);
    draw.fill();
    draw.fillStyle = ball_scrap_colors[n];
    draw.strokeStyle = '#0b0a10';
    draw.lineWidth = 2.4;
    ball_outline(draw, points, 0, 0);
    draw.fill();
    draw.stroke();
    draw.strokeStyle = '#d5d8e455';
    draw.lineWidth = 1.2;
    draw.beginPath();
    draw.moveTo(points[0][0] + 2, points[0][1] + 2);
    draw.lineTo(points[1][0] - 1, points[1][1] + 2);
    draw.stroke();
}

function ball_outline(draw, points, dx, dy)
{
    draw.beginPath();
    for (const [x, y] of points) {
        draw.lineTo(x + dx, y + dy);
    }
    draw.closePath();
}

// ---- dust

// Dust that spreads and thins, thrown so (m/s)
function ball_dust(x, y, r, life, vx = 0, vy = 0)
{
    if (ball_dusts.length < 260) {
        ball_dusts.push({x, y, r, life, vx, vy, at: clock});
    }
}

function ball_render_dust()
{
    ball_dust_art = ball_dust_art || arcade_canvas(64, function (draw) {
        const g = draw.createRadialGradient(32, 32, 0, 32, 32, 32);
        g.addColorStop(0, '#a598bcb0');
        g.addColorStop(0.5, '#6d617f58');
        g.addColorStop(1, '#4b425a00');
        draw.fillStyle = g;
        draw.fillRect(0, 0, 64, 64);
    });
    ball_dusts = ball_dusts.filter(v => (clock - v.at < v.life) && (clock >= v.at));
    for (const v of ball_dusts) {
        const t = clock - v.at;
        const k = t/v.life;
        const r = v.r*(1 + k*1.5);
        const at = {x: v.x + v.vx*t, y: v.y + v.vy*t};
        if (in_view(at, r)) {
            ctx.globalAlpha = (1 - k)*0.6;
            ctx.drawImage(ball_dust_art, at.x - r, at.y - r, r*2, r*2);
        }
    }
    ctx.globalAlpha = 1;
}

function ball_shadow(x, y, rx, ry, a, dark = 0.5)
{
    ctx.fillStyle = `rgba(3, 2, 5, ${dark})`;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, a, 0, Math.PI*2);
    ctx.fill();
}

// ---- by layer

function ball_render_ground()
{
    const s = ball_run;
    if (!s.stage) {
        return;
    }
    ball_frame.dt = clamp(clock - ball_frame.at, 0, 0.05);
    ball_frame.at = clock;
    ball_look.x = camera.x + W/zoom/2;
    ball_look.y = camera.y + H/zoom/2;
    arcade_ground_draw(ball_floor_get().canvas, 1/ball_floor_slabs.shade, 0, 0, ball_floor_details);
    ball_render_high_shadows();
    for (const v of enemies) {
        if ((v.hp > 0) && in_view(v, 90)) {
            const wide = (v.type === 'boss') ? 1.35 : 1.05;
            ball_shadow(v.x + 24, v.y + 30, v.r*wide, v.r*wide*0.8, v.angle || 0);
        }
    }
    if (state !== 'dead') {
        ball_shadow(player.x + 24, player.y + 28, player.r*1.05, player.r*0.8, player.angle);
    }
    ball_render_sights();
    for (const block of s.blocks) {
        for (const v of block.men) {
            if (in_view(v, 60)) {
                ball_man_draw(v, block);
            }
        }
    }
    ball_giant_draw();
}

function ball_render_under()
{
    const s = ball_run;
    const {ball: b} = s;
    if (!s.stage || !b) {
        return;
    }
    ball_giant_balls_draw();
    for (const v of s.flying) {
        if (in_view(v, 80)) {
            ball_man_draw(v, null);
        }
    }
    ball_render_dust();
    ball_render_pieces();
    ball_render_trail(b);
    ball_render_tether(b);
    ball_render_ball(b);
}

function ball_render_top()
{
    const s = ball_run;
    if (!s.stage || !s.ball) {
        return;
    }
    ctx.save();
    for (const v of s.stones) {
        if (v.up && in_view(v, 330)) {
            ball_stone_draw(v);
        }
    }
    ball_keep_draw();
    ctx.restore();
    ball_render_first();
    if (s.ball.mode === 'whirl') {
        ball_render_aim();
        ball_render_charge();
    }
    for (const v of s.blows) {
        const over = v.over < Infinity;
        const rise = over ? s.t - v.over : 0;
        if (v.n < 2) {
            continue;
        }
        const words = v.storm ? 'BROKEN WITH ALL ITS IRON' : (v.n >= ball_blow.strike) ? 'AT ONE BLOW!' : 'AT ONE BLOW';
        arcade_count_draw({x: v.x, y: v.y}, over ? `${v.n} ${words}` : `${v.n}`, over ? `+${ui_number(v.points)} ◆ +${v.pay}` : '', {size: 34 + Math.min(26, v.n*2), pop: over ? rise : s.t - v.last, rise, alpha: over ? clamp(1.5 - rise, 0, 1) : 1, color: ball_colors.gold, dark: '#1c1024'});
    }
}

// ---- the stones and the keep

// The shadows of what stands high, away from the light
function ball_render_high_shadows()
{
    const s = ball_run;
    const {high, thin, wide} = ball_stone;
    ctx.fillStyle = 'rgba(3, 2, 5, 0.5)';
    for (const v of s.stones) {
        if (!v.up || !in_view(v, 330)) {
            continue;
        }
        const tilt = v.falls ? Math.min(v.falls.tilt, Math.PI/2) : 0;
        const a = v.falls ? v.falls.a : v.a;
        const up = high*v.up*Math.cos(tilt);
        const over = high*v.up*Math.sin(tilt);
        const cos = Math.cos(a);
        const sin = Math.sin(a);
        // its foot, and its top moved by its height and by its fall
        const dx = cos*over + up*0.42;
        const dy = sin*over + up*0.5;
        const foot = [[-thin, -wide], [thin, -wide], [thin, wide], [-thin, wide]].map(vv => ({x: v.x + cos*vv[0] - sin*vv[1], y: v.y + sin*vv[0] + cos*vv[1]}));
        ball_shape(ball_hull([...foot, ...foot.map(vv => ({x: vv.x + dx, y: vv.y + dy}))]));
        ctx.fill();
    }
    if (s.keep && in_view(ball_keep, 420)) {
        const points = [];
        for (const [r, z] of ball_keep_steps.slice(0, s.keep)) {
            for (let i = 0; i < 8; ++i) {
                const a = (i + 0.5)*Math.PI/4;
                points.push({x: ball_keep.x + Math.cos(a)*r, y: ball_keep.y + Math.sin(a)*r}, {x: ball_keep.x + Math.cos(a)*r + z*0.42, y: ball_keep.y + Math.sin(a)*r + z*0.5});
            }
        }
        ball_shape(ball_hull(points));
        ctx.fill();
    }
}

// The outline round a set of points
function ball_hull(points)
{
    const all = points.slice().sort((v, vv) => (v.x - vv.x) || (v.y - vv.y));
    function half(list) {
        const out = [];
        for (const v of list) {
            while ((out.length > 1) && ((out[out.length - 1].x - out[out.length - 2].x)*(v.y - out[out.length - 2].y) - (out[out.length - 1].y - out[out.length - 2].y)*(v.x - out[out.length - 2].x) <= 0)) {
                out.pop();
            }
            out.push(v);
        }
        out.pop();
        return out;
    }
    return [...half(all), ...half(all.reverse())];
}

// A stone's faces: its corners (0 to 3 the foot, 4 to 7 the top), and which way each looks (along its thin way, across,
// up)
const ball_stone_corners = [[-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]];
const ball_stone_faces = [
    {corners: [0, 1, 5, 4], n: [0, -1, 0]},
    {corners: [1, 2, 6, 5], n: [1, 0, 0]},
    {corners: [2, 3, 7, 6], n: [0, 1, 0]},
    {corners: [3, 0, 4, 7], n: [-1, 0, 0]},
    {corners: [0, 3, 2, 1], n: [0, 0, -1]},
    {corners: [4, 5, 6, 7], n: [0, 0, 1]},
];

// A stone: standing, coming up, rocking, or going over about the foot of the side it falls to
function ball_stone_draw(v)
{
    const {thin, wide} = ball_stone;
    const high = ball_stone.high*v.up;
    const tilt = v.falls ? Math.min(v.falls.tilt, Math.PI/2) : Math.sin(v.rocks*22)*v.rocks*0.05;
    const a = v.falls ? v.falls.a : v.a;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const lean_cos = Math.cos(tilt);
    const lean_sin = Math.sin(tilt);
    // a point of it: along its thin way, across, and up
    function at(u, w, z) {
        const back = u - thin;
        const x = thin + back*lean_cos + z*lean_sin;
        return {x: v.x + cos*x - sin*w, y: v.y + sin*x + cos*w, z: Math.max(0, z*lean_cos - back*lean_sin)};
    }
    const solid = ball_stone_corners.map(vv => at(vv[0]*thin, vv[1]*wide, vv[2]*high));
    const seen = solid.map(vv => ball_up(vv.x, vv.y, vv.z));
    const awake = v.ring && !v.falls && (v.up >= 1);
    ctx.lineJoin = 'round';
    for (const {corners, n} of ball_stone_faces) {
        const nu = n[0]*lean_cos + n[2]*lean_sin;
        const nz = n[2]*lean_cos - n[0]*lean_sin;
        const nx = cos*nu - sin*n[1];
        const ny = sin*nu + cos*n[1];
        const p = solid[corners[0]];
        // (away from the eye over the middle of the view: not seen)
        if (nx*(ball_look.x - p.x) + ny*(ball_look.y - p.y) + nz*(ball_camera - p.z) <= 0) {
            continue;
        }
        ball_shape(corners.map(vv => seen[vv]));
        ctx.fillStyle = ball_shade(nx, ny, nz);
        ctx.fill();
        ctx.strokeStyle = '#08060d';
        ctx.lineWidth = 2.4;
        ctx.stroke();
        if (n[0]) {
            ball_rune_draw(at, n[0]*thin, high, awake);
        }
    }
    // the edge of its top, where the light is
    ctx.strokeStyle = '#d9cff0';
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(seen[7].x, seen[7].y);
    ctx.lineTo(seen[4].x, seen[4].y);
    ctx.lineTo(seen[5].x, seen[5].y);
    ctx.stroke();
    ctx.globalAlpha = 1;
    if (awake) {
        const top = at(0, 0, high);
        const eye = ball_up(top.x, top.y, top.z);
        const k = v.aims ? 1 - v.aims.left/ball_eye.aims : 0;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        arcade_glow(eye.x, eye.y, 26 + k*36, ball_colors.aim, 0.5 + k*0.5);
        ctx.restore();
        ctx.fillStyle = k ? '#fff0fa' : '#ffc3e4';
        ctx.beginPath();
        ctx.arc(eye.x, eye.y, 5 + k*4, 0, Math.PI*2);
        ctx.fill();
    }
}

// The rune cut into its broad sides, alight while it is awake
function ball_rune_draw(at, u, high, awake)
{
    if (high < 60) {
        return;
    }
    ctx.beginPath();
    for (const [w0, z0, w1, z1] of [[0, 0.1, 0, 0.88], [-14, 0.42, 14, 0.42], [-20, 0.62, 0, 0.74], [20, 0.62, 0, 0.74]]) {
        const p = at(u, w0, z0*high);
        const q = at(u, w1, z1*high);
        const from = ball_up(p.x, p.y, p.z);
        const to = ball_up(q.x, q.y, q.z);
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
    }
    ctx.lineCap = 'round';
    ctx.strokeStyle = awake ? '#ff5baf55' : '#0b0812';
    ctx.lineWidth = awake ? 7 : 4;
    ctx.stroke();
    ctx.strokeStyle = awake ? '#ffb3dc' : '#4c4162';
    ctx.lineWidth = 2;
    ctx.stroke();
}

// The keep: steps of black glass, eight sides each, a flight of stairs up each quarter; on it the Iron Stair, until its
// time comes
function ball_keep_draw()
{
    const s = ball_run;
    const {x, y} = ball_keep;
    if (!s.keep || !in_view(ball_keep, 420)) {
        return;
    }
    let below = 0;
    for (const [i, [r, z]] of ball_keep_steps.slice(0, s.keep).entries()) {
        ball_prism_draw(x, y, r, below, z, i);
        below = z;
    }
    ball_stairs_draw(x, y, s.keep);
    if (s.keep < ball_keep_steps.length) {
        const {art, wide} = ball_wreck_get(s.keep);
        const at = ball_up(x, y, below);
        const half = wide/2*ball_near(below);
        ctx.drawImage(art, at.x - half, at.y - half, half*2, half*2);
    }
    // the Stair on it: until its stage, and again when it has gone back up
    const boss = ball_boss();
    const perched = ball_perched();
    if (perched || (s.stage < ball_stage_most) || (!boss && !boss_defeated && !s.storm)) {
        const z = below + 14;
        const at = ball_up(x, y, z);
        const look = perched ? boss.angle : Math.atan2(player.y - y, player.x - x);
        ball_shadow(at.x + 14, at.y + 18, 90, 70, look, 0.5);
        sprite_draw('flagship-obsidian', null, 233*0.8*ball_near(z), at.x, at.y, look);
        if (perched) {
            ball_steps_draw(at.x, at.y, look, ball_stair_steps(boss), 60);
        }
    }
}

// The top of a keep that lost the steps over it: cracks that glow, and a heap of its own glass
function ball_wreck_get(steps)
{
    const [r] = ball_keep_steps[steps - 1];
    const wide = r*2.6;
    ball_wrecks[steps] = ball_wrecks[steps] || {wide, art: arcade_canvas(768, function (draw) {
        const random = visual_random_from_seed(steps*97 + 3);
        draw.translate(384, 384);
        draw.scale(768/wide, 768/wide);
        const dark = draw.createRadialGradient(0, 0, r*0.1, 0, 0, r*0.95);
        dark.addColorStop(0, '#07050be0');
        dark.addColorStop(0.7, '#07050b88');
        dark.addColorStop(1, '#07050b00');
        draw.fillStyle = dark;
        draw.fillRect(-r, -r, r*2, r*2);
        ball_cracks(draw, 13, r*0.1, r*0.98, 40 + steps);
        for (const [width, alpha] of [[9, 0.16], [4.5, 0.4], [1.8, 1]]) {
            draw.strokeStyle = ball_colors.seam;
            draw.lineWidth = width;
            draw.globalAlpha = alpha;
            draw.stroke();
        }
        draw.globalAlpha = 1;
        // the largest lie outermost, over the edge
        for (let i = 0; i < 64; ++i) {
            const k = random();
            const a = random()*Math.PI*2;
            draw.save();
            draw.translate(Math.cos(a)*r*(0.5 + k*0.6), Math.sin(a)*r*(0.5 + k*0.6));
            draw.rotate(random()*6.3);
            ball_shard(draw, 7 + k*k*30*(0.5 + random()*0.5), i);
            draw.restore();
        }
    })};
    return ball_wrecks[steps];
}

function ball_prism_draw(x, y, r, from, to, i)
{
    const foot = [];
    const top = [];
    for (let k = 0; k < 8; ++k) {
        const a = (k + 0.5)*Math.PI/4;
        const px = x + Math.cos(a)*r;
        const py = y + Math.sin(a)*r;
        foot.push(ball_up(px, py, from));
        top.push(ball_up(px, py, to));
    }
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#08060d';
    ctx.lineWidth = 2.6;
    for (let k = 0; k < 8; ++k) {
        const n = (k + 1)*Math.PI/4;
        const px = x + Math.cos(n)*r;
        const py = y + Math.sin(n)*r;
        if (Math.cos(n)*(ball_look.x - px) + Math.sin(n)*(ball_look.y - py) <= 0) {
            continue;
        }
        const next = (k + 1) % 8;
        ball_shape([foot[k], foot[next], top[next], top[k]]);
        ctx.fillStyle = ball_shade(Math.cos(n), Math.sin(n), 0);
        ctx.fill();
        ctx.stroke();
    }
    ball_shape(top);
    ctx.fillStyle = ball_glass[9 + i*2];
    ctx.fill();
    ctx.stroke();
    // its rim, lit, and a line of lamps within
    const inner = top.map(v => ({x: v.x + (x - v.x)*0.05, y: v.y + (y - v.y)*0.05}));
    ball_shape(inner);
    ctx.strokeStyle = '#ed97cf66';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = '#d9cff088';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(top[2].x, top[2].y);
    for (const k of [3, 4, 5, 6]) {
        ctx.lineTo(top[k].x, top[k].y);
    }
    ctx.stroke();
}

function ball_stairs_draw(x, y, steps)
{
    const [last, high] = ball_keep_steps[steps - 1];
    const [first] = ball_keep_steps[0];
    const wide = 30;
    const count = steps*5;
    for (let q = 0; q < 4; ++q) {
        const a = q*Math.PI/2;
        const cos = Math.cos(a);
        const sin = Math.sin(a);
        function at(k, side) {
            const r = first*0.98 + (last*0.9 - first*0.98)*k;
            return ball_up(x + cos*r - sin*side, y + sin*r + cos*side, high*k);
        }
        ball_shape([at(0, -wide), at(1, -wide), at(1, wide), at(0, wide)]);
        ctx.fillStyle = '#1b1626';
        ctx.fill();
        ctx.strokeStyle = '#8c7dac';
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        for (let i = 1; i <= count; ++i) {
            const p = at(i/count, -wide);
            const to = at(i/count, wide);
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(to.x, to.y);
        }
        ctx.stroke();
        // the gate at its foot, dark, a lamp at each side
        const gate = [at(-0.04, -wide - 6), at(0.13, -wide + 4), at(0.13, wide - 4), at(-0.04, wide + 6)];
        ball_shape(gate);
        ctx.fillStyle = '#030204';
        ctx.fill();
        for (const side of [-wide - 10, wide + 10]) {
            const p = at(0.02, side);
            ctx.fillStyle = '#ffc3e4';
            ctx.beginPath();
            ctx.arc(p.x, p.y, 4, 0, Math.PI*2);
            ctx.fill();
        }
    }
}

// ---- the army

function ball_sprite(name, x, y, angle, k = 1, alpha = 1)
{
    return sprite_draw_box(world_art(name) || name, null, ball_sizes[name]*k, x, y, angle, alpha);
}

// How far a sight reaches from there along an angle, `far` at the most, before a standing stone or the keep stops what
// is fired along it (ball_shot_meets), so that cover shows (m)
function ball_sight_far(x, y, a, far)
{
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    let out = far;
    if (ball_run.keep) {
        const reach = ball_keep_reach();
        const along = (ball_keep.x - x)*cos + (ball_keep.y - y)*sin;
        const aside = Math.abs((ball_keep.y - y)*cos - (ball_keep.x - x)*sin);
        if ((aside < reach) && (along > reach)) {
            out = Math.min(out, along - Math.sqrt(reach*reach - aside*aside));
        }
    }
    const thin = ball_stone.thin + ball_sight.r;
    const wide = ball_stone.wide + ball_sight.r;
    for (const v of ball_run.stones) {
        if (!ball_stone_stands(v) || (Math.abs(v.x - x) > far + wide) || (Math.abs(v.y - y) > far + wide)) {
            continue;
        }
        // the stone lying along the axes: from where to where along the sight it is between its thin sides, and between
        // its wide ones
        const turned = {cos: Math.cos(v.a), sin: Math.sin(v.a)};
        const u = (x - v.x)*turned.cos + (y - v.y)*turned.sin;
        const w = (y - v.y)*turned.cos - (x - v.x)*turned.sin;
        const du = (cos*turned.cos + sin*turned.sin) || 1e-9;
        const dw = (sin*turned.cos - cos*turned.sin) || 1e-9;
        const enters = Math.max(-u/du - thin/Math.abs(du), -w/dw - wide/Math.abs(dw));
        const leaves = Math.min(-u/du + thin/Math.abs(du), -w/dw + wide/Math.abs(dw));
        // (one that begins in there, a stone's own, goes out)
        if ((enters > 0) && (enters < leaves)) {
            out = Math.min(out, enters);
        }
    }
    return out;
}

// The sights: of a block that takes aim, side by side; of a stone's eye; and the lane of the executioner's throw. Thin
// while they follow you, bright once they are fixed
function ball_render_sights()
{
    const s = ball_run;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = ball_colors.aim;
    for (const block of s.blocks) {
        if ((block.mode !== 'aim') || (block.shaken > 0) || (block.still > 0)) {
            continue;
        }
        const fixed = block.left < ball_volley.fixed;
        ctx.globalAlpha = fixed ? 0.85 : 0.32;
        ctx.lineWidth = fixed ? 4.5 : 2.4;
        ctx.beginPath();
        for (const v of block.men) {
            const far = ball_fires(v, block) ? ball_sight_far(v.x, v.y, block.a, ball_sight.far) : 0;
            if (far > ball_sight.from) {
                ctx.moveTo(v.x + Math.cos(block.a)*ball_sight.from, v.y + Math.sin(block.a)*ball_sight.from);
                ctx.lineTo(v.x + Math.cos(block.a)*far, v.y + Math.sin(block.a)*far);
            }
        }
        ctx.stroke();
    }
    for (const block of s.blocks) {
        if (block.phase === 'aims') {
            ball_charge_draw(block, block.left < ball_ride.fixed, distance(block, player) + ball_ride.past);
        }
        if ((block.mode === 'press') && (block.shaken <= 0)) {
            ball_charge_draw(block, true, Math.min(distance(block, player) + 90, 420));
        }
    }
    for (const {x, y, aims} of s.stones) {
        if (aims) {
            const fixed = aims.left < 0.3;
            const far = ball_sight_far(x, y, aims.a, ball_eye.reach);
            ctx.globalAlpha = fixed ? 0.8 : 0.28;
            ctx.lineWidth = fixed ? 4 : 2;
            ctx.beginPath();
            ctx.moveTo(x + Math.cos(aims.a)*ball_sight.from, y + Math.sin(aims.a)*ball_sight.from);
            ctx.lineTo(x + Math.cos(aims.a)*far, y + Math.sin(aims.a)*far);
            ctx.stroke();
        }
    }
    ctx.restore();
    const {giant: g} = s;
    if (g && !g.gone && (g.mode === 'aim')) {
        for (const a of ball_giant_lanes(g)) {
            ball_lane_draw(g, a, g.t > ball_giant.aims - ball_giant.fixed);
        }
    }
    if (g && !g.gone && (g.mode === 'spin')) {
        ctx.save();
        ctx.strokeStyle = ball_colors.aim;
        ctx.globalAlpha = 0.5;
        ctx.lineWidth = 3;
        ctx.setLineDash([20, 14]);
        ctx.lineDashOffset = -clock*120;
        ctx.beginPath();
        ctx.arc(g.x, g.y, ball_giant.whirls + ball_giant.size, 0, Math.PI*2);
        ctx.stroke();
        ctx.restore();
    }
}

// Where a wedge of riders will run, or a block comes on: a band as wide as they are, so far (m), and arrows along it;
// bright once it is fixed
function ball_charge_draw(block, fixed, far)
{
    const half = 150;
    ctx.save();
    ctx.translate(block.x, block.y);
    ctx.rotate(block.a);
    const light = ctx.createLinearGradient(140, 0, far, 0);
    light.addColorStop(0, fixed ? '#ff5baf66' : '#ff5baf2e');
    light.addColorStop(1, '#ff5baf00');
    ctx.fillStyle = light;
    ctx.fillRect(140, -half, far - 140, half*2);
    ctx.strokeStyle = fixed ? '#fff0fa' : ball_colors.aim;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.lineWidth = fixed ? 9 : 6;
    for (let x = 220 + (clock*300 % 170); x < far; x += 170) {
        ctx.globalAlpha = (fixed ? 0.8 : 0.5)*clamp((far - x)/400, 0.05, 1);
        ctx.beginPath();
        ctx.moveTo(x - 30, -52);
        ctx.lineTo(x, 0);
        ctx.lineTo(x - 30, 52);
        ctx.stroke();
    }
    ctx.restore();
}

function ball_lane_draw(g, a, fixed)
{
    const wide = ball_giant.size + 6;
    ctx.save();
    ctx.translate(g.x, g.y);
    ctx.rotate(a);
    const light = ctx.createLinearGradient(60, 0, ball_giant.far, 0);
    light.addColorStop(0, fixed ? '#ff5bafaa' : '#ff5baf55');
    light.addColorStop(1, '#ff5baf00');
    ctx.fillStyle = light;
    ctx.fillRect(60, -wide, ball_giant.far - 60, wide*2);
    ctx.strokeStyle = fixed ? '#fff0fa' : ball_colors.aim;
    ctx.globalAlpha = 0.8;
    ctx.lineWidth = 2.4/zoom;
    ctx.setLineDash([18, 12]);
    ctx.lineDashOffset = -clock*160;
    for (const k of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(60, k*wide);
        ctx.lineTo(ball_giant.far, k*wide);
        ctx.stroke();
    }
    ctx.restore();
}

// One of them: his shadow, his feet a step apart, he, his shield before him; one that flies is larger, higher, and
// turns
function ball_man_draw(v, block)
{
    if (v.kind === 'cart') {
        ball_cart_draw(v);
        return;
    }
    const z = v.z || 0;
    const k = 1 + z*0.35;
    if (v.kind === 'rider') {
        ball_rider_draw(v, k, z);
        return;
    }
    const cos = Math.cos(v.a)*k;
    const sin = Math.sin(v.a)*k;
    const lies = v.down > 0;
    ball_shadow(v.x + 7 + z*44, v.y + 9 + z*52, 25*k, 21*k, v.a, 0.55 - z*0.2);
    if (block && !lies) {
        // left, right: all of a block with the beat
        const step = (v.moves > 6) ? Math.sin(ball_beat()*Math.PI)*8.5 : 0;
        ball_sprite('guard-foot', v.x + cos*(step - 2) + sin*9.5, v.y + sin*(step - 2) - cos*9.5, v.a, k);
        ball_sprite('guard-foot', v.x - cos*(step + 2) - sin*9.5, v.y - sin*(step + 2) + cos*9.5, v.a, k);
    }
    ball_sprite('guard', v.x, v.y, v.a, k);
    const far = lies ? 26 : 19;
    ball_sprite('guard-shield', v.x + cos*far, v.y + sin*far, v.a + (lies ? 0.9 : 0), k);
    if (block?.still > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        arcade_glow(v.x, v.y, 30, ball_colors.tether, 0.3 + 0.2*Math.sin(clock*30 + v.slot));
        ctx.restore();
    }
}

function ball_rider_draw(v, k, z)
{
    ball_shadow(v.x + 12 + z*44, v.y + 16 + z*52, 50*k, 25*k, v.a, 0.5 - z*0.2);
    const fast = clamp((v.moves - 160)/260, 0, 1);
    if (fast && (Math.random() < ball_frame.dt*9)) {
        ball_dust(v.x - Math.cos(v.a)*46, v.y - Math.sin(v.a)*46, 17, 0.7, -v.vx*0.08, -v.vy*0.08);
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    arcade_glow(v.x - Math.cos(v.a)*54*k, v.y - Math.sin(v.a)*54*k, 20 + fast*22, ball_colors.hot, 0.4 + fast*0.4);
    ctx.restore();
    ball_sprite('rider', v.x + Math.cos(v.a)*8*k, v.y + Math.sin(v.a)*8*k, v.a, k);
}

function ball_cart_draw(v)
{
    ball_shadow(v.x + 9, v.y + 12, 38, 27, v.a, 0.55);
    ball_sprite('powder-cart', v.x, v.y, v.a);
    const lit = v.fuse !== undefined;
    const k = lit ? 1 : 0.35 + 0.3*Math.sin(clock*5 + v.x);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    arcade_glow(v.x, v.y, lit ? 90 : 46, ball_colors.hot, k*0.7);
    ctx.restore();
}

// ---- the executioner

function ball_giant_draw()
{
    const {giant: g} = ball_run;
    if (!g || g.gone || !in_view(g, 200)) {
        return;
    }
    const down = ['stun', 'falls'].includes(g.mode);
    const k = down ? 0.96 : 1;
    ball_shadow(g.x + 22, g.y + 30, 96, 80, g.a, 0.55);
    if (!down) {
        const step = g.moves ? Math.sin(ball_beat()*Math.PI/2)*22 : 0;
        for (const side of [-1, 1]) {
            const far = step*side;
            ball_sprite('guard-foot', g.x + Math.cos(g.a)*far - Math.sin(g.a)*side*31, g.y + Math.sin(g.a)*far + Math.cos(g.a)*side*31, g.a, 2.9);
        }
    }
    const shakes = down ? Math.sin(g.t*26)*Math.max(0, 0.6 - g.t)*0.25 : 0;
    ball_sprite('executioner', g.x, g.y, g.a + shakes, k*(1 + ((ball_run.t - g.struck < 0.12) ? 0.05 : 0)));
    if (down) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        arcade_glow(g.x, g.y, 120, ball_colors.gold, 0.22 + 0.12*Math.sin(clock*9));
        ctx.restore();
    }
    // his plates, round him
    const n = g.all;
    ctx.save();
    ctx.lineCap = 'butt';
    ctx.lineWidth = 7;
    for (let i = 0; i < n; ++i) {
        const a = -Math.PI/2 + i/n*Math.PI*2;
        ctx.strokeStyle = (i < g.plates) ? ball_colors.steel : '#2a2434';
        ctx.globalAlpha = (i < g.plates) ? 0.9 : 0.6;
        ctx.beginPath();
        ctx.arc(g.x, g.y, 116, a + 0.06, a + Math.PI*2/n - 0.06);
        ctx.stroke();
    }
    ctx.restore();
}

// What he swings, each with its chain from his hand
function ball_giant_balls_draw()
{
    const {giant: g} = ball_run;
    if (!g || g.gone) {
        return;
    }
    for (const m of g.balls) {
        const hand = {x: g.x + Math.cos(g.a + 0.75*m.hand)*56, y: g.y + Math.sin(g.a + 0.75*m.hand)*56};
        if (g.mode !== 'falls') {
            ctx.save();
            for (const [color, wide, dash] of [['#0b0a10', 13, []], ['#8d91a3', 8, [15, 8]], ['#e3e6f0', 2.5, [15, 8]]]) {
                ctx.strokeStyle = color;
                ctx.lineWidth = wide;
                ctx.setLineDash(dash);
                ctx.beginPath();
                ctx.moveTo(hand.x, hand.y);
                ctx.lineTo(m.x, m.y);
                ctx.stroke();
            }
            ctx.restore();
        }
        const fast = clamp((Math.hypot(m.vx, m.vy) - 420)/300, 0, 1);
        ball_shadow(m.x + 18, m.y + 24, m.r*1.05, m.r, 0, 0.5);
        if (fast > 0.05) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            arcade_glow(m.x, m.y, m.r*2.5, ball_colors.aim, fast*0.5);
            ctx.restore();
        }
        ball_sprite('iron-star', m.x, m.y, m.turned, m.r/44);
        ctx.drawImage(ball_light_get(), m.x - m.r, m.y - m.r, m.r*2, m.r*2);
    }
}

// ---- the ball

function ball_light_get()
{
    if (!ball_light) {
        ball_light = arcade_canvas(128, function (draw) {
            const g = draw.createRadialGradient(44, 38, 4, 64, 64, 64);
            g.addColorStop(0, '#fff4e066');
            g.addColorStop(0.3, '#fff4e014');
            g.addColorStop(0.52, '#00000000');
            g.addColorStop(0.9, '#04020696');
            g.addColorStop(1, '#040206c0');
            draw.fillStyle = g;
            draw.beginPath();
            draw.arc(64, 64, 63, 0, Math.PI*2);
            draw.fill();
        });
    }
    return ball_light;
}

// The way it has come, where it was fast: a tail that narrows and cools
function ball_render_trail(b)
{
    const {trail} = b;
    if ((trail.length < 3) || (b.hot < 0.04)) {
        return;
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const [color, wide, strong] of [[ball_colors.hot, 0.95, 0.16], [ball_colors.white, 0.42, 0.2]]) {
        ctx.fillStyle = color;
        for (let i = 1; i < trail.length; ++i) {
            const p = trail[i - 1];
            const q = trail[i];
            const d = Math.hypot(q.x - p.x, q.y - p.y);
            if (d < 0.5) {
                continue;
            }
            const k0 = (i - 1)/trail.length;
            const k1 = i/trail.length;
            const nx = -(q.y - p.y)/d*b.r*wide;
            const ny = (q.x - p.x)/d*b.r*wide;
            ctx.globalAlpha = strong*k1*q.hot;
            ctx.beginPath();
            ctx.moveTo(p.x + nx*k0, p.y + ny*k0);
            ctx.lineTo(q.x + nx*k1, q.y + ny*k1);
            ctx.lineTo(q.x - nx*k1, q.y - ny*k1);
            ctx.lineTo(p.x - nx*k0, p.y - ny*k0);
            ctx.fill();
        }
    }
    ctx.restore();
}

// The tether: lines of force between you and it, drawn tight or hanging; none while it is thrown
function ball_render_tether(b)
{
    if (!['tied', 'whirl'].includes(b.mode) || (state === 'dead')) {
        return;
    }
    const rope = ball_rope_now();
    const dx = b.x - player.x;
    const dy = b.y - player.y;
    const d = Math.hypot(dx, dy) || 1;
    const tight = clamp((d - rope.near)/(rope.long - rope.near), 0, 1);
    const nx = -dy/d;
    const ny = dx/d;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.strokeStyle = ball_colors.tether;
    for (let i = -1; i <= 1; ++i) {
        const bow = (i*(13 + (1 - tight)*46) + Math.sin(clock*7 + i*2.1)*(3 + (1 - tight)*7));
        ctx.globalAlpha = (i ? 0.2 : 0.42) + b.hot*0.22;
        ctx.lineWidth = i ? 2.2 : 3.4;
        ctx.beginPath();
        ctx.moveTo(player.x + dx/d*16, player.y + dy/d*16);
        ctx.quadraticCurveTo(player.x + dx*0.5 + nx*bow, player.y + dy*0.5 + ny*bow, b.x - dx/d*12, b.y - dy/d*12);
        ctx.stroke();
    }
    ctx.restore();
}

function ball_render_ball(b)
{
    const high = ['out', 'back'].includes(b.mode) ? 1 : 0.25 + b.hot*0.5;
    const k = b.r/50;
    ball_shadow(b.x + 12*k + high*26, b.y + 15*k + high*30, b.r*1.02, b.r*0.96, 0, 0.6 - high*0.18);
    if (b.hot > 0.05) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        arcade_glow(b.x, b.y, b.r*2.4, ball_colors.hot, b.hot*0.36);
        ctx.restore();
    }
    ball_sprite('wrecking-ball', b.x, b.y, b.turned, k);
    if (b.r > ball_sizes_now.second + 6) {
        ball_iron_draw(b);
    }
    ctx.drawImage(ball_light_get(), b.x - b.r, b.y - b.r, b.r*2, b.r*2);
    if (b.hot > 0.05) {
        ball_sprite('wrecking-ball-hot', b.x, b.y, b.turned, k, b.hot*0.92);
    }
}

// All the iron on it: pieces of what was broken, layer on layer, turning with it
function ball_iron_draw(b)
{
    const count = Math.round(clamp((b.r - ball_sizes_now.second)/(ball_storm.r - ball_sizes_now.second), 0, 1)*84);
    const size = b.r/70;
    for (let i = 0; i < count; ++i) {
        const a = i*2.39996 + b.turned;
        const r = b.r*(0.36 + 0.62*Math.sqrt((i + 0.5)/84));
        ball_scrap_stamp(b.x + Math.cos(a)*r, b.y + Math.sin(a)*r, a + i, i % 4, size*(0.8 + (i % 5)*0.14));
    }
}

// The pieces that rise and come to it
function ball_render_pieces()
{
    const {storm} = ball_run;
    if (!storm) {
        return;
    }
    for (const v of storm.pieces) {
        if (in_view(v, 60)) {
            if (v.z) {
                ball_shadow(v.x + v.z*34, v.y + v.z*42, 13*v.size, 9*v.size, v.a, 0.35);
            }
            ball_scrap_stamp(v.x, v.y, v.a, v.n, v.size*(1 + v.z*0.5));
        }
    }
}

// The pieces as pictures, for where many are drawn at once
const ball_scrap_art = [];

function ball_scrap_stamp(x, y, a, n, size)
{
    let art = ball_scrap_art[n];
    if (!art) {
        art = ball_scrap_art[n] = arcade_canvas(96, function (draw) {
            draw.translate(48, 48);
            draw.scale(2, 2);
            draw.lineJoin = 'round';
            ball_scrap_piece(draw, n);
        });
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.drawImage(art, -24*size, -24*size, 48*size, 48*size);
    ctx.restore();
}

// The first stone of the long row, until it goes
function ball_render_first()
{
    const s = ball_run;
    if ((s.stage !== 2) || (s.rings < 3) || (s.felled > s.row_from)) {
        return;
    }
    const v = ball_row_first();
    if (!v || (v.up < 1)) {
        return;
    }
    ctx.save();
    ctx.strokeStyle = ball_colors.gold;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.lineWidth = 6;
    const beat = 0.5 + 0.5*Math.cos(ball_beat()*Math.PI*2);
    for (let i = 0; i < 3; ++i) {
        const x = 96 + i*44 + beat*12;
        ctx.save();
        ctx.translate(v.x, v.y);
        ctx.rotate(v.a);
        ctx.globalAlpha = 0.9 - i*0.25;
        ctx.beginPath();
        ctx.moveTo(-x - 20, -34);
        ctx.lineTo(-x + 12, 0);
        ctx.lineTo(-x - 20, 34);
        ctx.stroke();
        ctx.restore();
    }
    ctx.restore();
}

// Where a throw will go, while it whirls
function ball_render_aim()
{
    const aim = ball_aim();
    const a = Math.atan2(aim.y - player.y, aim.x - player.x);
    ctx.save();
    ctx.strokeStyle = ball_colors.gold;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.lineWidth = 3.4/zoom;
    ctx.globalAlpha = 0.85;
    const d = distance(aim, player);
    for (let i = 240; i < d - 30; i += 74) {
        const at = i + (clock*150 % 74);
        const x = player.x + Math.cos(a)*at;
        const y = player.y + Math.sin(a)*at;
        ctx.beginPath();
        ctx.moveTo(x - Math.cos(a - 0.7)*17, y - Math.sin(a - 0.7)*17);
        ctx.lineTo(x, y);
        ctx.lineTo(x - Math.cos(a + 0.7)*17, y - Math.sin(a + 0.7)*17);
        ctx.stroke();
    }
    ctx.setLineDash([16, 13]);
    ctx.lineDashOffset = -clock*40;
    ctx.beginPath();
    ctx.arc(aim.x, aim.y, 74, 0, Math.PI*2);
    ctx.stroke();
    ctx.restore();
}

// How much of the whirl is left, round your ship; it blinks as it runs out
function ball_render_charge()
{
    if (ball_run.storm) {
        return;
    }
    const left = clamp(player.energy/100, 0, 1);
    const low = left < 0.25;
    const r = 44/zoom;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineWidth = 5/zoom;
    ctx.globalAlpha = 0.28;
    ctx.strokeStyle = '#05060c';
    ctx.beginPath();
    ctx.arc(player.x, player.y, r, 0, Math.PI*2);
    ctx.stroke();
    ctx.globalAlpha = (low && (clock*8 % 2 < 1)) ? 0.4 : 0.95;
    ctx.strokeStyle = low ? '#ff6a5c' : '#bff1ff';
    ctx.lineWidth = 3.4/zoom;
    ctx.beginPath();
    ctx.arc(player.x, player.y, r, -Math.PI/2, -Math.PI/2 + Math.PI*2*left);
    ctx.stroke();
    ctx.restore();
}

// ---- the Iron Stair

// Its steps: bows of steel before it, one behind the other; a blow takes the outermost
function ball_stair_draw(v)
{
    if (!ball_run.storm && !ball_perched()) {
        ball_steps_draw(v.x, v.y, v.angle, ball_stair_steps(v), v.r);
    }
}

function ball_steps_draw(x, y, angle, steps, from)
{
    ctx.save();
    ctx.lineCap = 'butt';
    for (let i = 0; i < steps; ++i) {
        const r = from + 24 + i*15;
        const half = 1.25 - i*0.09;
        for (const [color, wide] of [['#0b0a10', 13], [(i % 2) ? '#7d8194' : '#a3a8ba', 9], ['#eef0f8', 2]]) {
            ctx.strokeStyle = color;
            ctx.lineWidth = wide;
            ctx.beginPath();
            ctx.arc(x, y, r - ((wide === 2) ? 3 : 0), angle - half, angle + half);
            ctx.stroke();
        }
    }
    ctx.restore();
}

function ball_stair_over(v, s)
{
    if (s.exposed > 0) {
        boss_glow(v.x, v.y, v.r*0.9, ball_colors.hot, 0.5 + 0.2*Math.sin(clock*12));
    }
}

// ---- the map

// The minimap and the chart: the keep, the stones, the ranks and the ball
function ball_render_map(draw, sx, sy, w, h, left = 0, top = 0)
{
    const s = ball_run;
    if (!s.stage) {
        return;
    }
    draw.save();
    draw.fillStyle = '#231c30';
    draw.globalAlpha = 0.8;
    draw.fillRect(0, 0, w, h);
    draw.globalAlpha = 1;
    draw.translate(-left*sx, -top*sy);
    if (s.keep) {
        draw.fillStyle = '#6a5d86';
        draw.beginPath();
        draw.arc(ball_keep.x*sx, ball_keep.y*sy, Math.max(3, ball_keep.r*sx), 0, Math.PI*2);
        draw.fill();
    }
    for (const v of s.stones) {
        draw.fillStyle = v.ring ? '#ed97cf' : '#8c7dac';
        draw.fillRect(v.x*sx - 1.2, v.y*sy - 1.2, 2.4, 2.4);
    }
    draw.fillStyle = '#ff8a5e';
    for (const block of s.blocks) {
        draw.save();
        draw.translate(block.x*sx, block.y*sy);
        draw.rotate(block.a);
        draw.fillRect(-2, -3.5, 4, 7);
        draw.restore();
    }
    if (s.giant && !s.giant.gone) {
        draw.fillStyle = ball_colors.gold;
        draw.beginPath();
        draw.arc(s.giant.x*sx, s.giant.y*sy, 4, 0, Math.PI*2);
        draw.fill();
    }
    if (s.ball) {
        draw.fillStyle = ball_colors.hot;
        draw.beginPath();
        draw.arc(s.ball.x*sx, s.ball.y*sy, Math.max(1.8, s.ball.r*sx), 0, Math.PI*2);
        draw.fill();
    }
    draw.restore();
}
