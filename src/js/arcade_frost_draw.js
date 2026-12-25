// How Cryosphere's lake looks (its rules: arcade_frost.js): clear ice with its fractures and the bubbles frozen in it,
// under it the face and the works of a great clock, which turns only as time runs; the Sentinels and what they are made
// of; the lines they fix on you as you stop; and time itself: snow that hangs in the air, and the cold at the edges.

// The ice's shading is painted once, so many px a metre; its fractures are kept in pieces so many m wide
const frost_ice_paint = {shade: 0.4, piece: 800, plate: 470};
let frost_ice = null;
let frost_edge = null;
let frost_still = null;
pictures_keep(function () {
    frost_ice = null;
    frost_edge = null;
    frost_still = null;
    frost_shadow.art = null;
});
const frost_colors = {
    ink: '#0b1a2a', white: '#f2fdff', pale: '#c9f4ff', blue: '#8be9ff', deep: '#0a2f42', line: '#ff5baf', gold: '#ffd45e', mine: '#ffe9a8',
};
// its drawings (src/sprites/worlds/cryosphere/): how wide each is drawn (m)
const frost_sizes = {'sentinel': 90, 'sentinel-fan': 100, 'ice-star': 96, 'icicle': 62, 'hour': 122, 'ice-column': 128, 'frost-crystal': 220, 'crystal-arm': 210};
// What is high is seen from over the middle of the view, from so high up (m): its top lies further out than its foot
const frost_camera = 1350;
const frost_look = {x: 0, y: 0};
// What broken ice looks like: the outlines of its pieces
const frost_piece_shapes = [
    [[-12, -3], [4, -7], [13, 1], [-2, 6]],
    [[-5, -11], [5, -6], [3, 9], [-4, 5]],
    [[-9, 0], [0, -5], [10, 2], [-1, 5]],
    [[-6, -6], [7, -3], [1, 8]],
];
// The snow in the air: how many flakes, how fast they fall and drift (px/s), how much nearer than the ice they are
const frost_snow = {count: 90, fall: 46, drift: 22, near: 1.25};
// As time stands: how far in the frost at the edges stands (0 to 1, the cold's), and how dark the view goes (0 to 1)
const frost_edges = {still: 0.34, dark: 0.3};

// ---- the lake

function frost_ice_get()
{
    if (frost_ice) {
        return frost_ice;
    }
    const [wide, high] = frost_ground.extent;
    const {shade} = frost_ice_paint;
    const random = visual_random_from_seed(5518);
    const canvas = picture_canvas(Math.ceil(wide*shade), Math.ceil(high*shade));
    const draw = canvas.getContext('2d', {alpha: false});
    draw.scale(shade, shade);
    frost_ice_shade(draw, random, wide, high);
    frost_ice = {canvas, cracks: frost_cracks(random, wide, high), bubbles: frost_bubbles(random, wide, high)};
    return frost_ice;
}

// The ice's colours: light from the depth in the middle, the aurora's ribbons mirrored in it, snow blown over it
function frost_ice_shade(draw, random, wide, high)
{
    const {x, y, r} = frost_face;
    const g = draw.createRadialGradient(x, y, 60, x, y, 2500);
    for (const [at, color] of [[0, '#2a7f96'], [0.2, '#1b657d'], [0.42, '#104557'], [0.75, '#0a2c3d'], [1, '#07202f']]) {
        g.addColorStop(at, color);
    }
    draw.fillStyle = g;
    draw.fillRect(0, 0, wide, high);
    function spot(px, py, pr, color, strong, flat = 1, turn = 0) {
        draw.save();
        draw.translate(px, py);
        draw.rotate(turn);
        draw.scale(1, flat);
        const s = draw.createRadialGradient(0, 0, 0, 0, 0, pr);
        s.addColorStop(0, color);
        s.addColorStop(1, `${color.slice(0, 7)}00`);
        draw.globalAlpha = strong;
        draw.fillStyle = s;
        draw.fillRect(-pr, -pr, pr*2, pr*2);
        draw.restore();
    }
    // clouds in the depth
    for (let i = 0; i < 170; ++i) {
        const dark = random() < 0.55;
        spot(random()*wide, random()*high, 120 + random()*340, dark ? '#04141f' : '#2d8fa6', 0.1 + random()*0.16, 0.4 + random()*0.6, random()*3);
    }
    // the aurora: ribbons of green and violet, each a row of soft spots along a wave
    for (const [y0, tilt, color, strong] of [[520, 0.09, '#2ee6a0', 0.09], [980, -0.06, '#7a6bff', 0.12], [1720, 0.1, '#35e0b4', 0.1], [2300, -0.08, '#8a5bff', 0.12], [2820, 0.05, '#2ee6a0', 0.08]]) {
        const phase = random()*6;
        for (let px = -200; px < wide + 200; px += 46) {
            const py = y0 + px*tilt + Math.sin(px/520 + phase)*150 + Math.sin(px/190 + phase*2)*34;
            spot(px, py, 150 + 60*Math.sin(px/330 + phase), color, strong*(0.6 + 0.4*Math.sin(px/260 + phase*3)), 1.9, 0.12);
        }
    }
    // snow blown over the ice, thicker towards the shores
    for (let i = 0; i < 260; ++i) {
        const px = random()*wide;
        const py = random()*high;
        const off = Math.hypot((px - x)/1.35, py - y);
        if (off < r*(0.75 + random()*0.5)) {
            continue;
        }
        spot(px, py, 60 + random()*230, '#d9f3fb', 0.05 + 0.2*clamp((off - r)/900, 0, 1)*random(), 0.16 + random()*0.2, -0.32 + random()*0.2);
    }
}

