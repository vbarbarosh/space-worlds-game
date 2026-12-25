// A world's planet, and its outer moon: a ball painted once out of the sky's noise fields (js/sky_paint.js), lit from
// the upper left as every hull is, with its air round it and its ring. Each world's ground is its own
// (js/planet_painters.js). The game, the menu and the interface all show these.

// Where the light comes from, as seen: from the left, from above, from in front; and how long the way to it and the way
// to the eye are together, for what shines back at the eye
const planet_light = {x: -0.52, y: -0.5, z: 0.692};
const planet_light_half = Math.hypot(planet_light.x, planet_light.y, planet_light.z + 1);
// As bright as its ground may be, 0 to 255, before more light counts by half
const planet_light_full = 160;
// Ships and shots fly before it, so in the world it stands behind a veil of the dark: how much of it there is. The menu
// takes it off again (menus-ui.css).
const planet_veil = {share: 0.28, r: 5, g: 9, b: 20};
// A ball's radius in the world, a share of its body's `diam`
const planet_ball = 0.437;
// Its picture is painted in three goes, each a whole one: a rough picture at once, so many times fewer pixels a side, a
// fair one within a few frames, then the fine one
const planet_goes = [20, 3, 1];
// How long a frame may paint it, ms, and the interface's small ones, when there is no worker to paint them
// (js/paint_worker.js)
const planet_slice_ms = 3;
const planet_small_slice_ms = 10;
// The squares it is kept in as the screen shows it: a side in device pixels, how long a frame may make them better, ms,
// and how long one out of view stays, seconds
const planet_square = 384;
const planet_square_ms = 4;
const planet_square_kept = 2;
// The interface's small pictures: a square so many pixels wide, and how far one reaches round a ball with no ring, in
// radii
const planet_small_side = 176;
const planet_small_reach = 1.07;
// What an image shows until its planet is painted: one clear pixel, square as the picture will be
const planet_small_none = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';

// The two kept: the planet of the world you are in (in the menu, of the one you would go on in) and its outer moon
let planet_kept = {planet: null, moon: null};
// The small ones, by world: an image URL, empty until it is painted, and the picture when it is half painted
const planet_small = worlds.map(() => ({url: '', sheet: null, job: 0}));

pictures_keep(() => (planet_kept = {planet: null, moon: null}));

// The planet of a world (`kind` planet) or its outer moon (`kind` moon): `canvas` is the finest picture there is of it
// yet, `seen_at` the last frame it was in view (render_celestial_body)
function planet_of(kind, id)
{
    if (planet_kept[kind]?.id !== id) {
        const planet = {kind, id, design: planet_design(kind, id), go: 0, sheet: null, canvas: null, shown: null, seen_at: -1, job: 0};
        planet_kept[kind] = planet;
        planet_go_on(planet, Infinity);
    }
    return planet_kept[kind];
}

function planet_design(kind, id)
{
    const fields = sky_fields_ready();
    return (kind === 'moon') ? planet_paint_moon(fields, id) : planet_painters[id](fields, false);
}

// Once a frame, when the sky is whole: a planet that is not goes on, the one in view first; when all are whole the moon
// of the world you are in begins
function planet_kept_go_on()
{
    if (!sky_tile_whole()) {
        return;
    }
    const left = [planet_kept.planet, planet_kept.moon].filter(v => v && (v.go < planet_goes.length));
    if (left.length) {
        left.sort((a, b) => b.seen_at - a.seen_at);
        const [planet] = left;
        const {kind, id, go} = planet;
        if (!paint_beside(planet, {kind, id, go}, v => planet_picture_put(planet, go, v))) {
            planet_go_on(planet, planet_slice_ms);
        }
    }
    else if ((state !== 'menu') && (planet_kept.moon?.id !== campaign.world)) {
        planet_of('moon', campaign.world);
    }
}

// Its go goes on for `ms`
function planet_go_on(planet, ms)
{
    planet.sheet = planet.sheet || planet_go_sheet(planet.design, planet.id, planet.go);
    if (planet_sheet_go_on(planet.sheet, ms)) {
        planet_picture_put(planet, planet.go, planet.sheet.image);
    }
    // a scene that is held is drawn until it is whole
    performance_render_dirty = true;
}

// The picture to be painted in a go
function planet_go_sheet(design, id, go)
{
    return planet_sheet_make(design, design.radius/planet_goes[go], planet_veil.share, 311 + id);
}

