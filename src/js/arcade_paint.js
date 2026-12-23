// What the arcade's worlds of their own are drawn with (arcade_tasks: draw), Ion Reach's lightning and Haven's train alike.

// The soft lights by colour, painted once and kept: a gradient made for each of twenty lights a frame costs more than
// all the rest
const arcade_glows = {};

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

// A square canvas `size` px wide, painted once by `paint`
function arcade_canvas(size, paint)
{
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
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
