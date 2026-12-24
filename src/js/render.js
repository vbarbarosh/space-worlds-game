function base_damage_ore(v, amount)
{
    if (v.hp <= 0) {
        return;
    }
    v.hp -= amount;
    v.flash = 0.1;
    if (v.hp > 0) {
        return;
    }
    burst(v.x, v.y, gold, 25, 150);
    ring(v.x, v.y, gold, v.r*2, 0.4);
    explode(v.x, v.y, v.r*1.5, '#c9924e');
    ore_pieces(v);
    // in the arcade it blows up: its blast breaks the rocks packed close round it (rocks.js)
    rock_blow(v);
    sfx('mine', 1, v);
    const drops = (arcade.active && !arcade_scroll_on()) ? arcade_free_rock_drops : 3;
    for (let i = 0; i < drops; ++i) {
        drop_pickup(v.x + rand(-25, 25), v.y + rand(-25, 25), 'artifact', 4 + Math.floor(wave/5));
    }
    if (Math.random() < 0.13) {
        drop_pickup(v.x, v.y, 'energy');
    }
}

function base_render_navigation_objects()
{
    // a field shows what it still holds, and disappears once mined out
    for (const mining_field of mining_fields) {
        if (!in_view(mining_field, mining_field.r + 80) || !ore_nodes.some(v => (v.hp > 0) && (v.field === mining_field.id))) {
            continue;
        }
        ctx.save();
        ctx.strokeStyle = '#ffd16e24';
        ctx.setLineDash([4, 16]);
        ctx.beginPath();
        ctx.arc(mining_field.x, mining_field.y, mining_field.r, 0, Math.PI*2);
        ctx.stroke();
        ctx.setLineDash([]);
        if (!arcade.active) {
            world_label(mining_field.x, mining_field.y - mining_field.r - 44, `MINING FIELD ${mining_field.id + 1}`, field_reserves_text(mining_field), gold);
        }
        ctx.restore();
    }
    render_cliff_zones();
    for (const ore_node of ore_nodes) {
        render_world_ore(ore_node);
    }
    render_hull_breaks(true);
    render_cliffs();
    render_ore_scanner();
    for (const portal of portals) {
        if (!in_view(portal, 120)) {
            continue;
        }
        render_gate_shell(portal, false);
        ctx.save();
        ctx.translate(portal.x, portal.y);
        ctx.shadowColor = portal.color;
        ctx.shadowBlur = full_fx ? 18 : 0;
        ctx.strokeStyle = portal.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, portal.r, clock, clock + Math.PI*1.65);
        ctx.stroke();
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(0, 0, portal.r + 15, -clock, -clock + Math.PI*1.6);
        ctx.stroke();
        const g = ctx.createRadialGradient(0, 0, 2, 0, 0, portal.r);
        g.addColorStop(0, `${portal.color}88`);
        g.addColorStop(1, `${portal.color}04`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, portal.r, 0, Math.PI*2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.font = 'bold 14px ui-monospace,monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = portal.color;
        ctx.fillText(portal.label, 0, 5);
        world_label(0, portal.r + 22, `JUMP GATE ${portal.label}`, 'Fly through', portal.color);
        ctx.restore();
    }
    for (const black_hole of black_holes) {
        if (!in_view(black_hole, black_hole.radius)) {
            continue;
        }
        render_singularity_surface(black_hole);
    }
}

function in_view(v, padding = 150)
{
    return (v.x > camera.x - padding) && (v.x < camera.x + W/zoom + padding) && (v.y > camera.y - padding) && (v.y < camera.y + H/zoom + padding);
}

function visual_base_render_map()
{
    ctx.save();
    ctx.strokeStyle = '#6cf8ec55';
    ctx.lineWidth = 3;
    ctx.strokeRect(12, 12, world.w - 24, world.h - 24);
    for (const v of scenery) {
        if (!in_view(v, v.r)) {
            continue;
        }
        ctx.globalAlpha = 0.27;
        const color = (v.type === 0) ? '#6cf8ec' : (v.type === 1) ? '#8d9cff' : '#758ba1';
        if (v.type === 0) {
            polygon(v.x, v.y, v.r, 6, v.angle, color, '#0a152100');
            polygon(v.x, v.y, v.r*0.75, 6, v.angle, color, '#0a152100');
            ctx.font = '9px ui-monospace,monospace';
            ctx.fillStyle = color;
            ctx.textAlign = 'center';
            ctx.fillText(`RELAY / ${Math.floor(v.x/100)}-${Math.floor(v.y/100)}`, v.x, v.y);
        }
        else if (v.type === 1) {
            ctx.strokeStyle = color;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(v.x, v.y, v.r, 0, Math.PI*2);
            ctx.arc(v.x, v.y, v.r*0.8, 0, Math.PI*2);
            ctx.stroke();
        }
        else {
            polygon(v.x, v.y, v.r*0.4, 5, v.angle, color, '#122235');
        }
    }
    ctx.globalAlpha = 0.2;
    ctx.fillStyle = cyan;
    ctx.font = '10px ui-monospace,monospace';
    ctx.textAlign = 'left';
    for (let x = Math.floor(camera.x/800)*800; x < camera.x + W/zoom + 800; x += 800) {
        for (let y = Math.floor(camera.y/800)*800; y < camera.y + H/zoom + 800; y += 800) {
            ctx.fillText(`GRID ${Math.floor(x/800)} : ${Math.floor(y/800)}`, x + 16, y + 22);
        }
    }
    ctx.restore();
}

