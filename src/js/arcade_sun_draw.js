// How Eclipse looks (its rules: arcade_sun.js): a floor of black glass engraved like a sundial, that shows its lines
// only where light falls; the eclipsed sun far below it, in the round opening in its middle; the light you carry, gold,
// and the lamps', cold, both stopped by the stones; and in the dark nothing but eyes.

// The floor's shading is painted once, so many px a metre; its engraving is kept in pieces so many m wide
const sun_floor_paint = {shade: 0.4, piece: 480};
let sun_floor = null;
let sun_crown_art = null;
let sun_arts = {};
pictures_keep(function () {
    sun_floor = null;
    sun_crown_art = null;
    sun_arts = {};
});
const sun_colors = {ink: '#04040b', gold: '#ffd77a', warm: '#ffb84a', ember: '#ff7a2e', white: '#fff6dc', cold: '#cfd4ff', eyes: '#ff5baf', violet: '#b58cff', line: '#8f6cc4'};
// What is high is seen from over the middle of the view, from so high up (m): its top lies further out than its foot
const sun_camera = 1350;
const sun_look = {x: 0, y: 0};
// The engraving's rings, from the middle (m): how far, how bold (0 to 2), how many ticks between it and the next
const sun_rings = [[222, 2, 0], [236, 0, 60], [262, 1, 0], [452, 0, 0], [468, 2, 0], [742, 1, 120], [770, 2, 0], [900, 0, 0], [1024, 0, 0], [1130, 2, 0], [1150, 0, 0], [1228, 1, 180], [1252, 2, 0], [1560, 0, 0], [1580, 1, 0], [1960, 0, 0], [1990, 2, 0], [2380, 1, 0], [2760, 1, 0]];

// ---- the floor

function sun_floor_get()
{
    if (sun_floor) {
        return sun_floor;
    }
    const [wide, high] = sun_ground.extent;
    const {shade} = sun_floor_paint;
    const random = visual_random_from_seed(7741);
    const canvas = picture_canvas(Math.ceil(wide*shade), Math.ceil(high*shade));
    const draw = canvas.getContext('2d', {alpha: false});
    draw.scale(shade, shade);
    sun_floor_shade(draw, random, wide, high);
    sun_floor = {canvas, lines: sun_floor_lines(random)};
    return sun_floor;
}

// The glass: all but black, clouds of violet deep in it, and the Crown's own glow round the opening
function sun_floor_shade(draw, random, wide, high)
{
    const {x, y, r} = sun_crown;
    draw.fillStyle = sun_colors.ink;
    draw.fillRect(0, 0, wide, high);
    function spot(px, py, pr, color, strong, flat = 1, turn = 0) {
        draw.save();
        draw.translate(px, py);
        draw.rotate(turn);
        draw.scale(1, flat);
        const g = draw.createRadialGradient(0, 0, 0, 0, 0, pr);
        g.addColorStop(0, color);
        g.addColorStop(1, `${color}00`);
        draw.globalAlpha = strong;
        draw.fillStyle = g;
        draw.fillRect(-pr, -pr, pr*2, pr*2);
        draw.restore();
    }
    for (let i = 0; i < 90; ++i) {
        spot(random()*wide, random()*high, 180 + random()*420, (random() < 0.4) ? '#2a1346' : '#10122c', 0.1 + random()*0.16, 0.35 + random()*0.5, random()*3);
    }
    // the light of the Crown, in rays
    for (let i = 0; i < 34; ++i) {
        const a = i/34*Math.PI*2 + random()*0.1;
        const far = 200 + random()*300;
        spot(x + Math.cos(a)*(r + far*0.45), y + Math.sin(a)*(r + far*0.45), far, '#7b3fb8', 0.08 + random()*0.08, 0.12 + random()*0.1, a);
    }
    spot(x, y, 700, '#43206c', 0.2);
    spot(x, y, 360, '#c35bd6', 0.3);
}

