// Sprites: the SVGs of src/sprites/, packed into sprite_svgs by bin/build. Ships are in 3d/; weapons/ holds the turrets and the missile, drones/ the orbit drone and the survey robot,
// pickups/ the loot of every world, worlds/<world>/ a world's objects. A ship is nose up on a 256 canvas, its longest side 228 units; an anchors layer marks flames
// (lines from the nozzle, as long as a full-thrust flame) and points (turrets, muzzles, berths, beam). A drawing's
// moving parts are top-level groups of their own (sprite_part_names); a gun's are told in docs/designer/guns.md, a
// hull's in docs/designer/hulls.md.
const sprite_cache = new Map();
// How big things are drawn, in game units, in one place so the proportions are tuned together: ship classes by
// length, from the 40-unit interceptor to the 120-unit cruiser; raiders and flagships by their radius; the rest
// across. The hit radii stay as they are; a ship is drawn a little larger than it is hit.
// Every ship's drawn length in metres, on one scale with the station (station_size): fighters 40-50, the warships up to
// 120, a flagship 300, the freighter 400. Raiders and flagships are a factor of their hit radius.
const sprite_sizes = {
    ships: {interceptor: 40, scout: 46, courier: 56, miner: 72, gunship: 86, cruiser: 120},
    raider: 2.9,
    flagship: 3.53,
    freighter: 400,
    pickup: 15,
};
const sprite_span = 228;
// The top-level groups of a drawing that move by themselves, by name: `spin` turns (a station's ring), a `barrel` kicks
// back at its shot or is a missile that leaves its cell, a `charge` lights as a gun reloads, `heat` glows after a shot
// (js/turrets.js), a `gun` is a barrel built into a raider's hull (js/raider_guns.js). The rest are a hull's and follow
// its flight (js/hull_pose.js): wing, fin, flap, cowl, panel and nozzle move, a `vent` lights up, a `dish` turns all
// the time, a `drill` turns in steps drawn one by one, an `ore` is a lump of what the hold holds. A flagship's follow
// its fight too (js/boss_look.js): a tooth, a lid, a door, a blade, a ring, an arm, a jaw, a head, a pod. A drawing may
// number them: barrel-1, charge-2, heat-1. Each is a raster of its own, that group alone; every other top-level group
// (base, hull, accent, and whatever a drawing adds) stays in the `body` raster. A new kind of moving layer is one more
// name here.
const sprite_part_names = [
    'spin', 'barrel', 'charge', 'heat', 'gun',
    'wing', 'fin', 'flap', 'cowl', 'panel', 'nozzle', 'vent', 'dish', 'drill', 'ore',
    'tooth', 'lid', 'door', 'blade', 'ring', 'arm', 'jaw', 'head', 'pod',
];
// The states of a flight that a hull's part has moves for, each 0 to 1 in a pose (js/hull_pose.js)
const sprite_part_states = ['turbo', 'left', 'right', 'brake', 'thrust', 'fight'];
// The stances of a hull drawn as one picture (sprite_hull_picture) besides at rest, a pose each: shut at full turbo,
// and open in a fight, `dark`: without the light of its core, which reaches past the hull
const sprite_stances = {turbo: {turbo: 1, thrust: 1}, fight: {fight: 1, dark: true}};

