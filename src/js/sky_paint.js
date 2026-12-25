// The painted sky behind all else: each world's own (src/js/sky_painters.js), painted out of noise into a tile that
// repeats without a seam, so a world of any size has a sky as large as itself. The camera moves it slower than anything
// in it: the farther a thing, the slower it goes past. How it moves by itself: src/js/sky_motion.js.

// The tile's size in screen units, and in the pixels it is painted in: gas is soft, a pixel of it is four units wide
const sky_tile_size = {w: 2560, h: 1920};
const sky_tile_pixels = {w: 640, h: 480};
// The widest window that sees no part of the tile twice; a wider one gets the tile larger
const sky_tile_window = {w: 2240, h: 1680};
// The rough tile a world starts with, so many times smaller, and how long a frame may paint the whole one, ms (when
// there is no worker to paint it, js/paint_worker.js)
const sky_tile_rough = 10;
const sky_tile_slice_ms = 5;
// The light (0 to 255) from which on a painter's colours are dimmed
const sky_light_full = 72;
// How much of the camera's way the sky goes; with full effects it also moves by itself: it sways so many units in flight,
// and goes past behind the menu, so many a second
const sky_tile_parallax = 0.05;
const sky_tile_sway = 18;
const sky_tile_menu_speed = 6;
// A noise field's side: a power of two, so that & repeats it
const sky_field_side = 512;
// A place on the tile is looked up so many tiles on, where `| 0` is the floor of it: it is quicker than Math.floor, and
// no wind blows that far back
const sky_field_on = 1048576;
// Kept: the noise fields all worlds are painted from, the tile of the world you are in, and its copy for the screen
let sky_fields = null;
let sky_tile = null;
let sky_tile_copy = null;
pictures_keep(function () {
    sky_tile = null;
    sky_tile_copy = null;
});

// Noise over the whole tile that repeats at its edges, numbers 0 to 1 round 0.5: `octaves` layers of it, the first of
// columns x rows cells, each next one twice as fine and half as strong
function sky_field_make(columns, rows, octaves, seed)
{
    const side = sky_field_side;
    const random = visual_random_from_seed(seed);
    const out = new Float32Array(side*side);
    const left = new Int32Array(side);
    const right = new Int32Array(side);
    const across = new Float32Array(side);
    const eased = new Float32Array(side);
    for (let octave = 0; octave < octaves; ++octave) {
        const nx = columns*Math.pow(2, octave);
        const ny = rows*Math.pow(2, octave);
        // a slope at each corner of the lattice; a point's number is what the slopes of its cell's four corners give it
        const slope_x = new Float32Array(nx*ny);
        const slope_y = new Float32Array(nx*ny);
        for (let i = 0, end = nx*ny; i < end; ++i) {
            const angle = random()*Math.PI*2;
            slope_x[i] = Math.cos(angle)*Math.pow(0.5, octave);
            slope_y[i] = Math.sin(angle)*Math.pow(0.5, octave);
        }
        for (let x = 0; x < side; ++x) {
            const at = ((x + 0.5)/side)*nx;
            left[x] = Math.floor(at);
            right[x] = (left[x] + 1) % nx;
            across[x] = at - left[x];
            eased[x] = sky_ease(across[x]);
        }
        for (let y = 0; y < side; ++y) {
            const at = ((y + 0.5)/side)*ny;
            const row = Math.floor(at);
            const down = at - row;
            const eased_down = sky_ease(down);
            const top_row = row*nx;
            const bottom_row = ((row + 1) % ny)*nx;
            for (let x = 0; x < side; ++x) {
                const dx = across[x];
                const a = top_row + left[x];
                const b = top_row + right[x];
                const c = bottom_row + left[x];
                const d = bottom_row + right[x];
                const at_a = slope_x[a]*dx + slope_y[a]*down;
                const at_b = slope_x[b]*(dx - 1) + slope_y[b]*down;
                const at_c = slope_x[c]*dx + slope_y[c]*(down - 1);
                const at_d = slope_x[d]*(dx - 1) + slope_y[d]*(down - 1);
                const top = at_a + (at_b - at_a)*eased[x];
                const bottom = at_c + (at_d - at_c)*eased[x];
                out[y*side + x] += top + (bottom - top)*eased_down;
            }
        }
    }
    // from its own spread to 0 to 1, every number about as frequent as another
    let squares = 0;
    for (let i = 0, end = out.length; i < end; ++i) {
        squares += out[i]*out[i];
    }
    const k = 1/(Math.sqrt(squares/out.length)*1.35);
    for (let i = 0, end = out.length; i < end; ++i) {
        const v = out[i]*k;
        out[i] = 0.5 + (0.5*v)/Math.sqrt(1 + v*v);
    }
    return out;
}

