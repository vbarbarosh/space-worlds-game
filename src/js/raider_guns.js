// The raiders' guns. A raider that fires has a gun you can see: it points where the raider fires, its barrel kicks at the
// shot with the flash on its end, and the shot leaves from there, as with your own guns (js/turrets.js).
//   - A gunner's two cannons and a sniper's long barrel are parts of their hulls' drawings (gun-1, gun-2), so the hull
//     itself turns to the aim round a shot. A gunner's cannons fire in turn.
//   - Any other raider carries its world's gun, the one you can mount yourself (weapons/turret-<id>), in its own colour,
//     on the mark `turret-1` of its drawing; the mark's radius is that of the gun's housing.
// A flagship, a raider of a world's task and a flagship's nest have guns of their own, drawn by their own code. Nothing
// here changes what a shot does or when it is fired; a gun's state is only what is drawn.

// How fast a gun, or a gunner's hull, turns to its aim, in radians a second
const raider_gun_turn = 9;
// A gunner turns to its aim so many seconds before its shot, and stays on it so long after
const raider_gunner_early = 0.45;
const raider_gunner_late = 0.3;
// A barrel does not stand on the middle of its hull, which the aim is taken from: the shots cross on the aim this far
// ahead, so they come as near to you as ones from the middle
const raider_gun_cross = 420;
// The gun's drawing across, in radii of the mark it stands on: its housing is 40 of its 128 canvas (docs/designer/guns.md)
const raider_gun_box = 6.4;
// How the barrels in a hull's own drawing move, in units of its 256 canvas and in seconds, by the raider's type: `kick`
// and `back` as in turret_moves, `flash` the light at the muzzle in parts of the drawing, `cool` the seconds the muzzle
// glows after a shot
const raider_barrels = {
    shooter: {kick: 26, back: 0.34, flash: 0.075, cool: 0.7},
    sniper: {kick: 44, back: 0.6, flash: 0.11, cool: 1.4},
};

// A raider's gun as it is drawn, made when it is first asked for and again when the raider's weapon or size is another;
// null for a raider with none
function raider_gun(enemy)
{
    const found = enemy.gun;
    if (found && (found.weapon.id === enemy.weapon) && (found.r === enemy.r) && (found.elite === enemy.elite) && (found.color === enemy.color)) {
        return found;
    }
    enemy.gun = raider_gun_new(enemy);
    return enemy.gun;
}

function raider_gun_new(enemy)
{
    const art = raider_gun_carried(enemy) ? enemy_sprite(enemy) : null;
    const points = art && sprite(art.name) ? sprite_anchors(art.name, art.length).points : null;
    if (!points) {
        return null;
    }
    // the flash is red as the shot is, the gun in the raider's own colour
    const weapon = {id: enemy.weapon, color: enemy.color || pink, flash_color: hostile_shot_color(enemy.color || pink)};
    // `fired` counts its shots, `first` is the muzzle that took the first of its last volley, `last` when that was
    const kept = {weapon, r: enemy.r, elite: enemy.elite, color: enemy.color, a: enemy.angle, fired: 0, first: 0, last: -Infinity};
    const barrels = raider_barrels[enemy.type];
    if (barrels) {
        const muzzles = Object.keys(points).filter(v => v.startsWith('muzzle-')).sort().map(v => points[v]);
        return muzzles.length ? {...kept, hull: true, size: (art.length*256)/sprite_span, muzzles, shots: muzzles.map(() => -Infinity)} : null;
    }
    const mark = points['turret-1'];
    const box = mark ? mark.r*raider_gun_box : 0;
    const muzzles = mark ? gun_muzzles(weapon, box) : null;
    return muzzles ? {...kept, hull: false, x: mark.x, y: mark.y, box, muzzles, state: turret_state(weapon.id)} : null;
}

