function is_player_vessel(x, y)
{
    return player && (x === player.x) && (y === player.y);
}

function update_engine_effects(dt)
{
    if (state !== 'playing') {
        return;
    }
    player_pose_update(dt);
    const boost = !!player.turbo_active;
    const power = boost ? 1 : player.engine_thrust || 0;
    const turn = player.hull_turn || 0;
    player.engine_emit = (player.engine_emit || 0) + dt;
    if (full_fx && (power > 0.1) && (player.engine_emit > 0.06)) {
        player.engine_emit = 0;
        const c = Math.cos(player.angle);
        const s = Math.sin(player.angle);
        const art = ship_sprite(current_ship());
        const anchors = art && sprite(art.name) && sprite_anchors(art.name, art.length, player_pose);
        const nozzles = anchors
            ? anchors.flames.main.map(v => ({x: v.x, y: v.y}))
            : [-1, 1].map(v => ({x: -17, y: v*((current_ship().shape >= 4) ? 14 : 7)}));
        for (const nozzle of nozzles) {
            const x = nozzle.x;
            const y = nozzle.y;
            const life = boost ? 0.24 : 0.12;
            particles.push({
                x: player.x + x*c - y*s,
                y: player.y + x*s + y*c,
                vx: -c*(boost ? 130 : 55) + player.vx*0.25,
                vy: -s*(boost ? 130 : 55) + player.vy*0.25,
                life,
                total: life,
                color: '#9bcfff',
                size: boost ? 1.6 : 0.8,
            });
        }
    }
}

function render_engine_plumes()
{
    if (!player || (state === 'dead')) {
        return;
    }
    const boost = !!player.turbo_active;
    const power = boost ? 1 : player.engine_thrust || 0;
    const turn = player.hull_turn || 0;
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.angle);
    function plume(x, y, angle, length, intensity = 1) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        const g = ctx.createLinearGradient(0, 0, length, 0);
        g.addColorStop(0, '#f1faffdd');
        g.addColorStop(0.25, '#90c9ffb3');
        g.addColorStop(0.65, '#5b92ce44');
        g.addColorStop(1, '#40679000');
        ctx.globalAlpha = intensity;
        ctx.fillStyle = g;
        const r = 2.6;
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.bezierCurveTo(length*0.2, -r, length*0.7, -r*0.4, length, 0);
        ctx.bezierCurveTo(length*0.7, r*0.4, length*0.2, r, 0, r);
        ctx.closePath();
        ctx.fill();
        if (full_fx) {
            const glow = ctx.createRadialGradient(1, 0, 0, 1, 0, 7);
            glow.addColorStop(0, '#acd9ff33');
            glow.addColorStop(1, '#8abaff00');
            ctx.fillStyle = glow;
            ctx.fillRect(-6, -7, 14, 14);
        }
        ctx.restore();
    }
    const art = ship_sprite(current_ship());
    const anchors = art && sprite(art.name) && sprite_anchors(art.name, art.length, player_pose);
    if (anchors) {
        // The drawing's own nozzles, each turned as its bell is: a full-thrust flame is as long as its anchor, cruising
        // thrust under half of it.
        // Turning fires a steering jet at the nose on one side and at the tail on the other.
        ctx.globalCompositeOperation = 'lighter';
        const flicker = full_fx ? Math.sin(clock*31)*0.08 : 0;
        // longer and brighter than they were, with a glow of light behind each nozzle (Galaxy Attack's ships, the
        // author's screenshots)
        if (power > 0.03) {
            const reach = boost ? 1.3 : power*0.6;
            sprite_flames(ctx, anchors.flames.main, reach, '#90c9ff', flicker);
            if (full_fx) {
                const glow = shot_glow('#90c9ff');
                ctx.globalAlpha = Math.min(1, 0.7 + reach*0.3);
                for (const f of anchors.flames.main) {
                    const length = Math.hypot(f.dx, f.dy)*reach;
                    const r = f.width*2.5 + length*0.9;
                    const x = f.x + f.dx/Math.max(1, Math.hypot(f.dx, f.dy))*length*0.35;
                    const y = f.y + f.dy/Math.max(1, Math.hypot(f.dx, f.dy))*length*0.35;
                    ctx.drawImage(glow, x - r, y - r, r*2, r*2);
                }
                ctx.globalAlpha = 1;
            }
        }
        if (Math.abs(turn) > 0.15) {
            const side = -Math.sign(turn);
            const jets = anchors.flames.side.filter(v => (v.x > 0) ? (Math.sign(v.y) === side) : (Math.sign(v.y) === -side));
            sprite_flames(ctx, jets, clamp(Math.abs(turn)/2, 0.15, 0.65), '#90c9ff', flicker);
        }
        ctx.restore();
        return;
    }
    if (power > 0.03) {
        const y = (current_ship().shape >= 4) ? 14 : 7;
        for (const side of [-1, 1]) {
            plume(-17, side*y, Math.PI, (boost ? 42 : 18)*power);
        }
    }
    if (Math.abs(turn) > 0.15) {
        const side = -Math.sign(turn);
        const intensity = clamp(Math.abs(turn)/2, 0.15, 0.65);
        plume(12, side*10, (side*Math.PI)/2, 9, intensity);
        plume(-12, -side*10, (-side*Math.PI)/2, 9, intensity);
    }
    ctx.restore();
}