// The fractures: the lake's plates, their seams bent as ice breaks, and finer ones that run into them. By piece: a path
// for each of three widths
function frost_cracks(random, wide, high)
{
    const {plate, piece} = frost_ice_paint;
    const out = {};
    function segment(a, b, width) {
        const key = `${Math.floor((a[0] + b[0])/2/piece)},${Math.floor((a[1] + b[1])/2/piece)}`;
        out[key] = out[key] || [new Path2D(), new Path2D(), new Path2D()];
        out[key][width].moveTo(a[0], a[1]);
        out[key][width].lineTo(b[0], b[1]);
    }
    function bend(a, b, off, width) {
        const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (long < 26) {
            segment(a, b, width);
            return;
        }
        const k = (random() - 0.5)*off;
        const mid = [(a[0] + b[0])/2 - (b[1] - a[1])*k, (a[1] + b[1])/2 + (b[0] - a[0])*k];
        bend(a, mid, off, width);
        bend(mid, b, off, width);
        // now and then a finer one runs off
        if ((width > 0) && (long < 130) && (random() < 0.16)) {
            const a0 = Math.atan2(b[1] - a[1], b[0] - a[0]) + ((random() < 0.5) ? -1 : 1)*(0.5 + random()*0.7);
            const far = 60 + random()*190;
            bend(mid, [mid[0] + Math.cos(a0)*far, mid[1] + Math.sin(a0)*far], 0.42, width - 1);
        }
    }
    const sites = [];
    const rows = Math.ceil(high/(plate*0.866)) + 3;
    const cols = Math.ceil(wide/plate) + 3;
    for (let r = 0; r < rows; ++r) {
        for (let c = 0; c < cols; ++c) {
            sites.push({x: (c - 1 + (r % 2)/2 + (random() - 0.5)*0.75)*plate, y: (r - 1 + (random() - 0.5)*0.75)*plate*0.866, r, c});
        }
    }
    for (const v of sites) {
        let points = [[v.x - 900, v.y - 900], [v.x + 900, v.y - 900], [v.x + 900, v.y + 900], [v.x - 900, v.y + 900]];
        for (const vv of sites) {
            if ((vv !== v) && (Math.abs(vv.r - v.r) < 3) && (Math.abs(vv.c - v.c) < 3)) {
                points = arcade_half(points, v, vv);
            }
        }
        for (let i = 0; i < points.length; ++i) {
            const a = points[i];
            const b = points[(i + 1) % points.length];
            // (each seam lies between two plates: it is kept once)
            if ((a[0] < b[0]) || ((a[0] === b[0]) && (a[1] < b[1]))) {
                bend(a, b, 0.4, (random() < 0.4) ? 2 : 1);
            }
        }
    }
    return out;
}

// Bubbles that froze on their way up, in stacks
function frost_bubbles(random, wide, high)
{
    const out = [];
    for (let i = 0; i < 150; ++i) {
        const x = random()*wide;
        const y = random()*high;
        for (let k = 0, most = 3 + random()*9; k < most; ++k) {
            const r = 3 + random()*random()*17;
            const at = {x: x + (random() - 0.5)*130, y: y + (random() - 0.5)*90};
            for (let n = 0, high_most = 1 + random()*4; n < high_most; ++n) {
                out.push({x: at.x + n*2.2, y: at.y + n*3.4, r: r*(1 - n*0.14), strong: 0.1 + random()*0.16});
            }
        }
    }
    return out;
}

// What is drawn into the ice for good, in a part of it: the clock's face, the bubbles, the fractures, all that broke
// here
function frost_ice_details(draw, box, beyond)
{
    const {piece} = frost_ice_paint;
    const {cracks, bubbles} = frost_ice_get();
    function within(v, r) {
        return (v.x + r > box.x) && (v.x - r < box.x + box.w) && (v.y + r > box.y) && (v.y - r < box.y + box.h);
    }
    draw.lineCap = 'round';
    draw.lineJoin = 'round';
    if (!beyond && within(frost_face, frost_face.r + 140)) {
        frost_face_paint(draw);
    }
    draw.fillStyle = '#dff7ff';
    for (const v of bubbles) {
        if (within(v, v.r)) {
            draw.globalAlpha = v.strong;
            draw.beginPath();
            draw.arc(v.x, v.y, v.r, 0, Math.PI*2);
            draw.fill();
        }
    }
    draw.globalAlpha = 1;
    for (let i = Math.floor(box.x/piece) - 1; i <= (box.x + box.w)/piece + 1; ++i) {
        for (let j = Math.floor(box.y/piece) - 1; j <= (box.y + box.h)/piece + 1; ++j) {
            const paths = cracks[`${i},${j}`];
            for (const [n, path] of (paths || []).entries()) {
                // (a fracture goes down into the ice: seen a little from the side, a veil hangs under its edge)
                draw.save();
                draw.strokeStyle = `rgba(214, 247, 255, ${0.05 + n*0.02})`;
                draw.lineWidth = 3.4;
                for (let k = 0; k < 3 + n*2; ++k) {
                    draw.translate(1.9, 2.7);
                    draw.stroke(path);
                }
                draw.restore();
                draw.strokeStyle = `rgba(236, 252, 255, ${0.3 + n*0.17})`;
                draw.lineWidth = 0.8 + n*0.6;
                draw.stroke(path);
            }
        }
    }
    for (const v of beyond ? [] : frost_run.marks) {
        if (within(v, 60)) {
            frost_mark_draw(draw, v);
        }
    }
}

// The clock's face, under the ice: its rings, sixty strokes, twelve hours, a star of frost in the middle
function frost_face_paint(draw)
{
    const {x, y, r} = frost_face;
    draw.save();
    draw.translate(x, y);
    function circle(at, width, color) {
        draw.strokeStyle = color;
        draw.lineWidth = width;
        draw.beginPath();
        draw.arc(0, 0, at, 0, Math.PI*2);
        draw.stroke();
    }
    circle(r, 34, '#04202e80');
    circle(r + 19, 3, '#bdeefa66');
    circle(r - 19, 3, '#bdeefa4d');
    circle(r*0.62, 2.5, '#bdeefa38');
    circle(r*0.6, 1.5, '#bdeefa2e');
    for (let i = 0; i < 60; ++i) {
        const a = i/60*Math.PI*2;
        const hour = !(i % 5);
        draw.strokeStyle = hour ? '#d9f7ff94' : '#bdeefa4d';
        draw.lineWidth = hour ? 9 : 3;
        draw.beginPath();
        draw.moveTo(Math.cos(a)*(r - 14), Math.sin(a)*(r - 14));
        draw.lineTo(Math.cos(a)*(r + 14), Math.sin(a)*(r + 14));
        draw.stroke();
    }
    for (let i = 0; i < 12; ++i) {
        const a = i/12*Math.PI*2 - Math.PI/2;
        draw.save();
        draw.rotate(a + Math.PI/2);
        draw.translate(0, -r*0.83);
        frost_numeral(draw, i || 12, 92, '#04202e8c', 17);
        frost_numeral(draw, i || 12, 92, '#c4eff9a6', 9);
        draw.restore();
    }
    // the star of frost: six arms, each with its twigs
    for (let i = 0; i < 6; ++i) {
        draw.save();
        draw.rotate(i*Math.PI/3);
        draw.strokeStyle = '#c4eff947';
        draw.lineWidth = 5;
        draw.beginPath();
        draw.moveTo(70, 0);
        draw.lineTo(r*0.56, 0);
        for (const [at, long] of [[150, 58], [235, 92], [330, 74], [420, 44]]) {
            for (const k of [-1, 1]) {
                draw.moveTo(at, 0);
                draw.lineTo(at + long*0.6, k*long);
            }
        }
        draw.stroke();
        draw.restore();
    }
    draw.restore();
}