// A go is done: its picture, `image`, takes the place of the one before (none when the page came to it first)
function planet_picture_put(planet, go, image)
{
    if (go !== planet.go) {
        return;
    }
    planet.canvas = picture_canvas(image.width, image.height);
    planet.canvas.getContext('2d').putImageData(image, 0, 0);
    planet.sheet = null;
    ++planet.go;
}

// A planet's picture drawn `w` x `h` large round x, y. It is kept as the screen shows it, in squares, each scaled once,
// as it comes into view, and from then on copied to the nearest device pixel: a picture this large scaled in every
// frame costs the software canvas ten times that.
function planet_draw(planet, x, y, w, h)
{
    const t = ctx.getTransform();
    planet.seen_at = clock;
    // while the zoom moves each square would be made anew in every frame
    if ((zoom_target !== null) || t.b || t.c) {
        ctx.drawImage(planet.canvas, x - w/2, y - h/2, w, h);
        return;
    }
    const wide = Math.round(w*t.a);
    const high = Math.round(h*t.d);
    if ((planet.shown?.wide !== wide) || (planet.shown.high !== high)) {
        planet.shown = {wide, high, squares: new Map()};
    }
    const left = Math.round(t.a*x + t.e - wide/2);
    const top = Math.round(t.d*y + t.f - high/2);
    const from = {column: Math.max(0, Math.floor(-left/planet_square)), row: Math.max(0, Math.floor(-top/planet_square))};
    const end = {
        column: Math.ceil(Math.min(wide, canvas.width - left)/planet_square),
        row: Math.ceil(Math.min(high, canvas.height - top)/planet_square),
    };
    const until = performance.now() + planet_square_ms;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (let row = from.row; row < end.row; ++row) {
        for (let column = from.column; column < end.column; ++column) {
            ctx.drawImage(planet_square_at(planet, column, row, until), left + column*planet_square, top + row*planet_square);
        }
    }
    ctx.restore();
    const {squares} = planet.shown;
    for (const [at, square] of squares) {
        if (clock - square.used > planet_square_kept) {
            squares.delete(at);
        }
    }
}

// The canvas of a planet's square. One that comes into view is made in haste, for a whole row of them may; it is made
// well, and made anew out of a finer picture, while the time is before `until`: `picture` is what it was made well of.
function planet_square_at(planet, column, row, until)
{
    const {squares} = planet.shown;
    const at = `${column} ${row}`;
    let square = squares.get(at);
    if (!square) {
        square = {canvas: picture_canvas(planet_square, planet_square), picture: null, used: 0};
        squares.set(at, square);
        planet_square_make(square, planet, column, row, 'low');
    }
    else if ((square.picture !== planet.canvas) && (performance.now() < until)) {
        planet_square_make(square, planet, column, row, 'high');
        square.picture = planet.canvas;
    }
    if (square.picture !== planet.canvas) {
        // a scene that is held is drawn until all are made well
        performance_render_dirty = true;
    }
    square.used = clock;
    return square.canvas;
}

function planet_square_make(square, planet, column, row, quality)
{
    const draw = square.canvas.getContext('2d');
    draw.clearRect(0, 0, planet_square, planet_square);
    draw.imageSmoothingQuality = quality;
    draw.drawImage(planet.canvas, -column*planet_square, -row*planet_square, planet.shown.wide, planet.shown.high);
}

// A world's planet for the interface, a square picture as an image URL; painted now if it is not there yet (10 to 50
// ms)
function planet_small_url(id)
{
    if (!planet_small[id].url) {
        planet_small_go_on(id, Infinity);
    }
    return planet_small[id].url;
}

// The small picture of a world's planet goes on for `ms`
function planet_small_go_on(id, ms)
{
    const small = planet_small[id];
    small.sheet = small.sheet || planet_small_sheet(id);
    if (planet_sheet_go_on(small.sheet, ms)) {
        planet_small_put(id, small.sheet.image);
    }
}

// The small picture to be painted
function planet_small_sheet(id)
{
    const design = planet_painters[id](sky_fields_ready(), true);
    if (!design.ring) {
        design.wide = planet_small_reach;
        design.high = planet_small_reach;
    }
    return planet_sheet_make(design, planet_small_side/2/design.wide, 0, 311 + id);
}

// It is painted: `image`; the images that wait for it (menu_planet_set) show it
function planet_small_put(id, image)
{
    // (a canvas the graphics driver does not hold: it cannot be lost before it is read)
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    canvas.getContext('2d', {willReadFrequently: true}).putImageData(image, 0, 0);
    planet_small[id].url = canvas.toDataURL();
    planet_small[id].sheet = null;
    for (const v of document.querySelectorAll(`[data-planet="${id}"]`)) {
        v.src = planet_small[id].url;
    }
}