// The parsed drawing, its anchors as fractions of the canvas from its centre, and its rasters; null for a name with
// no file. A plain name is a ship of 3d/; a path (weapons/turret-ion, worlds/haven/station) is that file.
// Ships, turrets, the missile and drones point their nose up and are turned to +x; the rest keep their orientation.
function sprite(name)
{
    // a plain name has no slash and a path has one, so the name is the key as it is: no string built per call
    const cached = sprite_cache.get(name);
    if (cached !== undefined) {
        return cached;
    }
    const text = name.includes('/') ? name.split('/').reduce((v, k) => v?.[k], sprite_svgs) : sprite_svgs['3d'][name];
    if (typeof text !== 'string') {
        sprite_cache.set(name, null);
        return null;
    }
    const svg = new DOMParser().parseFromString(text, 'image/svg+xml').documentElement;
    // A wide drawing (the 512 × 128 comet) is centred on a square canvas as wide as it is
    const [left, top, w, h] = svg.getAttribute('viewBox').split(/\s+/).map(Number);
    const box = Math.max(w, h);
    if (w !== h) {
        svg.setAttribute('viewBox', `${left - (box - w)/2} ${top - (box - h)/2} ${box} ${box}`);
    }
    const turned = !name.includes('/') || /^(weapons|drones)\//.test(name);
    // A drawing's point as a fraction of the canvas from its centre, in the game's frame
    function at(x, y) {
        const cx = left + w/2;
        const cy = top + h/2;
        return turned ? {x: (cy - y)/box, y: (x - cx)/box} : {x: (x - cx)/box, y: (y - cy)/box};
    }
    const flames = [];
    const points = {};
    const anchors = svg.querySelector('#anchors');
    for (const v of anchors ? [...anchors.children] : []) {
        function n(name) {
            return Number(v.getAttribute(name));
        }
        // the part it sits on and moves with
        const on = v.getAttribute('data-on');
        if (v.tagName === 'line') {
            const a = at(n('x1'), n('y1'));
            const b = at(n('x2'), n('y2'));
            flames.push({kind: v.id.replace(/^flame-|-\d+$/g, ''), x: a.x, y: a.y, dx: b.x - a.x, dy: b.y - a.y, width: n('stroke-width')/box, on});
        }
        else {
            points[v.id] = {...at(n('cx'), n('cy')), r: n('r')/box, on};
        }
    }
    anchors?.remove();
    // the moving parts in the file's order: one that stands before the body's first group is drawn under the body; and
    // the lamps, which stay in the drawing: where each is and the part it is on, for its flashes (js/hull_pose.js)
    const parts = [];
    const lamps = [];
    let under = true;
    for (const child of svg.children) {
        for (const v of child.querySelectorAll('circle[fill^="url(#lamp-"]')) {
            const [x, y, r] = ['cx', 'cy', 'r'].map(vv => Number(v.getAttribute(vv)));
            lamps.push({...at(x, y), r: r/box, color: v.getAttribute('fill').slice('url(#lamp-'.length, -1), on: sprite_part_is(child) ? child.id : null});
        }
        if (sprite_part_is(child)) {
            const n = Number(child.id.match(/-(\d+)$/)?.[1] || 0);
            parts.push({id: child.id, name: child.id.replace(/-\d+$/, ''), n, under, ...sprite_part_moves(child, at)});
        }
        else if (child.tagName !== 'defs') {
            under = false;
        }
    }
    const out = {
        svg,
        box,
        turned,
        flames,
        points,
        lamps,
        parts,
        spin: parts.some(v => v.id === 'spin'),
        // drawn part by part in a pose: a gun's parts are not, it is drawn by turret_draw
        posed: parts.some(v => sprite_pose_names.has(v.name)),
        rasters: new Map(),
        layers: new Map(),
        stances: new Map(),
        fills: {},
    };
    sprite_cache.set(name, out);
    return out;
}

// The parts that a pose moves, lights or picks: a hull's
const sprite_pose_names = new Set(sprite_part_names.filter(v => !['spin', 'barrel', 'charge', 'heat'].includes(v)));

// What a part's drawing says of its moves, in its data attributes: `on`, the part it sits on; `hinge`, the point it
// turns about; `glow`, the state it is as bright as, `gone`, the state in which it is not there; `spin`, its turns a
// minute, and `wheel`, its turns for one of the pose's wheel. Every other one is a state (of a flight:
// sprite_part_states; of a flagship's fight: js/boss_look.js): the degrees it turns by, clockwise, and its shift right
// and down in the drawing's units. `at` turns a point of the drawing into the game's frame.
function sprite_part_moves(child, at)
{
    const {on = null, hinge = '0 0', glow = null, gone = null, spin = 0, wheel = 0, ...states} = child.dataset;
    const zero = at(0, 0);
    const moves = [];
    for (const [state, value] of Object.entries(states)) {
        const [turn, right = 0, down = 0] = value.split(' ').map(Number);
        const p = at(right, down);
        moves.push({state, turn: (turn*Math.PI)/180, x: p.x - zero.x, y: p.y - zero.y});
    }
    return {on, hinge: at(...hinge.split(' ').map(Number)), glow, gone, spin: Number(spin), wheel: Number(wheel), moves};
}

// Whether a top-level element of a drawing is a moving part: a group named as sprite_part_names lists, alone or
// numbered
function sprite_part_is(child)
{
    return (child.tagName === 'g') && sprite_part_names.includes(child.id.replace(/-\d+$/, ''));
}

// The anchors of a ship drawn `length` game units long, in game units: flames by kind, and the points; with a pose, each
// where the part it sits on has taken it
function sprite_anchors(name, length, pose = null)
{
    return sprite_anchors_box(name, (length*256)/sprite_span, pose);
}

// The anchors of a sprite whose canvas is drawn `size` game units wide
function sprite_anchors_box(name, size, pose = null)
{
    const v = sprite(name);
    if (!v) {
        return null;
    }
    const flames = {main: [], reverse: [], side: []};
    for (const f of v.flames) {
        const {x, y, cos, sin} = sprite_mark_place(v, f, pose);
        flames[f.kind]?.push({x: x*size, y: y*size, dx: (f.dx*cos - f.dy*sin)*size, dy: (f.dx*sin + f.dy*cos)*size, width: f.width*size});
    }
    const points = {};
    for (const [id, p] of Object.entries(v.points)) {
        const {x, y} = sprite_mark_place(v, p, pose);
        points[id] = {x: x*size, y: y*size, r: p.r*size};
    }
    return {flames, points};
}