// The engraving, by piece: a path for each of three widths. A sundial: rings and their ticks, the rays of an old sun,
// straight and flaming ones in turn, the phases of an eclipse in a band, and five ways out to where the Nights stand
function sun_floor_lines(random)
{
    const {piece} = sun_floor_paint;
    const {x: mx, y: my} = sun_crown;
    const out = {};
    function segment(a, b, width) {
        const key = `${Math.floor((a[0] + b[0])/2/piece)},${Math.floor((a[1] + b[1])/2/piece)}`;
        out[key] = out[key] || [new Path2D(), new Path2D(), new Path2D()];
        out[key][width].moveTo(a[0], a[1]);
        out[key][width].lineTo(b[0], b[1]);
    }
    function at(a, r) {
        return [mx + Math.cos(a)*r, my + Math.sin(a)*r];
    }
    function line(points, width) {
        for (let i = 1; i < points.length; ++i) {
            segment(points[i - 1], points[i], width);
        }
    }
    function arc(x, y, r, from, to, width) {
        const n = Math.max(4, Math.ceil(Math.abs(to - from)*r/14));
        line(Array.from({length: n + 1}, (_, i) => [x + Math.cos(from + (to - from)*i/n)*r, y + Math.sin(from + (to - from)*i/n)*r]), width);
    }
    for (let i = 0; i < sun_rings.length; ++i) {
        const [r, width, ticks] = sun_rings[i];
        arc(mx, my, r, 0, Math.PI*2, width);
        for (let k = 0; k < ticks; ++k) {
            const long = (k % 5) ? 0.55 : 1;
            const a = k/ticks*Math.PI*2;
            segment(at(a, r + (sun_rings[i + 1][0] - r)*(1 - long)), at(a, sun_rings[i + 1][0]), 0);
        }
    }
    // the rays: between 468 and 742 m, and shorter ones within
    for (let i = 0; i < 40; ++i) {
        const a = (i + 0.5)/40*Math.PI*2;
        const half = Math.PI/40*0.82;
        if (i % 2) {
            line([at(a - half, 478), at(a, 730), at(a + half, 478)], 1);
            segment(at(a, 478), at(a, 716), 0);
        }
        else {
            // a flaming one: it bends to and fro as it narrows
            for (const side of [-1, 1]) {
                line(Array.from({length: 13}, (_, k) => at(a + (Math.sin(k/12*Math.PI*2.2)*0.32*(1 - k/16) + side*(1 - k/12))*half, 478 + k/12*228)), 0);
            }
        }
        segment(at(a, 278), at(a, (i % 2) ? 440 : 380), 0);
    }
    // the phases of the eclipse
    for (let i = 0; i < 30; ++i) {
        const a = i/30*Math.PI*2 + Math.PI/30;
        const [x, y] = at(a, 1077);
        arc(x, y, 27, 0, Math.PI*2, 1);
        const off = ((i % 10) - 5)/5*27;
        const wide = 26;
        line(Array.from({length: 15}, function (_, k) {
            const p = -Math.PI/2 + k/14*Math.PI;
            const px = Math.cos(p)*off;
            const py = Math.sin(p)*wide;
            return [x + px*Math.cos(a) - py*Math.sin(a), y + px*Math.sin(a) + py*Math.cos(a)];
        }), 0);
    }
    // the five ways, and the place of a Night at the end of each
    for (let i = 0; i < 5; ++i) {
        const a = -Math.PI/2 + i*Math.PI*2/5;
        const n = [-Math.sin(a)*30, Math.cos(a)*30];
        for (const side of [-1, 1]) {
            const from = at(a, 262);
            const to = at(a, 872);
            segment([from[0] + n[0]*side, from[1] + n[1]*side], [to[0] + n[0]*side, to[1] + n[1]*side], 1);
        }
        const [x, y] = at(a, 960);
        arc(x, y, 88, 0, Math.PI*2, 2);
        arc(x, y, 76, 0, Math.PI*2, 0);
        line(Array.from({length: 6}, (_, k) => [x + Math.cos(a + k*Math.PI*4/5)*74, y + Math.sin(a + k*Math.PI*4/5)*74]), 0);
    }
    // the paving further out: seams from ring to ring, each ring's off the last one's
    for (const [from, to, count] of [[1252, 1560, 40], [1580, 1960, 50], [1990, 2380, 60], [2380, 2760, 70]]) {
        const turn = random()*3;
        for (let i = 0; i < count; ++i) {
            const a = turn + i/count*Math.PI*2;
            segment(at(a, from), at(a, to), 0);
            if (random() < 0.3) {
                const [x, y] = at(a + Math.PI/count, (from + to)/2);
                arc(x, y, 34 + random()*30, a, a + Math.PI*(0.6 + random()), 0);
            }
        }
    }
    return out;
}

// What a square of the floor shows without any light: the engraving, only just
function sun_floor_details(draw, box)
{
    draw.strokeStyle = sun_colors.line;
    draw.globalAlpha = 0.13;
    sun_floor_stroke(draw, box, [1.2, 1.8, 2.8]);
    draw.globalAlpha = 1;
}

// The engraving that lies in a box (m), each of its three widths so wide (m)
function sun_floor_stroke(draw, box, widths)
{
    const {piece} = sun_floor_paint;
    const {lines} = sun_floor_get();
    for (let i = Math.floor((box.x - 20)/piece); i*piece < box.x + box.w + 20; ++i) {
        for (let j = Math.floor((box.y - 20)/piece); j*piece < box.y + box.h + 20; ++j) {
            const paths = lines[`${i},${j}`];
            for (let k = 0; paths && (k < widths.length); ++k) {
                draw.lineWidth = widths[k];
                draw.stroke(paths[k]);
            }
        }
    }
}

// ---- the Crown

// The eclipsed sun in the opening: a black disc, the thin bright ring round it and its corona
function sun_render_crown()
{
    const s = sun_run;
    const {x, y, r} = sun_crown;
    if (!in_view(sun_crown, 700)) {
        return;
    }
    const size = 1024;
    if (!sun_crown_art) {
        sun_crown_art = arcade_canvas(size, function (draw) {
            const random = visual_random_from_seed(99);
            const k = size/2/(r*1.75);
            draw.translate(size/2, size/2);
            draw.scale(k, k);
            const g = draw.createRadialGradient(0, 0, r*0.55, 0, 0, r*1.7);
            for (const [stop, color] of [[0, '#ffe6ff'], [0.16, '#ff9ae0'], [0.36, '#b14fd0'], [0.65, '#5b2a9088'], [1, '#2a124000']]) {
                g.addColorStop(stop, color);
            }
            // streamers
            draw.fillStyle = g;
            for (let i = 0; i < 64; ++i) {
                const a = i/64*Math.PI*2 + random()*0.08;
                const far = r*(0.95 + random()*0.75);
                const wide = 0.03 + random()*0.07;
                draw.globalAlpha = 0.16 + random()*0.3;
                draw.beginPath();
                draw.moveTo(Math.cos(a - wide)*r*0.7, Math.sin(a - wide)*r*0.7);
                draw.quadraticCurveTo(Math.cos(a)*r*0.9, Math.sin(a)*r*0.9, Math.cos(a + (random() - 0.5)*0.2)*far, Math.sin(a + (random() - 0.5)*0.2)*far);
                draw.quadraticCurveTo(Math.cos(a)*r*0.9, Math.sin(a)*r*0.9, Math.cos(a + wide)*r*0.7, Math.sin(a + wide)*r*0.7);
                draw.fill();
            }
            draw.globalAlpha = 1;
            draw.fillStyle = '#020208';
            draw.beginPath();
            draw.arc(0, 0, r*0.76, 0, Math.PI*2);
            draw.fill();
            for (const [wide, color] of [[16, '#ff6cc855'], [7, '#ffc4f0'], [2.6, '#ffffff']]) {
                draw.strokeStyle = color;
                draw.lineWidth = wide;
                draw.beginPath();
                draw.arc(0, 0, r*0.77, 0, Math.PI*2);
                draw.stroke();
            }
            // the last bead of light at its edge
            const bead = draw.createRadialGradient(r*0.52, -r*0.57, 0, r*0.52, -r*0.57, 60);
            bead.addColorStop(0, '#ffffff');
            bead.addColorStop(0.25, '#ffe0f6cc');
            bead.addColorStop(1, '#ff8ad800');
            draw.fillStyle = bead;
            draw.beginPath();
            draw.arc(r*0.52, -r*0.57, 60, 0, Math.PI*2);
            draw.fill();
        });
    }
    // (far below: it moves less than the floor as you fly)
    const deep = 0.12;
    const px = x + (sun_look.x - x)*deep;
    const py = y + (sun_look.y - y)*deep;
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r + 8, 0, Math.PI*2);
    ctx.clip();
    ctx.fillStyle = '#07050f';
    ctx.fillRect(x - r - 10, y - r - 10, r*2 + 20, r*2 + 20);
    ctx.drawImage(sun_crown_art, px - r*1.75, py - r*1.75, r*3.5, r*3.5);
    if (s.eye?.out && !s.dawn) {
        // total: even the ring is all but gone
        ctx.globalAlpha = 0.75*Math.min(1, s.eye.since/0.8);
        ctx.fillStyle = '#04030a';
        ctx.fillRect(x - r - 10, y - r - 10, r*2 + 20, r*2 + 20);
        ctx.globalAlpha = 1;
    }
    if (s.dawn) {
        sun_render_sunrise(px, py, r, s.dawn);
    }
    ctx.restore();
    // the opening's rim
    ctx.strokeStyle = '#0b0716';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(x, y, r + 8, 0, Math.PI*2);
    ctx.stroke();
    ctx.strokeStyle = '#d98cf0';
    ctx.globalAlpha = 0.55 + 0.1*Math.sin(s.t*1.3);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(x, y, r + 1.5, 0, Math.PI*2);
    ctx.stroke();
    ctx.globalAlpha = 1;
}

