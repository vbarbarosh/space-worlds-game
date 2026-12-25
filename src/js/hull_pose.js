// The moving parts of a hull in flight. A hull is a blade: its shells shut at turbo and open in a fight, the one on the
// inside swings out in a turn and both throw their tails out as the ship slows; the nozzles swing to throw the tail
// round, the vents and the core light up. The drawing says what each part does (docs/designer/hulls.md); here is how
// far a ship is in each state of a flight, its pose, for your ship and for a race's rivals. All of it is only seen: how
// a ship flies and where it is hit stay the same.

// How fast a ship gets into a state and out of it, in parts of what is left a second: the shells are shut within a
// quarter of a second of the turbo and back in half a second; a fight opens them as fast and lets them go slowly
const hull_pose_rates = {
    turbo: {in: 9, out: 5},
    left: {in: 12, out: 8},
    right: {in: 12, out: 8},
    brake: {in: 14, out: 6},
    thrust: {in: 10, out: 7},
    fight: {in: 9, out: 3},
};
// A ship is in a fight for so long after a shot of its own
const hull_pose_fight = 1.5;
// the turn that swings the inner shell all the way out, in radians a second, and the speed at which a ship let run on
// brakes with its hull as far as it does with no key (hull_pose_drag)
const hull_pose_turn = 2.4;
const hull_pose_drag = 0.7;
const hull_pose_drag_speed = 260;
// the drill's turns a second: as the ship flies, and for a moment after a shot of yours broke ore
const hull_drill_slow = 0.7;
const hull_drill_fast = 4;
const hull_drill_time = 0.6;
// A lamp flashes twice in a row, red and green together, the others half a period later
const hull_lamp_every = 1.6;
const hull_lamp_flash = 0.08;
const hull_lamp_gap = 0.2;
const hull_lamp_colors = {red: '#ff4a3d', green: '#3fe37a', cyan: '#52d9ff'};

let player_pose = hull_pose_new();
let player_drill_time = 0;

// A hull at rest: `drill` is how far through a turn the drill is, `load` how full the hold is, `guns` how far back the
// barrels built into the hull are, in game units (js/raider_guns.js), `angle` the way the ship pointed a moment ago
function hull_pose_new()
{
    return {turbo: 0, left: 0, right: 0, brake: 0, thrust: 0, fight: 0, drill: 0, load: 1, guns: null, angle: null};
}

// A pose a moment on, toward what the ship does now: turbo, brake, thrust and fight are 0 to 1. Its turn is told by its
// angle, so the hull of a ship that a track or an autopilot turns opens as that of one steered by hand.
function hull_pose_follow(pose, {angle, turbo, brake, thrust, fight = 0}, dt)
{
    const turned = (pose.angle === null) ? 0 : Math.atan2(Math.sin(angle - pose.angle), Math.cos(angle - pose.angle));
    const k = clamp(turned/Math.max(0.001, dt)/hull_pose_turn, -1, 1);
    pose.angle = angle;
    const goal = {turbo, left: Math.max(0, -k), right: Math.max(0, k), brake, thrust, fight};
    for (const state of sprite_part_states) {
        const rate = hull_pose_rates[state];
        const left = goal[state] - pose[state];
        pose[state] += left*(1 - Math.exp(-dt*((left > 0) ? rate.in : rate.out)));
    }
}

// Your ship's pose, once a frame of the flight (update_engine_effects)
function player_pose_update(dt)
{
    const turbo = player.turbo_active ? 1 : 0;
    const thrust = turbo || player.engine_thrust || 0;
    const speed = Math.hypot(player.vx, player.vy);
    const held = keys.has('KeyB') || (player.brake_time > 0);
    const drag = (thrust < 0.05) ? hull_pose_drag*clamp(speed/hull_pose_drag_speed, 0, 1) : 0;
    // at turbo a hull is as narrow as it goes, whatever it shoots at
    const fight = (!turbo && player.gun_states?.some(v => time - v?.last < hull_pose_fight)) ? 1 : 0;
    hull_pose_follow(player_pose, {angle: player.angle, turbo, brake: (held && (speed > 8)) ? 1 : drag, thrust, fight}, dt);
    player_drill_time = Math.max(0, player_drill_time - dt);
    player_pose.drill = (player_pose.drill + dt*((player_drill_time > 0) ? hull_drill_fast : hull_drill_slow*thrust)) % 1;
    // the arcade has no hold: the miner is drawn full there, as it always was
    player_pose.load = arcade.active ? 1 : clamp(cargo_count()/Math.max(1, cargo_capacity()), 0, 1);
}

// The stance your ship is nearest to: turbo, fight or rest, for who draws its hull as one picture (sprite_hull_picture)
function player_pose_stance()
{
    return Object.keys(sprite_stances).find(v => player_pose[v] > 0.5) || 'rest';
}

// The lamps of a ship's drawing `length` long at x, y as they flash: a light over each, on the part it sits on; none with
// Effects off, where the lamps are only what the drawing shows
function hull_lamps_draw(name, length, x, y, angle, pose, alpha = 1)
{
    const v = sprite(name);
    if (!full_fx || !v?.lamps.length) {
        return;
    }
    const size = (length*256)/sprite_span;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.globalCompositeOperation = 'lighter';
    for (const lamp of v.lamps) {
        const at = (clock + ((lamp.color === 'cyan') ? hull_lamp_every/2 : 0)) % hull_lamp_every;
        const lit = 1 - (at % hull_lamp_gap)/hull_lamp_flash;
        if ((at >= hull_lamp_gap*2) || (lit <= 0)) {
            continue;
        }
        const p = sprite_mark_place(v, lamp, pose);
        const r = lamp.r*size*5;
        ctx.globalAlpha = alpha*lit;
        ctx.drawImage(shot_glow(hull_lamp_colors[lamp.color]), p.x*size - r, p.y*size - r, r*2, r*2);
    }
    ctx.restore();
}