// A mark of a drawing in a pose: where it is, in parts of the canvas, and the turn of the part it sits on
function sprite_mark_place(v, mark, pose)
{
    const part = (pose && mark.on) ? v.parts.find(vv => vv.id === mark.on) : null;
    if (!part) {
        return {x: mark.x, y: mark.y, cos: 1, sin: 0};
    }
    const {x, y, cos, sin} = sprite_part_place(v, part, pose);
    return {x: x + mark.x*cos - mark.y*sin, y: y + mark.x*sin + mark.y*cos, cos, sin};
}

// How a part stands in a pose: a point p of it is at (x, y) + p turned by the angle of cos and sin, all in parts of the
// canvas; by its own moves about its hinge, then by those of the part it sits on
function sprite_part_place(v, part, pose)
{
    const {hinge} = part;
    let turn = (part.spin ? (clock*part.spin*Math.PI*2)/60 : 0) + part.wheel*(pose.wheel || 0);
    let {x, y} = hinge;
    for (const move of part.moves) {
        const k = pose[move.state] || 0;
        turn += move.turn*k;
        x += move.x*k;
        y += move.y*k;
    }
    const cos = Math.cos(turn);
    const sin = Math.sin(turn);
    x -= hinge.x*cos - hinge.y*sin;
    y -= hinge.x*sin + hinge.y*cos;
    const under = part.on ? v.parts.find(vv => vv.id === part.on) : null;
    if (!under) {
        return {x, y, cos, sin};
    }
    const base = sprite_part_place(v, under, pose);
    return {
        x: base.x + x*base.cos - y*base.sin,
        y: base.y + x*base.sin + y*base.cos,
        cos: cos*base.cos - sin*base.sin,
        sin: sin*base.cos + cos*base.sin,
    };
}

// How much of a part a pose shows, 0 to 1: a vent as bright as its state, a pod while it is not away, one step of the
// drill at a time, as many lumps of ore as the hold is full
function sprite_part_shown(part, pose)
{
    if (part.glow) {
        return pose.dark ? 0 : pose[part.glow] || 0;
    }
    if (part.gone) {
        return 1 - (pose[part.gone] || 0);
    }
    if (part.name === 'drill') {
        return (Math.floor((pose.drill || 0)*4) % 4 === part.n - 1) ? 1 : 0;
    }
    if (part.name === 'ore') {
        return (part.n <= Math.ceil((pose.load ?? 1)*6 - 0.001)) ? 1 : 0;
    }
    return 1;
}

// Where a mark of a drawing (muzzle-1) is in the world: its canvas `size` across, centred at x, y and turned to angle
function sprite_mark_at(name, size, mark, x, y, angle)
{
    const p = sprite_anchors_box(name, size).points[mark];
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return {x: x + cos*p.x - sin*p.y, y: y + sin*p.x + cos*p.y};
}

// A raster of the drawing, with the accent painted `color` (null keeps the drawing's own); null while it loads.
// part 'rest' is the drawing as its file shows it, all but the spin layer, which is drawn turned: a part the file
// hides (a gun's heat) stays hidden. 'body' is the drawing without its moving parts (sprite_part_names). A part's
// id is that group alone, shown whether the file hides it or not.
function sprite_raster(name, color, px, part = 'rest')
{
    const v = sprite(name);
    if (!v) {
        return null;
    }
    // with no part but a spin layer the body is the rest: one raster, not two
    if ((part === 'body') && v.parts.every(vv => vv.id === 'spin')) {
        part = 'rest';
    }
    // colour, then part, then size: maps looked up without building a key string each frame
    let rasters_by_part = v.rasters.get(color || '');
    if (!rasters_by_part) {
        rasters_by_part = new Map();
        v.rasters.set(color || '', rasters_by_part);
    }
    let raster_by_px = rasters_by_part.get(part);
    if (!raster_by_px) {
        raster_by_px = new Map();
        rasters_by_part.set(part, raster_by_px);
    }
    const found = raster_by_px.get(px);
    if (found) {
        return found.ready ? found.canvas : null;
    }
    const svg = v.svg.cloneNode(true);
    for (const child of [...svg.children]) {
        if (child.tagName === 'defs') {
            continue;
        }
        if ((part === 'rest') ? (child.id === 'spin') : (part === 'body') ? sprite_part_is(child) : (child.id !== part)) {
            child.remove();
        }
        else if (child.id === part) {
            child.removeAttribute('display');
        }
    }
    // A 3D drawing shades its accent with a gradient of three stops; a flat one fills each shape
    if (color && svg.querySelector('#accent-base')) {
        svg.querySelector('#accent-light').setAttribute('stop-color', color_mix(color, '#ffffff', 0.45));
        svg.querySelector('#accent-base').setAttribute('stop-color', color);
        svg.querySelector('#accent-dark').setAttribute('stop-color', color_mix(color, '#000000', 0.4));
    }
    else if (color) {
        for (const shape of svg.querySelectorAll('#accent > *')) {
            shape.setAttribute('fill', color);
        }
    }
    const raster = {ready: false, canvas: null};
    raster_by_px.set(px, raster);
    // a hull's part is small: its canvas is only what it fills (sprite_part_draw)
    const cut = sprite_pose_names.has(part.replace(/-\d+$/, ''));
    const image = new Image();
    image.onload = function () {
        v.fills[part] = v.fills[part] || sprite_fill(image, v.turned);
        const {left, top, wide, high} = cut ? v.fills[part] : sprite_fill_whole;
        raster.canvas = picture_canvas(Math.ceil(wide*px), Math.ceil(high*px));
        sprite_raster_paint(raster.canvas.getContext('2d'), image, px, v.turned, left*px, top*px);
        raster.ready = true;
        // (a scene that is held is drawn once more, with it)
        performance_render_dirty = true;
    };
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
    return null;
}