// The disc moves off the sun: a bead of light at its edge, then all of it
function sun_render_sunrise(px, py, r, w)
{
    const k = clamp(w.t/sun_dawn.waits, 0, 1);
    const off = clamp((w.t - sun_dawn.waits*0.7)/1.6, 0, 1)*r*2;
    const g = ctx.createRadialGradient(px, py, 0, px, py, r*1.1);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.7, '#fff6d0');
    g.addColorStop(1, '#ffc65a');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, r*(0.77 + 0.4*clamp(w.t - sun_dawn.waits, 0, 1)), 0, Math.PI*2);
    ctx.fill();
    ctx.fillStyle = '#04030a';
    ctx.beginPath();
    ctx.arc(px - off*0.8, py + off*0.6, r*0.765, 0, Math.PI*2);
    ctx.fill();
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    arcade_glow(px + r*0.6, py - r*0.47, 40 + 190*k*k, '#ffffff', 0.4 + 0.6*k);
    ctx.restore();
}

// ---- light

// What a light falls on: the floor in its colours, and the engraving in it. strong: 0 to 1; stops: its colours from the
// middle to its reach; line: the engraving's
function sun_render_lit(light, strong, stops, line)
{
    const {x, y, reach, points} = light;
    if ((reach < 4) || (strong <= 0) || !in_view({x, y}, reach)) {
        return;
    }
    const g = ctx.createRadialGradient(x, y, 0, x, y, reach);
    for (const [at, color] of stops) {
        g.addColorStop(at, color);
    }
    ctx.save();
    arcade_path((light.span < 6) ? [light, ...points] : points);
    ctx.closePath();
    ctx.globalAlpha = strong;
    ctx.fillStyle = g;
    ctx.fill();
    ctx.clip();
    const lines = ctx.createRadialGradient(x, y, 0, x, y, reach);
    lines.addColorStop(0, line);
    lines.addColorStop(0.55, line);
    lines.addColorStop(1, `${line}00`);
    ctx.strokeStyle = lines;
    const left = Math.max(x - reach, camera.x);
    const top = Math.max(y - reach, camera.y);
    sun_floor_stroke(ctx, {x: left, y: top, w: Math.min(x + reach, camera.x + W/zoom) - left, h: Math.min(y + reach, camera.y + H/zoom) - top}, [1.3, 2, 3.2]);
    ctx.restore();
}

const sun_gold_stops = [[0, '#ffe9b0'], [0.12, '#f7b85c'], [0.45, '#a85a1f'], [0.8, '#4a1f12'], [1, '#1c0b1000']];
const sun_flare_stops = [[0, '#fffdf2'], [0.3, '#ffe39a'], [0.7, '#ffab4a'], [0.93, '#d9601f'], [1, '#7a2a1400']];
const sun_cold_stops = [[0, '#f4f5ff'], [0.15, '#aeb6ff'], [0.6, '#4a4f9a'], [1, '#14163600']];
const sun_seen_stops = [[0, '#fff0f8'], [0.15, '#ff9ad0'], [0.6, '#8a3a7e'], [1, '#2a0c2c00']];
const sun_ray_stops = [[0, '#ffffff'], [0.2, '#fff3c0'], [0.6, '#ffc65a'], [1, '#c85a1a00']];
const sun_gaze_stops = [[0, '#7a35e0'], [0.1, '#3d1486'], [0.5, '#160638'], [0.85, '#0a0220'], [1, '#04010c00']];
const sun_day_stops = [[0, '#ffffff'], [0.12, '#fff2c8'], [0.5, '#ffd27a'], [0.85, '#ff9d3e'], [0.97, '#ffdf9a'], [1, '#ffffff00']];

function sun_render_lights()
{
    const s = sun_run;
    for (const v of s.lamps) {
        for (const light of v.lights) {
            sun_render_lit(light, v.holds ? 0.95 : 0.7, v.holds ? sun_seen_stops : sun_cold_stops, v.holds ? '#ffd9ee' : '#eef0ff');
        }
    }
    const blazes = (s.flare >= 0) || s.sun;
    // (the day's light takes yours in)
    const own = s.dawn ? clamp(1 - (s.dawn.front - distance(player, sun_crown))/260, 0, 1) : 1;
    sun_render_lit(s.light, own*(blazes ? 0.95 : 0.85*(1 - 0.5*s.dark)), blazes ? sun_flare_stops : sun_gold_stops, blazes ? '#fffbe6' : '#ffdf96');
    if (s.eye?.light) {
        // (its night lies over your light)
        sun_render_lit(s.eye.light, 0.88, sun_gaze_stops, '#9a6cff');
    }
    if (s.dawn?.broke) {
        sun_render_day(s.dawn);
    }
}

