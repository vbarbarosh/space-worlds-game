// The way out of Nova Forge drawn (arcade_escape.js): the star's fire and its light, the doors and their relays, the
// slag rivers, the crews' pods, the flashes and the shadows to hide in, and all of it on the edge marks and the map.
//
// The fire is a field of heat (escape_fire_paint): a cell for every few pixels of the window, hot by how deep it lies
// behind the front, the same line that burns (escape_edge), stirred by two sheets of noise that run out toward you, the
// second bent by the first; its heat picks its colour, and ahead of the front how solid it is: there it is flames with
// nothing between them. Over it go the glow of the front, the licks that leave it and the sparks that run ahead. A flash
// is the star's light over all that is in no shadow (escape_flash_draw), painted at a quarter. With effects off the
// cells are bigger, and the licks and sparks go; the front, the shadows and every mark stay.

// a cell of the fire's heat, px of the window: with effects on, and off
const escape_fire_cells = [4, 8];
const escape_flash_px = 4;
// the front's line is taken every so many m of the window's height
const escape_edge_step = 9;
// How hot the fire is (0 to 1) so many m inside the front, and how much of it the noise makes
const escape_heats = [
    [-40, -0.1, 0.9], [-14, 0.3, 1], [8, 0.66, 0.56], [46, 0.9, 0.38], [110, 0.96, 0.46], [210, 0.8, 0.64], [380, 0.6, 0.74],
    [640, 0.42, 0.72], [1000, 0.27, 0.56], [1500, 0.16, 0.4], [2200, 0.1, 0.26],
];
// The colour of a heat, 0 to 1, and how solid it is: within the fire, where the coolest is burnt ground, and ahead of
// its front, where it is thin air
const escape_heat_colors = [
    [0, [20, 4, 4], 0], [0.1, [30, 5, 5], 0.86], [0.24, [78, 14, 6], 1], [0.4, [158, 34, 6], 1], [0.55, [228, 84, 14], 1], [0.7, [255, 150, 40], 1],
    [0.84, [255, 214, 112], 1], [1, [255, 248, 226], 1],
];
const escape_front_colors = [
    [0, [150, 24, 0], 0], [0.22, [190, 40, 4], 0.1], [0.4, [226, 70, 10], 0.62], [0.55, [246, 104, 20], 0.94], [0.7, [255, 150, 40], 1],
    [0.84, [255, 214, 112], 1], [1, [255, 248, 226], 1],
];
// what is painted once and kept: the noise (a number 0 to 255 a place, 256 × 256, repeating), the slag, the crust of the
// fords, the licks, a shadow, the heat's curves and colours; the canvases the fire and the flash are painted on; and the
// front's line of this frame
const escape_art = {noise: null, slag: null, crust: null, licks: [], shadow: null, heat: null, stir: null, colors: null, front_colors: null, fire: null, flash: null, edge: new Float32Array(720), top: 0, rows: 0};

// A number 0 to 1 of its own for each whole n: the same every frame
function escape_dice(n)
{
    const v = Math.sin(n*127.1 + 311.7)*43758.5453;
    return v - Math.floor(v);
}

// Noise 256 × 256 that repeats at its edges, 0 to 255 with every number as frequent as another: lattices of `cells` and
// of twice as many an octave, `octaves` of them
function escape_noise_make(cells, octaves, seed)
{
    const size = 256;
    const random = visual_random_from_seed(seed);
    const levels = new Float32Array(size*size);
    for (let octave = 0; octave < octaves; ++octave) {
        const n = cells*Math.pow(2, octave);
        const share = Math.pow(0.5, octave);
        const values = Float32Array.from({length: n*n}, random);
        for (let y = 0; y < size; ++y) {
            const fy = (y/size)*n;
            const y0 = Math.floor(fy);
            const ty = (fy - y0)*(fy - y0)*(3 - 2*(fy - y0));
            const row0 = y0*n;
            const row1 = ((y0 + 1) % n)*n;
            for (let x = 0; x < size; ++x) {
                const fx = (x/size)*n;
                const x0 = Math.floor(fx);
                const x1 = (x0 + 1) % n;
                const tx = (fx - x0)*(fx - x0)*(3 - 2*(fx - x0));
                const top = values[row0 + x0]*(1 - tx) + values[row0 + x1]*tx;
                const bottom = values[row1 + x0]*(1 - tx) + values[row1 + x1]*tx;
                levels[y*size + x] += share*(top*(1 - ty) + bottom*ty);
            }
        }
    }
    const order = Array.from(levels.keys()).sort((p, q) => levels[p] - levels[q]);
    const out = new Uint8Array(size*size);
    for (let i = 0, end = order.length; i < end; ++i) {
        out[order[i]] = (i*256/end) | 0;
    }
    return out;
}

// A tile painted from the noise, through `paint(level, i, data)` for each of its pixels (level 0 to 1)
function escape_tile_make(noise, paint)
{
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    const draw = canvas.getContext('2d');
    const image = draw.createImageData(256, 256);
    for (let i = 0; i < noise.length; ++i) {
        paint(noise[i]/255, i*4, image.data);
    }
    draw.putImageData(image, 0, 0);
    return canvas;
}

// The value at `at` on a curve of [at, value ...] points, by its n-th value
function escape_curve(points, at, n)
{
    let i = 1;
    while ((i < points.length - 1) && (at > points[i][0])) {
        i++;
    }
    const [from, to] = [points[i - 1], points[i]];
    const k = clamp((at - from[0])/(to[0] - from[0]), 0, 1);
    return from[n] + (to[n] - from[n])*k;
}

