// The sky moves. The worker (js/paint_worker.js) paints it over and over, each picture, a key, a step of the sky's own
// time after the one before, and three keys are shown at once, each as much as is due: one shape runs into the next and
// none jumps. The wind (sky_winds) the page adds by itself, smooth in every frame, so what the gas carries keeps its
// edges. For a graphics card that is a small blend every other frame more than a sky that stands still. A canvas drawn
// without one would have to scale the sky over the whole window in each frame: there it stands still, as with the
// effects off.

// From a key to the next, seconds of the sky's own time. The next one is due as long after it, and on a slow machine
// later: at least so many times as long as a key takes to paint, so that the worker rests most of the time
const sky_key_step = 0.5;
const sky_key_rest = 5;
// The keys are blended anew after so many seconds, in the frame nearest to it: a shape changes by less than a level of
// light meanwhile, and each blend is work for the graphics card
const sky_blend_step = 1/30;
// The wind takes so many seconds to rise as a still sky begins to move
const sky_wind_rise_s = 2;
// How far a discharge lights the clouds round it, in the tile's pixels, and how much
const sky_flash_reach = 110;
const sky_flash_light = 0.55;

function sky_moves()
{
    return full_fx && !!paint_card && !!paint_worker && sky_tile_whole() && resolution_sky_free();
}

// Did it move in the last frame drawn: under a task's ground that covers the view it does not
function sky_moved()
{
    return sky_tile?.motion?.clock === clock;
}

// Once a frame in which a moving sky is drawn: it goes on by the time since the frame before
function sky_motion_go_on(tile)
{
    tile.motion = tile.motion || sky_motion_start(tile);
    const {motion} = tile;
    // (after a pause, or in a tab that was away, it goes on from where it stood)
    const dt = Math.min(clock - motion.clock, 0.05);
    motion.clock = clock;
    motion.rise = Math.min(motion.rise + dt/sky_wind_rise_s, 1);
    motion.blown += dt*motion.rise;
    motion.share += (dt*1000)/motion.key_ms;
    if ((motion.share >= 1) && motion.next) {
        const [gone, ...left] = motion.keys;
        motion.spare = left.includes(gone) ? null : gone.canvas;
        motion.keys = [...left, motion.next];
        motion.next = null;
        motion.share--;
    }
    // while a key is late its shapes wait for it, and the wind goes on
    motion.share = Math.min(motion.share, 1);
    if (!motion.next && !tile.job) {
        sky_key_ask(tile);
    }
    if (clock - motion.blended > sky_blend_step - dt/2) {
        motion.blended = clock;
        sky_motion_show(tile);
    }
}

// Where it stops, a discharge that lit its clouds goes out
function sky_motion_stop(tile)
{
    if (tile.motion?.lit) {
        sky_motion_show(tile, false);
        sky_tile_copy = null;
    }
}

// It begins with the sky as it stands
function sky_motion_start(tile)
{
    const canvas = picture_canvas(sky_tile_pixels.w, sky_tile_pixels.h);
    canvas.getContext('2d', {alpha: false}).drawImage(tile.canvas, 0, 0);
    const key = {canvas, through: tile.through};
    return {
        // the three keys shown; how far, 0 to 1, the time between them has gone; how long it takes, ms
        keys: [key, key, key], share: 1, key_ms: sky_key_step*1000,
        // the key that comes after them, once it is painted; the sky's own time of the last one; a canvas for another
        next: null, time: 0, spare: null,
        // the wind: how strong it is, 0 to 1, and for how long it has blown at its full strength, seconds
        rise: 0, blown: 0,
        // the game's clock when it went on last, and when the keys were blended last; does a discharge light it
        clock, blended: -Infinity, lit: false,
    };
}

