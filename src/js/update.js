function base_update_hud()
{
    hud_text(el.score, String(score).padStart(6, '0'));
    hud_html(el.sector, `${String(wave).padStart(2, '0')} <small>/ 15</small>`);
    hud_text(el.combo, `×${combo}`);
    el.combo.style.color = (combo > 3) ? gold : '#eef4ff';
    streak_hud();
    rank_hud();
    hud_text(el.salvage, salvage);
    if (!player) {
        return;
    }
    hud_html(el.health_text, `${Math.ceil(player.hp)} <small>/ ${hull_max()}</small>`);
    el.health_fill.style.width = `${(player.hp/hull_max())*100}%`;
    // a ship with no shield says so, rather than 0 / 0
    const shield = shield_max();
    hud_html(el.shield_text, shield ? `${Math.ceil(player.shield)} <small>/ ${shield}</small>` : 'None');
    el.shield_fill.style.width = `${shield ? (player.shield/shield)*100 : 0}%`;
    hud_text(el.pulse_text, (player.energy >= 100) ? 'Ready' : `${Math.floor(player.energy)}%`);
    el.pulse_fill.style.width = `${player.energy}%`;
    // short values only, so the gauge keeps one line: while thrusting the seconds left, lit
    el.dash_text.classList.toggle('t-cyan', !!player.turbo_active);
    hud_text(el.dash_text, player.turbo_active
        ? `${turbo_fuel().toFixed(1)}s`
        : (player.dash_cd > 0)
            ? 'Cooling'
            : (turbo_fuel() >= turbo_duration() - 0.05)
                ? 'Ready'
                : `${turbo_fuel().toFixed(1)}s`);
    el.dash_fill.style.width = `${(turbo_fuel()/turbo_duration())*100}%`;
    document.getElementById('touch_pulse').disabled = player.energy < 100;
    document.getElementById('touch_dash').disabled = !player.turbo_active && ((player.dash_cd > 0) || (turbo_fuel() < 0.25));
    hud_text(document.getElementById('touch_dash'), 'HOLD TURBO');
    document.getElementById('touch_dash').setAttribute('aria-pressed', String(!!player.turbo_active));
    const boss = enemies.find(v => v.type === 'boss');
    if (boss) {
        el.boss_fill.style.width = `${clamp((boss.hp/boss.max_hp)*100, 0, 100)}%`;
    }
    hud_text(el.act_label, `ACT ${['I', 'II', 'III'][Math.floor((wave - 1)/5)]} / ${current_sector().act}`);
    hud_text(el.mission_name, current_sector().name);
    const phase = (spawn_left > 0) ? `WAVE ${phase_index} / 3` : `CLEAR ${enemies.length} SIGNALS`;
    hud_text(el.mission_phase, `${phase}${(stasis_time > 0) ? ` · STASIS ${Math.ceil(stasis_time)}s` : ''}`);
    hud_text(el.run_time, format_time(run_time));
    el.sector_progress.style.width = `${clamp(((phase_index - 1 + Math.min(1, phase_timer/current_sector().duration))/3)*100, 0, 100)}%`;
    for (const key of ['medkit', 'emp', 'stasis']) {
        const b = document.getElementById(`quick_${key}`);
        hud_text(b.querySelector('b'), supplies[key]);
        b.disabled = (state !== 'playing') || !supplies[key] || ((key === 'medkit') && (player.hp >= hull_max())) || ((key === 'stasis') && (stasis_time > 0));
    }
    // the push wave, the arcade's: its charges, and the sweep of the next one coming back
    const push_button = document.getElementById('quick_push');
    set_hidden(push_button, !arcade.active);
    hud_text(push_button.querySelector('b'), push_ring.charges);
    push_button.disabled = (state !== 'playing') || (push_ring.charges < 1);
    push_button.classList.toggle('is-cooling', push_ring.charges < push_ring_charges);
    const sweep = `${Math.round(100*push_ring.recharge/push_ring_recharge)}%`;
    if (push_button.dataset.cd !== sweep) {
        push_button.dataset.cd = sweep;
        push_button.style.setProperty('--cd', sweep);
    }
    set_hidden(document.getElementById('quick_route'), arcade.active);
    const convoy = document.getElementById('quick_convoy');
    set_hidden(convoy, !formation_candidates().some(v => distance(v, player) < 1500));
    hud_text(convoy.querySelector('b'), formation.leader ? 'Break off' : 'Formation');
    convoy.classList.toggle('on', !!formation.leader);
    hud_text(document.getElementById('quick_magnet').querySelector('b'), `Magnet ${upgrades.magnet}/7`);
    document.getElementById('quick_magnet').title = `Magnet level ${upgrades.magnet} of 7: ${format_reading(magnetic_radius())} px reach. Always on; upgrade it at a station.`;
    hud_text(el.map_coordinates, `X ${Math.round(player.x)} / Y ${Math.round(player.y)} · ${world.w} × ${world.h}`);
    const danger = black_holes.some(v => distance(v, player) < gravity_reach(v));
    const steering = formation.leader ? `IN FORMATION · ${touch_screen.matches ? 'STEER' : 'G'} TO BREAK OFF` : `FOLLOW ${mouse_drive.following ? 'ON · DOUBLE CLICK TO STOP' : 'OFF · DOUBLE CLICK TO START'}`;
    const warning = danger ? ' / GRAVITY WELL · CORE FATAL' : (player.portal_cd > 0) ? ` / GATE COOLDOWN ${player.portal_cd.toFixed(1)}s` : '';
    hud_text(el.navigation_status, `${steering}${warning}`);
    el.navigation_status.classList.toggle('danger', danger);
    hud_text(el.shield_readout, `Shield ${Math.ceil(player.shield)}/${shield_max()}`);
}

