// The canvas's pixel ratio on the dev page (js/resolution.js). &dpr=1.3 forces that ratio, Auto and Sharp aside.
// &slow=20 stands in for a slow graphics card: each frame waits 20 ms for every million pixels of the canvas after its
// work, as a frame waits for the card to fill them, so Auto has something to step down for. &stall=30 waits 30 ms a
// frame however many pixels: a browser holding the page to a low frame rate, which fewer pixels do not help
// (bin/resolution-check). &sky=moves moves the sky (js/sky_motion.js) without a graphics card too, &sky=still holds it;
// &sky_slow=25 waits 25 ms more in each frame in which it moved: a sky that is itself what slows the game.
const dev_resolution_params = new URLSearchParams(location.search);
const dev_slow_base_frame = frame;
let dev_slow_ms = clamp(Number(dev_resolution_params.get('slow')) || 0, 0, 100);
const dev_stall_ms = clamp(Number(dev_resolution_params.get('stall')) || 0, 0, 200);
const dev_sky_slow_ms = clamp(Number(dev_resolution_params.get('sky_slow')) || 0, 0, 100);

if (dev_resolution_params.has('dpr')) {
    resolution.forced = clamp(Number(dev_resolution_params.get('dpr')) || 1, 0.5, 4);
    resize();
}

if (dev_resolution_params.has('sky')) {
    paint_card = dev_resolution_params.get('sky') === 'moves';
}

// each frame that changed the canvas's size: the ratio, whether the frame drew on the new canvas (its middle not left
// black, as a canvas made again is) and whether it kept the painted sky (a step keeps the scene)
const dev_resolution_steps = [];

frame = function (timestamp) {
    const size = canvas.width;
    const tile = sky_tile;
    dev_slow_base_frame(timestamp);
    if (canvas.width !== size) {
        const pixel = ctx.getImageData(canvas.width >> 1, canvas.height >> 1, 1, 1).data;
        dev_resolution_steps.push({dpr, drawn: (pixel[0] + pixel[1] + pixel[2]) > 0, sky_kept: sky_tile === tile});
    }
    const wait = dev_slow_ms*canvas.width*canvas.height/1e6 + dev_stall_ms + (sky_moved() ? dev_sky_slow_ms : 0);
    if (wait > 0) {
        const until = performance.now() + wait;
        let spins = 0;
        while (performance.now() < until) {
            spins++;
        }
    }
};

// For a browser driver (bin/resolution-check): the ratio in use and what it was chosen from, and the play log's
// record of it; slow(ms) changes &slow, world(n) flies to world n as a gate would (the ratios stepped up to stay
// barred), run(mode) starts a new run as the menu does ('campaign', undocked at once into flight, or 'arcade'), so the
// game's own call is what forgets them; kept_up(ms) stands in for that much flight with the frames keeping up, as a
// check in real time cannot wait the 3 minutes a step up takes; refresh_seen(ms) stands in for frames of that length
// seen before (a headless browser has one refresh rate: 6.94 is a 144 Hz screen the window has left)
window.dev_resolution = {
    state() {
        const record = play_log_session ? play_log_record_make(true) : null;
        return {
            dpr, mode: resolution.mode, forced: resolution.forced, top: resolution.top, ladder: resolution.ladder, level: resolution.level,
            futile: resolution.futile, refresh_ms: resolution.refresh_ms, clear_ms: resolution.clear_ms, tried: resolution.tried,
            budget: resolution.budget,
            canvas: [canvas.width, canvas.height], width, height,
            slow: dev_slow_ms, stall: dev_stall_ms, fps: dev_time.fps, world: campaign.world, state,
            sky: resolution.sky, sky_moves: sky_moved(),
            log: record ? {dpr: record.dpr, dpr_min: record.dpr_min} : null, steps: dev_resolution_steps,
        };
    },
    slow(ms) {
        dev_slow_ms = ms;
    },
    world(n) {
        dev_scenario.world = n;
        dev_scenario_start();
    },
    run(mode) {
        menu_start(mode);
        // an arcade run asks first where it begins (arcade_break.js): in Haven
        if (state === 'arcade_break') {
            arcade_break_choose(0);
            arcade_break_go();
        }
        undock();
    },
    kept_up(ms) {
        resolution.clear_ms += ms;
    },
    refresh_seen(ms) {
        resolution.refresh_ms = ms;
    },
};