// Your light on its way into the glass, and the ray that comes out of it
function sun_render_ray(g)
{
    if (!g.ray) {
        return;
    }
    const nx = -Math.sin(g.a)*g.r*0.8;
    const ny = Math.cos(g.a)*g.r*0.8;
    const beam = ctx.createLinearGradient(player.x, player.y, g.x, g.y);
    beam.addColorStop(0, '#ffd98a55');
    beam.addColorStop(1, '#fff0c0cc');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(player.x, player.y);
    ctx.lineTo(g.x + nx, g.y + ny);
    ctx.lineTo(g.x - nx, g.y - ny);
    ctx.fill();
    sun_render_lit(g.ray, 1, sun_ray_stops, '#ffffff');
}

// The two edges of its gaze, and streaks that run in along it: so that night is seen on a floor as dark
function sun_render_gaze_edges({x, y, a, light})
{
    const s = sun_run;
    const {half, long} = sun_eye;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#b58cff';
    for (const side of [-1, 1]) {
        const far = sun_ray_far(light, Math.cos(a + side*half*0.98), Math.sin(a + side*half*0.98), s.stones, long);
        ctx.globalAlpha = 0.75;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(a + side*half*0.98)*far, y + Math.sin(a + side*half*0.98)*far);
        ctx.stroke();
    }
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 9; ++i) {
        const at = a + ((i + 0.5)/9*2 - 1)*half*0.9;
        const far = sun_ray_far(light, Math.cos(at), Math.sin(at), s.stones, long);
        const k = 1 - ((s.t*0.55 + i*0.37) % 1);
        const from = Math.min(far, 130 + k*(long - 130));
        ctx.globalAlpha = 0.4*Math.sin(k*Math.PI);
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(at)*from, y + Math.sin(at)*from);
        ctx.lineTo(x + Math.cos(at)*Math.max(120, from - 90), y + Math.sin(at)*Math.max(120, from - 90));
        ctx.stroke();
    }
    ctx.restore();
}

// The dawn: the light of the sun itself, out of the opening in the middle, past the stones and over all of the floor
function sun_render_day(w)
{
    const light = sun_light_make({x: sun_crown.x, y: sun_crown.y}, w.front, sun_run.stones);
    sun_render_lit(light, 0.97, sun_day_stops, '#fffdf0');
}

// ---- the shades

// A shade by how hot it is (0 cold to 5 about to burn), and its eyes: painted once; null until its drawing is there
const sun_shade_box = 112;

function sun_shade_art(step)
{
    const key = `shade${step}`;
    if (!sun_arts[key]) {
        const hot = step/5;
        let drawn = false;
        const canvas = arcade_canvas(sun_shade_box, function (draw) {
            const half = sun_shade_box/2;
            const name = world_art('shade');
            drawn = !!name && sprite_draw_box(name, sun_colors.eyes, sun_shade_box, half, half, 0, 1, 0, draw);
            if (!drawn || !hot) {
                return;
            }
            // it glows through, and a light stands round it
            draw.globalCompositeOperation = 'source-atop';
            const g = draw.createRadialGradient(half + 8, half, 2, half, half, half*0.95);
            g.addColorStop(0, '#fff4c8');
            g.addColorStop(0.4, '#ffb040');
            g.addColorStop(1, '#ff6a20');
            draw.globalAlpha = 0.12 + hot*0.8;
            draw.fillStyle = g;
            draw.fillRect(0, 0, sun_shade_box, sun_shade_box);
        });
        if (!drawn) {
            return null;
        }
        sun_arts[key] = canvas;
    }
    return sun_arts[key];
}

function sun_eyes_art()
{
    if (!sun_arts.eyes) {
        sun_arts.eyes = arcade_canvas(64, function (draw) {
            draw.translate(32, 32);
            for (const side of [-1, 1]) {
                const g = draw.createRadialGradient(6, side*7, 0, 6, side*7, 13);
                g.addColorStop(0, '#ff7ac4dd');
                g.addColorStop(0.4, '#ff3a9a55');
                g.addColorStop(1, '#ff3a9a00');
                draw.fillStyle = g;
                draw.fillRect(-12, side*7 - 14, 36, 28);
                draw.save();
                draw.translate(6, side*7);
                draw.rotate(side*0.5);
                draw.fillStyle = '#ffd9ee';
                draw.beginPath();
                draw.ellipse(0, 0, 5.4, 2.1, 0, 0, Math.PI*2);
                draw.fill();
                draw.restore();
            }
        });
    }
    return sun_arts.eyes;
}

// From far off its eyes are drawn larger, or there would be nothing to see of it
function sun_eyes_grown()
{
    return clamp(0.78/zoom, 1, 1.5);
}