function sky_ease(t)
{
    return t*t*t*(t*(t*6 - 15) + 10);
}

// The field at u, v of the tile: 0 to 1 is its whole width and height, and past them it repeats
function sky_field_at(field, u, v)
{
    const x = (u + sky_field_on)*sky_field_side;
    const y = (v + sky_field_on)*sky_field_side;
    const column = x | 0;
    const row = y | 0;
    const left = column & (sky_field_side - 1);
    const right = (column + 1) & (sky_field_side - 1);
    const top_row = (row & (sky_field_side - 1))*sky_field_side;
    const bottom_row = ((row + 1) & (sky_field_side - 1))*sky_field_side;
    const dx = x - column;
    const top = field[top_row + left] + (field[top_row + right] - field[top_row + left])*dx;
    const bottom = field[bottom_row + left] + (field[bottom_row + right] - field[bottom_row + left])*dx;
    return top + (bottom - top)*(y - row);
}

// The fields every painter draws from: two of gas, one finer and one of broad masses
function sky_fields_ready()
{
    if (!sky_fields) {
        sky_fields = {
            gas: sky_field_make(4, 3, 6, 11),
            other: sky_field_make(4, 3, 6, 47),
            fine: sky_field_make(8, 6, 5, 83),
            broad: sky_field_make(3, 2, 3, 29),
        };
    }
    return sky_fields;
}

// The painted tile of a world: the one you are in is kept. It starts as a rough one, and the whole one is painted
// beside the game, so a world's first frame does not wait for its sky.
function sky_tile_of(id)
{
    if (sky_tile?.id !== id) {
        sky_tile = sky_tile_start(id);
    }
    const tile = sky_tile;
    if (!sky_tile_whole() && !paint_beside(tile, {kind: 'sky', id}, v => sky_tile_put(tile, v))) {
        sky_tile_go_on(tile);
    }
    return tile;
}

function sky_tile_whole()
{
    return !!sky_tile && (sky_tile.row >= sky_tile_pixels.h);
}

function sky_tile_start(id)
{
    const {w, h} = sky_tile_pixels;
    const paint = sky_painters[id](sky_fields_ready(), sky_moment(id, 0, 0));
    const canvas = picture_canvas(w, h);
    const draw = canvas.getContext('2d', {alpha: false});
    const rough = picture_canvas(w/sky_tile_rough, h/sky_tile_rough);
    const rough_image = draw.createImageData(rough.width, rough.height);
    sky_rows_paint(rough_image, paint, sky_tile_grain(id), 0, rough.height);
    rough.getContext('2d', {alpha: false}).putImageData(rough_image, 0, 0);
    draw.drawImage(rough, 0, 0, w, h);
    return {id, paint, grain: sky_tile_grain(id), canvas, draw, image: null, row: 0, stars: [], through: null, motion: null, job: 0};
}

// What makes a world's sky uneven by a level of light (sky_rows_paint): the same each time it is painted
function sky_tile_grain(id)
{
    return visual_random_from_seed(7001 + id);
}

