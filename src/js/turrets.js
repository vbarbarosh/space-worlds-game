// The hull steers gradually while independently traversing turrets handle aiming.
let touch_boost_hold = false;
// the pulse's button under a finger: a world of the arcade may do something else with it, for as long as it is held
// (a task's space)
let touch_pulse_hold = false;
function turn_toward(angle, target, limit)
{
    const delta = Math.atan2(Math.sin(target - angle), Math.cos(target - angle));
    return angle + clamp(delta, -limit, limit);
}

function update_ship_orientation(dt, target, dx, dy)
{
    let aim = Number.isFinite(player.turret_angle) ? player.turret_angle : player.angle;
    // aimed by your pointer, not by the guns: a shot then is yours to answer for (guards.js)
    player.aim_by_pointer = pointer.active && (time - pointer.last < 2) && !mouse_drive.active && !mouse_drive.following;
    if (player.aim_by_pointer) {
        aim = Math.atan2(pointer.y - player.y, pointer.x - player.x);
    }
    else if (target) {
        aim = Math.atan2(target.y - player.y, target.x - player.x);
    }
    else if (Math.hypot(dx, dy) > 0.1) {
        aim = Math.atan2(dy, dx);
    }
    player.turret_angle = turn_toward(Number.isFinite(player.turret_angle) ? player.turret_angle : player.angle, aim, (6 + upgrades.homing)*dt);
    update_engine_effects(dt);
}

function turret_mounts(ship = current_ship())
{
    // The turrets sit where the drawing marks them: its first two gun mounts, or its one mount twice
    const art = ship_sprite(ship);
    const points = (art && sprite(art.name) && sprite_anchors(art.name, art.length).points) || {};
    const marks = Object.keys(points).filter(v => v.startsWith('turret-')).sort().map(v => points[v]);
    if (marks.length) {
        return [marks[0], marks[1] || marks[0]].map(v => [v.x, v.y]);
    }
    return (ship.shape >= 4)
        ? [
            [3, -13],
            [3, 13],
        ]
        : (ship.shape === 3)
            ? [
                [-2, -11],
                [-2, 11],
            ]
            : [
                [-1, -7],
                [-1, 7],
            ];
}

// Each mount's own gun, drawn at its mount's size and showing its own firing; an empty arcade mount shows none
function render_ship_turrets(alpha = 1)
{
    const angle = player.turret_angle ?? player.angle;
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.angle);
    ctx.globalAlpha = alpha;
    const guns = mounted_weapons();
    const points = mount_points();
    for (let i = 0; i < points.length; ++i) {
        if (!guns[i]) {
            continue;
        }
        ctx.save();
        ctx.translate(points[i].x, points[i].y);
        ctx.rotate(angle - player.angle);
        const state = gun_state(i, guns[i]);
        turret_draw(ctx, guns[i], gun_boxes[points[i].size], state, time, state ? turret_state_loaded(state, player.gun_cd?.[i], time) : 1);
        ctx.restore();
    }
    ctx.restore();
}

// How each gun's parts move as it fires, in units of its drawing's 128 canvas and in seconds; the parts are the
// drawing's layers (sprite_part_names, js/sprites.js). kick: how far a barrel snaps back at its shot; back: by when it
// has eased forward, never more than 80% of the time to its own next shot, so it is in place by then. out: how far a
// barrel reaches out for as long as its gun fires. load: its barrels are missiles, each gone from its rail at its shot
// and the next pushed up from so far back as the gun reloads. heat: what a volley adds to the mount's heat, of what is
// left to 1; cool: the seconds a full heat takes to go. flash: the light at its muzzle, in parts of the drawing. push:
// how far, in game units, its shot shoves the ship's drawing back (turret_push). A gun with no line here stays still.
const turret_moves = {
    plasma: {kick: 20, back: 0.26, out: 0, load: 0, heat: 0.28, cool: 1.6, flash: 0.13, push: 0},
    scatter: {kick: 16, back: 0.36, out: 0, load: 0, heat: 0.6, cool: 1.6, flash: 0.14, push: 2},
    ion: {kick: 18, back: 0.24, out: 0, load: 0, heat: 0.4, cool: 1.6, flash: 0.14, push: 0},
    rail: {kick: 26, back: 0.5, out: 0, load: 0, heat: 0.75, cool: 1.8, flash: 0.17, push: 4},
    missile: {kick: 0, back: 0, out: 0, load: 34, heat: 0.5, cool: 2.4, flash: 0.11, push: 1},
    beam: {kick: 0, back: 0, out: 12, load: 0, heat: 0.25, cool: 1.2, flash: 0.08, push: 0},
};
const turret_still = {kick: 0, back: 0, out: 0, load: 0, heat: 0, cool: 1, flash: 0.12, push: 0};
// The side of a gun's drawing, in its own units
const turret_canvas = 128;
// How long a barrel takes to snap back (turret_kick)
const turret_snap = 0.03;
// A gun that has not fired for so long has stopped: what reached out goes back in as long as it took to come out
const turret_pause = 0.2;