// The next rows of a picture, for `ms` (the first of them whatever the time); true once all are there
function planet_sheet_go_on(sheet, ms)
{
    const until = performance.now() + ms;
    let more = true;
    while (more) {
        const to = Math.min(sheet.row + 4, sheet.h);
        planet_rows_paint(sheet, sheet.row, to);
        sheet.row = to;
        more = (to < sheet.h) && (performance.now() < until);
    }
    return sheet.row === sheet.h;
}

// A picture to be painted of a design, `radius` pixels from the ball's middle to its edge, behind `veil` of the dark
function planet_sheet_make(design, radius, veil, seed)
{
    const w = Math.round(radius*design.wide)*2;
    const h = Math.round(radius*design.high)*2;
    return {
        design, radius, w, h, veil, row: 0, image: new ImageData(w, h), random: visual_random_from_seed(seed),
        // the height of the ground on the row above, for its slopes
        above: new Float32Array(w),
    };
}

// Rows `from` to `to` of a picture
function planet_rows_paint(sheet, from, to)
{
    const {design, radius, w, h, above, random, veil} = sheet;
    const clear = 1 - veil;
    const {data} = sheet.image;
    const light = planet_light;
    // (step: a pixel's width in radii, for a painter to draw nothing thinner)
    const spot = {r: 0, g: 0, b: 0, height: 0, gloss: 0, glow_r: 0, glow_g: 0, glow_b: 0, step: 1/radius};
    const ring = {alpha: 0, r: 0, g: 0, b: 0, front: false};
    const [air_r, air_g, air_b] = design.air;
    const margin = Math.min(design.wide, design.high) - 1;
    for (let y = from, i = from*w*4; y < to; ++y) {
        const dy = (y + 0.5 - h/2)/radius;
        let left = 0;
        for (let x = 0; x < w; ++x, i += 4) {
            const dx = (x + 0.5 - w/2)/radius;
            const rr = dx*dx + dy*dy;
            const far = Math.sqrt(rr);
            // the side of the edge that looks at the light
            const side = clamp(0.5 + 0.68*(dx*light.x + dy*light.y)/Math.max(far, 0.01), 0, 1);
            let r = air_r;
            let g = air_g;
            let b = air_b;
            // the air outside the edge
            let alpha = (far > 0.98) ? design.haze*Math.exp(-Math.max(far - 1, 0)*design.fall)*(0.1 + 0.9*side)*sky_step(margin, margin*0.35, far - 1) : 0;
            if (design.crown && (far > 0.96)) {
                design.crown(dx, dy, far, spot);
                r = spot.r;
                g = spot.g;
                b = spot.b;
                alpha = spot.gloss*sky_step(margin, margin*0.55, far - 1);
            }
            const solid = clamp((1 - far)*radius + 0.5, 0, 1);
            if (solid > 0) {
                const z = Math.sqrt(Math.max(1 - rr, 0));
                spot.gloss = 0;
                spot.height = 0;
                spot.glow_r = 0;
                spot.glow_g = 0;
                spot.glow_b = 0;
                design.ground(dx, dy, z, spot);
                const lean = dx*light.x + dy*light.y + z*light.z;
                // the ground's own slopes, less of them at the edge, where a pixel is a long way of it
                const slope = clamp(-((spot.height - left)*light.x + (spot.height - above[x])*light.y)*radius*0.5, -0.6, 0.6)*sky_step(0, 0.35, z);
                left = spot.height;
                above[x] = spot.height;
                const lit = clamp(lean*1.1 + 0.07, 0, 1)*(design.ring ? planet_ring_shade(design.ring, dx, dy, z, ring) : 1);
                const day = (Math.pow(lit, 0.85)*(1 + slope) + 0.02)*(design.dim || 1);
                const rim = Math.pow(1 - z, 2.6)*design.haze*(0.06 + lit*0.9);
                let shine = 0;
                if (spot.gloss > 0) {
                    // how far the ground faces the way halfway between the light and the eye
                    const half = (dx*light.x + dy*light.y + z*(light.z + 1))/planet_light_half;
                    shine = Math.pow(clamp(half, 0, 1), design.shine || 40)*spot.gloss*120;
                }
                const near_r = spot.r*day + shine + spot.glow_r + air_r*rim;
                const near_g = spot.g*day + shine + spot.glow_g + air_g*rim;
                const near_b = spot.b*day + shine + spot.glow_b + air_b*rim;
                // light past the limit counts by half, all three colours by one measure: the ground keeps its hue
                const light_there = near_r*0.2126 + near_g*0.7152 + near_b*0.0722;
                const dim = (light_there > planet_light_full) ? (planet_light_full + (light_there - planet_light_full)*0.5)/light_there : 1;
                r += (near_r*dim - r)*solid;
                g += (near_g*dim - g)*solid;
                b += (near_b*dim - b)*solid;
                alpha += (1 - alpha)*solid;
            }
            else {
                left = 0;
                above[x] = 0;
            }
            if (design.ring) {
                planet_ring_at(design.ring, dx, dy, rr, spot.step, ring);
                if (ring.alpha > 0) {
                    const k = ring.front ? ring.alpha : ring.alpha*(1 - solid);
                    const both = k + alpha*(1 - k);
                    if (both > 0) {
                        r = (ring.r*k + r*alpha*(1 - k))/both;
                        g = (ring.g*k + g*alpha*(1 - k))/both;
                        b = (ring.b*k + b*alpha*(1 - k))/both;
                        alpha = both;
                    }
                }
            }
            const grain = random();
            data[i] = r*clear + planet_veil.r*veil + grain;
            data[i + 1] = g*clear + planet_veil.g*veil + grain;
            data[i + 2] = b*clear + planet_veil.b*veil + grain;
            data[i + 3] = clamp(alpha, 0, 1)*255;
        }
    }
}