// The drawing in its layers at one size: the body and its moving parts in the file's order, each with its raster; null
// while one of them loads. `charges` is how many lights it has. Kept as one object a size: asked for every frame.
function sprite_layers(name, color, px)
{
    const v = sprite(name);
    if (!v?.parts.length) {
        return null;
    }
    let layers_by_px = v.layers.get(color || '');
    if (!layers_by_px) {
        layers_by_px = new Map();
        v.layers.set(color || '', layers_by_px);
    }
    const found = layers_by_px.get(px);
    if (found) {
        return found;
    }
    const body = sprite_raster(name, color, px, 'body');
    const parts = v.parts.map(vv => ({...vv, raster: sprite_raster(name, color, px, vv.id)}));
    if (!body || parts.some(vv => !vv.raster)) {
        return null;
    }
    const out = {body, parts, charges: parts.filter(vv => vv.name === 'charge').length};
    layers_by_px.set(px, out);
    return out;
}

// The drawing px wide on a canvas whose corner is at (left, top) of it
function sprite_raster_paint(draw, image, px, turned, left = 0, top = 0)
{
    draw.setTransform(1, 0, 0, 1, px/2 - left, px/2 - top);
    if (turned) {
        draw.rotate(Math.PI/2);
    }
    draw.drawImage(image, -px/2, -px/2, px, px);
}

// The part of its square that a drawing fills, in parts of the side: left, top, wide, high. Found once for each layer,
// on a small copy so many px wide, with a px to spare all round. The canvas works through every pixel it is given, the
// empty ones too, and a ring of Dustfall's worm fills a third of its square, most ships half.
const sprite_fill_px = 64;
const sprite_fill_whole = {left: 0, top: 0, wide: 1, high: 1};

function sprite_fill(image, turned)
{
    const n = sprite_fill_px;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = n;
    const draw = canvas.getContext('2d', {willReadFrequently: true});
    sprite_raster_paint(draw, image, n, turned);
    const {data} = draw.getImageData(0, 0, n, n);
    let left = n;
    let top = n;
    let right = 0;
    let bottom = 0;
    for (let i = 0; i < n*n; ++i) {
        if (data[i*4 + 3]) {
            left = Math.min(left, i % n);
            right = Math.max(right, i % n + 1);
            top = Math.min(top, Math.floor(i/n));
            bottom = Math.max(bottom, Math.floor(i/n) + 1);
        }
    }
    if (right <= left) {
        return sprite_fill_whole;
    }
    left = Math.max(0, left - 1);
    top = Math.max(0, top - 1);
    return {left: left/n, top: top/n, wide: (Math.min(n, right + 1) - left)/n, high: (Math.min(n, bottom + 1) - top)/n};
}

// The layers of the drawing at any size there is, while those at the asked one load: its parts keep their pose as you zoom
function sprite_layers_kept(v, color)
{
    const layers_by_px = v.layers.get(color || '');
    return layers_by_px?.size ? [...layers_by_px.values()].at(-1) : null;
}

// A raster of that colour at whatever size there is one, for the moment the size asked for is made: as the zoom moves,
// a ship is a little soft for a frame or two, not gone. For the screen only: what is painted once and kept waits.
function sprite_raster_kept(v, color, part, draw)
{
    const raster_by_px = (draw === ctx) ? v.rasters.get(color || '')?.get(part) : null;
    return raster_by_px ? [...raster_by_px.values()].findLast(vv => vv.ready)?.canvas || null : null;
}