// The worker paints the key after the last one
function sky_key_ask(tile)
{
    const {motion} = tile;
    const time = motion.time + sky_key_step;
    // how long the wind will have blown when most of it is seen: in the middle of the three steps it is shown for
    const blown = motion.blown + ((2.5 - motion.share)*motion.key_ms)/1000;
    paint_beside(tile, {kind: 'sky', id: tile.id, time, blown}, function (image, ms) {
        const canvas = motion.spare || picture_canvas(image.width, image.height);
        canvas.getContext('2d', {alpha: false}).putImageData(image, 0, 0);
        motion.next = {canvas, through: sky_stars_through(tile.stars, image, sky_moment(tile.id, time, blown))};
        motion.spare = null;
        motion.time = time;
        motion.key_ms = Math.max(sky_key_step*1000, ms*sky_key_rest);
    });
}

// The three keys in the tile's canvas, lit by a discharge if there is one, and its stars as the gas lets them through,
// twinkling
function sky_motion_show(tile, discharges = true)
{
    const {keys: [a, b, c], share, rise} = tile.motion;
    const {draw} = tile;
    // (weights whose sum is 1 and that change without a corner: nothing pulses as one key gives way to another)
    const first = ((1 - share)*(1 - share))/2;
    const last = (share*share)/2;
    const middle = 1 - first - last;
    draw.drawImage(a.canvas, 0, 0);
    draw.globalAlpha = middle/(first + middle);
    draw.drawImage(b.canvas, 0, 0);
    draw.globalAlpha = last;
    draw.drawImage(c.canvas, 0, 0);
    draw.globalAlpha = 1;
    for (let i = 0, end = tile.stars.length; i < end; ++i) {
        const star = tile.stars[i];
        const through = a.through[i]*first + b.through[i]*middle + c.through[i]*last;
        star.alpha = Math.min(1, star.light*through*(1 + Math.sin(clock*star.pace + star.phase)*0.35*rise));
    }
    tile.motion.lit = discharges && (tile.id === 3) && sky_flashes_show(tile);
}

// Ion Reach: a discharge (draw_ion_discharges) lights the thunderheads round it from inside: what is bright there grows
// brighter, and the dark between them stays dark. True when there is one
function sky_flashes_show(tile)
{
    let out = false;
    const {w, h} = sky_tile_pixels;
    const {draw} = tile;
    const {k} = sky_tile_at();
    const wind = sky_wind_at(tile);
    for (const [i, flash] of ensure_world_visuals(tile.id).flashes.entries()) {
        const now = ion_flash_now(i);
        // (its place is found as its arc is first drawn)
        if (!now.light || (now.n !== flash?.n)) {
            continue;
        }
        out = true;
        // its place on the tile, and in the tiles beside it
        const x0 = ((((flash.x/k - wind.x)/sky_tile_size.w) % 1) + 1)*w;
        const y0 = ((((flash.y/k - wind.y)/sky_tile_size.h) % 1) + 1)*h;
        draw.globalCompositeOperation = 'color-dodge';
        for (const x of [x0 % w, (x0 % w) - w, (x0 % w) + w]) {
            for (const y of [y0 % h, (y0 % h) - h, (y0 % h) + h]) {
                const glow = draw.createRadialGradient(x, y, 0, x, y, sky_flash_reach);
                glow.addColorStop(0, `rgba(190, 214, 255, ${now.light*sky_flash_light})`);
                glow.addColorStop(0.4, `rgba(170, 196, 255, ${now.light*sky_flash_light*0.45})`);
                glow.addColorStop(1, 'rgba(150, 176, 255, 0)');
                draw.fillStyle = glow;
                draw.fillRect(x - sky_flash_reach, y - sky_flash_reach, sky_flash_reach*2, sky_flash_reach*2);
            }
        }
        draw.globalCompositeOperation = 'source-over';
    }
    return out;
}

// How far the wind has carried a sky, units
function sky_wind_at(tile)
{
    const wind = sky_winds[tile.id];
    const blown = tile.motion ? tile.motion.blown : 0;
    return {x: wind.x*blown, y: wind.y*blown};
}