function sun_render_shades()
{
    const s = sun_run;
    const eyes = sun_eyes_art();
    const lit = s.shades.filter(v => (v.lit > 0) && in_view(v, 120));
    // the shadow each throws, away from the light
    ctx.fillStyle = '#0a0608';
    ctx.globalAlpha = 0.62;
    ctx.beginPath();
    for (const v of lit) {
        const d = Math.max(20, distance(v, player));
        const ux = (v.x - player.x)/d;
        const uy = (v.y - player.y)/d;
        const long = 40 + d*0.35;
        const w = v.r*0.72;
        ctx.moveTo(v.x - uy*w, v.y + ux*w);
        ctx.lineTo(v.x + uy*w, v.y - ux*w);
        ctx.lineTo(v.x + ux*long + uy*w*1.5, v.y + uy*long - ux*w*1.5);
        ctx.lineTo(v.x + ux*long - uy*w*1.5, v.y + uy*long + ux*w*1.5);
    }
    ctx.fill();
    ctx.globalAlpha = 1;
    for (const v of s.shades) {
        if (!in_view(v, 60)) {
            continue;
        }
        const seen = Math.max(v.lit, clamp(v.heat*2, 0, 1), (v.mode === 'leaps') ? 0.8 : 0);
        const hot = Math.round(clamp(v.heat, 0, 1)*5);
        const art = sun_shade_art(hot);
        const tells = (v.mode === 'leaps') && (v.leap < 0);
        const blink = (Math.sin(s.t*1.7 + v.seed*90) > 0.985) ? 0.1 : 1;
        const size = v.r*(tells ? 3.6 : 2.3)*sun_eyes_grown();
        // (a cold one, and eyes wide open, from copies turned once to the nearest of 126 ways: a hundred of them turned
        // anew in every frame took 11 ms)
        const a = Math.round(v.a*20)/20;
        const body = !art || (!hot && image_draw_still(art, v.r*3.7, v.x, v.y, 0.4 + 0.6*seen, a));
        const look = (v.open <= 0) || (body && !tells && (v.open >= 1) && (blink === 1) && image_draw_still(eyes, size, v.x + Math.cos(a)*v.r*0.35, v.y + Math.sin(a)*v.r*0.35, 1, a));
        if (body && look) {
            continue;
        }
        ctx.save();
        ctx.translate(v.x, v.y);
        ctx.rotate(v.a);
        if (!body) {
            const beat = 1 + 0.05*Math.sin(s.t*7 + v.seed*40);
            ctx.globalAlpha = 0.4 + 0.6*seen;
            ctx.drawImage(art, -v.r*1.85, -v.r*1.85*beat, v.r*3.7, v.r*3.7*beat);
        }
        if (!look) {
            ctx.globalAlpha = v.open;
            ctx.drawImage(eyes, -size/2 + v.r*0.35, -size/2*v.open*blink, size, size*v.open*blink);
        }
        ctx.restore();
    }
    ctx.globalAlpha = 1;
}

// One that burns: a flash, a star of light, and what is left of it goes up in sparks
function sun_render_flashes()
{
    const s = sun_run;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const v of s.flashes) {
        if (!in_view(v, 140)) {
            continue;
        }
        const p = v.t/sun_flash.lasts;
        const grown = 1 - Math.pow(1 - p, 3);
        arcade_glow(v.x, v.y, v.large ? 160 + 240*grown : 34 + 62*grown, '#ff9a30', (1 - p)*0.8);
        ctx.fillStyle = '#fff4d0';
        ctx.globalAlpha = Math.pow(1 - p, 1.5);
        ctx.save();
        ctx.translate(v.x, v.y);
        ctx.rotate(v.a);
        ctx.beginPath();
        const far = (16 + 46*grown)*(v.large ? 4 : 1);
        const near = (9*(1 - p) + 1)*(v.large ? 4 : 1);
        for (let i = 0; i < 12; ++i) {
            const a = i/12*Math.PI*2;
            const r = (i % 2) ? near : far*((i % 4) ? 0.6 : 1);
            ctx.lineTo(Math.cos(a)*r, Math.sin(a)*r);
        }
        ctx.fill();
        ctx.restore();
    }
    for (const v of s.embers) {
        if (in_view(v, 30)) {
            arcade_glow(v.x, v.y, 11, '#ffc860', 0.95);
        }
    }
    ctx.restore();
}

// ---- the stones

// A slab of black glass that stands up from the floor: its sides lit by where the light falls on them, its top dark but
// for a thin edge of the Crown's light
function sun_render_stone(v)
{
    const s = sun_run;
    const blazes = (s.flare >= 0) || s.sun || s.dawn;
    function crown_faces(mid, nx, ny) {
        return (nx*(sun_crown.x - mid.x) + ny*(sun_crown.y - mid.y))/Math.max(1, distance(mid, sun_crown));
    }
    const k = sun_camera/(sun_camera - v.high);
    const top = v.points.map(vv => ({x: sun_look.x + (vv.x - sun_look.x)*k, y: sun_look.y + (vv.y - sun_look.y)*k}));
    const n = v.points.length;
    for (let i = 0; i < n; ++i) {
        const a = v.points[i];
        const b = v.points[(i + 1) % n];
        const c = top[(i + 1) % n];
        const d = top[i];
        // (one turned away from the view's middle is behind the stone)
        if ((b.x - a.x)*(d.y - a.y) - (b.y - a.y)*(d.x - a.x) < 0) {
            continue;
        }
        const long = Math.max(1, distance(a, b));
        const nx = (b.y - a.y)/long;
        const ny = -(b.x - a.x)/long;
        const mid = {x: (a.x + b.x)/2 + nx*3, y: (a.y + b.y)/2 + ny*3};
        const far = Math.max(1, distance(mid, player));
        const faces = Math.max(0, (nx*(player.x - mid.x) + ny*(player.y - mid.y))/far);
        const dawns = s.dawn && (distance(mid, sun_crown) < s.dawn.front);
        const bright = dawns ? Math.max(0, crown_faces(mid, nx, ny)) : Math.min(1, sun_light_at(s.light, mid)*(0.35 + 1.25*faces));
        const crown = Math.max(0, crown_faces(mid, nx, ny))*clamp(1 - distance(mid, sun_crown)/1500, 0, 1);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.lineTo(c.x, c.y);
        ctx.lineTo(d.x, d.y);
        ctx.closePath();
        ctx.fillStyle = '#0d0a1c';
        ctx.fill();
        for (const [color, strong] of [['#7b3fb8', crown*0.5], [blazes ? '#ffd891' : '#ffb04a', bright]]) {
            if (strong < 0.02) {
                continue;
            }
            const g = ctx.createLinearGradient((a.x + b.x)/2, (a.y + b.y)/2, (c.x + d.x)/2, (c.y + d.y)/2);
            g.addColorStop(0, color);
            g.addColorStop(1, `${color}22`);
            ctx.globalAlpha = Math.min(1, strong);
            ctx.fillStyle = g;
            ctx.fill();
            ctx.globalAlpha = 1;
        }
    }
    arcade_path(top);
    ctx.closePath();
    ctx.fillStyle = '#080712';
    ctx.fill();
    ctx.strokeStyle = '#6a4a9a';
    ctx.lineWidth = 1.4;
    ctx.stroke();
}

// ---- the lamps

// How large the boxes of the drawings are, of what they show: the lamp's drum, its heads and a piece by their radius,
// the Eye's shells and its back, a Night's crown and the glass's ring by the radius of the ball, the top and the lens
const sun_boxes = {lamp: 2.16, head: 3.2, piece: 2.35, shell: 2.93, back: 3.14, crown: 2.9, glass: 2.84};