// The art painted once, as the way is first drawn
function escape_art_make()
{
    if (escape_art.noise) {
        return;
    }
    escape_art.noise = escape_noise_make(4, 5, 90210);
    // the slag: a dark crust, cracks of orange, yellow where it is thin
    escape_art.slag = escape_tile_make(escape_noise_make(5, 4, 4417), function (level, i, data) {
        const hot = clamp((level - 0.3)*1.5, 0, 1);
        data[i] = 66 + 189*Math.min(1, hot*1.5);
        data[i + 1] = 14 + 176*hot*hot;
        data[i + 2] = 8 + 84*hot*hot*hot*hot;
        data[i + 3] = 255;
    });
    // the heat by depth, a number every 4 m from 40 m before the front, 0 to 255
    escape_art.heat = Float32Array.from({length: 600}, (v, i) => 255*escape_curve(escape_heats, i*4 - 40, 1));
    escape_art.stir = Float32Array.from({length: 600}, (v, i) => escape_curve(escape_heats, i*4 - 40, 2));
    escape_art.colors = escape_colors_make(escape_heat_colors);
    escape_art.front_colors = escape_colors_make(escape_front_colors);
    escape_art.licks = [3, 11, 27].map(escape_lick_make);
    escape_art.shadow = escape_shadow_make();
    escape_art.crust = escape_tile_make(escape_noise_make(6, 3, 1871), escape_crust_paint);
    for (const v of ['fire', 'flash']) {
        const canvas = document.createElement('canvas');
        escape_art[v] = {canvas, draw: canvas.getContext('2d'), image: null, pixels: null};
    }
}

// A heat's colour as one number a pixel (bytes red, green, blue, alpha), for heats 0 to 255, by `points` as
// escape_heat_colors
function escape_colors_make(points)
{
    const bytes = new Uint8ClampedArray(256*4);
    for (let i = 0; i < 256; ++i) {
        const at = i/255;
        let k = 1;
        while (at > points[k][0]) {
            k++;
        }
        const [from, to] = [points[k - 1], points[k]];
        const share = (at - from[0])/(to[0] - from[0]);
        for (let n = 0; n < 3; ++n) {
            bytes[i*4 + n] = from[1][n] + (to[1][n] - from[1][n])*share;
        }
        bytes[i*4 + 3] = 255*(from[2] + (to[2] - from[2])*share);
    }
    return new Uint32Array(bytes.buffer);
}