// The next rows, for as long as a frame may give them
function sky_tile_go_on(tile)
{
    const {w, h} = sky_tile_pixels;
    tile.image = tile.image || tile.draw.createImageData(w, h);
    const until = performance.now() + sky_tile_slice_ms;
    // (the first of them whatever the time)
    let more = true;
    while (more) {
        sky_rows_paint(tile.image, tile.paint, tile.grain, tile.row, tile.row + 8);
        tile.row += 8;
        more = (tile.row < h) && (performance.now() < until);
    }
    // a scene that is held is drawn until its sky is whole
    performance_render_dirty = true;
    if (tile.row === h) {
        sky_tile_put(tile, tile.image);
    }
}

// The whole of it is painted: `image`
function sky_tile_put(tile, image)
{
    tile.draw.putImageData(image, 0, 0);
    tile.stars = sky_stars_make(tile.id);
    tile.through = sky_stars_through(tile.stars, image, sky_moment(tile.id, 0, 0));
    for (const [i, star] of tile.stars.entries()) {
        star.alpha = star.light*tile.through[i];
    }
    tile.row = sky_tile_pixels.h;
    tile.image = null;
    sky_tile_copy = null;
}

// Rows `from` to `to` of a picture of the whole tile
function sky_rows_paint(image, paint, random_grain, from, to)
{
    const {data, width: w, height: h} = image;
    const color = [0, 0, 0];
    for (let y = from, i = from*w*4; y < to; ++y) {
        for (let x = 0; x < w; ++x, i += 4) {
            paint((x + 0.5)/w, (y + 0.5)/h, color);
            sky_dim(color);
            // up to a level of noise, or the dark slopes show as steps
            const grain = random_grain();
            data[i] = Math.floor(color[0] + grain);
            data[i + 1] = Math.floor(color[1] + grain);
            data[i + 2] = Math.floor(color[2] + grain);
            data[i + 3] = 255;
        }
    }
}

// The sky stays behind what flies before it: light past sky_light_full counts by half, so its brightest is a little over
// half of what a shot, a hull's edge or the HUD's letters are
function sky_dim(color)
{
    const light = color[0]*0.2126 + color[1]*0.7152 + color[2]*0.0722;
    if (light <= sky_light_full) {
        return;
    }
    const k = (sky_light_full + (light - sky_light_full)*0.5)/light;
    color[0] *= k;
    color[1] *= k;
    color[2] *= k;
}

// The farthest stars: where they stand on the tile, whatever the wind, how bright each is in a clear sky (`light`) and
// how it twinkles in a sky that moves; `alpha` is how bright it is now
function sky_stars_make(id)
{
    const out = [];
    const random = visual_random_from_seed(5519 + id*7457);
    for (let i = 0, end = (id === 7) ? 900 : 1700; i < end; ++i) {
        const u = random();
        const v = random();
        const light = 0.14 + Math.pow(random(), 3)*0.7;
        const size = (random() < 0.12) ? 1.6 : 1;
        out.push({u, v, light, size, alpha: 0, phase: u*97, pace: 0.7 + v*1.6});
    }
    return out;
}

// How much of each star the gas lets through in the picture of a moment, 0 to 1: they are thicker where it is thin, and
// there is none in its brightest parts
function sky_stars_through(stars, {data, width: w, height: h}, {x, y})
{
    return Float32Array.from(stars, function ({u, v}) {
        const column = Math.floor((((u - x) % 1) + 1)*w) % w;
        const row = Math.floor((((v - y) % 1) + 1)*h) % h;
        const at = (row*w + column)*4;
        const light = (data[at]*0.3 + data[at + 1]*0.6 + data[at + 2]*0.1)/255;
        return clamp(1.15 - light*2.6, 0, 1);
    });
}

// Where the window stands on the endless tile: its corner in screen units, and how many times its size the tile is. Over
// the world's middle the window shows the tile's middle.
function sky_tile_at()
{
    const k = Math.max(1, W/sky_tile_window.w, H/sky_tile_window.h);
    const x = (sky_tile_size.w*k - W)/2;
    const y = (sky_tile_size.h*k - H)/2;
    if (state === 'menu') {
        return {k, x: x + (full_fx ? clock*sky_tile_menu_speed : 0), y};
    }
    const sway = full_fx ? Math.sin(clock*0.025)*sky_tile_sway : 0;
    return {
        k,
        x: x + (camera.x + W/zoom/2 - world.w/2)*sky_tile_parallax - sway,
        y: y + (camera.y + H/zoom/2 - world.h/2)*sky_tile_parallax,
    };
}