// A Roman numeral, its strokes only, `high` m tall about its middle
function frost_numeral(draw, n, high, color, width)
{
    const text = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][n];
    const wide = {I: 26, V: 62, X: 58};
    let x = -[...text].reduce((v, vv) => v + wide[vv], 0)/2;
    const h = high/2;
    draw.strokeStyle = color;
    draw.lineWidth = width;
    draw.beginPath();
    for (const v of text) {
        const mid = x + wide[v]/2;
        if (v === 'I') {
            draw.moveTo(mid, -h);
            draw.lineTo(mid, h);
        }
        else if (v === 'V') {
            draw.moveTo(mid - 23, -h);
            draw.lineTo(mid, h);
            draw.lineTo(mid + 23, -h);
        }
        else {
            draw.moveTo(mid - 21, -h);
            draw.lineTo(mid + 21, h);
            draw.moveTo(mid + 21, -h);
            draw.lineTo(mid - 21, h);
        }
        x += wide[v];
    }
    draw.stroke();
}

// Where one stood: a star of cracks, and a few pieces of him
function frost_mark_draw(draw, v)
{
    draw.save();
    draw.translate(v.x, v.y);
    draw.rotate(v.a);
    draw.strokeStyle = '#e8fbff';
    draw.lineCap = 'round';
    draw.globalAlpha = 0.34;
    draw.lineWidth = 1.6;
    draw.beginPath();
    for (let i = 0; i < 7; ++i) {
        const a = i*0.9 + v.seed;
        const far = 16 + ((i*37 + v.seed*100) % 24);
        draw.moveTo(Math.cos(a)*4, Math.sin(a)*4);
        draw.lineTo(Math.cos(a + 0.12)*far*0.6, Math.sin(a + 0.12)*far*0.6);
        draw.lineTo(Math.cos(a)*far, Math.sin(a)*far);
    }
    draw.stroke();
    for (const [i, w] of v.pieces.entries()) {
        draw.save();
        draw.translate(w.x, w.y);
        draw.rotate(w.a);
        draw.globalAlpha = 0.75;
        frost_piece_paint(draw, i % frost_piece_shapes.length, w.size);
        draw.restore();
    }
    draw.restore();
}

function frost_piece_paint(draw, n, size)
{
    const points = frost_piece_shapes[n];
    draw.beginPath();
    for (const [i, [x, y]] of points.entries()) {
        draw[i ? 'lineTo' : 'moveTo'](x*size, y*size);
    }
    draw.closePath();
    draw.fillStyle = (n % 2) ? '#8fd6ea' : '#d5f6fe';
    draw.fill();
    draw.strokeStyle = '#ffffffb0';
    draw.lineWidth = 0.8;
    draw.stroke();
}

// Where a point so high over the ice is seen
function frost_up(x, y, z)
{
    const k = z/(frost_camera - z);
    return {x: x + (x - frost_look.x)*k, y: y + (y - frost_look.y)*k};
}

function frost_sprite(name, x, y, angle, k = 1, alpha = 1)
{
    return sprite_draw_box(world_art(name) || name, null, frost_sizes[name]*k, x, y, angle, alpha);
}

// ---- by layer

function frost_render_ground()
{
    const s = frost_run;
    if (!s.stage) {
        return;
    }
    const {shade} = frost_ice_paint;
    frost_look.x = camera.x + W/zoom/2;
    frost_look.y = camera.y + H/zoom/2;
    arcade_ground_draw(frost_ice_get().canvas, 1/shade, 0, 0, frost_ice_details);
    frost_render_works();
    for (const f of s.figures) {
        frost_render_heart(f);
    }
    for (const v of [...s.men, ...s.stars]) {
        if (in_view(v, 60)) {
            frost_shadow(v.x + 13, v.y + 17, 34*clamp(v.up, 0, 1));
        }
    }
    for (const v of enemies) {
        if ((v.hp > 0) && in_view(v, 90)) {
            frost_shadow(v.x + 20, v.y + 26, v.r*1.25);
        }
    }
    if (state !== 'dead') {
        frost_shadow(player.x + 18, player.y + 22, player.r*1.3);
    }
    if (s.mirror) {
        frost_render_mirror();
    }
    frost_render_lines();
}

// The mirror in the ice: the seams it is broken along, the star of frost that you and your reflections draw, and rings
// where one of them meets a column as you fly through
function frost_render_mirror()
{
    const s = frost_run;
    const {mirror: m} = s;
    const {x, y, r} = frost_face;
    const fresh = clamp(1 - (s.t - m.turned)/1.2, 0, 1);
    ctx.save();
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.strokeStyle = frost_colors.white;
    for (const [width, strong] of [[18, 0.25*fresh], [2.5, (s.frozen ? 0.2 : 0.4) + 0.6*fresh]]) {
        if (!strong) {
            continue;
        }
        ctx.globalAlpha = strong;
        ctx.lineWidth = width;
        ctx.beginPath();
        for (let i = 0; i < m.folds*2; ++i) {
            const a = Math.PI/2 + i*Math.PI/m.folds;
            ctx.moveTo(x, y);
            ctx.lineTo(x + Math.cos(a)*r*1.5, y + Math.sin(a)*r*1.5);
        }
        ctx.stroke();
    }
    // (its points are near each other, plain joints will do: round ones took as long again)
    ctx.lineJoin = 'bevel';
    if (m.path.length > 1) {
        frost_star_path(m);
    }
    if (s.stage === 3) {
        frost_render_rings();
    }
    ctx.restore();
}

// Your way over the ice and each reflection's, in light
function frost_star_path(m)
{
    const {frozen: z} = frost_run;
    const strong = z ? (z.over ? clamp(1 - z.t/3, 0, 1) : 1) : 0.6;
    const line = new Path2D();
    for (const [i, v] of [...m.path, player].entries()) {
        line[i ? 'lineTo' : 'moveTo'](v.x - frost_face.x, v.y - frost_face.y);
    }
    ctx.strokeStyle = frost_colors.blue;
    for (const v of [{turn: 0, over: false}, ...m.copies]) {
        ctx.save();
        ctx.translate(frost_face.x, frost_face.y);
        ctx.rotate(v.turn);
        ctx.scale(v.over ? -1 : 1, 1);
        // (only its bright line is added to the light of the ice: the wide band took twice as long so)
        for (const [width, alpha, op] of [[13, 0.17, 'source-over'], [3.6, 0.85, 'lighter']]) {
            ctx.globalCompositeOperation = op;
            ctx.globalAlpha = alpha*strong;
            ctx.lineWidth = width;
            ctx.stroke(line);
        }
        ctx.restore();
    }
}