// Whether a ship's drawing is there in this colour, whole and in its parts, at any size; asks for it at the size it is
// drawn at now
function sprite_ready(name, color, length)
{
    const v = sprite(name);
    if (!v) {
        return false;
    }
    const px = sprite_raster_px(v, (length*256)/sprite_span, ctx.getTransform());
    const whole = sprite_raster(name, color, px) || sprite_raster_kept(v, color, 'rest', ctx);
    return !!whole && (!v.posed || !!(sprite_layers(name, color, px) || sprite_layers_kept(v, color)));
}

// A layer of a sprite where the canvas stands, `shift` game units back along +x: only the part of its square that is
// drawn on
function sprite_fill_draw(draw, raster, size, fill = sprite_fill_whole, shift = 0)
{
    const {left, top, wide, high} = fill;
    const px = raster.width;
    draw.drawImage(raster, left*px, top*px, wide*px, high*px, (left - 0.5)*size - shift, (top - 0.5)*size, wide*size, high*size);
}

// Two #rrggbb colours mixed, t of the way from a to b
function color_mix(a, b, t)
{
    const parts = [0, 1, 2].map(v => Math.round(channel(a, v) + (channel(b, v) - channel(a, v))*t).toString(16).padStart(2, '0'));
    return `#${parts.join('')}`;
    function channel(color, i) {
        return parseInt(color.slice(1 + i*2, 3 + i*2), 16);
    }
}

// Draws the ship `length` game units long at x, y, turned to angle, its parts as they stand in a pose; false while it is
// not ready, so the caller draws its own fallback
function sprite_draw(name, color, length, x, y, angle, alpha = 1, pose = null)
{
    return sprite_draw_box(name, color, (length*256)/sprite_span, x, y, angle, alpha, 0, ctx, pose);
}

// Draws a sprite's canvas `size` game units wide centred at x, y, turned to angle; its spin layer, if it has one,
// turned by `spin` more; its parts as they stand in a pose, at rest with none. False while it is not ready.
function sprite_draw_box(name, color, size, x, y, angle, alpha = 1, spin = 0, draw = ctx, pose = null)
{
    const v = sprite(name);
    if (!v) {
        return false;
    }
    const t = draw.getTransform();
    const px = sprite_raster_px(v, size, t);
    const raster = sprite_raster(name, color, px) || sprite_raster_kept(v, color, 'rest', draw);
    const ring = v.spin ? sprite_raster(name, color, px, 'spin') || sprite_raster_kept(v, color, 'spin', draw) : null;
    if (!raster || (v.spin && !ring)) {
        return false;
    }
    // asked for at rest too, so the parts are there by the first shot or turn
    const layers = v.posed ? sprite_layers(name, color, px) || sprite_layers_kept(v, color) : null;
    draw.save();
    draw.translate(x, y);
    draw.rotate(angle);
    draw.globalAlpha = alpha;
    if (layers && pose) {
        sprite_pose_draw(draw, v, layers, size, pose);
    }
    else {
        sprite_fill_draw(draw, raster, size, v.fills.rest);
    }
    if (ring) {
        draw.rotate(spin);
        sprite_fill_draw(draw, ring, size, v.fills.spin);
    }
    draw.restore();
    return true;
}

// A hull in a pose, its parts under it or over it as the file has them: each where its moves have taken it, its barrel
// `gun-N` pose.guns[N - 1] game units back
function sprite_pose_draw(draw, v, layers, size, pose)
{
    for (const under of [true, false]) {
        for (const part of layers.parts) {
            if (part.under === under) {
                sprite_part_draw(draw, v, part, size, pose);
            }
        }
        if (under) {
            sprite_fill_draw(draw, layers.body, size, v.fills.body);
        }
    }
}

function sprite_part_draw(draw, v, part, size, pose)
{
    const shown = sprite_part_shown(part, pose);
    if (shown < 0.01) {
        return;
    }
    const back = (part.name === 'gun') ? pose.guns?.[part.n - 1] || 0 : 0;
    const {x, y, cos, sin} = sprite_part_place(v, part, pose);
    const {left, top, wide, high} = v.fills[part.id];
    draw.save();
    draw.globalAlpha *= shown;
    draw.transform(cos, sin, -sin, cos, x*size, y*size);
    draw.drawImage(part.raster, (left - 0.5)*size - back, (top - 0.5)*size, wide*size, high*size);
    draw.restore();
}