// Drawn first in a frame, over the whole window
function sky_tile_draw(id)
{
    const tile = sky_tile_of(id);
    const moves = sky_moves();
    if (moves && !scene_held()) {
        sky_motion_go_on(tile);
        sky_tile_copy = null;
    }
    else if (!moves) {
        sky_motion_stop(tile);
    }
    const t = ctx.getTransform();
    const {k, x, y} = sky_tile_at();
    if (moves || t.b || t.c) {
        ctx.save();
        ctx.translate(-x, -y);
        // (the tile is soft: enlarged the plain way it is within a level or two of the best one, at a quarter of its
        // cost)
        sky_tile_fill(ctx, tile, k, x, y, W, H, moves ? 'low' : 'high');
        ctx.restore();
        return;
    }
    // to the nearest device pixel, out of the copy of the window and a margin round it
    const left = Math.round(t.a*x - t.e);
    const top = Math.round(t.d*y - t.f);
    const copy = sky_tile_copy_for(tile, t, k, left, top);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(copy.canvas, copy.u - left, copy.v - top);
    ctx.restore();
}

// The tile scaled to device pixels once, as the screen shows it, over the window and a margin round it: copied to the
// nearest device pixel each frame, as an unscaled copy costs the software canvas a third of a scaled one. It is drawn
// again when the camera takes the window past the margin. u, v: the copy's corner on the endless tile, in device pixels.
function sky_tile_copy_for(tile, t, k, u, v)
{
    const c = sky_tile_copy;
    const w = canvas.width;
    const h = canvas.height;
    if (c && (c.tile === tile) && (c.a === t.a) && (c.d === t.d) && (c.k === k) && (u >= c.u) && (v >= c.v) && (u + w <= c.u + c.canvas.width) && (v + h <= c.v + c.canvas.height)) {
        return c;
    }
    const margin = 192;
    const kept = c && (c.canvas.width === w + margin*2) && (c.canvas.height === h + margin*2);
    const out = {tile, k, a: t.a, d: t.d, u: u - margin, v: v - margin, canvas: kept ? c.canvas : picture_canvas(w + margin*2, h + margin*2)};
    const draw = out.canvas.getContext('2d', {alpha: false});
    draw.setTransform(t.a, 0, 0, t.d, -out.u, -out.v);
    sky_tile_fill(draw, tile, k, out.u/t.a, out.v/t.d, out.canvas.width/t.a, out.canvas.height/t.d);
    sky_tile_copy = out;
    return out;
}

// The endless tile, `k` times its size, over the box w x h at u, v: its gas where the wind has carried it, its stars
// where they stand
function sky_tile_fill(draw, tile, k, u, v, w, h, quality = 'high')
{
    const wide = sky_tile_size.w*k;
    const high = sky_tile_size.h*k;
    const wind = sky_wind_at(tile);
    const pattern = draw.createPattern(tile.canvas, 'repeat');
    pattern.setTransform(new DOMMatrix([wide/sky_tile_pixels.w, 0, 0, high/sky_tile_pixels.h, (wind.x*k) % wide, (wind.y*k) % high]));
    draw.imageSmoothingQuality = quality;
    draw.fillStyle = pattern;
    draw.fillRect(u, v, w, h);
    draw.fillStyle = world_looks[tile.id].star;
    for (const star of tile.stars) {
        if (star.alpha < 0.05) {
            continue;
        }
        // its first place in the box, then every tile's width and height
        const x0 = u + ((((star.u*wide - u) % wide) + wide) % wide);
        const y0 = v + ((((star.v*high - v) % high) + high) % high);
        draw.globalAlpha = star.alpha;
        for (let y = y0; y < v + h; y += high) {
            for (let x = x0; x < u + w; x += wide) {
                draw.fillRect(x, y, star.size, star.size);
            }
        }
    }
    draw.globalAlpha = 1;
}
