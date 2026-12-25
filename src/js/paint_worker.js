// The skies and the planets are painted beside the game, in a worker, so that no frame waits for a picture. The worker
// is made out of the page's own painters: their source, and all they use, by name (paint_worker_source). Where there is
// no worker to be had the game paints by itself, a few rows a frame (sky_tile_go_on, planet_go_on, planet_small_go_on).

// null until the first job, false when there is none to be had
let paint_worker = null;
// Is there a graphics card that draws: the worker says it as it starts; null until then
let paint_card = null;
// The jobs it was given and has not answered, by number: who waits for each, and what is done with the image
const paint_waiting = new Map();
let paint_job_last = 0;

// The worker paints `job` (paint_job) for `owner`, who waits for one at a time; `done` gets the image and how long it
// took to paint, ms. False when there is no worker: the caller paints by itself.
function paint_beside(owner, job, done)
{
    if (paint_worker === null) {
        paint_worker = paint_worker_make();
    }
    if (!paint_worker) {
        return false;
    }
    if (!owner.job) {
        owner.job = ++paint_job_last;
        paint_waiting.set(owner.job, {owner, done});
        paint_worker.postMessage({...job, number: owner.job});
    }
    return true;
}

// The image of a job: a world's sky (`kind` sky) at a moment of its own (sky_moment), its planet or its outer moon in
// one of the goes (planet, moon), or the small picture of its planet (small)
function paint_job({kind, id, go, time = 0, blown = 0})
{
    if (kind === 'sky') {
        const {w, h} = sky_tile_pixels;
        const out = new ImageData(w, h);
        sky_rows_paint(out, sky_painters[id](sky_fields_ready(), sky_moment(id, time, blown)), sky_tile_grain(id), 0, h);
        return out;
    }
    const sheet = (kind === 'small') ? planet_small_sheet(id) : planet_go_sheet(planet_design(kind, id), id, go);
    planet_sheet_go_on(sheet, Infinity);
    return sheet.image;
}

function paint_worker_make()
{
    try {
        const out = new Worker(URL.createObjectURL(new Blob([paint_worker_source()], {type: 'text/javascript'})));
        out.onmessage = paint_worker_answer;
        out.onerror = paint_worker_lose;
        return out;
    }
    catch {
        return false;
    }
}

function paint_worker_answer({data: {card, number, w, h, pixels, ms}})
{
    if (card !== undefined) {
        // (unless the dev page has said it: &sky=)
        paint_card = (paint_card === null) ? card : paint_card;
        return;
    }
    // (one that was on its way as the worker was given up)
    if (!paint_waiting.has(number)) {
        return;
    }
    const {owner, done} = paint_waiting.get(number);
    paint_waiting.delete(number);
    owner.job = 0;
    done(new ImageData(new Uint8ClampedArray(pixels), w, h), ms);
    // a scene that is held is drawn once more, and asks for what comes next
    performance_render_dirty = true;
}

// It could not be started, or a painter broke down in it: from here on the game paints by itself, in a scene that is
// held too
function paint_worker_lose()
{
    if (paint_worker) {
        paint_worker.terminate();
    }
    paint_worker = false;
    paint_waiting.clear();
    performance_render_dirty = true;
}

// The worker's script: a line for each name the painting uses and what it stands for here, then the way jobs come in
function paint_worker_source()
{
    const names = {
        clamp, color_mix, visual_random_from_seed,
        sky_tile_size, sky_tile_pixels, sky_light_full, sky_field_side, sky_field_on, sky_tile_ratio,
        sky_field_make, sky_ease, sky_field_at, sky_fields_ready, sky_tile_grain, sky_rows_paint, sky_dim,
        sky_winds, sky_moment, sky_ramp_make, sky_ramp_put, sky_light_add, sky_step, sky_off, sky_away, sky_glow, sky_ridge,
        sky_line_make, sky_line_at,
        planet_light, planet_light_half, planet_light_full, planet_veil, planet_goes, planet_small_side, planet_small_reach,
        planet_design, planet_go_sheet, planet_small_sheet, planet_sheet_make, planet_sheet_go_on, planet_rows_paint,
        planet_ring_at, planet_ring_shade, planet_ring_make, planet_ramp_put, planet_mix, planet_spread, planet_globe,
        planet_storms, planet_craters_make, planet_craters_at, planet_cell, planet_line, planet_cracks_make,
        planet_paint_moon, paint_job, paint_worker_card,
        // (a moon takes its colour from its world's planet)
        worlds: worlds.map(v => ({planet: v.planet})),
    };
    return [
        ...Object.entries(names).map(v => `const ${v[0]} = ${(typeof v[1] === 'function') ? v[1] : JSON.stringify(v[1])};`),
        `const sky_painters = [${sky_painters.join(', ')}];`,
        `const planet_painters = [${planet_painters.join(', ')}];`,
        'let sky_fields = null;',
        'postMessage({card: paint_worker_card()});',
        `onmessage = ${paint_worker_work};`,
    ].join('\n');
}

// In the worker: a job comes in, its image goes back
function paint_worker_work({data: job})
{
    const time0 = performance.now();
    const {width: w, height: h, data} = paint_job(job);
    postMessage({number: job.number, w, h, pixels: data.buffer, ms: performance.now() - time0}, [data.buffer]);
}

// In the worker: is there a graphics card that draws? A browser without one gives no context that has to be quick, or
// one that a program draws, as its name tells
function paint_worker_card()
{
    if (typeof OffscreenCanvas === 'undefined') {
        return false;
    }
    const gl = new OffscreenCanvas(1, 1).getContext('webgl', {failIfMajorPerformanceCaveat: true});
    if (!gl) {
        return false;
    }
    // (Chrome and Safari keep the name for those who ask for it)
    const kept = /webkit/i.test(gl.getParameter(gl.RENDERER)) && gl.getExtension('WEBGL_debug_renderer_info');
    const name = gl.getParameter(kept ? kept.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
}