// The hull as one picture, {raster, span}, for who draws it whole (a ghost of the trail, the light of a blast on it,
// its wreck): at rest or in one of sprite_stances, `span` times as wide as the drawing's canvas, since an open hull
// reaches past that. At the size asked for or, while that is made, at rest at whatever size there is one; at rest too
// for a drawing with no part that moves so. Null while it is not ready.
function sprite_hull_picture(name, color, px, stance)
{
    const v = sprite(name);
    const pose = v?.parts.some(vv => vv.moves.some(vvv => vvv.state === stance)) ? sprite_stances[stance] : null;
    const key = `${stance}:${color || ''}:${px}`;
    const found = pose ? v.stances.get(key) : null;
    if (found) {
        return found;
    }
    const layers = pose ? sprite_layers(name, color, px) : null;
    if (!layers) {
        const raster = sprite_raster(name, color, px) || (v && sprite_raster_kept(v, color, 'rest', ctx));
        return raster ? {raster, span: 1} : null;
    }
    const {along, across} = sprite_pose_reach(v, layers, pose);
    const side = 2*Math.ceil(Math.max(0.5, along, across)*px);
    const raster = picture_canvas(side, side);
    const draw = raster.getContext('2d');
    draw.translate(side/2, side/2);
    sprite_pose_draw(draw, v, layers, px, pose);
    const out = {raster, span: side/px};
    v.stances.set(key, out);
    return out;
}

// How far a hull in a pose reaches from the canvas's centre, along the ship and across it, in canvases
function sprite_pose_reach(v, layers, pose)
{
    const shown = layers.parts.filter(vv => sprite_part_shown(vv, pose) > 0.01);
    const out = {along: 0, across: 0};
    for (const part of [null, ...shown]) {
        // the body stands as it is drawn
        const {x, y, cos, sin} = part ? sprite_part_place(v, part, pose) : {x: 0, y: 0, cos: 1, sin: 0};
        const {left, top, wide, high} = v.fills[part ? part.id : 'body'];
        for (const px of [left - 0.5, left + wide - 0.5]) {
            for (const py of [top - 0.5, top + high - 0.5]) {
                out.along = Math.max(out.along, Math.abs(x + px*cos - py*sin));
                out.across = Math.max(out.across, Math.abs(y + px*sin + py*cos));
            }
        }
    }
    return out;
}

// The raster's side for a sprite drawn `size` game units wide under the transform t: a power of two half again as
// many pixels as it covers on the screen
function sprite_raster_px(v, size, t)
{
    return Math.min(v.box*2, 1024, Math.max(32, 2**Math.ceil(Math.log2(size*Math.sqrt(t.a*t.a + t.b*t.b)*1.5))));
}

// A sprite that keeps its turn and size while the camera moves (scenery, the station's body, a gate's frame), drawn as
// sprite_draw_box draws it. Turned and scaled once into a copy as the screen shows it, then copied to the nearest
// device pixel each frame: a turned or scaled copy costs the software canvas 5-15 times an unscaled one. Its spin layer
// turns, so it is drawn as before. While the zoom moves, the copies would be made every frame, so it is
// sprite_draw_box.
function sprite_draw_still(name, color, size, x, y, angle, alpha = 1, spin = 0)
{
    const v = sprite(name);
    if (!v || (zoom_target !== null)) {
        return sprite_draw_box(name, color, size, x, y, angle, alpha, spin);
    }
    const t = ctx.getTransform();
    const px = sprite_raster_px(v, size, t);
    const raster = sprite_raster(name, color, px);
    const ring = v.spin ? sprite_raster(name, color, px, 'spin') : null;
    if (!raster || (v.spin && !ring)) {
        return sprite_draw_box(name, color, size, x, y, angle, alpha, spin);
    }
    const copy = sprite_still_copy(raster, size, angle, t);
    if (!copy) {
        return sprite_draw_box(name, color, size, x, y, angle, alpha, spin);
    }
    // the centre on the nearest device pixel (the copy's sides are even), the spin layer turning on it too
    const cx = Math.round(t.a*x + t.c*y + t.e);
    const cy = Math.round(t.b*x + t.d*y + t.f);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = alpha;
    ctx.drawImage(copy.canvas, cx - copy.canvas.width/2, cy - copy.canvas.height/2);
    if (ring) {
        ctx.setTransform(t.a, t.b, t.c, t.d, cx, cy);
        ctx.rotate(angle);
        ctx.rotate(spin);
        ctx.drawImage(ring, -size/2, -size/2, size, size);
    }
    ctx.restore();
    return true;
}

// A square canvas `size` units wide centred at x, y, unturned or at one of a few turns (Eclipse's shades), through the
// copies of sprite_draw_still; false while the zoom moves or when it is too big for a copy, and the caller draws it
function image_draw_still(image, size, x, y, alpha, angle = 0)
{
    if (zoom_target !== null) {
        return false;
    }
    const t = ctx.getTransform();
    const copy = sprite_still_copy(image, size, angle, t);
    if (!copy) {
        return false;
    }
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = alpha;
    ctx.drawImage(copy.canvas, Math.round(t.a*x + t.c*y + t.e) - copy.canvas.width/2, Math.round(t.b*x + t.d*y + t.f) - copy.canvas.height/2);
    ctx.restore();
    return true;
}