function sun_render_art(name, size, x, y, angle = 0, alpha = 1)
{
    const art = world_art(name);
    return !!art && sprite_draw_box(art, sun_colors.eyes, size, x, y, angle, alpha);
}

function sun_render_lamp(v)
{
    const s = sun_run;
    const each = Math.PI*2/v.cones;
    for (let i = 0; i < v.cones; ++i) {
        sun_render_art('lamp-head', v.r*sun_boxes.head, v.x, v.y, v.a + i*each);
    }
    sun_render_art('search-lamp', v.r*sun_boxes.lamp, v.x, v.y);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    if (v.seen > 0) {
        // it warms to you: its heads go pink as it is about to hold on to you
        for (let i = 0; i < v.cones; ++i) {
            const a = v.a + i*each;
            arcade_glow(v.x + Math.cos(a)*v.r*1.4, v.y + Math.sin(a)*v.r*1.4, 26 + 22*v.seen, sun_colors.eyes, v.holds ? 0.95 : 0.7*v.seen);
        }
    }
    arcade_glow(v.x, v.y, 74, '#ffb040', 0.6 + 0.15*Math.sin(s.t*3));
    ctx.restore();
    sun_render_piece(v.x, v.y, 15, s.t*0.6);
}

// A piece of the sun
function sun_render_piece(x, y, r, a)
{
    sun_render_art('sun-piece', r*sun_boxes.piece, x, y, a);
}

// The shots along a light: the lamps' and the Eye's, and the line before each
function sun_render_rails()
{
    const s = sun_run;
    for (const v of [...s.lamps, ...(s.eye ? [s.eye] : [])]) {
        const eye = v === s.eye;
        const a = eye ? v.a : v.a + v.by*Math.PI*2/v.cones;
        const since = s.t - v.fired;
        if (since < 0.22) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            for (const [wide, color, strong] of [[26, '#8f7dff', 0.35], [10, '#ff8fd0', 0.8], [4, '#ffffff', 1]]) {
                ctx.strokeStyle = color;
                ctx.globalAlpha = strong*(1 - since/0.22);
                ctx.lineWidth = wide;
                ctx.beginPath();
                ctx.moveTo(v.x, v.y);
                ctx.lineTo(v.shot.x, v.shot.y);
                ctx.stroke();
            }
            ctx.restore();
        }
        else if ((v.rail < sun_rail.tell) && (eye ? (v.stays > sun_eye_rail.after) : v.holds)) {
            const long = eye ? sun_eye.long : sun_lamp.long*1.2;
            const far = sun_ray_far(v, Math.cos(a), Math.sin(a), s.blocks.filter(vv => vv !== v), long);
            ctx.strokeStyle = sun_colors.eyes;
            ctx.globalAlpha = 0.9*(1 - v.rail/sun_rail.tell);
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(v.x, v.y);
            ctx.lineTo(v.x + Math.cos(a)*far, v.y + Math.sin(a)*far);
            ctx.stroke();
            ctx.globalAlpha = 1;
        }
    }
}

// ---- the shrouds

// The dome of dark round a ship: smoke that turns, and the eyes of those under it
function sun_render_shroud(v)
{
    const s = sun_run;
    const grown = Math.min(1, v.t/0.5);
    const r = v.reach*grown;
    if (!in_view(v, r + 20)) {
        return;
    }
    const g = ctx.createRadialGradient(v.x, v.y, r*0.2, v.x, v.y, r);
    g.addColorStop(0, '#0a0518f2');
    g.addColorStop(0.75, '#140a2aec');
    g.addColorStop(0.96, '#2a1450dd');
    g.addColorStop(1, '#5a34a055');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(v.x, v.y, r, 0, Math.PI*2);
    ctx.fill();
    ctx.strokeStyle = v.great ? '#ff9ad8' : '#9a74e0';
    ctx.lineWidth = 2.4;
    ctx.globalAlpha = 0.8;
    ctx.stroke();
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#6a45b0';
    for (let i = 0; i < 7; ++i) {
        const a = i*2.4 + s.t*((i % 2) ? 0.5 : -0.35);
        ctx.globalAlpha = 0.13;
        ctx.beginPath();
        ctx.arc(v.x, v.y, r*(0.3 + i*0.09), a, a + 1.6);
        ctx.stroke();
    }
    ctx.globalAlpha = 1;
    if (v.great) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        arcade_glow(v.x, v.y, 90, '#ffb040', 0.5 + 0.1*Math.sin(s.t*3));
        ctx.restore();
    }
    const eyes = sun_eyes_art();
    for (const w of s.shades) {
        if ((w.home === v) && (distance(w, v) < r)) {
            ctx.save();
            ctx.translate(w.x, w.y);
            ctx.rotate(w.a);
            ctx.globalAlpha = w.open;
            ctx.drawImage(eyes, -w.r*0.8, -w.r*1.15, w.r*2.3, w.r*2.3);
            ctx.restore();
        }
    }
}

// ---- the great glass and the Nights

function sun_render_glass(g)
{
    const s = sun_run;
    const k = 1 + (1 - g.up)*1.4;
    const r = g.r*k;
    ctx.save();
    ctx.translate(g.x, g.y);
    ctx.globalAlpha = g.up;
    const lens = ctx.createRadialGradient(-r*0.3, -r*0.35, r*0.1, 0, 0, r);
    lens.addColorStop(0, g.ray ? '#fffbe8ee' : '#ffffff55');
    lens.addColorStop(0.55, g.ray ? '#ffd98a99' : '#a9b4ff22');
    lens.addColorStop(1, g.ray ? '#ffb84acc' : '#c9a8ff66');
    ctx.fillStyle = lens;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI*2);
    ctx.fill();
    ctx.restore();
    // the ring it hangs in turns with the ray
    sun_render_art('great-glass', r*sun_boxes.glass, g.x, g.y, g.a, g.up);
    if (g.ray) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        arcade_glow(g.x, g.y, 150 + 8*Math.sin(s.t*20), '#ffd070', 0.8);
        ctx.restore();
    }
}

