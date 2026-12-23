// What the arcade's worlds of their own are drawn with (arcade_tasks: draw), Ion Reach's lightning and Haven's train alike.

// The soft lights by colour, painted once and kept: a gradient made for each of twenty lights a frame costs more than
// all the rest
let arcade_glows = {};

// A soft round light of a colour, r its radius
function arcade_glow(x, y, r, color, alpha)
{
    let art = arcade_glows[color];
    if (!art) {
        art = arcade_glows[color] = arcade_canvas(128, function (draw) {
            const g = draw.createRadialGradient(64, 64, 0, 64, 64, 64);
            g.addColorStop(0, color);
            g.addColorStop(0.35, `${color}77`);
            g.addColorStop(1, `${color}00`);
            draw.fillStyle = g;
            draw.fillRect(0, 0, 128, 128);
        });
    }
    ctx.globalAlpha = alpha;
    ctx.drawImage(art, x - r, y - r, r*2, r*2);
    ctx.globalAlpha = 1;
}

// Where a count stands (its middle, `wide` and `high` m): over what it counts, in view and clear of the HUD
function arcade_count_place(x, y, wide, high, lined)
{
    const px = zoom*scale;
    const out = {x: clamp(x, camera.x + 160/zoom, camera.x + (W - 160)/zoom), y: clamp(y, camera.y + 190/zoom, camera.y + (H - 200)/zoom)};
    const at = radar_screen(out);
    const w = wide*px;
    const h = high*px*(lined ? 1.6 : 1.1);
    const free = hud_place_label({x: at.x, y: at.y - high*px*0.55, w, h}, hud_layout.rects);
    if (free) {
        out.x += (free.x - at.x)/px;
        out.y += (free.y - at.y)/px + high*0.55;
    }
    return out;
}

// The ground of a world that covers the view: `art`, all of it painted once, `m` m to its px, its corner at x, y.
// Stretched to the screen it costs the software canvas several times what a plain copy does, so it is stretched once,
// in squares of so many device px made as they come into view, and each is copied to the nearest device pixel. What
// lies on the ground for good is painted into the squares too: `paint` (given a square's canvas, in metres, what part
// of the ground it is, and whether that is past the art's edge) as one is made, arcade_ground_add what is new since.
// While the zoom moves all of them would be made every frame, so those there are are stretched until it rests.
const arcade_ground_px = 512;
const arcade_ground = {art: null, scale: 0, squares: new Map(), spare: []};

pictures_keep(function () {
    arcade_glows = {};
    arcade_ground.squares.clear();
    arcade_ground.spare.length = 0;
});

function arcade_ground_draw(art, m, x, y, paint = null)
{
    const s = arcade_ground;
    const side = arcade_ground_px;
    const t = ctx.getTransform();
    if ((s.art !== art) || !s.scale || ((s.scale !== t.a) && (zoom_target === null))) {
        s.art = art;
        s.scale = t.a;
        s.spare.push(...s.squares.values());
        s.squares.clear();
    }
    const k = t.a/s.scale;
    const wide = side*k;
    const left = (k === 1) ? Math.round(t.e) : t.e;
    const top = (k === 1) ? Math.round(t.f) : t.f;
    const from = {i: Math.floor(-left/wide), j: Math.floor(-top/wide)};
    const to = {i: Math.floor((ctx.canvas.width - 1 - left)/wide), j: Math.floor((ctx.canvas.height - 1 - top)/wide)};
    for (const [key, v] of s.squares) {
        if ((v.i < from.i - 1) || (v.i > to.i + 1) || (v.j < from.j - 1) || (v.j > to.j + 1)) {
            s.squares.delete(key);
            s.spare.push(v);
        }
    }
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (let j = from.j; j <= to.j; ++j) {
        for (let i = from.i; i <= to.i; ++i) {
            const key = i*10000 + j;
            let v = s.squares.get(key);
            if (!v) {
                v = s.spare.pop() || arcade_ground_square();
                v.i = i;
                v.j = j;
                arcade_ground_paint(v, art, m, x, y, paint);
                s.squares.set(key, v);
            }
            if (k === 1) {
                ctx.drawImage(v.draw.canvas, left + i*side, top + j*side);
            }
            else {
                // (a little over the next one: no seam between two)
                ctx.drawImage(v.draw.canvas, left + i*wide, top + j*wide, wide + 1, wide + 1);
            }
        }
    }
    ctx.restore();
}