// The copies of sprite_draw_still by raster: each for one turn, size and screen scale, centred on its canvas; all of
// them within a budget of device pixels (64 MB), the least recently drawn going first. None for a sprite of more than
// half of it: null, it is drawn as before. (A planet, which would be, has a way of its own: planet_draw.)
const sprite_still_copies = new Map();
const sprite_still_budget = 16e6;
let sprite_still_pixels = 0;

function sprite_still_copy(raster, size, angle, t)
{
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    // the transform's turn and scale, then the sprite's turn: what drawImage would map the raster through
    const a = t.a*cos + t.c*sin;
    const b = t.b*cos + t.d*sin;
    const c = t.c*cos - t.a*sin;
    const d = t.d*cos - t.b*sin;
    let list = sprite_still_copies.get(raster);
    if (!list) {
        list = [];
        sprite_still_copies.set(raster, list);
    }
    for (let i = 0, end = list.length; i < end; ++i) {
        const v = list[i];
        if ((v.size === size) && (v.a === a) && (v.b === b) && (v.c === c) && (v.d === d)) {
            v.used = clock;
            return v;
        }
    }
    // even sides, a pixel clear of the drawing all round, so its centre is on a pixel corner
    const w = 2*Math.ceil(((Math.abs(a) + Math.abs(c))*size)/2) + 2;
    const h = 2*Math.ceil(((Math.abs(b) + Math.abs(d))*size)/2) + 2;
    if (w*h > sprite_still_budget/2) {
        return null;
    }
    const canvas = picture_canvas(w, h);
    const draw = canvas.getContext('2d');
    draw.setTransform(a, b, c, d, w/2, h/2);
    draw.drawImage(raster, -size/2, -size/2, size, size);
    const out = {canvas, size, a, b, c, d, used: clock};
    list.push(out);
    sprite_still_pixels += w*h;
    if (sprite_still_pixels > sprite_still_budget) {
        sprite_still_evict();
    }
    return out;
}

// The copies not drawn this frame, the oldest first, until three quarters of the budget are left
function sprite_still_evict()
{
    const all = [];
    for (const list of sprite_still_copies.values()) {
        all.push(...list);
    }
    all.sort((p, q) => p.used - q.used);
    for (const v of all) {
        if ((sprite_still_pixels <= sprite_still_budget*0.75) || (v.used === clock)) {
            break;
        }
        for (const [raster, list] of sprite_still_copies) {
            const i = list.indexOf(v);
            if (i >= 0) {
                list.splice(i, 1);
                if (!list.length) {
                    sprite_still_copies.delete(raster);
                }
                break;
            }
        }
        sprite_still_pixels -= v.canvas.width*v.canvas.height;
    }
}

// A ship's ghosts (the trail a moving ship leaves, render()): its sprite again at the turns of its last frames, ten or
// so a frame, each a turned and scaled copy; on a software canvas they were the dearest part of a calm frame (1.6 ms
// of 8.4 at 1536 × 794 and a pixel ratio of 2.5). A turn's copy is made once, as the screen shows it, in a canvas of a
// small pool that is used again (a turning ship makes a new copy a frame: no canvas is made or dropped for it), and
// copied to the nearest device pixel. False while the sprite is not ready, while the zoom moves and for a ship too
// big for the pool: the caller draws it as before.
const sprite_ghost_pool = [];
const sprite_ghost_pool_size = 24;
const sprite_ghost_side_max = 512;

pictures_keep(function () {
    for (const v of sprite_cache.values()) {
        v?.rasters.clear();
        v?.layers.clear();
        v?.stances.clear();
    }
    sprite_still_copies.clear();
    sprite_still_pixels = 0;
    sprite_ghost_pool.length = 0;
});

function sprite_draw_ghost(name, color, length, x, y, angle, alpha, stance = 'rest')
{
    const v = sprite(name);
    if (!v || v.spin || (zoom_target !== null)) {
        return false;
    }
    const size = (length*256)/sprite_span;
    const t = ctx.getTransform();
    const picture = sprite_hull_picture(name, color, sprite_raster_px(v, size, t), stance);
    const copy = picture ? sprite_ghost_copy(picture.raster, size*picture.span, angle, t) : null;
    if (!copy) {
        return false;
    }
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = alpha;
    ctx.drawImage(
        copy.canvas,
        (copy.canvas.width - copy.w)/2,
        (copy.canvas.height - copy.h)/2,
        copy.w,
        copy.h,
        Math.round(t.a*x + t.c*y + t.e) - copy.w/2,
        Math.round(t.b*x + t.d*y + t.f) - copy.h/2,
        copy.w,
        copy.h
    );
    ctx.restore();
    return true;
}