// A Night: a tower of the dark. The ray heats it through until it bursts
function sun_render_night(v)
{
    const s = sun_run;
    const up = clamp(v.up, 0, 1);
    if (!up || !in_view(v, 160)) {
        return;
    }
    const high = 210*up;
    const k = sun_camera/(sun_camera - high);
    const shakes = v.lit ? 3*v.heat : 0;
    const ox = Math.sin(s.t*70 + v.i)*shakes;
    const oy = Math.cos(s.t*83 + v.i)*shakes;
    const top = {x: sun_look.x + (v.x - sun_look.x)*k + ox, y: sun_look.y + (v.y - sun_look.y)*k + oy};
    const hot = clamp(v.heat, 0, 1);
    const body = `rgb(${Math.round(16 + 239*hot)}, ${Math.round(10 + 170*hot*hot)}, ${Math.round(34 + 60*hot*hot)})`;
    // its side, from the foot to a narrower top
    const wide = v.r*up;
    const narrow = v.r*0.6*up;
    const way = Math.atan2(top.y - v.y, top.x - v.x);
    const lean = distance(v, top);
    const off = Math.acos(clamp((wide - narrow)/Math.max(lean, wide - narrow), -1, 1));
    const side = ctx.createLinearGradient(v.x - Math.sin(way)*wide, v.y + Math.cos(way)*wide, v.x + Math.sin(way)*wide, v.y - Math.cos(way)*wide);
    side.addColorStop(0, hot ? '#ffcf70' : '#3b2468');
    side.addColorStop(0.3, body);
    side.addColorStop(0.75, body);
    side.addColorStop(1, hot ? '#ffb04a' : '#2a1850');
    ctx.fillStyle = side;
    ctx.strokeStyle = hot ? '#ffd890' : '#7a55c0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(v.x, v.y, wide, way + off, way - off + Math.PI*2);
    ctx.arc(top.x, top.y, narrow, way - off, way + off);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 0.55;
    ctx.stroke();
    // rings cut into it
    for (const p of [0.3, 0.6]) {
        const r = wide + (narrow - wide)*p;
        ctx.globalAlpha = 0.4;
        ctx.beginPath();
        ctx.arc(v.x + (top.x - v.x)*p, v.y + (top.y - v.y)*p, r, way + Math.PI*0.5, way + Math.PI*1.5);
        ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = hot ? body : '#0c0818';
    ctx.beginPath();
    ctx.arc(top.x, top.y, narrow, 0, Math.PI*2);
    ctx.fill();
    sun_render_art('night-crown', narrow*sun_boxes.crown, top.x, top.y, v.i, 1 - 0.75*hot*hot);
    // its eye, on you
    const a = Math.atan2(player.y - top.y, player.x - top.x);
    ctx.save();
    ctx.translate(top.x, top.y);
    ctx.rotate(a);
    ctx.fillStyle = hot ? '#fff6dc' : '#ff7ac4';
    ctx.beginPath();
    ctx.ellipse(8, 0, 7, 20, 0, 0, Math.PI*2);
    ctx.fill();
    ctx.fillStyle = '#12041c';
    ctx.beginPath();
    ctx.ellipse(10, 0, 2.6, 13, 0, 0, Math.PI*2);
    ctx.fill();
    ctx.restore();
    if (hot) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        arcade_glow(v.x, v.y, 110 + 90*hot, '#ff9a30', 0.7*hot);
        ctx.restore();
        // how far it is
        ctx.strokeStyle = '#fff0c0';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(top.x, top.y, v.r*0.9, -Math.PI/2, -Math.PI/2 + hot*Math.PI*2);
        ctx.stroke();
    }
}

// ---- the Eye

// How far its shells turn apart to let it look (rad)
const sun_eye_opens = 0.86;

function sun_render_eye(e)
{
    const s = sun_run;
    const boss = sun_boss();
    if (!boss || !in_view(e, 260)) {
        return;
    }
    const r = e.r*(0.4 + 0.6*e.up)*(e.solid ? 1 : 1.08);
    const hurt = clamp(1 - (s.t - e.hurt)/0.25, 0, 1);
    const flicker = (e.lit && s.sun) ? rand(-4, 4) : 0;
    ctx.save();
    ctx.translate(e.x + flicker, e.y);
    // the dark round it
    const veil = ctx.createRadialGradient(0, 0, r*0.8, 0, 0, r*1.9);
    veil.addColorStop(0, '#12052cdd');
    veil.addColorStop(1, '#12052c00');
    ctx.fillStyle = veil;
    ctx.beginPath();
    ctx.arc(0, 0, r*1.9, 0, Math.PI*2);
    ctx.fill();
    // the ball: black glass, a rim of violet light
    const ball = ctx.createRadialGradient(-r*0.35, -r*0.4, r*0.1, 0, 0, r);
    ball.addColorStop(0, '#4a3a70');
    ball.addColorStop(0.35, '#1b1230');
    ball.addColorStop(0.9, '#07040f');
    ball.addColorStop(1, '#5a2f9a');
    ctx.fillStyle = ball;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI*2);
    ctx.fill();
    // the iris, where it looks
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r*0.97, 0, Math.PI*2);
    ctx.clip();
    ctx.rotate(e.a);
    const open = 1 - e.shut;
    ctx.translate(r*0.42, 0);
    const iris = ctx.createRadialGradient(0, 0, r*0.08, 0, 0, r*0.52);
    iris.addColorStop(0, '#ffffff');
    iris.addColorStop(0.25, '#ff8fd0');
    iris.addColorStop(0.6, '#c01f86');
    iris.addColorStop(1, '#3a0838');
    ctx.fillStyle = iris;
    ctx.beginPath();
    ctx.ellipse(0, 0, r*0.5, r*0.62*open + 0.01, 0, 0, Math.PI*2);
    ctx.fill();
    ctx.fillStyle = '#05010a';
    ctx.beginPath();
    ctx.ellipse(r*0.06, 0, r*0.13, r*0.4*open + 0.01, 0, 0, Math.PI*2);
    ctx.fill();
    ctx.restore();
    // its two shells, that open to let it look, and what holds them at the back
    ctx.rotate(e.a);
    for (const side of [1, -1]) {
        ctx.save();
        ctx.scale(1, side);
        sun_render_art('eye-shell', r*sun_boxes.shell, 0, 0, 0.02 + sun_eye_opens*open);
        ctx.restore();
    }
    sun_render_art('eye-back', r*sun_boxes.back, 0, 0);
    ctx.restore();
    if (hurt || (s.sun && e.lit)) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        arcade_glow(e.x, e.y, r*1.6, '#ffb040', s.sun ? 0.9 : 0.75*hurt);
        ctx.restore();
    }
}