// A square of the ground. A view can be wider than the map (a large screen at half zoom): past the art's edges it goes
// on turned over, copy after copy, so that nothing breaks off there
function arcade_ground_paint({draw, i, j}, art, m, x, y, paint)
{
    const {scale} = arcade_ground;
    const side = arcade_ground_px/scale;
    const wide = art.width*m;
    const high = art.height*m;
    const left = i*side;
    const top = j*side;
    for (let b = Math.floor((top - y)/high); y + b*high < top + side; ++b) {
        for (let a = Math.floor((left - x)/wide); x + a*wide < left + side; ++a) {
            // a point p of the ground lies at turned*p + off in this copy (m)
            const over_x = !!(a % 2);
            const over_y = !!(b % 2);
            const kx = over_x ? -scale : scale;
            const ky = over_y ? -scale : scale;
            const off_x = over_x ? 2*x + (a + 1)*wide : a*wide;
            const off_y = over_y ? 2*y + (b + 1)*high : b*high;
            const box = {x: over_x ? off_x - left - side : left - off_x, y: over_y ? off_y - top - side : top - off_y, w: side, h: side};
            draw.save();
            draw.setTransform(kx, 0, 0, ky, (off_x - left)*scale, (off_y - top)*scale);
            if ((box.x < x) || (box.y < y) || (box.x + side > x + wide) || (box.y + side > y + high)) {
                draw.beginPath();
                draw.rect(x, y, wide, high);
                draw.clip();
            }
            draw.save();
            draw.translate(x, y);
            draw.scale(m, m);
            draw.drawImage(art, 0, 0);
            draw.restore();
            if (paint) {
                paint(draw, box, !!(a || b));
            }
            draw.restore();
        }
    }
}

// One more thing lies on the ground, within r of a place (m): it is painted into the squares it touches
function arcade_ground_add(x, y, r, paint)
{
    const {scale: px, squares} = arcade_ground;
    const side = arcade_ground_px;
    const reach = r*px;
    for (const {draw, i, j} of squares.values()) {
        const at = {x: x*px - i*side, y: y*px - j*side};
        if ((at.x > -reach) && (at.x < side + reach) && (at.y > -reach) && (at.y < side + reach)) {
            draw.setTransform(px, 0, 0, px, -i*side, -j*side);
            paint(draw);
        }
    }
}

// What lies on it is another: all of it is painted anew
function arcade_ground_clear()
{
    arcade_ground.scale = 0;
}

function arcade_ground_square()
{
    const canvas = picture_canvas(arcade_ground_px, arcade_ground_px);
    return {draw: canvas.getContext('2d', {alpha: false}), i: 0, j: 0};
}

// A square canvas `size` px wide, painted once by `paint`
function arcade_canvas(size, paint)
{
    const canvas = picture_canvas(size, size);
    paint(canvas.getContext('2d'));
    return canvas;
}

// The path through these points, to stroke or fill
function arcade_path(points)
{
    ctx.beginPath();
    for (let i = 0; i < points.length; ++i) {
        if (i) {
            ctx.lineTo(points[i].x, points[i].y);
        }
        else {
            ctx.moveTo(points[i].x, points[i].y);
        }
    }
}

// The part of a shape that is nearer to a than to b
function arcade_half(points, a, b)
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

// A count said large over what it counts (a loop's raiders, a crash's wagons), and a line under it, both kept in view and
// above the marks on the screen's lower edge. pop: s since it was said, for it starts larger; rise: s it has been rising
function arcade_count_draw(p, text, line, {size, pop = 1, rise = 0, alpha = 1, color, dark})
{
    const large = size*(1.4 - 0.4*Math.min(1, pop/0.12))/zoom;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = dark;
    ctx.lineWidth = large*0.16;
    ctx.fillStyle = color;
    ctx.font = `800 ${large}px Inter, system-ui, sans-serif`;
    const {x, y} = arcade_count_place(p.x, p.y - rise*16/zoom, ctx.measureText(text).width, large, !!line);
    ctx.strokeText(text, x, y);
    ctx.fillText(text, x, y);
    if (line) {
        ctx.font = `700 ${large*0.45}px "JetBrains Mono", ui-monospace, monospace`;
        ctx.strokeText(line, x, y + large*0.78);
        ctx.fillText(line, x, y + large*0.78);
    }
    ctx.restore();
}