// The pool's copy of the raster at this size and turn under the transform t, made now if it is not there: in the
// canvas used longest ago, each a square that holds the sprite at any turn; w, h: the part the sprite takes at this one
function sprite_ghost_copy(raster, size, angle, t)
{
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const a = t.a*cos + t.c*sin;
    const b = t.b*cos + t.d*sin;
    const c = t.c*cos - t.a*sin;
    const d = t.d*cos - t.b*sin;
    let oldest = null;
    for (let i = 0, end = sprite_ghost_pool.length; i < end; ++i) {
        const v = sprite_ghost_pool[i];
        if ((v.raster === raster) && (v.size === size) && (v.a === a) && (v.b === b) && (v.c === c) && (v.d === d)) {
            v.used = clock;
            return v;
        }
        if (!oldest || (v.used < oldest.used)) {
            oldest = v;
        }
    }
    // even sides, a pixel clear of the drawing all round, so its centre is on a pixel corner
    const side = 2*Math.ceil((Math.sqrt(a*a + b*b) + Math.sqrt(c*c + d*d))*size/2) + 2;
    if (side > sprite_ghost_side_max) {
        return null;
    }
    let out = oldest;
    if (sprite_ghost_pool.length < sprite_ghost_pool_size) {
        out = {canvas: picture_canvas(side, side)};
        sprite_ghost_pool.push(out);
    }
    if ((out.canvas.width !== side) || (out.canvas.height !== side)) {
        out.canvas.width = side;
        out.canvas.height = side;
    }
    const draw = out.canvas.getContext('2d');
    draw.setTransform(1, 0, 0, 1, 0, 0);
    draw.clearRect(0, 0, side, side);
    draw.setTransform(a, b, c, d, side/2, side/2);
    draw.drawImage(raster, -size/2, -size/2, size, size);
    out.raster = raster;
    out.size = size;
    out.a = a;
    out.b = b;
    out.c = c;
    out.d = d;
    out.w = Math.min(side, 2*Math.ceil(((Math.abs(a) + Math.abs(c))*size)/2) + 2);
    out.h = Math.min(side, 2*Math.ceil(((Math.abs(b) + Math.abs(d))*size)/2) + 2);
    out.used = clock;
    return out;
}

// Flames along a sprite's anchors of one kind, on `draw` in the ship's frame (the caller has turned the context):
// each as long as its anchor times `power`, as wide as its nozzle
function sprite_flames(draw, flames, power, color, flicker = 0)
{
    for (const f of flames) {
        const length = Math.hypot(f.dx, f.dy);
        if ((length*power < 0.5) || (length === 0)) {
            continue;
        }
        const reach = length*power*(1 + flicker);
        draw.save();
        draw.translate(f.x, f.y);
        draw.rotate(Math.atan2(f.dy, f.dx));
        const g = draw.createLinearGradient(0, 0, reach, 0);
        g.addColorStop(0, '#f1faffee');
        g.addColorStop(0.25, color_with_alpha(color, 0.75));
        g.addColorStop(0.7, color_with_alpha(color, 0.25));
        g.addColorStop(1, color_with_alpha(color, 0));
        draw.fillStyle = g;
        const r = f.width/2;
        draw.beginPath();
        draw.moveTo(0, -r);
        draw.bezierCurveTo(reach*0.2, -r, reach*0.7, -r*0.35, reach, 0);
        draw.bezierCurveTo(reach*0.7, r*0.35, reach*0.2, r, 0, r);
        draw.closePath();
        draw.fill();
        draw.restore();
    }
}

// The current world's drawing of an object (worlds/haven/station), or null where the world has none yet, so the
// caller draws today's look
function world_art(name)
{
    const path = `worlds/${world_slug()}/${name}`;
    return sprite(path) ? path : null;
}

// A world's name as a file name, the current world's by default: haven, ion-reach
function world_slug(id = campaign.world)
{
    return worlds[id].name.toLowerCase().replace(/\s+/g, '-');
}

// The sprite of a player ship class, and its length: the size follows the class's radius
function ship_sprite(v)
{
    return {name: `ship-${v.id}`, length: sprite_sizes.ships[v.id] || v.radius*2.8};
}

// The sprite of a raider: its type, elite or not; the flagship of the world it serves
function enemy_sprite(enemy)
{
    if (enemy.type === 'boss') {
        const name = `flagship-${world_slug()}`;
        return {name: sprite(name) ? name : 'flagship', length: enemy.r*sprite_sizes.flagship};
    }
    // a raider of a world's task by the task's drawing of it (arcade_tasks)
    const own = enemy.task && arcade_task()?.art?.(enemy);
    if (own) {
        return own;
    }
    return {name: `enemy-${enemy.type}${enemy.elite ? '-elite' : ''}`, length: enemy.r*sprite_sizes.raider};
}

// The radius of the rings around your ship (shield, invincibility, pulse ready): clear of its hull
function ship_halo()
{
    return Math.max(26, ship_sprite(current_ship()).length*0.58);
}