function base_render_screen_controls()
{
    ctx.save();
    if (mouse_drive.active) {
        const x = (mouse_drive.x - camera.x)*zoom;
        const y = (mouse_drive.y - camera.y)*zoom;
        ctx.strokeStyle = '#6cf8ec88';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.moveTo((player.x - camera.x)*zoom, (player.y - camera.y)*zoom);
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(x, y, 12, 0, Math.PI*2);
        ctx.stroke();
    }
    if (joystick.active) {
        ctx.strokeStyle = '#6cf8ec44';
        ctx.fillStyle = '#6cf8ec11';
        ctx.beginPath();
        ctx.arc(joystick.x, joystick.y, 55, 0, Math.PI*2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#6cf8ec66';
        ctx.beginPath();
        ctx.arc(joystick.x + joystick.dx*35, joystick.y + joystick.dy*35, 18, 0, Math.PI*2);
        ctx.fill();
    }
    if (player && (state === 'playing')) {
        for (const enemy of enemies) {
            // the radar marks what it sees (render_radar); the last raiders only where no more are on their way
            if (enemy.task?.quiet || in_view(enemy, 0) || radar_sees(enemy) || !((enemy.type === 'boss') || (!arcade_more_coming() && (enemies.length < 7)))) {
                continue;
            }
            // on the window's edge toward the raider, clear of the HUD (screen px, back in the scene's units)
            const m = hud_edge_marker({x: ox + (enemy.x - camera.x)*zoom*scale, y: oy + (enemy.y - camera.y)*zoom*scale}, 18);
            ctx.save();
            ctx.translate((m.x - ox)/scale, (m.y - oy)/scale);
            ctx.rotate(m.angle);
            ctx.fillStyle = (enemy.type === 'boss') ? pink : gold;
            ctx.beginPath();
            ctx.moveTo(9, 0);
            ctx.lineTo(-5, -5);
            ctx.lineTo(-5, 5);
            ctx.fill();
            ctx.restore();
        }
    }
    if (stasis_time > 0) {
        ctx.fillStyle = '#8d9cff0a';
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = '#8d9cff88';
        ctx.lineWidth = 2;
        ctx.strokeRect(12, 12, W - 24, H - 24);
    }
    ctx.restore();
    render_minimap();
    render_radar();
    boss_duel_marker();
    render_arcade_jammer_marker();
    arcade_task_draw('marks');
}

function render()
{
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (ox || oy) {
        ctx.fillStyle = '#080b17';
        ctx.fillRect(0, 0, width, height);
    }
    ctx.translate(ox, oy);
    ctx.scale(scale, scale);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.clip();
    if (full_fx && (shake > 0)) {
        ctx.translate(rand(-shake, shake)*0.4, rand(-shake, shake)*0.4);
    }
    // (a task's ground that covers the view leaves nothing of the sky)
    if (!arcade_task()?.covers || (state === 'menu')) {
        draw_background();
    }
    if (state === 'menu') {
        ctx.globalAlpha = 0.25;
        for (let i = 0; i < 5; ++i) {
            const x = W*0.76 + Math.cos(clock*0.15 + i*1.256)*W*0.18;
            const y = H*0.5 + Math.sin(clock*0.15 + i*1.256)*H*0.32;
            polygon(x, y, 12, 4, clock*0.4, pink);
        }
        ctx.globalAlpha = 1;
        ctx.restore();
        return;
    }
    ctx.save();
    ctx.scale(zoom, zoom);
    ctx.translate(-camera.x, -camera.y);
    render_map();
    arcade_task_draw('ground');
    render_navigation_objects();
    race_rail_draw();
    race_render_course();
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const v of trail) {
        if (in_view(v, 50)) {
            ship(v.x, v.y, v.angle, (v.life/v.total)*0.18, true);
        }
    }
    for (const ring of rings) {
        const progress = 1 - ring.life/ring.total;
        ctx.globalAlpha = (1 - progress)*0.7;
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = 3*(1 - progress) + 1;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, Math.max(1, ring.max_r*(1 - Math.pow(1 - progress, 3))), 0, Math.PI*2);
        ctx.stroke();
    }
    ctx.globalAlpha = 1;
    render_projectiles();
    for (const particle of particles) {
        if (!in_view(particle, 8)) {
            continue;
        }
        ctx.globalAlpha = clamp(particle.life/particle.total, 0, 1);
        ctx.fillStyle = particle.color;
        ctx.fillRect(particle.x - particle.size/2, particle.y - particle.size/2, particle.size, particle.size);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    render_waypoints();
    render_survey_robot();
    raider_jobs_render_under();
    pack_render();
    render_hostile_marks();
    boss_render();
    render_raider_trails();
    arcade_task_draw('under');
    render_enemies();
    render_raider_fire();
    raider_jobs_render();
    boss_duel_render_over();
    arcade_task_draw('over');
    race_render_rivals();
    guards_render();
    render_explosions();
    render_pulse();
    render_pickup_halos();
    render_pickups();
    render_equipment();
    render_hazards();
    render_teleport();
    if (player && (state !== 'dead') && !teleport_active()) {
        if ((player.invincible > 0) || (player.dash_grace > 0)) {
            ctx.strokeStyle = '#6cf8ec55';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(player.x, player.y, ship_halo() + Math.sin(clock*10)*2, 0, Math.PI*2);
            ctx.stroke();
        }
        const push = turret_push(time);
        ctx.save();
        ctx.translate(push.x, push.y);
        ship(player.x, player.y, player.angle, ((player.invincible > 0) || (player.dash_grace > 0)) ? 0.65 + Math.sin(clock*25)*0.25 : 1);
        ctx.restore();
        if (player.energy >= 100) {
            ctx.strokeStyle = '#ff5baf55';
            ctx.beginPath();
            ctx.arc(player.x, player.y, ship_halo() + 6, clock*2, clock*2 + Math.PI*1.4);
            ctx.stroke();
        }
    }
    render_own_fire();
    render_hull_light();
    arcade_task_draw('top');
    for (const label of labels) {
        if (!in_view(label, 100)) {
            continue;
        }
        ctx.globalAlpha = Math.min(1, label.life*2);
        ctx.font = 'bold 12px ui-monospace,monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = label.color;
        ctx.fillText(label.text, label.x, label.y);
    }
    ctx.globalAlpha = 1;
    if (pointer.active && (time - pointer.last < 2) && (state === 'playing') && !mouse_drive.active) {
        ctx.strokeStyle = '#6cf8ec88';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 9, 0, Math.PI*2);
        ctx.moveTo(pointer.x - 14, pointer.y);
        ctx.lineTo(pointer.x - 6, pointer.y);
        ctx.moveTo(pointer.x + 6, pointer.y);
        ctx.lineTo(pointer.x + 14, pointer.y);
        ctx.moveTo(pointer.x, pointer.y - 14);
        ctx.lineTo(pointer.x, pointer.y - 6);
        ctx.moveTo(pointer.x, pointer.y + 6);
        ctx.lineTo(pointer.x, pointer.y + 14);
        ctx.stroke();
    }
    ctx.restore();
    // a strong blast's wave bends the world drawn so far (shock_waves.js), not the screen's marks over it
    render_shock_ripple();
    render_screen_controls();
    render_target_brackets();
    render_world_labels();
    if (full_fx && (flash > 0)) {
        ctx.fillStyle = `rgba(255,91,175,${flash*0.35})`;
        ctx.fillRect(0, 0, W, H);
    }
    render_blast_screen();
    render_radiation_edge();
    arcade_task_draw('light');
    render_boss_warning();
    ctx.restore();
}