function update_effects(dt)
{
    update_explosions(dt);
    boss_warning_update(dt);
    for (const particle of particles) {
        particle.x += particle.vx*dt;
        particle.y += particle.vy*dt;
        particle.vx *= Math.pow(0.22, dt);
        particle.vy *= Math.pow(0.22, dt);
        particle.life -= dt;
    }
    particles = particles.filter(v => v.life > 0);
    for (const ring of rings) {
        ring.life -= dt;
    }
    rings = rings.filter(v => v.life > 0);
    for (const label of labels) {
        label.y -= 30*dt;
        label.life -= dt;
    }
    labels = labels.filter(v => v.life > 0);
    for (const v of trail) {
        v.life -= dt;
    }
    trail = trail.filter(v => v.life > 0);
    missile_wakes_update(dt);
    shake = Math.max(0, shake - dt*32);
    flash = Math.max(0, flash - dt);
}

// dt: the game's time this frame; frame_dt: the screen's, longer in the arcade's slow motion
function update(dt, frame_dt = dt)
{
    time += dt;
    update_effects(dt);
    if (state === 'victory') {
        victory_timer -= dt;
        if (victory_timer <= 0) {
            finish(true);
        }
        return;
    }
    // a Scroll world's cleared screen, played on the lane (arcade_lane_clear.js)
    if (state === 'lane_clear') {
        lane_clear_update(frame_dt);
        return;
    }
    if (state !== 'playing') {
        return;
    }
    const previous_player = {x: player.x, y: player.y};
    player.previous_position = previous_player;
    run_time += dt;
    wave_timer += dt;
    phase_timer += dt;
    stasis_time = Math.max(0, stasis_time - dt);
    bodies_frame();
    player.since_hit += dt;
    // the shield, the turbo and the pulse refill from the generator (generator.js)
    generator_update(dt);
    if (!arcade.active && (player.since_hit > nanites_mend_delay)) {
        player.hp = Math.min(hull_max(), player.hp + dt*nanites_rate());
    }
    // in the arcade the nanites mend with no wait (arcade_power.js)
    if (arcade.active && upgrades.nanites && (player.hp > 0)) {
        player.hp = Math.min(hull_max(), player.hp + dt*nanites_rate());
    }
    player.invincible = Math.max(0, player.invincible - dt);
    player.dash_grace = Math.max(0, player.dash_grace - dt);
    recharge_turbo(dt);
    player.shoot_cd -= dt;
    guns_cool(dt);
    // between two arcade waves the streak's time stands still (arcade_streak.js)
    combo_timer -= streak_held() ? 0 : dt;
    if ((combo_timer <= 0) && ((combo > 1) || streak.count)) {
        streak_break();
    }
    // Turbo burns while its input is held and fuel lasts; let go and it stops and recharges at once.
    const mouse_turbo = mouse_drive.following && (mouse_drive.turbo_since >= 0) && (clock - mouse_drive.turbo_since > 0.15);
    const braking = keys.has('KeyB') || (player.brake_time > 0);
    const turbo_input = keys.has('ShiftLeft') || keys.has('ShiftRight') || touch_boost_hold || mouse_turbo || race_rail.held;
    // Closing on a clicked point, turbo stays out so the ship can brake; a held input relights only once let go and pressed again.
    const click_arrival =
        mouse_drive.active && !mouse_drive.following && !mouse_drive.held &&
            (distance(player, mouse_drive) < Math.max(180, Math.hypot(player.vx, player.vy)*0.8)) && (waypoints.length < 2);
    mouse_drive.arriving = click_arrival;
    if (click_arrival && turbo_input) {
        mouse_drive.arrival_hold = true;
    }
    if (!turbo_input) {
        mouse_drive.arrival_hold = false;
    }
    const turbo_held = turbo_input && !braking && !click_arrival && !mouse_drive.arrival_hold;
    if (turbo_held && !player.turbo_active) {
        dash(true);
    }
    else if (!turbo_held && player.turbo_active) {
        stop_turbo();
    }
    let dx = ((keys.has('KeyD') || keys.has('ArrowRight')) ? 1 : 0) - ((keys.has('KeyA') || keys.has('ArrowLeft')) ? 1 : 0);
    let dy = ((keys.has('KeyS') || keys.has('ArrowDown')) ? 1 : 0) - ((keys.has('KeyW') || keys.has('ArrowUp')) ? 1 : 0);
    if (joystick.active) {
        dx = joystick.dx;
        dy = joystick.dy;
    }
    if (formation.leader && (Math.hypot(dx, dy) > 0)) {
        formation_stop();
    }
    else if (formation.leader) {
        const steer = formation_steer(dt);
        if (steer) {
            dx = steer.x;
            dy = steer.y;
        }
    }
    waypoint_steer();
    // back in flight after a screen, a dock or a jump: following the pointer picks up where the mouse is now
    if (mouse_drive.following && !mouse_drive.active) {
        mouse_follow_resume();
    }
    if ((Math.hypot(dx, dy) === 0) && mouse_drive.active) {
        if (mouse_drive.following || mouse_drive.held) {
            set_mouse_destination({x: mouse_drive.screen_x, y: mouse_drive.screen_y});
        }
        const mx = mouse_drive.x - player.x;
        const my = mouse_drive.y - player.y;
        const md = Math.hypot(mx, my);
        if ((md < 5) && !mouse_drive.following && !mouse_drive.held) {
            mouse_drive.active = false;
            player.vx = 0;
            player.vy = 0;
        }
        else if (md > 3) {
            // following the cursor (double click) or steering with the button held, the farther it is on screen the
            // faster the ship goes, at any zoom and screen size: easing in close, full cruise at three quarters of the
            // way to the nearer screen edge, above cruise past it (mouse_drive.follow_boost); a click's flight keeps its
            // own arrival
            const chasing = mouse_drive.following || mouse_drive.held;
            const reach = (md*zoom)/(Math.min(width, height)/2);
            const approach = chasing ? clamp((reach - 0.07)/0.68, 0, 1) : Math.min(1, md/45);
            mouse_drive.follow_boost = chasing ? 1 + 0.6*clamp((reach - 0.9)/0.8, 0, 1) : 1;
            dx = (mx/md)*approach;
            dy = (my/md)*approach;
        }
    }
    const length = Math.hypot(dx, dy);
    if (length > 1) {
        dx /= length;
        dy /= length;
    }
    const evaded = evasion_steer(dx, dy);
    dx = evaded.x;
    dy = evaded.y;
    if (Math.hypot(dx, dy) > 1) {
        const k = Math.hypot(dx, dy);
        dx /= k;
        dy /= k;
    }
    player.evading = Math.max(0, (player.evading || 0) - dt);
    // on a Turbo race's track the ship rides by itself (js/race_rail.js)
    if (race_rail_riding()) {
        race_rail_fly(dt);
    }
    else {
        fly_in_world(dt, dx, dy);
        // a blast's or a crash's shove carries the ship on (blasts.js), but not while it is flown in to dock
        const shove = docking ? 0 : 1;
        player.x = clamp(player.x + (player.vx + player.push_vx*shove)*dt, 24, world.w - 24);
        player.y = clamp(player.y + (player.vy + player.push_vy*shove)*dt, 24, world.h - 24);
        blast_shove_fade(player, dt);
    }
    docking_update(dt);
    race_hold(dt);
    if (!update_player_navigation(dt, previous_player)) {
        return;
    }
    // an arcade lane of the Scroll kind moves the view on and keeps you in it (arcade_scroll.js)
    arcade_scroll_update(dt);
    update_camera(dt);
    pointer.x = pointer.screen_x/zoom + camera.x;
    pointer.y = pointer.screen_y/zoom + camera.y;
    // The guns aim at what is on the screen first, as zoomed now (the author, 2026-10-20: on a Scroll lane they fired
    // past its edge): the nearest raider in view, one out of it only when none is in it, and on a lane never
    const lane = arcade_scroll_on();
    let target = null;
    let near = Infinity;
    let seen = false;
    for (let i = 0, end = enemies.length; i < end; ++i) {
        const v = enemies[i];
        if (v.hp <= 0) {
            continue;
        }
        const visible = in_view(v, 0);
        if (lane && !visible) {
            continue;
        }
        const d = distance(v, player);
        if ((visible && !seen) || ((visible === seen) && (d < near))) {
            near = d;
            target = v;
            seen = visible;
        }
    }
    // a guard wing that fights you is a target too, its nearest guard (guards.js)
    const guard = guards_target(near);
    if (guard) {
        target = guard;
        near = distance(guard, player);
    }
    // the guns pass over an arcade bulwark that has its shield to you, for a raider they can hurt (arcade_raiders.js)
    if (arcade.active && target && (target.type === 'bulwark')) {
        const other = raider_target_past_shield(target);
        if (other) {
            target = other;
            near = distance(other, player);
        }
    }
    // and what a world's task has them aim at, or at nothing (arcade_tasks)
    if (target && arcade_task()?.target) {
        target = arcade_task().target(target);
        near = target ? distance(target, player) : Infinity;
    }
    // Verdant's brood nests (arcade): a nest is a target as a raider is, the nearer of the two by its rim, or the one
    // you point at (arcade_nests.js)
    const nest = arcade.active && brood_nest_target(near);
    if (nest) {
        target = nest;
        near = Math.max(0, distance(nest, player) - nest.r);
    }
    // With no raider close, the turret shoots debris drifting at the ship before it hits.
    if (near > 600) {
        for (const piece of drifting_debris) {
            const d = distance(piece, player);
            const closing = ((player.x - piece.x)*(piece.vx - player.vx) + (player.y - piece.y)*(piece.vy - player.vy)) > 0;
            if ((d < 450) && closing && (d < near) && (!lane || in_view(piece, 0))) {
                near = d;
                target = piece;
            }
        }
    }
    // With no raider close the guns mine: any rock in the arcade that breaks (a nest is brood_nest_target's, a great
    // slag rock never does); in the campaign the rock you point at, or any while you follow a mining stage (mining.js)
    const pointed = arcade.active ? null : ore_pointed();
    if ((near > 600) && (arcade.active || pointed || mining_aim())) {
        for (let i = 0; i < ore_nodes.length; ++i) {
            const v = ore_nodes[i];
            const d = distance(v, player);
            if ((v.hp > 0) && (d < 650) && (d < near) && (v.type !== 'brood_nest') && (v.type !== 'slag') && (!pointed || (v === pointed)) && ((v.type !== 'cliff') || cliff_idle_target(v)) && (!lane || in_view(v, 0))) {
                near = d;
                target = v;
            }
        }
    }
    // Dustfall's cliffs (arcade): the guns turn to a crack with raiders under it, or one you point at
    const cliff = arcade.active && cliff_target();
    cliff_aim = cliff || null;
    if (cliff) {
        target = cliff;
        near = Math.max(0, distance(cliff, player) - cliff.r);
    }
    // an arcade flagship's duel points the guns at its part that can be hurt, or at another raider while it cannot be
    // hurt from here (boss_duels.js)
    if (target && (target.type === 'boss') && arcade.active) {
        target = boss_duel_aim(target);
        near = distance(target, player);
    }
    update_ship_orientation(dt, target, dx, dy);
    // The guns fire only at a target in their reach: a raider, debris about to hit, or a rock to mine; never into empty space.
    if (target) {
        guns_fire(near);
    }
    // A moving ship leaves a ghost of itself, and its engine a spark seven times in ten, every 60th of a second of the
    // screen's time however often it draws (in the arcade's slow motion too, as at 60 Hz): at 144 Hz most frames leave
    // none, a long frame the ones it owes (three at most), the older ones back along the way it came this frame and as
    // old as they would be
    if (Math.hypot(player.vx, player.vy) > 20) {
        const due = (player.trail_due || 0) + frame_dt*60;
        const count = Math.min(3, Math.floor(due + 0.25));
        player.trail_due = Math.min(0.75, due - count);
        const span = (player.dash_time > 0) ? 0.3 : 0.16;
        for (let k = count - 1; k >= 0; --k) {
            const back = k ? Math.min(1, k/(frame_dt*60)) : 0;
            const age = back*dt;
            const x = player.x + (previous_player.x - player.x)*back;
            const y = player.y + (previous_player.y - player.y)*back;
            trail.push({x, y, angle: player.angle, life: span - age, total: span});
            if (full_fx && (player.turbo_active || (player.engine_thrust > 0.05)) && (Math.random() < 0.7)) {
                particles.push({
                    x: x - Math.cos(player.angle)*14,
                    y: y - Math.sin(player.angle)*14,
                    vx: -player.vx*0.1 + rand(-20, 20),
                    vy: -player.vy*0.1 + rand(-20, 20),
                    life: 0.3 - age,
                    total: 0.3,
                    color: cyan,
                    size: 2,
                });
            }
        }
    }
    spawn_timer -= dt;
    if ((spawn_left > 0) && (spawn_timer <= 0) && (enemies.length < 24) && !arcade.active) {
        spawn_enemy(enemy_type());
        spawn_left--;
        spawn_timer =
            (current_sector().duration/(current_sector().count + (phase_index - 1)*2))*
            ((difficulty === 'chill') ? 1.12 : (difficulty === 'overload') ? 0.86 : 1);
    }
    drop_timer -= dt;
    // the Races mode is the course and the rocks: nothing drops on it
    if ((drop_timer <= 0) && !race_mode.active) {
        drop_timer = 18;
        drop_pickup(player.x + rand(-W*0.35, W*0.35), player.y + rand(-H*0.35, H*0.35), ((player.hp < 65) && repair_drop_allowed()) ? 'health' : 'energy');
    }
    update_equipment(dt);
    update_hazards(dt);
    update_frontier(dt);
    pulse_update(dt);
    if (arcade.active) {
        arcade_update(dt);
    }
    // the solid things as they are now, for raider_avoid: the pulse may have shrunk a mined rock this frame
    bodies_statics_load();
    for (let i = 0, end = enemies.length; i < end; ++i) {
        const v = enemies[i];
        if (v.hp <= 0) {
            continue;
        }
        const enemy_dt = dt*stasis_scale(v);
        v.age += enemy_dt;
        v.flash = Math.max(0, v.flash - dt);
        const prey = (v.escort_raider && escort) ? escort : (v.robot_raider && survey_robot) ? survey_robot : (race_prey(v) || guard_prey(v));
        // a race on: the raiders turn away from its course and leave (race_keep_off)
        const waypoint = (race.course && race_keep_off(v, prey)) || prey || enemy_waypoint(v);
        const a = Math.atan2(waypoint.y - v.y, waypoint.x - v.x);
        const d = distance(v, player);
        let heading = a;
        let move = 1;
        // Chasers and splitters fly attack runs instead of ramming: they close to gun range and circle you, and every
        // few seconds one cuts straight across you, then pulls out to circle again
        if (['chaser', 'splitter'].includes(v.type) && (waypoint === player)) {
            v.run_cd = ((v.run_cd === Infinity) ? rand(2, 5) : v.run_cd) - enemy_dt;
            if ((v.run_cd <= 0) && (d < 420)) {
                v.run_time = 1.5;
                v.run_cd = rand(3.5, 6.5);
            }
            if (v.run_time > 0) {
                v.run_time -= enemy_dt;
                move = 1.4;
            }
            else if (d < 330) {
                const side = (v.phase > Math.PI) ? 1 : -1;
                heading = a + side*clamp(Math.PI/2 - (d - 230)/260, 0.35, 2.4);
                move = 0.85;
            }
        }
        v.angle = heading;
        if (v.type === 'shooter') {
            move = (d < 220) ? -0.6 : (d < 320) ? 0.18 : 1;
            v.fire_cd -= enemy_dt;
            if ((v.fire_cd <= 0) && (v.age > 0.8) && !v.race_leave) {
                // you, a race's rivals and the guards move fast: the shot leads them
                enemy_fire(v, ((waypoint === player) || waypoint.rival || waypoint.guard_ship) ? raider_aim(v, waypoint, 180 + threat_wave()*4) : a, 180 + threat_wave()*4);
                v.fire_cd = Math.max(1.2, 2.1 - threat_wave()*0.04)*raider_reload(v);
                ring(v.x, v.y, gold, 30, 0.25);
            }
        }
        // a flagship fights as its world's design has it, and an arcade elite has a trick of its world (bosses.js)
        if ((v.type === 'boss') || v.elite) {
            move = boss_update(v, enemy_dt, move, d);
        }
        if (v.type === 'lancer') {
            v.charge_cd -= enemy_dt;
            if ((v.charge_cd < 0.7) && (v.charge_time <= 0)) {
                move = 0.1;
                if (v.charge_cd > 0) {
                    v.charge_angle = a;
                }
            }
            if ((v.charge_cd <= 0) && (v.charge_time <= 0)) {
                v.charge_time = 0.7;
                v.charge_cd = 3.8;
                ring(v.x, v.y, gold, 45, 0.25);
            }
            if (v.charge_time > 0) {
                v.charge_time -= enemy_dt;
                v.x += Math.cos(v.charge_angle)*420*enemy_dt;
                v.y += Math.sin(v.charge_angle)*420*enemy_dt;
                move = 0;
            }
        }
        // an escort keeps its place in its squadron, a lurker waits in the rocks, a pack hunts together, a raider with a
        // job does it, a freighter keeps to its way, an anchored raider stays put (arcade_role_steer)
        if (v.guard || v.lurk || v.pack || v.job || v.event_goal || v.anchor || v.path || v.hold || v.storm || v.task) {
            move = arcade_role_steer(v, move, d);
            // a held formation's raider faces you and moves its own way (arcade_scroll_hold_steer)
            heading = v.hold ? v.hold.heading : v.angle;
        }
        // raiders steer round the asteroids ahead, as the rule for everything solid asks
        if (move > 0) {
            heading = raider_avoid(v, heading);
        }
        // in the arcade's Eclipse a raider steers out of the hole's pull, but one closing on you forgets it
        // (arcade_gravity.js)
        heading = arcade_raider_mind_pull(v, heading, d, move);
        // the Leviathan's thrust is too weak against a black hole's pull: that is how it is caught
        if (v.leviathan && in_gravity_pull(v)) {
            move *= 0.35;
        }
        v.x += Math.cos(heading)*v.speed*move*enemy_dt;
        v.y += Math.sin(heading)*v.speed*move*enemy_dt;
        // how fast its pilot takes it, for a crash (blasts.js): a lancer's charge too, slowed as stasis slows it
        const slow = dt ? enemy_dt/dt : 1;
        v.move_vx = (Math.cos(heading)*v.speed*move + ((v.charge_time > 0) ? Math.cos(v.charge_angle)*420 : 0))*slow;
        v.move_vy = (Math.sin(heading)*v.speed*move + ((v.charge_time > 0) ? Math.sin(v.charge_angle)*420 : 0))*slow;
        v.x = clamp(v.x, 24, world.w - 24);
        v.y = clamp(v.y, 24, world.h - 24);
        update_enemy_portal(v, enemy_dt);
        if (d < v.r + player.r) {
            // in the arcade you both bounce off, its course knocked off and its hull hurt by the crash (blasts.js)
            if (arcade.active) {
                crash_ram(v);
            }
            damage_player(arcade_task()?.ram?.(v) ?? ((v.type === 'boss') ? 35 : (v.type === 'tank') ? 25 : 16), false, 'ram', v);
            if (player.dash_time > 0) {
                damage_enemy(v, 35*dt);
            }
        }
    }
    // the world's guard wing patrols, escorts or fights (guards.js)
    guards_update(dt);
    // in the arcade a raider thrown loose crashes into the others and the rocks (blasts.js)
    if (arcade.active) {
        crashes_update(dt);
    }
    // no two hulls overlap: raiders out of asteroids, the freighter, you and each other
    bodies_resolve();
    // a ring race: the rivals fly, bump and pass rings, and yours count (js/race.js)
    race_update(dt);
    apply_world_projectile_physics(dt);
    for (let i = 0, end = bullets.length; i < end; ++i) {
        const b = bullets[i];
        const px = b.x;
        const py = b.y;
        if (b.missile) {
            missile_guide(b, dt);
        }
        else if (b.homing && target && (distance(b, target) < 400)) {
            const angle = Math.atan2(target.y - b.y, target.x - b.x);
            const current = Math.atan2(b.vy, b.vx);
            const delta = Math.atan2(Math.sin(angle - current), Math.cos(angle - current));
            const next = current + clamp(delta, -dt*upgrades.homing*2.2, dt*upgrades.homing*2.2);
            const speed = Math.sqrt(b.vx*b.vx + b.vy*b.vy);
            b.vx = Math.cos(next)*speed;
            b.vy = Math.sin(next)*speed;
        }
        b.x += b.vx*dt;
        b.y += b.vy*dt;
        b.life -= dt;
        // an arcade bulwark's front shield stops your shots where they meet it (arcade_raiders.js)
        if (arcade.active && raider_shields.length && raider_shield_stop(b, px, py)) {
            if (b.missile) {
                missile_detonate(b);
            }
            continue;
        }
        if (b.missile && missile_fuse_player(b, {x: px, y: py})) {
            missile_detonate(b);
        }
        for (let j = 0; (j < enemies.length) && !b.missile; ++j) {
            const v = enemies[j];
            if (v.hp <= 0) {
                continue;
            }
            const vx = b.x - px;
            const vy = b.y - py;
            const l = vx*vx + vy*vy;
            const t = l ? clamp(((v.x - px)*vx + (v.y - py)*vy)/l, 0, 1) : 0;
            const ex = v.x - (px + vx*t);
            const ey = v.y - (py + vy*t);
            // a slug that pierces goes on through the raiders it has hit, each once
            if ((ex*ex + ey*ey < (v.r + b.r)*(v.r + b.r)) && !(b.passed && b.passed.includes(v))) {
                const shielded = (v.shield || 0) > 0;
                hit_with_weapon(v, b);
                if (b.pierce > 0) {
                    b.pierce -= 1;
                    b.passed = b.passed || [];
                    b.passed.push(v);
                }
                else {
                    b.life = 0;
                }
                // the hit shows where the shot's path met the hull, not where the frame's step left it: a slug flies
                // 40 units a frame, past the raider's middle
                const back = l ? Math.sqrt(Math.max(0, v.r*v.r - ex*ex - ey*ey)/l) : 0;
                const at = Math.max(0, t - back);
                const hx = px + vx*at;
                const hy = py + vy*at;
                burst(hx, hy, b.color || cyan, 3, 70);
                sfx('impact', 0.8, {x: hx, y: hy}, undefined, sound_size_pitch(v.r, 20));
                // a hull hit throws sparks and chips back the way the shot came; a shield shows its own impact
                if (shielded) {
                    explode(hx, hy, 10, b.color || cyan, 0, 'spark');
                    shield_impact(v, b, v.r + 8);
                }
                else {
                    // a beam's lances land ten a second a gun: smaller hits, that run together into its glowing contact point
                    explode_impact(hx, hy, Math.atan2(b.vy, b.vx), 1.6*(9 + Math.min(9, b.damage*0.35))*((b.weapon === 'beam') ? 0.65 : 1), b.color || cyan, '#aab4bf');
                }
                if (b.life <= 0) {
                    break;
                }
            }
        }
        // a guard is a hull: your shot stops on it, and the guards remember (guards.js)
        if ((b.life > 0) && !b.missile && guards.length && guards_hit_by_your_shot(b, px, py)) {
            b.life = 0;
            continue;
        }
        if (b.life > 0) {
            for (let j = 0; j < ore_nodes.length; ++j) {
                const v = ore_nodes[j];
                if (
                    (v.hp > 0) &&
                    (v.x >= Math.min(px, b.x) - v.r - b.r) &&
                    (v.x <= Math.max(px, b.x) + v.r + b.r) &&
                    (v.y >= Math.min(py, b.y) - v.r - b.r) &&
                    (v.y <= Math.max(py, b.y) + v.r + b.r) &&
                    (segment_distance(v, {x: px, y: py}, b) < v.r + b.r)
                ) {
                    // the arcade's rock takes the hit; the campaign's is cut by it, in sparks (deposits.js); a miner's
                    // drills break rock faster, not a nest
                    damage_ore(v, b.damage*((v.type === 'brood_nest') ? 1 : (current_ship().mining || 1)));
                    if (!arcade.active) {
                        explode(b.x, b.y, 8, ore_color(v), 0, 'spark');
                    }
                    b.life = 0;
                    if (b.missile) {
                        missile_detonate(b);
                    }
                    break;
                }
            }
        }
        // Obsidian's spires: every shot stops on one (obsidian_spires.js)
        if ((b.life > 0) && spires.length && spire_stops_shot(b, {x: px, y: py})) {
            if (b.missile) {
                missile_detonate(b);
            }
            continue;
        }
        if (b.life > 0) {
            for (const piece of drifting_debris) {
                if ((Math.abs(piece.x - b.x) < piece.r + 60) && (Math.abs(piece.y - b.y) < piece.r + 60) && (segment_distance(piece, {x: px, y: py}, b) < piece.r + b.r)) {
                    drifting_debris_hit(piece, b.damage);
                    b.life = 0;
                    if (b.missile) {
                        missile_detonate(b);
                    }
                    break;
                }
            }
        }
    }
    for (let i = 0, end = hostile.length; i < end; ++i) {
        const b = hostile[i];
        const previous = {x: b.x, y: b.y};
        if (b.life <= 0) {
            continue;
        }
        const enemy_dt = dt*stasis_scale(b);
        if (b.missile) {
            missile_fly(b, (b.escort_target && escort) ? escort : (b.guard && guards.includes(b.guard)) ? b.guard : player, enemy_dt);
        }
        b.px = b.x;
        b.py = b.y;
        b.x += b.vx*enemy_dt;
        b.y += b.vy*enemy_dt;
        b.life -= enemy_dt;
        if (block_hostile_ore(b, previous) || (spires.length && spire_stops_shot(b, previous))) {
            if (b.missile) {
                missile_detonate(b);
            }
            continue;
        }
        if (b.missile) {
            if (missile_fuse_raider(b) || (guards.length && guards_missile_fuse(b))) {
                missile_detonate(b);
            }
            continue;
        }
        // a race's rivals are hulls: a raider's shot stops on them
        if (race.course && race_shot_hit(b)) {
            b.life = 0;
            continue;
        }
        // and so are the world's guards
        if (guards.length && guards_hit_by_raider_shot(b)) {
            b.life = 0;
            continue;
        }
        // A shield is a bubble: it takes the shot at its edge, and the hull only once it is gone. The bubble is a wider
        // target than the hull, so a shot it takes counts by the ratio of the two: the shield drains as fast as if
        // only shots that would have hit the hull reached it.
        const shielded = player.shield > 0;
        const reach = (shielded ? ship_halo() + 3 : player.r) + b.r;
        const contact = hostile_shot_contact(b, player, reach);
        // a shot that just misses you in the arcade is a graze (arcade_streak.js)
        if (contact < 0) {
            streak_graze_check(b, reach);
        }
        if (contact >= 0) {
            // the shot stops where its step met you, not past your middle where the frame left it
            b.x = b.px + (b.x - b.px)*contact;
            b.y = b.py + (b.y - b.py)*contact;
            const share = shielded ? (player.r + b.r)/reach : 1;
            // in the arcade the Evasive thrusters and Slipstream slip a share of the shots (arcade_power.js)
            if (arcade_evade_shot()) {
                b.life = 0;
                continue;
            }
            damage_player((b.damage || 13)*(arcade.active ? arcade_mode().hits : 1)*share, false, 'shot', b);
            if (shielded) {
                shield_impact(player, b, ship_halo() + 3);
            }
            else {
                // a hit on your hull splashes in the raider's red where it struck
                explode_impact(b.x, b.y, Math.atan2(b.vy, b.vx), 10, hostile_shot_color(b.color || pink), '#aab4bf');
            }
            if (b.weapon === 'ion') {
                player.energy = Math.max(0, player.energy - 8);
            }
            b.life = 0;
        }
    }
    missile_waves_update(dt);
    missile_wakes_keep(bullets);
    missile_wakes_keep(hostile);
    bullets = bullets.filter(v => (v.life > 0) && (v.x > -40) && (v.x < world.w + 40) && (v.y > -40) && (v.y < world.h + 40));
    hostile = hostile.filter(v => (v.life > 0) && (v.x > -40) && (v.x < world.w + 40) && (v.y > -40) && (v.y < world.h + 40));
    enemies = enemies.filter(v => v.hp > 0);
    update_pickups(dt);
    pickups = pickups.filter(v => v.life > 0);
    if (state !== 'playing') {
        return;
    }
    update_gravity_objects(dt);
}