function frost_render_rings()
{
    const s = frost_run;
    const {mirror: m} = s;
    const near = frost_mirror_ring();
    ctx.setLineDash([22, 13]);
    ctx.lineDashOffset = -clock*30;
    function circle(at, color, width, strong) {
        ctx.strokeStyle = color;
        ctx.globalAlpha = strong;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.arc(at.x, at.y, frost_column.r + 12, 0, Math.PI*2);
        ctx.stroke();
    }
    // (all of them while there is one of you in the mirror: later they are everywhere)
    for (const v of m.n ? [] : s.columns) {
        if (!v.gone && (v.up >= 1)) {
            circle(frost_unmirrored(m.copies[0], v), frost_colors.pale, 3, 0.42);
        }
    }
    if (near) {
        circle(near, frost_colors.gold, 5, 0.95);
    }
    ctx.setLineDash([]);
}

function frost_shadow(x, y, r)
{
    frost_shadow.art = frost_shadow.art || arcade_canvas(64, function (draw) {
        const g = draw.createRadialGradient(32, 32, 4, 32, 32, 32);
        g.addColorStop(0, '#02101a96');
        g.addColorStop(0.6, '#02101a5c');
        g.addColorStop(1, '#02101a00');
        draw.fillStyle = g;
        draw.fillRect(0, 0, 64, 64);
    });
    ctx.drawImage(frost_shadow.art, x - r, y - r*0.86, r*2, r*1.72);
}

// The clock's works under the ice: wheels that turn, and its hands, as time runs
function frost_render_works()
{
    const {x, y, r} = frost_face;
    if (!in_view({x, y}, r + 60)) {
        return;
    }
    const {hand} = frost_run;
    ctx.save();
    ctx.translate(x, y);
    ctx.lineJoin = 'round';
    for (const [wx, wy, wr, teeth, k] of [[-250, 160, 236, 36, 1], [150, 288, 150, 23, -36/23], [300, -120, 176, 27, 1.3], [-120, -300, 120, 18, -2]]) {
        ctx.save();
        ctx.translate(wx, wy);
        ctx.rotate(hand*2.4*k);
        frost_wheel_path(wr, teeth);
        ctx.strokeStyle = '#03141f';
        ctx.globalAlpha = 0.34;
        ctx.lineWidth = 13;
        ctx.stroke();
        ctx.strokeStyle = '#9fe4f5';
        ctx.globalAlpha = 0.26;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.restore();
    }
    // its two hands (the long one goes from under the ice as it comes up)
    for (const [turn, long, wide] of [[hand/12, r*0.5, 30], [hand, r*0.8, 22]]) {
        if (frost_run.rises && (turn === hand)) {
            continue;
        }
        ctx.save();
        ctx.rotate(turn - Math.PI/2);
        ctx.beginPath();
        ctx.moveTo(-70, 0);
        ctx.lineTo(-30, -wide);
        ctx.lineTo(long*0.82, -wide*0.45);
        ctx.lineTo(long, 0);
        ctx.lineTo(long*0.82, wide*0.45);
        ctx.lineTo(-30, wide);
        ctx.closePath();
        ctx.fillStyle = '#03141f';
        ctx.globalAlpha = 0.36;
        ctx.fill();
        ctx.strokeStyle = '#c4f1fb';
        ctx.globalAlpha = 0.5;
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
    }
    ctx.restore();
}

// A wheel of the works: its toothed rim, its hub and its spokes
function frost_wheel_path(r, teeth)
{
    ctx.beginPath();
    const step = Math.PI*2/teeth;
    for (let i = 0; i < teeth; ++i) {
        for (const [k, at] of [[0, r - 9], [0.22, r + 9], [0.5, r + 9], [0.72, r - 9]]) {
            const a = (i + k)*step;
            ctx[(i || k) ? 'lineTo' : 'moveTo'](Math.cos(a)*at, Math.sin(a)*at);
        }
    }
    ctx.closePath();
    for (const at of [r - 34, 34]) {
        ctx.moveTo(at, 0);
        ctx.arc(0, 0, at, 0, Math.PI*2);
    }
    for (let i = 0; i < 5; ++i) {
        const a = i*Math.PI*0.4;
        ctx.moveTo(Math.cos(a)*34, Math.sin(a)*34);
        ctx.lineTo(Math.cos(a)*(r - 34), Math.sin(a)*(r - 34));
    }
}

// The heart of a figure, on the ice: where to stop. It brightens as they load
function frost_render_heart(f)
{
    if (!in_view(f, 80) || !f.men.length) {
        return;
    }
    let ready = 0;
    for (const v of f.men) {
        ready += (v.load >= 1) ? 1 : 0;
    }
    const k = ready/f.men.length;
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.a);
    ctx.strokeStyle = (k > 0.6) ? frost_colors.gold : frost_colors.pale;
    ctx.lineCap = 'round';
    ctx.globalAlpha = 0.35 + 0.55*k;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI*2);
    for (let i = 0; i < 6; ++i) {
        const c = Math.cos(i*Math.PI/3);
        const n = Math.sin(i*Math.PI/3);
        ctx.moveTo(c*6, n*6);
        ctx.lineTo(c*24, n*24);
        ctx.moveTo(c*15 - n*7 + c*6, n*15 + c*7 + n*6);
        ctx.lineTo(c*15, n*15);
        ctx.lineTo(c*15 + n*7 + c*6, n*15 - c*7 + n*6);
    }
    ctx.stroke();
    ctx.restore();
}

// The lines they fix as you stop: gold where one of theirs stands in it, else the enemy's pink
function frost_render_lines()
{
    const s = frost_run;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    for (const v of frost_shooters()) {
        for (const line of v.lines || []) {
            frost_line_draw(v, line);
        }
    }
    ctx.restore();
}

// One of them: from who fixed it to where it ends, clear of your ship, and a bracket round whom it will hit
function frost_line_draw(v, line)
{
    const {a, far} = line;
    const hit = frost_gold(line) ? line.hit : null;
    const c = Math.cos(a);
    const n = Math.sin(a);
    const end = hit ? far - hit.r + 4 : far;
    const you = (player.x - v.x)*c + (player.y - v.y)*n;
    const aside = Math.abs((player.y - v.y)*c - (player.x - v.x)*n);
    ctx.strokeStyle = hit ? frost_colors.gold : frost_colors.line;
    for (const [width, strong] of [[7, 0.13], [1.8, 0.75]]) {
        ctx.globalAlpha = strong*(hit ? 1 : 0.8);
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(v.x + c*34, v.y + n*34);
        if ((aside < 58) && (you > 34 + 58) && (you < end)) {
            ctx.lineTo(v.x + c*(you - 58), v.y + n*(you - 58));
            ctx.moveTo(v.x + c*Math.min(end, you + 58), v.y + n*Math.min(end, you + 58));
        }
        ctx.lineTo(v.x + c*end, v.y + n*end);
        ctx.stroke();
    }
    if (!hit) {
        return;
    }
    const r = hit.r + 16;
    ctx.globalAlpha = 0.9;
    ctx.lineWidth = 2.4;
    // each half a path of its own (render_hostile_marks)
    for (const side of [a, a + Math.PI]) {
        ctx.beginPath();
        ctx.arc(hit.x, hit.y, r, side - 0.5, side + 0.5);
        ctx.stroke();
    }
}