// ---- by layer (arcade_task_draw)

function sun_render_ground()
{
    const s = sun_run;
    if (!s.stage) {
        return;
    }
    sun_look.x = camera.x + W/zoom/2;
    sun_look.y = camera.y + H/zoom/2;
    const {shade} = sun_floor_paint;
    arcade_ground_draw(sun_floor_get().canvas, 1/shade, 0, 0, sun_floor_details);
    if (s.light) {
        sun_render_lights();
    }
    // (there is no floor in the opening for light to fall on)
    sun_render_crown();
    if (s.glass) {
        sun_render_ray(s.glass);
    }
    if (s.eye?.light) {
        sun_render_gaze_edges(s.eye);
    }
    sun_render_shades();
    sun_render_flashes();
}

function sun_render_under()
{
    const s = sun_run;
    if (s.sun) {
        sun_render_corona();
    }
}

function sun_render_over()
{
    const s = sun_run;
    if (!s.stage) {
        return;
    }
    for (const v of s.lamps) {
        if (in_view(v, 90)) {
            sun_render_lamp(v);
        }
    }
    // (the nearest to the view's middle last: their tops lie over those behind them)
    for (const v of s.stones.filter(vv => in_view(vv, vv.r + 60)).sort((vv, vvv) => distance(vvv, sun_look) - distance(vv, sun_look))) {
        sun_render_stone(v);
    }
    for (const v of s.nights) {
        sun_render_night(v);
    }
    for (const v of s.shrouds) {
        sun_render_shroud(v);
    }
    if (s.glass) {
        sun_render_glass(s.glass);
    }
    if (s.eye) {
        sun_render_eye(s.eye);
    }
    sun_render_rails();
    for (const v of s.shards) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        arcade_glow(v.x, v.y, v.flies ? 60 : 120 + 12*Math.sin(s.t*4), '#ffc860', 0.9);
        ctx.restore();
        sun_render_piece(v.x, v.y, 16, v.flies ? v.t*6 : s.t*0.9);
    }
}

// You as the sun: rays that turn round your ship
function sun_render_corona()
{
    const s = sun_run;
    const grown = Math.min(1, s.sun.t/0.5)*(s.dawn ? clamp(1 - s.dawn.t/2, 0, 1) : 1);
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.globalCompositeOperation = 'lighter';
    arcade_glow(0, 0, 210*grown, '#ffe6a0', 0.9);
    ctx.fillStyle = '#fff2c4';
    for (const [count, far, turn, strong] of [[12, 170, 0.35, 0.5], [18, 118, -0.6, 0.6]]) {
        ctx.globalAlpha = strong*grown;
        ctx.beginPath();
        for (let i = 0; i < count; ++i) {
            const a = i/count*Math.PI*2 + s.t*turn;
            const r = far*grown*(0.86 + 0.14*Math.sin(s.t*9 + i*2.3));
            ctx.moveTo(Math.cos(a - 0.09)*46, Math.sin(a - 0.09)*46);
            ctx.lineTo(Math.cos(a)*r, Math.sin(a)*r);
            ctx.lineTo(Math.cos(a + 0.09)*46, Math.sin(a + 0.09)*46);
        }
        ctx.fill();
    }
    ctx.restore();
}

function sun_render_top()
{
    const s = sun_run;
    if (!s.stage) {
        return;
    }
    sun_render_dial();
    for (const v of s.chains) {
        if (v.n > 2) {
            const rise = Math.max(0, clock - v.over);
            arcade_count_draw(v, `${v.n}`, (v.over < Infinity) ? `+${ui_number(v.points)}` : null, {size: clamp(26 + v.n*0.5, 26, 62), pop: clock - v.popped, rise, alpha: clamp(1.5 - rise, 0, 1), color: '#fff0c0', dark: '#3a1a08'});
        }
    }
}

// Round your ship: how many a flare would light now, in gold, of those near you
function sun_render_dial()
{
    const s = sun_run;
    if ((state !== 'playing') || !s.about || s.over || s.sun || s.dawn || (s.flare >= 0)) {
        return;
    }
    const ready = player.energy >= sun_flare.costs;
    const r = player.r + 26;
    const count = Math.max(24, s.about);
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.lineCap = 'round';
    for (const [from, to, color, strong] of [[s.would, s.about, '#8f6cc4', 0.55], [0, s.would, ready ? '#ffe08a' : '#8a6a3a', 1]]) {
        if (from >= to) {
            continue;
        }
        ctx.strokeStyle = color;
        ctx.globalAlpha = strong;
        ctx.lineWidth = 3.2;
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

function sun_render_light()
{
}

function sun_render_map(draw, sx, sy, w, h, left = 0, top = 0)
{
    const s = sun_run;
    if (!s.stage) {
        return;
    }
    draw.save();
    draw.translate(-left*sx, -top*sy);
    draw.fillStyle = '#b58cff66';
    for (const v of s.stones) {
        draw.fillRect(v.x*sx - 1.5, v.y*sy - 1.5, 3, 3);
    }
    draw.fillStyle = sun_colors.warm;
    for (const v of [...s.lamps, ...s.shards]) {
        draw.fillRect(v.x*sx - 2, v.y*sy - 2, 4, 4);
    }
    draw.fillStyle = sun_colors.eyes;
    for (const v of s.shades) {
        if (v.mode !== 'sleeps') {
            draw.fillRect(v.x*sx - 0.8, v.y*sy - 0.8, 1.6, 1.6);
        }
    }
    draw.fillStyle = '#b58cff';
    for (const v of [...s.nights, ...s.shrouds, ...(s.eye && !s.dawn ? [s.eye] : [])]) {
        draw.fillRect(v.x*sx - 2.5, v.y*sy - 2.5, 5, 5);
    }
    draw.restore();
}