// The pickups age, come to the magnet and are taken. Every pickup asks every frame, so the distances are distance()'s
// own sum worked here, and the list is walked by index: a function this small keeps its numbers unboxed, where inside
// update() they were boxed all the same
function update_pickups(dt)
{
    const list = pickups;
    // all of it comes to you when a world's task says so (arcade_tasks)
    const reach = arcade_task()?.draws_in?.() ? Infinity : magnetic_radius();
    for (let i = 0; i < list.length; ++i) {
        const pickup = list[i];
        pickup.life -= dt;
        const d = Math.sqrt((pickup.x - player.x)*(pickup.x - player.x) + (pickup.y - player.y)*(pickup.y - player.y));
        const takes = pickup_takes(pickup);
        if (!takes && (d < 30) && !pickup.full_said) {
            pickup.full_said = true;
            label(pickup.x, pickup.y, 'CARGO FULL', gold);
        }
        if (takes && (d < reach)) {
            const pull = 1 - Math.exp(-(4 + upgrades.magnet*1.7)*dt);
            pickup.x += (player.x - pickup.x)*pull;
            pickup.y += (player.y - pickup.y)*pull;
        }
        if (takes && (Math.sqrt((pickup.x - player.x)*(pickup.x - player.x) + (pickup.y - player.y)*(pickup.y - player.y)) < 24)) {
            collect_pickup(pickup);
        }
    }
}