function frost_render_under()
{
    const s = frost_run;
    if (!s.stage) {
        return;
    }
    for (const v of s.stars) {
        if (in_view(v, 70)) {
            frost_star_draw(v);
        }
    }
    for (const v of s.men) {
        if (in_view(v, 70)) {
            frost_man_draw(v);
        }
    }
    // you went through them: until time runs on
    const cut = s.men.filter(v => v.cut && (v.up >= 1) && in_view(v, 70));
    for (const v of cut) {
        arcade_glow(v.x, v.y, 36, frost_colors.gold, 0.5);
    }
    frost_slashes_draw(cut, 52);
    frost_render_dash();
    frost_render_darts();
    for (const v of s.pieces) {
        if (in_view(v, 30)) {
            const k = 1 - v.t/v.life;
            ctx.save();
            ctx.translate(v.x, v.y);
            ctx.rotate(v.a);
            ctx.globalAlpha = Math.min(1, k*2.2);
            frost_piece_paint(ctx, v.n, v.size*(0.6 + 0.4*k));
            ctx.restore();
        }
    }
}

function frost_man_draw(v)
{
    const up = clamp(v.up, 0, 1);
    if (up <= 0) {
        return;
    }
    const name = v.fan ? 'sentinel-fan' : 'sentinel';
    if (up < 1) {
        // it grows out of the ice
        arcade_glow(v.x, v.y, 60*(1 - up) + 26, frost_colors.blue, 0.8*(1 - up));
        frost_sprite(name, v.x, v.y, v.a + (1 - up)*1.6, 0.25 + 0.75*up, up);
        return;
    }
    if (frost_run.frozen) {
        // (the army of the end stands still, 174 of it: each from a copy, turned to the nearest of 150 ways)
        sprite_draw_still(world_art(name) || name, null, frost_sizes[name], v.x, v.y, Math.round(v.a*24)/24);
        return;
    }
    const loaded = v.load >= 1;
    const back = (loaded && !v.fires) ? -3 : 0;
    frost_sprite(name, v.x + Math.cos(v.a)*back, v.y + Math.sin(v.a)*back, v.a);
    if (v.load > 0.25) {
        // the icicle in his bow, or three, and its light once it is loaded
        const k = clamp((v.load - 0.25)/0.75, 0, 1);
        for (const turn of v.fan ? [-frost_fan.apart*2, frost_fan.apart*2, 0] : [0]) {
            const x = v.x + Math.cos(v.a + turn)*(8 + 14*k);
            const y = v.y + Math.sin(v.a + turn)*(8 + 14*k);
            if (loaded && !turn) {
                arcade_glow(x, y, 30, frost_colors.line, 0.62 + 0.12*Math.sin(clock*5 + v.seed*9));
            }
            frost_sprite('icicle', x, y, v.a + turn, (0.55 + 0.35*k)*(turn ? 0.8 : 1), k);
        }
    }
}

// An ice star, full of splinters: a light in it that beats
function frost_star_draw(v)
{
    const up = clamp(v.up, 0, 1);
    if (up <= 0) {
        return;
    }
    arcade_glow(v.x, v.y, 58, frost_colors.gold, (0.34 + 0.16*Math.sin(clock*4 + v.seed*9))*up);
    frost_sprite('ice-star', v.x, v.y, v.a, 0.3 + 0.7*up, up);
    if (v.cut) {
        frost_slashes_draw([v], 56);
    }
}

// The way of a dash, drawn in light: it stays as long as time stands
function frost_render_dash()
{
    const {dash: way} = frost_run;
    if (way.length < 2) {
        return;
    }
    const over = player.turbo_active ? 1 : clamp(1 - (frost_run.t - frost_run.dash_at)/0.45, 0, 1);
    if (!over) {
        return;
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = frost_colors.blue;
    ctx.lineJoin = ctx.lineCap = 'round';
    for (const [width, strong] of [[26, 0.1], [9, 0.22], [2.4, 0.8]]) {
        ctx.globalAlpha = strong*over;
        ctx.lineWidth = width;
        arcade_path(way);
        ctx.stroke();
    }
    ctx.restore();
}

function frost_render_darts()
{
    const s = frost_run;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    for (const mine of [false, true]) {
        ctx.strokeStyle = mine ? frost_colors.gold : frost_colors.pale;
        for (const [width, strong, long] of [[8, 0.16, 70], [2.4, 0.5, 110]]) {
            ctx.globalAlpha = strong;
            ctx.lineWidth = width;
            ctx.beginPath();
            for (const v of s.darts) {
                if ((v.mine === mine) && in_view(v, 120)) {
                    const tail = Math.min(long, v.gone);
                    ctx.moveTo(v.x, v.y);
                    ctx.lineTo(v.x - Math.cos(v.a)*tail, v.y - Math.sin(v.a)*tail);
                }
            }
            ctx.stroke();
        }
    }
    ctx.restore();
    for (const v of s.darts) {
        if (in_view(v, 40)) {
            if (v.hangs) {
                arcade_glow(v.x, v.y, 27, frost_colors.line, 0.5);
            }
            frost_sprite('icicle', v.x, v.y, v.a);
        }
    }
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = frost_colors.white;
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    for (const v of s.shards) {
        ctx.moveTo(v.x, v.y);
        ctx.lineTo(v.x - Math.cos(v.a)*16, v.y - Math.sin(v.a)*16);
    }
    ctx.stroke();
    ctx.restore();
}

// An hour: a block of ice as high as three ships, its numeral on top, its cracks, and what is left of it once it broke
function frost_hour_draw(v)
{
    const up = clamp(v.up, 0, 1);
    if (up <= 0) {
        return;
    }
    if (v.hull <= 0) {
        frost_stump_draw(v);
        return;
    }
    const s = frost_run;
    const high = frost_hour.height*up;
    ctx.save();
    ctx.lineJoin = 'round';
    // its sides, slice by slice from its foot
    for (let i = 0; i < 8; ++i) {
        const at = frost_up(v.x, v.y, high*i/8);
        const r = 52*(1.04 - 0.05*i/8);
        ctx.beginPath();
        for (let k = 0; k < 12; ++k) {
            const a = (k + 0.13*6/Math.PI)*Math.PI/6;
            ctx[k ? 'lineTo' : 'moveTo'](at.x + Math.cos(a)*r, at.y + Math.sin(a)*r);
        }
        ctx.closePath();
        ctx.fillStyle = `rgb(${Math.round(12 + i*9)}, ${Math.round(58 + i*15)}, ${Math.round(88 + i*15)})`;
        ctx.globalAlpha = 0.62;
        ctx.fill();
    }
    ctx.restore();
    const top = frost_up(v.x, v.y, high);
    const k = frost_camera/(frost_camera - high);
    const rung = clamp(1 - (s.t - v.struck)/0.7, 0, 1);
    frost_sprite('hour', top.x, top.y, v.a, k*(1 + 0.05*rung));
    ctx.save();
    ctx.translate(top.x, top.y);
    ctx.scale(k*0.72, k*0.72);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    frost_numeral(ctx, v.hour, 46, (rung > 0) ? '#8a4b00' : '#174a68', 7);
    // its cracks
    const lost = v.all - v.hull;
    if (lost > 0) {
        ctx.strokeStyle = '#0b2c44';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i < lost*5; ++i) {
            const a = i*2.4 + v.hour;
            ctx.moveTo(Math.cos(a)*8, Math.sin(a)*8);
            ctx.lineTo(Math.cos(a + 0.25)*36, Math.sin(a + 0.25)*36);
            ctx.lineTo(Math.cos(a + 0.05)*66, Math.sin(a + 0.05)*66);
        }
        ctx.stroke();
    }
    ctx.restore();
    if (rung > 0) {
        arcade_glow(top.x, top.y, 130, frost_colors.gold, 0.6*rung);
    }
    const hit = clamp(1 - (s.t - v.hit)/0.25, 0, 1);
    if (hit > 0) {
        arcade_glow(top.x, top.y, 110, frost_colors.white, 0.9*hit);
    }
    if (v.cut) {
        frost_slashes_draw([{x: top.x, y: top.y, cut: v.cut}], 78);
    }
}