// One lick of flame lying to the east, 160 × 80: its root hot and wide, its tip red, bent by its own seed
function escape_lick_make(seed)
{
    const canvas = document.createElement('canvas');
    canvas.width = 160;
    canvas.height = 80;
    const draw = canvas.getContext('2d');
    const random = visual_random_from_seed(seed);
    const [bend, turn, fork] = [4 + random()*5, random()*6.28, 0.35 + random()*0.3];
    draw.globalCompositeOperation = 'lighter';
    function flame(x, y, r, k, alpha) {
        const g = draw.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(255, ${Math.round(196 - 130*k)}, ${Math.round(92 - 84*k)}, ${alpha})`);
        g.addColorStop(1, 'rgba(210, 44, 0, 0)');
        draw.fillStyle = g;
        draw.fillRect(x - r, y - r, r*2, r*2);
    }
    for (let i = 0; i < 40; ++i) {
        const k = i/39;
        const r = 3 + 27*Math.pow(1 - k, 0.9);
        const y = 40 + Math.sin(k*bend + turn)*13*k;
        flame(28 + k*122, y, r, k, 0.2*(1 - k*0.6));
        // a second tip parts from it
        if (k > fork) {
            const kk = (k - fork)/(1 - fork);
            flame(28 + fork*122 + kk*46, y + (8 + kk*17)*Math.sign(Math.sin(turn) || 1), r*0.62*(1 - kk*0.5), k, 0.16*(1 - kk));
        }
    }
    return canvas;
}

// A rock's shadow lying to the east, 256 × 64: from the rock's middle, where it is as wide as the rock, thinning out, a
// little narrower at its end, its edges soft
function escape_shadow_make()
{
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const draw = canvas.getContext('2d');
    const g = draw.createLinearGradient(0, 0, 256, 0);
    g.addColorStop(0, 'rgba(5, 7, 18, 1)');
    g.addColorStop(0.7, 'rgba(5, 7, 18, 0.82)');
    g.addColorStop(1, 'rgba(5, 7, 18, 0)');
    draw.fillStyle = g;
    draw.shadowColor = 'rgba(5, 7, 18, 0.9)';
    draw.shadowBlur = 5;
    draw.beginPath();
    draw.moveTo(0, 20);
    draw.quadraticCurveTo(3, 5, 26, 5);
    draw.lineTo(250, 11);
    draw.lineTo(250, 53);
    draw.lineTo(26, 59);
    draw.quadraticCurveTo(3, 59, 0, 44);
    draw.fill();
    return canvas;
}

// The slag's crust grown thick, where a ford is: dark plates, the cracks between them still aglow
function escape_crust_paint(level, i, data)
{
    // the plates part along the middle levels of the noise
    const crack = Math.pow(Math.max(0, 1 - Math.abs(level - 0.5)*17), 1.6);
    const plate = 34 + 26*level;
    data[i] = plate + (236 - plate)*crack;
    data[i + 1] = plate*0.78 + 76*crack;
    data[i + 2] = plate*0.76;
    data[i + 3] = 255;
}

// Called by render() over the map's ground, under the rocks: the rivers, the rocks' shadows, the relays, the pods, the
// way through an open door
function escape_render_ground()
{
    if (!escape_on() || !escape_run.leg) {
        return;
    }
    escape_art_make();
    ctx.save();
    for (const v of escape_run.rivers) {
        escape_river_draw(v);
    }
    escape_shadows_draw();
    for (const v of escape_run.doors) {
        if ((v.state === 'shut') || (v.state === 'opens')) {
            escape_door_way_draw(v);
            for (const vv of v.relays) {
                escape_relay_draw(v, vv);
            }
        }
    }
    // on the run out, the way through the next opening
    if (escape_running()) {
        const next = escape_run.walls.find(v => v.x + 200 > player.x);
        if (next) {
            escape_door_way_draw(next);
        }
    }
    for (const v of escape_run.pods) {
        if (v.state === 'adrift') {
            escape_pod_draw(v);
        }
    }
    ctx.restore();
}

function escape_river_draw(river)
{
    const left = camera.x;
    const right = camera.x + W/zoom;
    if ((river.x + 320 < left) || (river.x - 320 > right)) {
        return;
    }
    const top = Math.max(0, camera.y - 40);
    const bottom = Math.min(world.h, camera.y + H/zoom + 40);
    // its light on the ground
    const x = escape_river_bank(river, (top + bottom)/2);
    ctx.globalCompositeOperation = 'lighter';
    const glow = ctx.createLinearGradient(x - 320, 0, x + 320, 0);
    glow.addColorStop(0, 'rgba(255, 90, 20, 0)');
    glow.addColorStop(0.5, 'rgba(255, 110, 30, 0.5)');
    glow.addColorStop(1, 'rgba(255, 90, 20, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 320, top, 640, bottom - top);
    ctx.globalCompositeOperation = 'source-over';
    // the slag from bank to bank, running south, its middle faster and brighter, its sides cooling to a crust
    const slag = ctx.createPattern(escape_art.slag, 'repeat');
    slag.setTransform(new DOMMatrix().translate(river.x, (clock*34) % 512).scale(2));
    escape_river_trace(river, top, bottom + 30, escape_river_wide/2);
    ctx.lineJoin = 'round';
    ctx.lineWidth = 12;
    ctx.strokeStyle = '#1d100f';
    ctx.stroke();
    ctx.fillStyle = slag;
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(38, 10, 6, 0.17)';
    for (let i = 1; i <= 8; ++i) {
        ctx.lineWidth = i*11;
        ctx.stroke();
    }
    ctx.restore();
    if (full_fx) {
        const fast = ctx.createPattern(escape_art.slag, 'repeat');
        fast.setTransform(new DOMMatrix().translate(river.x + 90, (clock*61) % 332).scale(1.3));
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.09;
        ctx.strokeStyle = fast;
        ctx.beginPath();
        for (let y = top; y < bottom + 30; y += 30) {
            ctx.lineTo(escape_river_bank(river, y), y);
        }
        for (let i = 1; i <= 5; ++i) {
            ctx.lineWidth = i*24;
            ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
    }
    for (const y of river.fords) {
        escape_ford_draw(river, y);
    }
}

// The outline of a river from height `from` to `to`, `half` m to each side of its middle
function escape_river_trace(river, from, to, half)
{
    ctx.beginPath();
    for (let y = from; y < to; y += 30) {
        ctx.lineTo(escape_river_bank(river, y) - half, y);
    }
    ctx.lineTo(escape_river_bank(river, to) - half, to);
    for (let y = to; y > from; y -= 30) {
        ctx.lineTo(escape_river_bank(river, y) + half, y);
    }
    ctx.lineTo(escape_river_bank(river, from) + half, from);
    ctx.closePath();
}

// A ford across a river: the crust from bank to bank and a little over them, its broken ends in the slag; its corners
// lit, arrows over it the way you go
function escape_ford_draw(river, y)
{
    if ((y + escape_ford_half + 40 < camera.y) || (y - escape_ford_half - 40 > camera.y + H/zoom)) {
        return;
    }
    const half = escape_river_wide/2 + 12;
    ctx.beginPath();
    for (let i = -6; i <= 6; ++i) {
        ctx.lineTo(escape_river_bank(river, y + i*28) - half - 7*escape_dice(y + i), y + i*28);
    }
    for (const side of [1, -1]) {
        for (let i = 0; i <= 8; ++i) {
            const across = side*(-half + half*i/4);
            const end = y + side*(escape_ford_half - 6 + 18*escape_dice(y + side*20 + i));
            ctx.lineTo(escape_river_bank(river, end) + across, end);
        }
        for (let i = 6; (side > 0) && (i >= -6); --i) {
            ctx.lineTo(escape_river_bank(river, y + i*28) + half + 7*escape_dice(y + i + 40), y + i*28);
        }
    }
    ctx.closePath();
    const crust = ctx.createPattern(escape_art.crust, 'repeat');
    crust.setTransform(new DOMMatrix().translate(river.x, y).scale(1.1));
    ctx.fillStyle = crust;
    ctx.fill();
    ctx.lineJoin = 'round';
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#160b0b';
    ctx.stroke();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = 'rgba(255, 150, 70, 0.75)';
    ctx.stroke();
    ctx.fillStyle = color_with_alpha(escape_colors.relay, 0.75 + 0.25*Math.sin(clock*5));
    for (const side of [-1, 1]) {
        for (const end of [-1, 1]) {
            const at = y + end*(escape_ford_half - 34);
            ctx.beginPath();
            ctx.arc(escape_river_bank(river, at) + side*(half - 8), at, 5, 0, Math.PI*2);
            ctx.fill();
        }
    }
    const x = escape_river_bank(river, y);
    ctx.lineWidth = 6;
    for (let i = 0; i < 3; ++i) {
        const k = (clock*0.9 + i/3) % 1;
        ctx.strokeStyle = color_with_alpha(escape_colors.relay, 0.75*Math.sin(k*Math.PI));
        ctx.beginPath();
        ctx.moveTo(x - 74 + k*130, y - 26);
        ctx.lineTo(x - 52 + k*130, y);
        ctx.lineTo(x - 74 + k*130, y + 26);
        ctx.stroke();
    }
}

// The rocks' shadows: the star is in the west, so they lie east; on the legs of the flashes they are what saves you,
// drawn darker and edged as a flash comes
function escape_shadows_draw()
{
    const told = escape_flash_told();
    const near = told ? 1 - told/escape_flash_tell : 0;
    const most = camera.x + W/zoom;
    ctx.lineWidth = 2/zoom;
    ctx.setLineDash([12, 8]);
    for (const rock of ore_nodes) {
        const v = escape_shadow(rock);
        if (!v || (rock.x > most) || (rock.x + v.long < camera.x) || (rock.y + v.half < camera.y) || (rock.y - v.half > camera.y + H/zoom)) {
            continue;
        }
        ctx.globalAlpha = 0.34 + 0.4*near;
        ctx.drawImage(escape_art.shadow, rock.x, rock.y - v.half, v.long, v.half*2);
        if (told && (rock.r > 40)) {
            ctx.globalAlpha = 0.45 + 0.4*Math.sin(clock*9);
            ctx.strokeStyle = escape_colors.cover;
            ctx.beginPath();
            ctx.moveTo(rock.x + rock.r*0.5, rock.y - v.half*0.97);
            ctx.lineTo(rock.x + v.long, rock.y - v.half*0.75);
            ctx.lineTo(rock.x + v.long, rock.y + v.half*0.75);
            ctx.lineTo(rock.x + rock.r*0.5, rock.y + v.half*0.97);
            ctx.stroke();
        }
    }
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
}

// The way through a door that opens, or a bulkhead: how long till it does, then arrows running into it
function escape_door_way_draw(door)
{
    if (!['opens', 'stands'].includes(door.state) || !in_view({x: door.x, y: door.gap}, 500)) {
        return;
    }
    if (door.wait) {
        world_label(door.x - 120, door.gap, `OPENS IN ${Math.ceil(door.wait)}`, '', '#7dffb0');
        return;
    }
    ctx.lineWidth = 9;
    ctx.lineJoin = 'round';
    for (let i = 0; i < 5; ++i) {
        const k = (clock*0.8 + i/5) % 1;
        const x = door.x - 330 + k*560;
        ctx.strokeStyle = color_with_alpha('#7dffb0', 0.7*Math.sin(k*Math.PI)*door.open);
        ctx.beginPath();
        ctx.moveTo(x - 26, door.gap - 58);
        ctx.lineTo(x + 14, door.gap);
        ctx.lineTo(x - 26, door.gap + 58);
        ctx.stroke();
    }
}

// A relay: dark till a pulse of yours reaches it, the ring it charges you in round it; lit, a line of light to its door
function escape_relay_draw(door, relay)
{
    if (!in_view(relay, 420)) {
        return;
    }
    const color = relay.lit ? escape_colors.relay : '#6d625f';
    ctx.lineWidth = 7;
    ctx.strokeStyle = relay.lit ? color_with_alpha(escape_colors.relay, 0.75 + 0.25*Math.sin(clock*12)) : '#2c2220';
    ctx.beginPath();
    ctx.moveTo(relay.x + relay.r, relay.y);
    ctx.lineTo(door.x - escape_door_half - 8, relay.y);
    ctx.stroke();
    if (!relay.lit) {
        // near it your pulse charges: the ring says so, and fills as the pulse does
        const beat = (clock*0.7) % 1;
        ctx.lineWidth = 3;
        ctx.strokeStyle = color_with_alpha(escape_colors.relay, 0.28);
        ctx.setLineDash([16, 14]);
        ctx.beginPath();
        ctx.arc(relay.x, relay.y, escape_relay_near, clock*0.1, clock*0.1 + Math.PI*2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = color_with_alpha(escape_colors.relay, 0.5*(1 - beat));
        ctx.beginPath();
        ctx.arc(relay.x, relay.y, relay.r + beat*90, 0, Math.PI*2);
        ctx.stroke();
        if (distance(relay, player) < escape_relay_near) {
            ctx.lineWidth = 8;
            ctx.strokeStyle = (player.energy >= 100) ? '#ff5baf' : escape_colors.relay;
            ctx.beginPath();
            ctx.arc(relay.x, relay.y, relay.r + 26, -Math.PI/2, -Math.PI/2 + Math.PI*2*clamp(player.energy/100, 0.01, 1));
            ctx.stroke();
        }
    }
    sprite_draw_still(world_art('relay'), color, relay.r*3.4, relay.x, relay.y, 0);
    if (!relay.lit) {
        world_label(relay.x, relay.y + 62, 'RELAY', (player.energy >= 100) ? 'Space: your pulse lights it' : 'Your pulse charges here', escape_colors.relay);
    }
}

// A crew adrift: its pod turning slowly, a beacon, a call going out in rings; red once the fire is near it
function escape_pod_draw(v)
{
    if (!in_view(v, 140)) {
        return;
    }
    const near = v.x - escape_run.front;
    const color = (near < 420) ? '#ff6b5a' : escape_colors.crew;
    const beat = (clock*((near < 420) ? 1.6 : 0.8) + v.phase) % 1;
    const y = v.y + Math.sin(clock*0.9 + v.phase)*6;
    ctx.lineWidth = 3;
    ctx.strokeStyle = color_with_alpha(color, 0.7*(1 - beat));
    ctx.beginPath();
    ctx.arc(v.x, y, 26 + beat*62, 0, Math.PI*2);
    ctx.stroke();
    ctx.strokeStyle = color_with_alpha(color, 0.3);
    ctx.setLineDash([7, 9]);
    ctx.beginPath();
    ctx.arc(v.x, y, escape_pod_reach - 8, clock*0.3, clock*0.3 + Math.PI*2);
    ctx.stroke();
    ctx.setLineDash([]);
    sprite_draw_still(world_art('crew-pod'), color, 58, v.x, y, Math.round(Math.sin(clock*0.35 + v.phase)*12)/20);
    // what to do is said till you have done it twice
    world_label(v.x, v.y + 66, 'CREW', (near < 420) ? 'The fire is here' : (escape_run.saved < 2) ? 'Fly over it' : '', color);
}

// Called by render() over the raiders: the doors and the bulkheads, their leaves as far open as they are; glowing where
// the fire is at one
function escape_render_doors()
{
    if (!escape_on() || !escape_run.leg) {
        return;
    }
    for (const v of [...escape_run.doors, ...escape_run.walls]) {
        if ((v.state !== 'gone') && (v.x + 120 > camera.x) && (v.x - 120 < camera.x + W/zoom)) {
            escape_door_draw(v);
        }
    }
}

function escape_door_draw(door)
{
    const top = camera.y;
    const bottom = camera.y + H/zoom;
    const held = (door.state === 'holds') && door.reached;
    const heat = held ? clamp(1 - door.hold/arcade_mode_pick(escape_holds), 0, 1) : 0;
    const color = (door.state === 'shut') ? '#ff5a4a' : (door.state === 'holds') ? '#ffcf6a' : '#7dffb0';
    const jolt = (heat > 0.6) ? Math.sin(clock*70)*(heat - 0.6)*9 : 0;
    const x = door.x + jolt;
    const gap = door.half*door.open;
    ctx.save();
    // each half from the opening's middle outward, so its tip moves with it
    for (const side of [-1, 1]) {
        const tip = door.gap + side*gap;
        const end = (side < 0) ? 0 : world.h;
        for (let i = 0; i < 80; ++i) {
            const y = tip + side*(64 + i*128);
            if ((side < 0) ? (y + 64 < end) : (y - 64 > end)) {
                break;
            }
            if ((y + 64 > top) && (y - 64 < bottom)) {
                sprite_draw_still(world_art('door'), color, 128, x, y, 0);
            }
        }
        if ((tip > top - 80) && (tip < bottom + 80)) {
            // (the drawing's middle is the leaf's very end)
            sprite_draw_still(world_art('door-end'), color, 128, x, tip, (side < 0) ? 0 : Math.PI);
        }
    }
    if ((door.state === 'opens') && door.wait) {
        // the light runs from its relays along it to the opening
        const k = 1 - door.wait/door.full;
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        for (const v of door.relays) {
            const to = v.y + (door.gap - v.y)*k;
            ctx.strokeStyle = 'rgba(80, 255, 170, 0.3)';
            ctx.lineWidth = 26;
            ctx.beginPath();
            ctx.moveTo(x, v.y);
            ctx.lineTo(x, to);
            ctx.stroke();
            ctx.strokeStyle = '#c8ffe2';
            ctx.lineWidth = 6;
            ctx.stroke();
        }
        ctx.globalCompositeOperation = 'source-over';
    }
    if (held) {
        // the fire's side red, then white through, as its time runs out
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createLinearGradient(x - escape_door_half - 6, 0, x + escape_door_half + 130*heat, 0);
        g.addColorStop(0, `rgba(255, ${Math.round(90 + 150*heat)}, ${Math.round(30 + 170*heat*heat)}, ${0.45 + 0.55*heat})`);
        g.addColorStop(0.45, `rgba(255, ${Math.round(60 + 110*heat)}, ${Math.round(16 + 60*heat)}, ${0.12 + 0.75*heat*heat})`);
        g.addColorStop(1, 'rgba(255, 70, 10, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(x - escape_door_half - 6, top, escape_door_half*2 + 6 + 130*heat, bottom - top);
        ctx.globalCompositeOperation = 'source-over';
    }
    ctx.restore();
    if ((door.state === 'holds') && in_view({x: door.x, y: player.y}, 0)) {
        world_label(door.x, player.y - 130, `HOLDS ${Math.max(0, Math.ceil(door.hold))} S`, '', '#ffcf6a');
    }
}

// Called by render() over the ships: the fire, and what is under it is gone
function escape_render_fire()
{
    const s = escape_run;
    if (!escape_on() || !s.leg) {
        return;
    }
    const art = escape_art;
    // the front's line across the window this frame
    const step = escape_edge_step;
    art.top = Math.floor((camera.y - 30)/step)*step;
    art.rows = Math.min(art.edge.length, Math.ceil((H/zoom + 60)/step) + 2);
    let most = -Infinity;
    for (let i = 0; i < art.rows; ++i) {
        art.edge[i] = escape_edge(art.top + i*step);
        most = Math.max(most, art.edge[i]);
    }
    if (!s.lit || (most + 640 < camera.x)) {
        escape_flash_draw();
        return;
    }
    ctx.save();
    // its light on what lies ahead of it
    ctx.globalCompositeOperation = 'lighter';
    const beat = 0.92 + 0.08*Math.sin(clock*9) + 0.05*Math.sin(clock*23);
    const g = ctx.createLinearGradient(s.front - 60, 0, s.front + 640, 0);
    g.addColorStop(0, `rgba(255, 150, 60, ${0.5*beat})`);
    g.addColorStop(0.25, `rgba(255, 100, 34, ${0.24*beat})`);
    g.addColorStop(1, 'rgba(255, 70, 20, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(s.front - 60, camera.y, 700, H/zoom);
    ctx.globalCompositeOperation = 'source-over';
    if (most > camera.x) {
        escape_fire_paint();
        const cell = escape_fire_cells[full_fx ? 0 : 1]/zoom;
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(art.fire.canvas, camera.x - cell/2, camera.y - cell/2, art.fire.canvas.width*cell, art.fire.canvas.height*cell);
        escape_rim_draw();
    }
    if (full_fx) {
        escape_licks_draw();
        escape_sparks_draw();
    }
    escape_tongues_draw();
    ctx.restore();
    escape_flash_draw();
}

// The front's line at height y, from this frame's samples
function escape_edge_at(y)
{
    const i = clamp((y - escape_art.top)/escape_edge_step, 0, escape_art.rows - 1.001);
    const k = Math.floor(i);
    return escape_art.edge[k] + (escape_art.edge[k + 1] - escape_art.edge[k])*(i - k);
}

// The canvas at `px` window pixels a pixel, cleared, in the world's units
function escape_layer_start(layer, px)
{
    const w = Math.ceil(W/px);
    const h = Math.ceil(H/px);
    if ((layer.canvas.width !== w) || (layer.canvas.height !== h)) {
        layer.canvas.width = w;
        layer.canvas.height = h;
    }
    layer.draw.setTransform(1, 0, 0, 1, 0, 0);
    layer.draw.globalCompositeOperation = 'source-over';
    layer.draw.globalAlpha = 1;
    layer.draw.clearRect(0, 0, w, h);
    layer.draw.setTransform(zoom/px, 0, 0, zoom/px, -camera.x*zoom/px, -camera.y*zoom/px);
    return layer.draw;
}

// The heat of the fire over the window, a cell at a time, only as far as the front
function escape_fire_paint()
{
    const {fire, noise, heat, stir, colors, front_colors} = escape_art;
    const cell_px = escape_fire_cells[full_fx ? 0 : 1];
    const w = Math.ceil(W/cell_px) + 1;
    const h = Math.ceil(H/cell_px) + 1;
    if (!fire.image || (fire.image.width !== w) || (fire.image.height !== h)) {
        fire.canvas.width = w;
        fire.canvas.height = h;
        fire.image = fire.draw.createImageData(w, h);
        fire.pixels = new Uint32Array(fire.image.data.buffer);
    }
    const pixels = fire.pixels;
    pixels.fill(0);
    const cell = cell_px/zoom;
    const t = clock;
    // the sheets lie on the world and run out to the east, so the fire boils as it stands and streams as it comes
    const slide1 = escape_run.t*38 + t*9;
    const slide2 = escape_run.t*74 + t*17;
    for (let j = 0; j < h; ++j) {
        const y = camera.y + j*cell;
        const edge = escape_edge_at(y);
        const to = Math.min(w, Math.ceil((edge + 40 - camera.x)/cell));
        const y1 = y*0.21 + t*5;
        const y2 = y*0.53 - t*11;
        for (let i = 0; i < to; ++i) {
            const x = camera.x + i*cell;
            const n1 = noise[((x*0.21 - slide1) & 255) + ((y1 & 255) << 8)];
            const n2 = noise[((x*0.47 - slide2 + n1*0.32) & 255) + (((y2 + n1*0.22) & 255) << 8)];
            const at = Math.min(599, ((edge - x + 40)*0.25) | 0);
            const v = heat[at] + (n1*0.45 + n2*0.55 - 128)*stir[at];
            pixels[j*w + i] = ((x > edge) ? front_colors : colors)[(v < 0) ? 0 : (v > 255) ? 255 : v | 0];
        }
    }
    fire.draw.putImageData(fire.image, 0, 0);
}

// The glow of the front's line, where it begins to burn; round at its bends
function escape_rim_draw()
{
    const {edge, top, rows} = escape_art;
    ctx.beginPath();
    ctx.moveTo(edge[0], top);
    for (let i = 1; i < rows - 1; ++i) {
        const y = top + i*escape_edge_step;
        ctx.quadraticCurveTo(edge[i], y, (edge[i] + edge[i + 1])/2, y + escape_edge_step/2);
    }
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(255, 104, 26, 0.08)';
    for (let i = 1; i <= 6; ++i) {
        ctx.lineWidth = i*9;
        ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
}

// The licks that leave the front, each on a round of its own: it swells out of the front, runs ahead and is gone
function escape_licks_draw()
{
    const gap = 17;
    const from = Math.floor(camera.y/gap) - 2;
    const to = Math.ceil((camera.y + H/zoom)/gap) + 2;
    const {licks} = escape_art;
    ctx.globalCompositeOperation = 'lighter';
    for (let i = from; i <= to; ++i) {
        const n = escape_dice(i);
        const m = escape_dice(i + 0.5);
        const k = (clock*(0.9 + n*0.9) + m*7) % 1;
        const swell = Math.sin(k*Math.PI);
        const long = (70 + 170*n*n)*(0.35 + 0.65*swell);
        const wide = (46 + 44*m)*(0.6 + 0.4*swell);
        const y = i*gap + (m - 0.5)*22;
        ctx.globalAlpha = 0.95*Math.pow(swell, 0.7);
        ctx.drawImage(licks[(i % 3 + 3) % 3], escape_edge_at(y) - 34 + k*k*64, y - wide/2, long + 34, wide);
    }
    ctx.globalAlpha = 1;
}

// Sparks thrown ahead of the front, each on a round of its own: short streaks that cool as they fly
function escape_sparks_draw()
{
    const gap = 15;
    const from = Math.floor(camera.y/gap) - 1;
    const to = Math.ceil((camera.y + H/zoom)/gap) + 1;
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    for (let i = from; i <= to; ++i) {
        const n = escape_dice(i + 0.21);
        const m = escape_dice(i + 0.77);
        const life = (clock*(0.35 + n*0.5) + m) % 1;
        const y = i*gap + Math.sin(clock*2 + m*30)*14;
        const x = escape_edge_at(y) + life*(130 + 460*m*n);
        const long = (1 - life)*(5 + 11*n);
        ctx.globalAlpha = 0.85*(1 - life)*Math.min(1, life*8);
        ctx.lineWidth = 1 + 1.3*m*(1 - life);
        ctx.strokeStyle = (life < 0.3) ? '#ffd592' : (life < 0.65) ? '#ff9a3c' : '#e8501e';
        ctx.beginPath();
        ctx.moveTo(x - long, y - Math.cos(clock*2 + m*30)*long*0.18);
        ctx.lineTo(x, y);
        ctx.stroke();
    }
    ctx.lineCap = 'butt';
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
}

// A tongue about to leap: the lane it will take, filling as its time comes
function escape_tongues_draw()
{
    ctx.globalCompositeOperation = 'source-over';
    for (const v of escape_run.tongues) {
        const k = v.t/escape_tongue_tell;
        if (k >= 1) {
            continue;
        }
        const x = escape_run.front;
        ctx.fillStyle = `rgba(255, 90, 40, ${0.1 + 0.14*k})`;
        ctx.strokeStyle = `rgba(255, 190, 110, ${0.45 + 0.4*Math.sin(clock*18)})`;
        ctx.lineWidth = 2/zoom;
        ctx.setLineDash([14, 9]);
        ctx.beginPath();
        ctx.moveTo(x + 40, v.y - v.wide*0.95);
        ctx.quadraticCurveTo(x + escape_tongue_reach*0.8, v.y - v.wide*0.5, x + escape_tongue_reach + 20, v.y);
        ctx.quadraticCurveTo(x + escape_tongue_reach*0.8, v.y + v.wide*0.5, x + 40, v.y + v.wide*0.95);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);
    }
}

// How bright the star's flash is now, 0 to 1: growing through its warning, whole as it comes, gone in a moment
function escape_flash_level()
{
    const s = escape_run;
    const told = escape_flash_told();
    const k = told ? 1 - told/escape_flash_tell : 0;
    const flicker = 0.85 + 0.15*Math.sin(clock*(10 + 20*k));
    return Math.max(Math.pow(s.flash.glow/escape_flash_glow, 1.4), told ? (0.05 + 0.3*k*k)*flicker : 0);
}

// The flash: the star's light over all but the shadows
function escape_flash_draw()
{
    const level = escape_flash_level();
    if (level < 0.01) {
        return;
    }
    const layer = escape_art.flash;
    const draw = escape_layer_start(layer, escape_flash_px);
    draw.fillStyle = '#ffe6bd';
    draw.fillRect(camera.x, camera.y, W/zoom + 8, H/zoom + 8);
    draw.globalCompositeOperation = 'destination-out';
    for (const rock of ore_nodes) {
        const v = escape_shadow(rock);
        if (v && (rock.x < camera.x + W/zoom) && (rock.x + v.long > camera.x) && (rock.y + v.half > camera.y) && (rock.y - v.half < camera.y + H/zoom)) {
            draw.drawImage(escape_art.shadow, rock.x, rock.y - v.half, v.long, v.half*2);
        }
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.min(1, level*(full_fx ? 0.95 : 0.6));
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(layer.canvas, camera.x, camera.y, layer.canvas.width*escape_flash_px/zoom, layer.canvas.height*escape_flash_px/zoom);
    ctx.restore();
}

// Called by render() in the window's units, over everything: the glow of the fire from the west while it is off the
// window, stronger the nearer it is
function escape_render_light()
{
    const s = escape_run;
    if (!escape_on() || !s.lit || (state !== 'playing')) {
        return;
    }
    const away = camera.x - s.front;
    if ((away < 0) || (away > 1900)) {
        return;
    }
    const near = 1 - away/1900;
    const beat = 0.88 + 0.08*Math.sin(clock*7) + 0.04*Math.sin(clock*17);
    const wide = W*(0.12 + 0.34*near);
    const g = ctx.createLinearGradient(0, 0, wide, 0);
    g.addColorStop(0, `rgba(255, 128, 48, ${0.62*near*near*beat + 0.05})`);
    g.addColorStop(0.4, `rgba(255, 88, 28, ${0.22*near*beat})`);
    g.addColorStop(1, 'rgba(255, 70, 20, 0)');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, wide, H);
    ctx.restore();
}

// Called by render() among the window's marks: how far the fire is behind you, the way to the relay, the door or the
// cover, and the crews near by
function escape_render_marks()
{
    const s = escape_run;
    if (!escape_on() || !s.leg || s.leaving || s.out || (state !== 'playing')) {
        return;
    }
    const near = player.x - escape_edge(player.y);
    escape_mark({x: s.front, y: player.y}, `FIRE · ${radar_distance_text(Math.max(0, near))}`, (near < 600) ? '#ff5a4a' : escape_colors.fire);
    const told = escape_flash_told();
    if (told) {
        const cover = escape_shade(player, player.r) ? null : escape_cover_near(player);
        if (cover) {
            escape_mark(cover, `COVER · ${Math.ceil(told)} S`, escape_colors.cover);
        }
        return;
    }
    const door = escape_door_ahead();
    if (door && (door.state === 'opens')) {
        escape_mark({x: door.x, y: door.gap}, door.wait ? `OPENS IN ${Math.ceil(door.wait)}` : 'OPEN', '#7dffb0');
    }
    else if (door) {
        for (const v of door.relays) {
            if (!v.lit && (distance(v, player) < 2600)) {
                escape_mark(v, `RELAY · ${radar_distance_text(distance(v, player))}`, escape_colors.relay);
            }
        }
    }
    const pods = s.pods.filter(v => (v.state === 'adrift') && (v.x > s.front) && (distance(v, player) < 1700));
    for (const v of pods.sort((p, q) => distance(p, player) - distance(q, player)).slice(0, 2)) {
        escape_mark(v, `CREW · ${radar_distance_text(distance(v, player))}`, escape_colors.crew);
    }
}

// A mark on the window's edge toward a thing off it
function escape_mark(target, text, color)
{
    if (in_view(target, 0)) {
        return;
    }
    const m = hud_edge_marker(radar_screen(target), 40);
    if (m.offscreen) {
        draw_edge_marker(m, text, color);
    }
}

// On the minimap and the map (charting.js), under their icons, `x` and `y` their scale and `w` × `h` their size: the fire
// over what it holds, the doors with their openings, the rivers with their fords
function escape_render_map(draw, x, y, w, h, left = 0, top = 0)
{
    const s = escape_run;
    if (!escape_on() || !s.leg) {
        return;
    }
    draw.save();
    draw.translate(-left*x, -top*y);
    for (const v of s.rivers) {
        draw.strokeStyle = '#ff7a2a';
        draw.lineWidth = Math.max(1.5, escape_river_wide*x);
        let from = 0;
        for (const vv of [...v.fords, world.h + escape_ford_half]) {
            draw.beginPath();
            draw.moveTo(v.x*x, from*y);
            draw.lineTo(v.x*x, Math.min(world.h, vv - escape_ford_half)*y);
            draw.stroke();
            from = vv + escape_ford_half;
        }
    }
    for (const v of [...s.doors, ...s.walls]) {
        if (v.state === 'gone') {
            continue;
        }
        const open = !['shut', 'holds'].includes(v.state);
        draw.strokeStyle = (v.state === 'opens') ? '#7dffb0' : (v.state === 'holds') ? '#ffcf6a' : open ? '#8a7d78' : '#c9b8b0';
        draw.lineWidth = Math.max(open ? 1 : 2, escape_door_half*2*x);
        for (const [from, to] of [[0, v.gap - v.half], [v.gap + v.half, world.h]]) {
            draw.beginPath();
            draw.moveTo(v.x*x, from*y);
            draw.lineTo(v.x*x, to*y);
            draw.stroke();
        }
        if (!open) {
            draw.globalAlpha = 0.5;
            draw.beginPath();
            draw.moveTo(v.x*x, (v.gap - escape_gap_half)*y);
            draw.lineTo(v.x*x, (v.gap + escape_gap_half)*y);
            draw.stroke();
            draw.globalAlpha = 1;
        }
    }
    if (s.lit && (s.front > 0)) {
        const g = draw.createLinearGradient(Math.max(0, s.front - 2600)*x, 0, s.front*x, 0);
        g.addColorStop(0, '#3a0d06');
        g.addColorStop(0.7, '#c23a0b');
        g.addColorStop(1, '#ffc562');
        draw.fillStyle = g;
        draw.fillRect(0, 0, s.front*x, world.h*y);
    }
    draw.restore();
}