// What of a planet's ring stands at dx, dy: how thick, its colour, whether before the ball or behind it, and in the
// ball's shadow where the light does not reach it. Seen from its side many of its thin lines share a pixel: four places
// in the pixel (`step` high), one under another, are averaged.
function planet_ring_at(ring, dx, dy, rr, step, out)
{
    let alpha = 0;
    let r = 0;
    let g = 0;
    let b = 0;
    for (let i = 0; i < 4; ++i) {
        const y = dy + (i*0.25 - 0.375)*step;
        const along = dx*ring.cos + y*ring.sin;
        const across = (y*ring.cos - dx*ring.sin)/ring.flat;
        const d = Math.sqrt(along*along + across*across);
        if ((d > ring.from) && (d < ring.to)) {
            ring.paint((d - ring.from)/(ring.to - ring.from), out);
            alpha += out.alpha;
            r += out.r*out.alpha;
            g += out.g*out.alpha;
            b += out.b*out.alpha;
        }
    }
    out.alpha = alpha/4;
    if (alpha === 0) {
        return;
    }
    // how far it stands before the picture's plane
    const z = (dy*ring.cos - dx*ring.sin)/ring.flat*ring.rise;
    out.front = (rr >= 1) || (z > Math.sqrt(1 - rr));
    const light = planet_light;
    const ahead = dx*light.x + dy*light.y + z*light.z;
    const x = dx - ahead*light.x;
    const y = dy - ahead*light.y;
    const w = z - ahead*light.z;
    const shade = (ahead < 0) ? sky_step(0.9, 1.06, Math.sqrt(x*x + y*y + w*w)) : 1;
    const k = (0.1 + shade*0.9)/alpha;
    out.r = r*k;
    out.g = g*k;
    out.b = b*k;
}

// How much light the ring lets through to the ball's ground at dx, dy: from there toward the light as far as the ring's
// plane, and whether the ring is there
function planet_ring_shade(ring, dx, dy, z, out)
{
    const light = planet_light;
    // the plane's own way up
    const x = ring.sin*ring.rise;
    const y = -ring.cos*ring.rise;
    const w = ring.flat;
    const toward = light.x*x + light.y*y + light.z*w;
    const way = -(dx*x + dy*y + z*w)/toward;
    if (way <= 0) {
        return 1;
    }
    const at_x = dx + light.x*way;
    const at_y = dy + light.y*way;
    const at_z = z + light.z*way;
    const d = Math.sqrt(at_x*at_x + at_y*at_y + at_z*at_z);
    if ((d <= ring.from) || (d >= ring.to)) {
        return 1;
    }
    ring.paint((d - ring.from)/(ring.to - ring.from), out);
    return 1 - out.alpha*0.7;
}

// A ring that leans by `turn`, seen `flat` (1 from above, 0 from its side), between two distances in radii
function planet_ring_make(turn, flat, from, to, paint)
{
    return {cos: Math.cos(turn), sin: Math.sin(turn), flat, rise: Math.sqrt(1 - flat*flat), from, to, paint};
}