// A column of ice, of the third stage
function frost_column_draw(v)
{
    const up = clamp(v.up, 0, 1);
    if ((up <= 0) || v.gone) {
        return;
    }
    const high = frost_column.height*up;
    ctx.save();
    for (let i = 0; i < 8; ++i) {
        const at = frost_up(v.x, v.y, high*i/8);
        const r = 50*(1.05 - 0.09*i/8);
        ctx.beginPath();
        for (let k = 0; k < 6; ++k) {
            const a = v.a + (k + 0.33)*Math.PI/3;
            ctx[k ? 'lineTo' : 'moveTo'](at.x + Math.cos(a)*r, at.y + Math.sin(a)*r);
        }
        ctx.closePath();
        ctx.fillStyle = `rgb(${Math.round(10 + i*10)}, ${Math.round(62 + i*16)}, ${Math.round(94 + i*16)})`;
        ctx.globalAlpha = 0.6;
        ctx.fill();
    }
    ctx.restore();
    const top = frost_up(v.x, v.y, high);
    frost_sprite('ice-column', top.x, top.y, v.a, frost_camera/(frost_camera - high));
}

// Your reflections: your ship, all of ice
function frost_copies_draw()
{
    const {mirror: m, frozen: z} = frost_run;
    if (!m || z?.over) {
        return;
    }
    const art = ship_sprite(current_ship());
    const size = art.length*256/sprite_span*1.12;
    const form = sprite(art.name);
    const picture = form && sprite_hull_picture(art.name, null, sprite_raster_px(form, size, ctx.getTransform()), player_pose_stance());
    const wide = picture ? size*picture.span : 0;
    for (const v of m.copies) {
        if ((v.up <= 0) || !in_view(v, 80)) {
            continue;
        }
        arcade_glow(v.x, v.y, 74, frost_colors.blue, 0.42 + 0.4*(1 - v.up));
        if (!picture) {
            continue;
        }
        ctx.save();
        ctx.translate(v.x, v.y);
        ctx.rotate(v.a);
        ctx.globalAlpha = v.up;
        ctx.drawImage(sprite_tint(picture.raster, '#dff8ff', 0.62), -wide/2, -wide/2, wide, wide);
        ctx.restore();
        if ((v.load >= 1) && !z) {
            arcade_glow(v.x + Math.cos(v.a)*20, v.y + Math.sin(v.a)*20, 28, frost_colors.line, 0.65);
        }
    }
}

// The Frost Crystal: its arms round its heart, high over the ice, and the hands it grows in the end
function frost_crystal_draw()
{
    const s = frost_run;
    const {crystal: c} = s;
    if (!c || c.core.gone || !in_view(c.core, 420)) {
        return;
    }
    const high = frost_crystal.height*c.up;
    const k = frost_camera/(frost_camera - high)*(0.3 + 0.7*c.up);
    ctx.save();
    ctx.globalAlpha = 0.8*c.up;
    frost_shadow(c.core.x + 40, c.core.y + 54, 150);
    ctx.restore();
    if (c.hands > 0) {
        for (let i = 0; i < arcade_mode_pick(frost_crystal_hands.count); ++i) {
            frost_blade_draw(c.core, frost_crystal_hand_at(c, i).a, frost_crystal_hands.long*c.hands, high*0.6);
        }
    }
    for (const v of c.arms) {
        if (v.gone) {
            continue;
        }
        const a = c.a + v.i*Math.PI/3;
        const at = frost_up(v.x, v.y, high*0.8);
        const hit = clamp(1 - (s.t - v.hit)/0.25, 0, 1);
        frost_sprite('crystal-arm', at.x, at.y, a, k*(1 + 0.06*hit));
        const lost = v.all - v.hull;
        if (lost) {
            frost_crack_draw(at, v.i + 2, lost*4, 58);
        }
        if (hit) {
            arcade_glow(at.x, at.y, 100, frost_colors.white, 0.9*hit);
        }
    }
    const at = frost_up(c.core.x, c.core.y, high);
    const hit = clamp(1 - (s.t - c.core.hit)/0.25, 0, 1);
    if (!c.core.shut) {
        arcade_glow(at.x, at.y, 190, frost_colors.line, 0.4 + 0.15*Math.sin(clock*7));
    }
    frost_sprite('frost-crystal', at.x, at.y, -c.a*0.6, k*(1 + 0.05*hit));
    if (!c.core.shut) {
        frost_crack_draw(at, 1, Math.floor((c.core.all - c.core.hull)/c.core.all*16), 88);
    }
    if (hit && !c.core.shut) {
        arcade_glow(at.x, at.y, 150, frost_colors.white, 0.9*hit);
    }
}

// So many cracks over a thing of ice
function frost_crack_draw(at, seed, count, far)
{
    ctx.save();
    ctx.translate(at.x, at.y);
    ctx.strokeStyle = '#0b2c44';
    ctx.lineCap = 'round';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i < count; ++i) {
        const a = i*2.4 + seed;
        ctx.moveTo(Math.cos(a)*far*0.12, Math.sin(a)*far*0.12);
        ctx.lineTo(Math.cos(a + 0.25)*far*0.55, Math.sin(a + 0.25)*far*0.55);
        ctx.lineTo(Math.cos(a + 0.05)*far, Math.sin(a + 0.05)*far);
    }
    ctx.stroke();
    ctx.restore();
}