// What a mount's gun shows of its firing, from nothing: its gun (another gun on the mount starts from nothing), when
// each muzzle last fired, when this burst began and when its last volley left, the heat as that volley left it, the
// reload it began, and how many volleys go by before the same barrel fires again.
// The times are the game's (`time`): it stands in a pause and in a hit stop and runs slow in slow motion, as the
// reload does; `clock` runs on through all three.
function turret_state(id)
{
    return {id, fired: [], since: -Infinity, last: -Infinity, heat: 0, reload: 0, turns: 1, shared: false};
}

// A volley left the gun: `count` shots from its muzzle marks in turn, the first from mark `first`. The barrels they
// left kick (a gun whose muzzles share one barrel kicks that one), and the heat rises.
function turret_state_fire(state, weapon, first, count, now)
{
    const v = sprite(`weapons/turret-${weapon.id}`);
    const muzzles = Math.max(1, v ? Object.keys(v.points).filter(vv => vv.startsWith('muzzle-')).length : 1);
    const barrels = Math.max(1, v ? v.parts.filter(vv => vv.name === 'barrel').length : 1);
    const heat = turret_state_heat(state, weapon, now);
    const shots = Math.min(count, muzzles);
    for (let i = 0; i < shots; ++i) {
        state.fired[(first + i) % muzzles] = now;
    }
    state.heat = heat + (turret_moves[weapon.id] || turret_still).heat*(1 - heat);
    if (!(now - state.last < turret_pause + state.reload)) {
        state.since = now;
    }
    state.last = now;
    state.reload = 0;
    state.shared = barrels < muzzles;
    state.turns = Math.max(1, Math.floor(barrels/shots));
}

// How far barrel `barrel` (from 0) is back from where it rests, in units of the drawing's canvas, a barrel that reaches
// out less than nothing: its gun's kick after its shot (turret_kick); a missile's way up its rail with the gun `loaded`
// so far
function turret_state_shift(state, weapon, barrel, now, loaded)
{
    const move = turret_moves[weapon.id] || turret_still;
    if (move.load) {
        return (state.fired[barrel] === state.last) ? move.load*(1 - loaded)*(1 - loaded) : 0;
    }
    if (move.out) {
        const fires = clamp((now - state.since)/turret_pause, 0, 1);
        const stops = clamp((now - state.last - state.reload)/turret_pause, 0, 1);
        return -move.out*fires*(1 - stops);
    }
    const back = (state.reload > 0) ? Math.min(move.back, state.reload*state.turns*0.8) : move.back;
    return move.kick*turret_kick(now - (state.shared ? state.last : state.fired[barrel]), back);
}

// A kick, `t` seconds after its shot, 0 to 1: at the shot itself nothing has moved yet, so the flash and the shot stand
// at the end of a whole barrel; then all the way back within two frames, and eased forward by `back` seconds
function turret_kick(t, back)
{
    if (!(t > 0) || (t >= back)) {
        return 0;
    }
    const snap = Math.min(turret_snap, back*0.3);
    if (t < snap) {
        return t/snap;
    }
    const left = (back - t)/(back - snap);
    return left*left;
}

// How far your guns' last shots shove the ship's drawing, in the world: back from each shot, gone in a fifth of a
// second. Only the drawing: where you are, and what hits you, does not move
function turret_push(now)
{
    const out = {x: 0, y: 0};
    const angle = player.turret_angle ?? player.angle;
    for (const v of player.gun_states || []) {
        const push = v ? (turret_moves[v.id] || turret_still).push*turret_kick(now - v.last, 0.2) : 0;
        out.x -= Math.cos(angle)*push;
        out.y -= Math.sin(angle)*push;
    }
    return out;
}