// Whether a raider fires a gun that is drawn here. A shard rams; a carrier, a mine-layer and a drone have a job for a
// weapon and never fire (raider_kind_spawn), and a sniper's job is its gun; the CHILL arcade's raiders hold no plasma
// cannon (guide_base_update_frontier).
function raider_gun_carried(enemy)
{
    if (enemy.task || enemy.duel_owner || (enemy.type === 'boss') || (enemy.type === 'shard') || !enemy.weapon) {
        return false;
    }
    if (enemy.type === 'sniper') {
        return true;
    }
    return !enemy.unarmed && ((enemy.type === 'shooter') || ((enemy.gun_cd !== Infinity) && raider_weapon_armed(enemy)));
}

// Whether the mode lets a raider fire its gun: the CHILL arcade's plasma raiders are left unarmed, as the arcade was
// before its modes
function raider_weapon_armed(enemy)
{
    return (enemy.weapon !== 'plasma') || !arcade.active || arcade_mode().armed;
}

// Every raider's gun turns to its aim, a gunner's and a sniper's with its whole hull; held by stasis it turns as slowly as
// the raider flies
function raider_guns_update(dt)
{
    for (let i = 0, end = enemies.length; i < end; ++i) {
        const v = enemies[i];
        const gun = (v.hp > 0) ? raider_gun(v) : null;
        if (gun) {
            gun.a = turn_toward(gun.a, gun.hull ? raider_hull_way(v, gun) : raider_gun_aim(v), raider_gun_turn*dt*stasis_scale(v));
        }
    }
}

// The way the hull of a raider with barrels of its own is turned: along its flight, and round a shot to its aim. A
// sniper's job turns it to its aim as it charges, and after its slug it stays on it for a moment too.
function raider_hull_way(enemy, gun)
{
    if (time - gun.last < raider_gunner_late) {
        return gun.a;
    }
    const soon = (enemy.type === 'shooter') && (enemy.fire_cd < raider_gunner_early) && !enemy.race_leave;
    return soon ? raider_gun_aim(enemy) : enemy.angle;
}

// Where a raider's gun points: at whom it would fire now, as its fire leads (update, guide_base_update_frontier)
function raider_gun_aim(enemy)
{
    if (enemy.type === 'shooter') {
        return raider_gunner_aim(enemy, enemy.goes_for || player);
    }
    return raider_aim(enemy, (enemy.robot_raider && survey_robot) || guard_prey_now(enemy) || player);
}

// Where a gunner fires: you, a race's rivals and the guards move fast, so the shot leads them
function raider_gunner_aim(enemy, target)
{
    if ((target === player) || target.rival || target.guard_ship) {
        return raider_aim(enemy, target, raider_gunner_speed());
    }
    return Math.atan2(target.y - enemy.y, target.x - enemy.x);
}

// A gunner's shots, before raider_shot_speed
function raider_gunner_speed()
{
    return 180 + threat_wave()*4;
}

// A raider fires `count` shots along `angle`: its gun points there now and its next barrel takes them, and what is drawn of
// it goes by that from here on. Gives the gun; null for a raider with none, and for a shot that is not its gun's (one of
// a ring, one from a point of a hull: boss_shot), which leaves the rim of the hull.
function raider_gun_fire(enemy, angle, count, pattern)
{
    const {gun} = enemy;
    if (!gun || pattern || (gun.weapon.id !== enemy.weapon) || (gun.r !== enemy.r)) {
        return null;
    }
    // a cannon of a gunner takes the whole volley; a gun with a bore a pellet, one from each
    gun.first = gun.fired;
    gun.fired += gun.hull ? 1 : count;
    gun.a = angle;
    gun.last = time;
    if (gun.hull) {
        gun.shots[gun.first % gun.shots.length] = time;
    }
    else {
        turret_state_fire(gun.state, gun.weapon, gun.first, count, time);
    }
    return gun;
}

// The end of the barrel that shot `i` of the volley a raider has just fired leaves
function raider_gun_muzzle(enemy, gun, i)
{
    return raider_gun_point(enemy, gun, gun.muzzles[(gun.first + (gun.hull ? 0 : i)) % gun.muzzles.length]);
}