// How wide an orbit drone's drawing is, its whole canvas (m): the drone itself is 18 long
const orbit_drone_size = 20.2;

// Orbit drones circle just outside the rings around the ship, whatever its size
function orbit_drone_radius()
{
    return Math.max(46, ship_halo() + 18);
}

// Where orbit drone `i` is, and the way it flies along its orbit
function orbit_drone_at(i)
{
    const a = time*1.7 + (i/upgrades.drone)*Math.PI*2;
    return {x: player.x + Math.cos(a)*orbit_drone_radius(), y: player.y + Math.sin(a)*orbit_drone_radius(), way: a + Math.PI/2};
}

function orbit_drone_gun(i)
{
    drone_guns[i] = drone_guns[i] || {a: orbit_drone_at(i).way, target: null, fired: -Infinity};
    return drone_guns[i];
}

function update_equipment(dt)
{
    drone_cd -= dt;
    for (let i = 0; i < upgrades.drone; ++i) {
        // it turns to what it fires at, and along its orbit when there is nothing
        const gun = orbit_drone_gun(i);
        const {x, y, way} = orbit_drone_at(i);
        gun.a = turn_toward(gun.a, (gun.target?.hp > 0) ? Math.atan2(gun.target.y - y, gun.target.x - x) : way, 9*dt);
    }
    if (upgrades.drone && (drone_cd <= 0)) {
        drone_cd = drone_fire_gap();
        for (let i = 0; i < upgrades.drone; ++i) {
            const gun = orbit_drone_gun(i);
            const {x, y} = orbit_drone_at(i);
            let target = null;
            let near = 550*radar_reach_k();
            for (const enemy of enemies) {
                const d = Math.hypot(enemy.x - x, enemy.y - y);
                if ((enemy.hp > 0) && !enemy.task?.hard && (d < near)) {
                    near = d;
                    target = enemy;
                }
            }
            gun.target = target;
            if (target) {
                const aim = Math.atan2(target.y - y, target.x - x);
                const muzzle = sprite_mark_at('drones/orbit-drone', orbit_drone_size, 'muzzle-1', x, y, aim);
                gun.a = aim;
                gun.fired = time;
                // seen from the end of its barrel on, as every gun's shot (shot_in_barrel)
                bullets.push({x, y, ox: muzzle.x, oy: muzzle.y, vx: Math.cos(aim)*680, vy: Math.sin(aim)*680, life: 1.5*radar_reach_k(), damage: drone_bolt_damage(), r: 3, homing: true});
            }
        }
    }
}