function frost_stump_draw(v)
{
    ctx.save();
    ctx.translate(v.x, v.y);
    ctx.rotate(v.a);
    for (let i = 0; i < 7; ++i) {
        const a = i*0.9 + v.hour;
        ctx.save();
        ctx.rotate(a);
        ctx.translate(14 + (i*7 % 13), 0);
        frost_piece_paint(ctx, i % 4, 1.9 + (i % 3)*0.5);
        ctx.restore();
    }
    ctx.restore();
}

// The hand, up out of the ice
function frost_hand_draw()
{
    const s = frost_run;
    if (!s.rises || (s.stage !== 2)) {
        return;
    }
    const a = s.hand - Math.PI/2;
    const high = frost_hand.height*s.rises;
    frost_blade_draw(frost_face, a, frost_hand.long, high);
    const hub = frost_up(frost_face.x, frost_face.y, high + 8);
    frost_sprite('hour', hub.x, hub.y, a, 0.85*s.rises);
}

// A blade of ice that turns about p, so high over the ice, its shadow under it
function frost_blade_draw(p, a, long, high)
{
    const c = Math.cos(a);
    const n = Math.sin(a);
    const outline = [[-90, 0], [-40, -30], [long*0.86, -13], [long, 0], [long*0.86, 13], [-40, 30]];
    function at([x, y], z, dx = 0, dy = 0) {
        return frost_up(p.x + x*c - y*n + dx, p.y + x*n + y*c + dy, z);
    }
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.fillStyle = '#02101a';
    ctx.globalAlpha = 0.4;
    arcade_path(outline.map(v => at(v, 0, high*0.56, high*0.74)));
    ctx.fill();
    ctx.globalAlpha = 1;
    for (let i = 0; i < 4; ++i) {
        ctx.fillStyle = ['#0d3a55', '#17567a', '#2577a0', '#3a97bf'][i];
        arcade_path(outline.map(v => at(v, high*i/4)));
        ctx.closePath();
        ctx.fill();
    }
    // its two faces along the ridge
    const top = outline.map(v => at(v, high));
    ctx.fillStyle = '#7fd0e8';
    arcade_path([top[0], top[1], top[2], top[3]]);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d3f6ff';
    arcade_path([top[0], top[5], top[4], top[3]]);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = frost_colors.ink;
    ctx.lineWidth = 2.5;
    arcade_path(top);
    ctx.closePath();
    ctx.stroke();
    ctx.strokeStyle = frost_colors.white;
    ctx.lineWidth = 2;
    arcade_path([top[0], top[3]]);
    ctx.stroke();
    ctx.restore();
}

// Lines of light through what your turbo has cut, so far to both sides; all of them at once, and laid over what is
// there: added to its light, and with a soft edge, they took 8 ms at the end
function frost_slashes_draw(list, far)
{
    if (!list.length) {
        return;
    }
    ctx.save();
    ctx.strokeStyle = frost_colors.white;
    ctx.globalAlpha = 0.95;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (const {x, y, cut} of list) {
        const c = Math.cos(cut.a)*far;
        const n = Math.sin(cut.a)*far;
        ctx.beginPath();
        ctx.moveTo(x - c, y - n);
        ctx.lineTo(x + c, y + n);
        ctx.stroke();
    }
    ctx.restore();
}

function frost_render_top()
{
    const s = frost_run;
    if (!s.stage) {
        return;
    }
    frost_hand_draw();
    frost_copies_draw();
    for (const v of s.columns) {
        if (in_view(v, 170)) {
            frost_column_draw(v);
        }
    }
    frost_crystal_draw();
    for (const v of s.hours) {
        if (in_view(v, 160)) {
            frost_hour_draw(v);
        }
    }
    frost_render_dial();
    for (const v of s.chains) {
        if (v.n < 2) {
            continue;
        }
        const over = v.over < Infinity;
        const rise = over ? clock - v.over : 0;
        const words = v.end ? 'BROKEN' : (v.n >= frost_chain.strike) ? 'AT ONE STOP!' : 'AT ONE STOP';
        arcade_count_draw({x: v.x, y: v.y}, over ? `${v.n} ${words}` : `${v.n}`, over ? `+${ui_number(Math.round(v.points))} ◆ +${Math.round(v.pay)}` : '', {size: 34 + Math.min(26, v.n*1.4), pop: over ? rise : clock - v.popped, rise, alpha: over ? clamp(1.5 - rise, 0, 1) : 1, color: frost_colors.gold, dark: frost_colors.ink});
    }
}

// The dial round your ship: a stroke for each one that is loaded, gold for each that would fall if you stopped here
function frost_render_dial()
{
    const s = frost_run;
    if (s.frozen) {
        frost_render_left();
        return;
    }
    if ((state !== 'playing') || !s.ready || s.over) {
        return;
    }
    const r = 46;
    const count = Math.max(12, s.ready);
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.lineCap = 'round';
    for (const [from, to, color, strong] of [[s.would, s.ready, frost_colors.line, 0.5], [0, s.would, frost_colors.gold, 1]]) {
        if (from >= to) {
            continue;
        }
        ctx.strokeStyle = color;
        ctx.globalAlpha = strong;
        ctx.lineWidth = 3.4;
        ctx.beginPath();
        for (let i = from; i < to; ++i) {
            const a = i/count*Math.PI*2 - Math.PI/2;
            ctx.moveTo(Math.cos(a)*r, Math.sin(a)*r);
            ctx.lineTo(Math.cos(a)*(r + 9), Math.sin(a)*(r + 9));
        }
        ctx.stroke();
    }
    ctx.restore();
}

// At the end, as only you go on: what is left of that, round your ship
function frost_render_left()
{
    const {frozen: z} = frost_run;
    if (!z.told || z.over) {
        return;
    }
    const k = clamp(z.left/arcade_mode_pick(frost_end.lasts), 0, 1);
    ctx.save();
    ctx.lineCap = 'round';
    for (const [share, color, strong, width] of [[1, frost_colors.pale, 0.25, 3], [k, (z.left < 3) ? frost_colors.line : frost_colors.gold, 1, 5]]) {
        ctx.strokeStyle = color;
        ctx.globalAlpha = strong;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.arc(player.x, player.y, 50, -Math.PI/2, -Math.PI/2 + share*Math.PI*2);
        ctx.stroke();
    }
    ctx.restore();
}

// ---- over the whole view