// A shot aimed along `angle` out of a barrel that ends at (x, y): it is seen from there on, and starts at from_x, from_y,
// back along its way to the hull's rim when the barrel reaches past it, so what stands against the barrel is hit. Its own
// `angle` leads it over to the aim (raider_gun_cross).
function raider_shot_start(enemy, {x, y}, angle)
{
    const way = Math.atan2(enemy.y + Math.sin(angle)*raider_gun_cross - y, enemy.x + Math.cos(angle)*raider_gun_cross - x);
    // back from the barrel's end to where its way leaves the hull's circle, or comes nearest to the middle of it
    const dx = x - enemy.x;
    const dy = y - enemy.y;
    const ahead = dx*Math.cos(way) + dy*Math.sin(way);
    const outside = dx*dx + dy*dy - enemy.r*enemy.r;
    const back = (outside > 0) ? ahead - Math.sqrt(Math.max(0, ahead*ahead - outside)) : 0;
    return {x, y, from_x: x - Math.cos(way)*back, from_y: y - Math.sin(way)*back, angle: way};
}

// A point of a raider's gun in the world, as the gun is turned: `m` is where it stands from the gun's pivot
function raider_gun_point(enemy, gun, m)
{
    const turn = raider_draw_angle(enemy);
    const pivot_x = gun.hull ? enemy.x : enemy.x + Math.cos(turn)*gun.x - Math.sin(turn)*gun.y;
    const pivot_y = gun.hull ? enemy.y : enemy.y + Math.sin(turn)*gun.x + Math.cos(turn)*gun.y;
    return {
        x: pivot_x + Math.cos(gun.a)*m.x - Math.sin(gun.a)*m.y,
        y: pivot_y + Math.sin(gun.a)*m.x + Math.cos(gun.a)*m.y,
    };
}

// How far barrel `i` of a hull's own drawing is back after its shot, in game units
function raider_barrel_back(enemy, i)
{
    const {gun} = enemy;
    const {kick, back} = raider_barrels[enemy.type];
    return (kick*turret_kick(time - gun.shots[i], back)*gun.size)/256;
}

// The same for each of its barrels, as the pose of its hull (sprite_pose_draw); null while all are at rest, and for a
// raider with no such barrels
function raider_barrels_back(enemy)
{
    const {gun} = enemy;
    if (!gun?.hull || (time - gun.last >= raider_barrels[enemy.type].back)) {
        return null;
    }
    return {guns: gun.shots.map((_, i) => raider_barrel_back(enemy, i))};
}

// A raider's gun over its hull: the turret with all it shows of its firing (turret_draw); of the barrels that are parts
// of the hull, already drawn with it, the glow of a hot muzzle and the flash of a shot
function raider_gun_draw(enemy)
{
    const {gun} = enemy;
    if (!gun) {
        return;
    }
    ctx.save();
    ctx.translate(enemy.x, enemy.y);
    ctx.rotate(raider_draw_angle(enemy));
    if (gun.hull) {
        raider_muzzles_draw(enemy);
    }
    else {
        ctx.translate(gun.x, gun.y);
        ctx.rotate(gun.a - raider_draw_angle(enemy));
        turret_draw(ctx, gun.weapon, gun.box, gun.state, time, turret_state_loaded(gun.state, enemy.gun_cd, time));
    }
    ctx.restore();
}

function raider_muzzles_draw(enemy)
{
    const {gun} = enemy;
    const {flash, cool} = raider_barrels[enemy.type];
    for (let i = 0, end = gun.shots.length; i < end; ++i) {
        const t = time - gun.shots[i];
        if (t >= cool) {
            continue;
        }
        const x = gun.muzzles[i].x - raider_barrel_back(enemy, i);
        const {y} = gun.muzzles[i];
        if (full_fx) {
            const r = gun.size*0.05;
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = 1 - t/cool;
            ctx.drawImage(shot_glow('#ff9a4a'), x - r, y - r, r*2, r*2);
            ctx.globalCompositeOperation = 'source-over';
            ctx.globalAlpha = 1;
        }
        const p = t/explosion_durations.flash;
        if ((p >= 0) && (p < 1)) {
            muzzle_flash_draw(ctx, x, y, 0, gun.size*flash, gun.weapon.flash_color, p);
        }
    }
}