function render_equipment()
{
    if (!player || (state === 'dead')) {
        return;
    }
    ctx.save();
    if (upgrades.magnet) {
        ctx.strokeStyle = '#ffd16e1c';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 14]);
        ctx.beginPath();
        ctx.arc(player.x, player.y, magnetic_radius(), clock*0.4, clock*0.4 + Math.PI*2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = '#ffd16e70';
        ctx.beginPath();
        ctx.arc(player.x, player.y, ship_halo() + 13, clock*1.5, clock*1.5 + 0.8);
        ctx.stroke();
    }
    if (player.shield > 0) {
        ctx.strokeStyle = '#8d9cff88';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(player.x, player.y, ship_halo() + 3, -Math.PI/2, -Math.PI/2 + (Math.PI*2*player.shield)/shield_max());
        ctx.stroke();
        shield_shimmer(player, ship_halo() + 3);
    }
    render_shield_impacts();
    for (let i = 0; i < upgrades.drone; ++i) {
        const {x, y} = orbit_drone_at(i);
        const gun = orbit_drone_gun(i);
        const t = time - gun.fired;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(gun.a);
        // the designer's combat drone in the player ships' colour, thrown back by its shot
        const back = -2.5*turret_kick(t, 0.16);
        if (!sprite_draw_box('drones/orbit-drone', '#e8743b', orbit_drone_size, back, 0, 0)) {
            polygon(back, 0, 6, 4, 0, blue, '#18263c');
        }
        if ((t >= 0) && (t < explosion_durations.flash)) {
            const end = sprite_mark_at('drones/orbit-drone', orbit_drone_size, 'muzzle-1', back, 0, 0);
            muzzle_flash_draw(ctx, end.x, end.y, 0, 5, cyan, t/explosion_durations.flash);
        }
        ctx.restore();
    }
    ctx.restore();
}

function render_hazards()
{
    for (const hazard of hazards) {
        const active = hazard.life < 1.8;
        ctx.save();
        ctx.strokeStyle = active ? '#ff5bafaa' : '#ffd16e77';
        ctx.fillStyle = active ? '#ff5baf22' : '#ffd16e0a';
        ctx.setLineDash(active ? [] : [6, 8]);
        ctx.beginPath();
        ctx.arc(hazard.x, hazard.y, hazard.r, 0, Math.PI*2);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = '9px ui-monospace,monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = active ? pink : gold;
        ctx.fillText(active ? 'ION SURGE' : `SURGE IN ${Math.ceil(hazard.life - 1.8)}`, hazard.x, hazard.y);
        ctx.restore();
    }
}