// The mount's heat, 0 to 1: what the last volley left, less what has cooled since
function turret_state_heat(state, weapon, now)
{
    const t = now - state.last;
    return (t >= 0) ? Math.max(0, state.heat - t/(turret_moves[weapon.id] || turret_still).cool) : 0;
}

// How far the gun is through its reload, 0 at its shot to 1 when ready, by what is left of its cooldown `cd`. The
// reload a shot began is the longest cooldown seen since it: a world's rule shortens it after the shot is fired
// (fire, js/flight.js). Once that reload is over the gun is loaded, whatever the cooldown says: an overheated reactor
// holds the guns and sets it again at every try.
function turret_state_loaded(state, cd, now)
{
    if (!(cd > 0) || ((state.reload > 0) && (now - state.last >= state.reload))) {
        return 1;
    }
    state.reload = Math.max(state.reload, cd);
    return 1 - cd/state.reload;
}

// One turret at the origin of `draw`, barrel along +x: the weapon's drawing, `box` game units across, in the weapon's
// colour, faded as `draw` is. With `state` (turret_state) it shows its firing as it is `now`: each barrel where its
// shot or the reload has it (turret_state_shift), the lights lit as far as the gun is `loaded` (0 to 1), the glow of
// its heat, and the flash at each muzzle that has just fired. Without one, and with everything back in its place, the
// drawing at rest: one image, and its glow while it cools. With Effects off the parts move and the muzzle flashes all
// the same; there is no glow, and a light is lit or not. The plain turret while the drawing loads, and false then: a
// caller that draws once draws again later.
function turret_draw(draw, weapon, box, state = null, now = 0, loaded = 1)
{
    const name = `weapons/turret-${weapon.id}`;
    const v = sprite(name);
    const px = v ? sprite_raster_px(v, box, draw.getTransform()) : 0;
    const rest = v ? sprite_raster(name, weapon.color, px) : null;
    // asked for at rest too, so the layers are there by the first shot
    const layers = v ? sprite_layers(name, weapon.color, px) : null;
    if (!rest) {
        turret_draw_plain(draw, weapon.color, box, state ? (turret_state_shift(state, weapon, 0, now, loaded)*box)/turret_canvas : 0);
        return !v;
    }
    const heat = (state && full_fx) ? turret_state_heat(state, weapon, now) : 0;
    const moves = !!state && !!layers && ((loaded < 1) || layers.parts.some(vv => (vv.name === 'barrel') && turret_state_shift(state, weapon, vv.n - 1, now, loaded)));
    if (!moves) {
        sprite_fill_draw(draw, rest, box, v.fills.rest);
    }
    const alpha = draw.globalAlpha;
    let body = !moves;
    for (let i = 0, end = (moves || (heat > 0.02)) ? (layers?.parts.length || 0) : 0; i < end; ++i) {
        const part = layers.parts[i];
        const shift = part.n && (part.name !== 'charge') ? (turret_state_shift(state, weapon, part.n - 1, now, loaded)*box)/turret_canvas : 0;
        if (!part.under && !body) {
            sprite_fill_draw(draw, layers.body, box, v.fills.body);
            body = true;
        }
        if ((part.name === 'heat') && (heat > 0.02)) {
            // light, added over the gun; a numbered glow is its barrel's end and moves with it
            draw.globalCompositeOperation = 'lighter';
            draw.globalAlpha = alpha*heat;
            sprite_fill_draw(draw, part.raster, box, v.fills[part.id], shift);
            draw.globalCompositeOperation = 'source-over';
        }
        else if (moves && (part.name === 'barrel')) {
            // a missile comes up from under the housing: faint until most of it is there
            const missile = (turret_moves[weapon.id] || turret_still).load && (state.fired[part.n - 1] === state.last);
            const there = missile ? clamp(loaded*3 - 0.5, 0, 1) : 1;
            if (there) {
                draw.globalAlpha = alpha*(full_fx ? there : 1);
                sprite_fill_draw(draw, part.raster, box, v.fills[part.id], shift);
            }
        }
        else if (moves && (part.name === 'charge')) {
            // the lights fill from the first as the gun reloads: light n of N comes on past (n - 1)/N, full at n/N
            const lit = loaded*layers.charges - Math.max(0, part.n - 1);
            if ((lit >= 1) || (full_fx && (lit > 0.05))) {
                draw.globalAlpha = alpha*Math.min(1, lit);
                sprite_fill_draw(draw, part.raster, box, v.fills[part.id]);
            }
        }
        draw.globalAlpha = alpha;
    }
    if (!body) {
        sprite_fill_draw(draw, layers.body, box, v.fills.body);
    }
    if (state) {
        turret_flashes_draw(draw, weapon, box, state, now);
    }
    return true;
}