function frost_render_light()
{
    const s = frost_run;
    if (!s.stage) {
        return;
    }
    // (at the end the world stands, though you do not)
    const {frozen: z} = s;
    const still = (z && !z.over) ? clamp(z.t/z.rises, 0, 1) : clamp((1 - s.pace)*1.1, 0, 1);
    const comes = s.cold > frost_edges.still*still;
    ctx.save();
    if ((still > 0.02) && !comes) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = still;
        ctx.drawImage(frost_still_get(), 0, 0);
    }
    ctx.setTransform(scale*dpr, 0, 0, scale*dpr, 0, 0);
    if (s.back > 0) {
        ctx.globalAlpha = 0.16*clamp(s.back/0.3, 0, 1);
        ctx.fillStyle = frost_colors.gold;
        ctx.fillRect(0, 0, W, H);
    }
    frost_render_snow();
    if (comes && (s.cold > 0.02)) {
        frost_edges_draw(ctx, still, s.cold);
    }
    ctx.restore();
}

// The dark over the view as time stands, and the frost at its edges, as far in as the cold has come (0 to 1)
function frost_edges_draw(draw, still, cold)
{
    if (still > 0.02) {
        draw.globalAlpha = frost_edges.dark*still;
        draw.fillStyle = '#04263c';
        draw.fillRect(0, 0, W, H);
    }
    const k = 1 + 0.4*(1 - cold);
    draw.globalAlpha = Math.min(1, cold*1.15);
    draw.drawImage(frost_edge_get(), W/2*(1 - k), H/2*(1 - k), W*k, H*k);
}

// Both of them as they are while time stands and no cold comes, painted once at the screen's own pixels: scaled over
// the whole view in each frame they took 17 ms of a software canvas's 41, copied so they take 3
function frost_still_get()
{
    const wide = ctx.canvas.width;
    const high = ctx.canvas.height;
    if (!frost_still || (frost_still.width !== wide) || (frost_still.height !== high)) {
        frost_still = picture_canvas(wide, high);
        const draw = frost_still.getContext('2d');
        draw.scale(wide/W, high/H);
        frost_edges_draw(draw, 1, frost_edges.still);
    }
    return frost_still;
}

// Snow in the air. It falls as time runs; as time stands it hangs
function frost_render_snow()
{
    const {count, fall, drift, near} = frost_snow;
    const {air} = frost_run;
    frost_render_snow.flakes = frost_render_snow.flakes || Array.from({length: count}, () => ({x: Math.random(), y: Math.random(), k: 0.5 + Math.random()}));
    ctx.fillStyle = frost_colors.white;
    for (const v of frost_render_snow.flakes) {
        const x = v.x*W + (air*drift - camera.x*near*zoom)*v.k;
        const y = v.y*H + (air*fall - camera.y*near*zoom)*v.k;
        const size = 1 + 1.7*v.k;
        ctx.globalAlpha = 0.25 + 0.4*(v.k - 0.5);
        ctx.fillRect(((x % W) + W) % W, ((y % H) + H) % H, size, size);
    }
}

// The cold at the edges of the view: ferns of frost that grow in, painted once for a size of the view
function frost_edge_get()
{
    const wide = Math.ceil(W);
    const high = Math.ceil(H);
    if (frost_edge && (frost_edge.width === wide) && (frost_edge.height === high)) {
        return frost_edge;
    }
    frost_edge = picture_canvas(wide, high);
    const draw = frost_edge.getContext('2d');
    const random = visual_random_from_seed(77);
    const g = draw.createRadialGradient(wide/2, high/2, Math.min(wide, high)*0.42, wide/2, high/2, Math.hypot(wide, high)*0.52);
    g.addColorStop(0, '#d6f5ff00');
    g.addColorStop(0.55, '#cdf1fc2e');
    g.addColorStop(1, '#e6faffc8');
    draw.fillStyle = g;
    draw.fillRect(0, 0, wide, high);
    draw.strokeStyle = '#f2fdff';
    draw.lineCap = 'round';
    function fern(x, y, a, long, depth) {
        const steps = Math.max(3, Math.floor(long/9));
        let px = x;
        let py = y;
        let turn = a;
        for (let i = 0; i < steps; ++i) {
            const qx = px + Math.cos(turn)*9;
            const qy = py + Math.sin(turn)*9;
            const left = 1 - i/steps;
            draw.globalAlpha = 0.16 + 0.5*left;
            draw.lineWidth = (depth ? 1.1 : 1.9)*(0.4 + 0.6*left);
            draw.beginPath();
            draw.moveTo(px, py);
            draw.lineTo(qx, qy);
            draw.stroke();
            if (depth < 2) {
                for (const k of [-1, 1]) {
                    if (random() < 0.86) {
                        fern(qx, qy, turn + k*1.02, long*0.3*left*(0.5 + random()*0.6), depth + 1);
                    }
                }
            }
            px = qx;
            py = qy;
            turn += (random() - 0.5)*0.12;
        }
    }
    const around = 2*(wide + high);
    for (let at = 0; at < around; at += 34 + random()*46) {
        const [x, y, a] = (at < wide) ? [at, 0, Math.PI/2] : (at < wide + high) ? [wide, at - wide, Math.PI] : (at < 2*wide + high) ? [2*wide + high - at, high, -Math.PI/2] : [0, around - at, 0];
        const corner = Math.hypot(x - wide/2, y - high/2)/Math.hypot(wide/2, high/2);
        fern(x, y, a + (random() - 0.5)*0.9, (40 + random()*100)*corner*corner*1.4, 0);
    }
    return frost_edge;
}

// The minimap and the chart: the face, the sentinels, the hearts
function frost_render_map(draw, sx, sy, w, h, left = 0, top = 0)
{
    const s = frost_run;
    if (!s.stage) {
        return;
    }
    draw.save();
    draw.fillStyle = '#0d3547';
    draw.globalAlpha = 0.8;
    draw.fillRect(0, 0, w, h);
    draw.globalAlpha = 1;
    draw.translate(-left*sx, -top*sy);
    draw.strokeStyle = '#8be9ff66';
    draw.lineWidth = 1.5;
    draw.beginPath();
    draw.ellipse(frost_face.x*sx, frost_face.y*sy, frost_face.r*sx, frost_face.r*sy, 0, 0, Math.PI*2);
    draw.stroke();
    draw.fillStyle = '#c9f4ff';
    for (const v of s.men) {
        draw.fillRect(v.x*sx - 1.2, v.y*sy - 1.2, 2.4, 2.4);
    }
    draw.fillStyle = frost_colors.gold;
    for (const v of s.stars) {
        draw.fillRect(v.x*sx - 1.5, v.y*sy - 1.5, 3, 3);
    }
    draw.fillStyle = '#8be9ff';
    for (const v of [...s.hours.filter(vv => vv.hull > 0), ...s.columns.filter(vv => !vv.gone), ...(s.crystal ? [s.crystal.core] : [])]) {
        draw.fillRect(v.x*sx - 2, v.y*sy - 2, 4, 4);
    }
    draw.fillStyle = frost_colors.line;
    for (const v of s.mirror ? s.mirror.copies : []) {
        draw.fillRect(v.x*sx - 1.5, v.y*sy - 1.5, 3, 3);
    }
    draw.restore();
}