// The flash at each muzzle of a gun that has just fired, on the end of its barrel: it stays on the gun, so a fast ship
// does not leave it behind. Muzzles side by side in one block throw theirs apart, as its shots fly.
function turret_flashes_draw(draw, weapon, box, state, now)
{
    const {points} = sprite(`weapons/turret-${weapon.id}`);
    const move = turret_moves[weapon.id] || turret_still;
    for (let i = 0, end = state.fired.length; i < end; ++i) {
        const p = (now - state.fired[i])/explosion_durations.flash;
        const mark = points[`muzzle-${i + 1}`];
        if (mark && (p >= 0) && (p < 1)) {
            // on the end of its barrel, which kicks back under it or reaches out; a missile has left its rail
            const shift = move.load ? 0 : (turret_state_shift(state, weapon, i, now, 1)*box)/turret_canvas;
            muzzle_flash_draw(draw, mark.x*box - shift, mark.y*box, state.shared ? mark.y*2.4 : 0, box*move.flash, weapon.flash_color || weapon.color, p);
        }
    }
}

// The turret painted with no drawing, its barrel pulled back by `recoil` game units
function turret_draw_plain(draw, color, box, recoil)
{
    const far = box*0.4;
    draw.fillStyle = '#07101b';
    draw.strokeStyle = '#b7ced9';
    draw.lineWidth = 1;
    draw.beginPath();
    draw.arc(0, 0, box*0.14, 0, Math.PI*2);
    draw.fill();
    draw.stroke();
    draw.fillStyle = '#8396a7';
    draw.fillRect(0, -2, far - recoil, 4);
    draw.strokeRect(0, -2, far - recoil, 4);
    draw.fillStyle = color;
    draw.fillRect(far - 2 - recoil, -1.3, 3, 2.6);
}

// The minimap's corner button hides it and brings it back (minimap_on, in globals), and the choice is kept
try {
    minimap_on = localStorage.getItem('pulse_drift_minimap') !== 'off';
}
catch {
}

// The minimap's box is in the HUD, placed by CSS; it shows while flying (unless hidden) and the canvas draws the map
// inside it
function sync_minimap_button()
{
    const button = document.getElementById('minimap_button');
    if (!button) {
        return;
    }
    const flying = !!player && ['playing', 'paused'].includes(state);
    button.classList.toggle('hidden', !flying || !minimap_on);
    const toggle = document.getElementById('minimap_toggle');
    toggle.classList.toggle('hidden', !flying);
    toggle.classList.toggle('is-off', !minimap_on);
    toggle.setAttribute('aria-pressed', String(minimap_on));
    toggle.title = minimap_on ? 'Hide the minimap' : 'Show the minimap';
}

function minimap_toggle()
{
    minimap_on = !minimap_on;
    try {
        localStorage.setItem('pulse_drift_minimap', minimap_on ? 'on' : 'off');
    }
    catch {
    }
    sync_minimap_button();
}

function open_local_world_map()
{
    if (!['playing', 'paused', 'navigation'].includes(state)) {
        return;
    }
    nav_tab = 'local';
    local_map_mode = 'whole';
    if (state === 'navigation') {
        render_navigation();
    }
    else {
        toggle_navigation();
    }
    const body = document.querySelector('.nav-body');
    body.scrollTop = 0;
    document.getElementById('local_navigation_canvas')?.focus();
    sync_minimap_button();
}
document.getElementById('minimap_button').addEventListener('click', open_local_world_map);
document.getElementById('minimap_toggle').addEventListener('click', minimap_toggle);
sync_minimap_button();
