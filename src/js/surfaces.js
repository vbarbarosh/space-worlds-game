// The view uses pre-rendered material sprites.
const surface_asset_cache = new Map();
pictures_keep(() => surface_asset_cache.clear());
function color_from_shade(hex, amount)
{
    const n = parseInt(hex.slice(1), 16);
    const r = clamp((n >> 16) + amount, 0, 255);
    const g = clamp(((n >> 8) & 255) + amount, 0, 255);
    const b = clamp((n & 255) + amount, 0, 255);
    return `#${[r, g, b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
}

function surface_asset(key, size, paint)
{
    let out = surface_asset_cache.get(key);
    if (out) {
        return out;
    }
    const layer = picture_canvas(size, size);
    const draw = layer.getContext('2d');
    draw.translate(size/2, size/2);
    paint(draw);
    out = {layer, size};
    if (surface_asset_cache.size >= 96) {
        surface_asset_cache.delete(surface_asset_cache.keys().next().value);
    }
    surface_asset_cache.set(key, out);
    return out;
}

function material_gradient(draw, color, r = 32)
{
    const g = draw.createLinearGradient(-r, -r*0.6, r*0.6, r);
    g.addColorStop(0, color_from_shade(color, 100));
    g.addColorStop(0.25, color_from_shade(color, 40));
    g.addColorStop(0.55, color_from_shade(color, -5));
    g.addColorStop(1, color_from_shade(color, -65));
    return g;
}

function plate(draw, points, color, edge = '#c9d2da77')
{
    draw.beginPath();
    for (let i = 0, end = points.length; i < end; ++i) {
        if (i) {
            draw.lineTo(points[i][0], points[i][1]);
        }
        else {
            draw.moveTo(points[i][0], points[i][1]);
        }
    }
    draw.closePath();
    draw.fillStyle = material_gradient(draw, color);
    draw.fill();
    draw.lineWidth = 0.8;
    draw.strokeStyle = edge;
    draw.stroke();
}

function material_box(draw, x, y, w, h, color)
{
    const g = draw.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, color_from_shade(color, 55));
    g.addColorStop(0.4, color);
    g.addColorStop(1, color_from_shade(color, -40));
    draw.fillStyle = g;
    draw.fillRect(x, y, w, h);
    draw.strokeStyle = '#c7d4de55';
    draw.lineWidth = 0.8;
    draw.strokeRect(x, y, w, h);
    draw.fillStyle = '#ffffff33';
    draw.fillRect(x + 1, y + 1, w - 2, 1.2);
    draw.fillStyle = '#00000066';
    draw.fillRect(x + 1, y + h - 2, w - 2, 1.2);
}

function ship_surface(shape, color, enemy = false, type = '')
{
    return surface_asset(`ship:${shape}:${color}:${enemy}:${type}`, 160, function (draw) {
        draw.scale(2, 2);
        const points = ship_outline(shape);
        draw.save();
        draw.translate(1.7, 2.5);
        plate(draw, points, '#080b11', '#030609');
        draw.restore();
        plate(draw, points, enemy ? '#68505d' : '#758c9c');
        // Segmented wing plates, raised central spine and forward cockpit give the hull depth.
        draw.save();
        draw.beginPath();
        for (let i = 0, end = points.length; i < end; ++i) {
            const point = points[i];
            if (i) {
                draw.lineTo(...point);
            }
            else {
                draw.moveTo(...point);
            }
        }
        draw.closePath();
        draw.clip();
        for (let i = -1; i <= 1; i += 2) {
            plate(draw, [[13, i*4], [-2, i*8], [-22, i*22], [-17, i*5]], enemy ? '#443744' : '#394c5b');
            plate(draw, [[5, i*5], [-11, i*14], [-17, i*13], [-1, i*3]], color_from_shade(color, -45));
            draw.strokeStyle = '#111b2788';
            draw.lineWidth = 0.8;
            for (let j = 0; j < 4; ++j) {
                draw.beginPath();
                draw.moveTo(-17 + j*4, i*5);
                draw.lineTo(-21 + j*4, i*18);
                draw.stroke();
            }
        }
        plate(draw, [[22, 0], [1, -5], [-17, -4], [-21, 0], [-17, 4], [1, 5]], enemy ? '#937c81' : '#adbac5');
        material_box(draw, -19, -4, 6, 8, '#263b46');
        const glass = draw.createLinearGradient(0, -4, 8, 5);
        glass.addColorStop(0, '#e5fcff');
        glass.addColorStop(0.35, color);
        glass.addColorStop(1, '#0c253d');
        draw.fillStyle = glass;
        draw.beginPath();
        draw.moveTo(13, 0);
        draw.lineTo(2, -4);
        draw.lineTo(-4, -2);
        draw.lineTo(-4, 2);
        draw.lineTo(2, 4);
        draw.closePath();
        draw.fill();
        draw.strokeStyle = '#02070c';
        draw.lineWidth = 1;
        draw.stroke();
        draw.fillStyle = '#e8f0e877';
        draw.fillRect(-11, -2, 3, 4);
        draw.fillStyle = color;
        draw.fillRect(-15, -3, 1.5, 6);
        draw.restore();
        // Weapon hardpoints and engine housings follow the hull class.
        const wing = (shape >= 4) ? 14 : (shape === 2) ? 10 : 7;
        for (let i = -1; i <= 1; i += 2) {
            material_box(draw, -13, i*wing - 2, 15, 4, '#35424a');
            material_box(draw, 0, i*wing - 1.2, 7, 2.4, '#a5b2b8');
            draw.fillStyle = color;
            draw.fillRect(-17, i*wing - 2, 3, 4);
        }
        if (type === 'boss') {
            for (let i = -1; i <= 1; i += 2) {
                material_box(draw, -7, i*21 - 3, 14, 6, '#5b526b');
                draw.fillStyle = color;
                draw.fillRect(5, i*21 - 1, 8, 2);
            }
        }
    });
}

// A ship: yours, or the one a definition tells ({color, enemy, sprite: {name, length}, pose}). ghost: its place in the trail
// it leaves ({stance}), drawn as its hull alone
function render_surface_ship(x, y, angle, alpha = 1, ghost = null, definition = null)
{
    const v = definition || current_ship();
    const shape = v.shape || 0;
    const color = v.color || cyan;
    // The designer's sprite when there is one; the painted hull below while it loads, or for a ship with none
    const art = definition ? definition.sprite : ship_sprite(v);
    const tint = definition?.enemy ? surface_ship_tint(definition) : null;
    const yours = !definition && !ghost;
    let pose = definition?.pose;
    if (yours) {
        pose = player_pose;
    }
    else if (ghost) {
        pose = sprite_stances[ghost.stance];
    }
    // a ghost of the trail is the sprite alone, through the pool of copies (sprite_draw_ghost)
    if (art && ((ghost && sprite_draw_ghost(art.name, tint, art.length, x, y, angle, alpha, ghost.stance)) || sprite_draw(art.name, tint, art.length, x, y, angle, alpha, pose))) {
        // the player's ship wears what it bought
        if (yours) {
            ship_parts_draw(art.length, x, y, angle, alpha, pose);
            hull_lamps_draw(art.name, art.length, x, y, angle, pose, alpha);
        }
        if (!ghost && !is_player_vessel(x, y)) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(angle);
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = alpha;
            sprite_flames(ctx, sprite_anchors(art.name, art.length, pose).flames.main, 0.45, tint || '#9bcfff', full_fx ? Math.sin(clock*24 + x)*0.15 : 0);
            ctx.restore();
        }
        return;
    }
    const asset = ship_surface(shape, color, !!v.enemy, v.type || '');
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.globalAlpha = alpha;
    const size = v.scale || 1;
    ctx.drawImage(asset.layer, -40*size, -40*size, 80*size, 80*size);
    if (!ghost && !is_player_vessel(x, y)) {
        ctx.globalCompositeOperation = 'lighter';
        const length = ((player && (Math.hypot(player.vx, player.vy) > 30)) ? 13 : 7) + (full_fx ? Math.sin(clock*24)*2 : 0);
        for (let i = -1; i <= 1; i += 2) {
            const y = i*((shape >= 4) ? 14 : (shape === 2) ? 10 : 7)*size;
            ctx.fillStyle = `${color}33`;
            ctx.beginPath();
            ctx.moveTo(-18*size, y - 3*size);
            ctx.lineTo((-23 - length)*size, y);
            ctx.lineTo(-18*size, y + 3*size);
            ctx.fill();
            ctx.fillStyle = '#e4f9ff';
            ctx.beginPath();
            ctx.moveTo(-18*size, y - 1.1*size);
            ctx.lineTo(-26*size, y);
            ctx.lineTo(-18*size, y + 1.1*size);
            ctx.fill();
        }
    }
    ctx.restore();
}

// Its colour, and white for the moment it is hit (`hit`: true or false). The white one is asked for from the first
// frame it is seen in, and until it is there the ship keeps its own colour.
const surface_ship_hit = '#e5faff';

function surface_ship_tint({sprite: art, color, hit})
{
    const ready = (hit !== undefined) && sprite_ready(art.name, surface_ship_hit, art.length);
    return (hit && ready) ? surface_ship_hit : color;
}

function ship(x, y, angle, alpha = 1, ghost = null)
{
    render_surface_ship(x, y, angle, alpha, ghost);
    if (!ghost && player && (x === player.x) && (y === player.y)) {
        render_ship_turrets(alpha);
    }
}

// Every hostile ship sits in a red ring of four turning arcs, under its hull, so the ones to shoot stand out from
// freighters and other friendly traffic; elites get a heavier ring
function render_hostile_marks()
{
    ctx.save();
    ctx.strokeStyle = '#ff4d5e';
    ctx.globalAlpha = 0.75;
    ctx.lineCap = 'round';
    for (const enemy of enemies) {
        if ((enemy.hp <= 0) || enemy.task?.quiet || !in_view(enemy, enemy.r*2 + 40)) {
            continue;
        }
        const r = enemy_sprite(enemy).length*0.55 + 4;
        const turn = clock*0.6 + enemy.x*0.01;
        ctx.lineWidth = (enemy.elite ? 2.6 : 1.6)/zoom;
        // each arc a path of its own: in one path, a moveTo to the start of the next arc and that start as the canvas
        // rounds it lie a hair apart, a line joins them, and its corner throws a spike out of the ring
        for (let i = 0; i < 4; ++i) {
            const a = turn + (i*Math.PI)/2;
            ctx.beginPath();
            ctx.arc(enemy.x, enemy.y, r, a, a + Math.PI/3);
            ctx.stroke();
        }
    }
    render_marksman_aims();
    render_arcade_base_rings();
    ctx.restore();
}

// A marksman about to fire (arcade_aim_time) shows its aim: a dashed line through where you will be, brighter as the
// shot comes; drawn from a marksman off the screen too, since the line reaches you
function render_marksman_aims()
{
    if (!arcade.active || !player) {
        return;
    }
    ctx.lineWidth = 1.2/zoom;
    ctx.setLineDash([10/zoom, 8/zoom]);
    for (const enemy of enemies) {
        const left = (enemy.hp > 0) && enemy.marksman && !enemy.unarmed ? raider_fire_left(enemy) : 1;
        const d = distance(enemy, player);
        if ((left >= arcade_aim_time) || (d >= 900)) {
            continue;
        }
        const angle = raider_aim(enemy, player, (enemy.type === 'shooter') ? 180 + threat_wave()*4 : 210);
        ctx.globalAlpha = 0.25 + 0.6*(1 - Math.max(0, left)/arcade_aim_time);
        ctx.beginPath();
        ctx.moveTo(enemy.x + Math.cos(angle)*(enemy.r + 8), enemy.y + Math.sin(angle)*(enemy.r + 8));
        ctx.lineTo(enemy.x + Math.cos(angle)*d*1.3, enemy.y + Math.sin(angle)*d*1.3);
        ctx.stroke();
    }
    ctx.setLineDash([]);
}

// Whether any of a hostile's hull is in the window
function enemy_in_view(enemy)
{
    return in_view(enemy, enemy.r + 40);
}

function render_enemies()
{
    render_hull_dying();
    for (const enemy of enemies) {
        // a flagship's nest is drawn by its duel (boss_duels.js), a raider of a world's task by the task (arcade_tasks)
        if (!enemy_in_view(enemy) || enemy.duel_owner || enemy.task) {
            continue;
        }
        const hit = enemy.flash > 0;
        const color = hit ? surface_ship_hit : enemy.color || pink;
        const shape = (enemy.type === 'boss') ? 5 : (enemy.type === 'tank') ? 4 : (enemy.type === 'shooter') ? 1 : (enemy.type === 'splitter') ? 3 : 2;
        const scale = (enemy.type === 'boss') ? enemy.r/28 : enemy.r/21;
        render_surface_ship(enemy.x, enemy.y, raider_draw_angle(enemy), 1, null, {
            shape,
            color: enemy.color || pink,
            hit,
            scale,
            enemy: true,
            type: enemy.type,
            sprite: enemy_sprite(enemy),
            pose: (enemy.type === 'boss') ? boss_look_pose(enemy) : raider_barrels_back(enemy),
        });
        raider_gun_draw(enemy);
        if (enemy.type === 'boss') {
            boss_guns_draw(enemy);
            boss_beam_draw(enemy);
        }
        ctx.save();
        if ((enemy.type === 'lancer') && (enemy.charge_cd < 0.7) && (enemy.charge_time <= 0)) {
            ctx.strokeStyle = `${gold}66`;
            ctx.setLineDash([5, 5]);
            ctx.beginPath();
            ctx.moveTo(enemy.x, enemy.y);
            ctx.lineTo(enemy.x + Math.cos(enemy.charge_angle)*200, enemy.y + Math.sin(enemy.charge_angle)*200);
            ctx.stroke();
        }
        ctx.setLineDash([]);
        if (enemy.shield > 0) {
            ctx.strokeStyle = `${color}66`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(enemy.x, enemy.y, enemy.r + 8, clock, clock + (Math.PI*2*enemy.shield)/enemy.max_shield);
            ctx.stroke();
            shield_shimmer(enemy, enemy.r + 8);
        }
        if (enemy.armor > 0) {
            ctx.strokeStyle = '#e4dcad88';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(enemy.x, enemy.y, enemy.r + 3, 0, Math.PI*0.55);
            ctx.stroke();
        }
        if (enemy.type !== 'boss') {
            raider_bar(enemy, color);
        }
        ctx.restore();
    }
}

// What is left of a raider's hull, a bar over it once it is hit
function raider_bar(v, color)
{
    if (v.hp < v.max_hp) {
        ctx.fillStyle = '#101623';
        ctx.fillRect(v.x - v.r, v.y - v.r - 13, v.r*2, 3);
        ctx.fillStyle = color;
        ctx.fillRect(v.x - v.r, v.y - v.r - 13, (v.r*2*v.hp)/v.max_hp, 3);
    }
}

function rock_surface(id, variant = 0)
{
    return surface_asset(`rock:${id}:${variant}`, 160, function (draw) {
        const random = visual_random_from_seed(2387 + id*179 + variant*591);
        const ice = id === 5;
        const crystal = (id === 3) || (id === 7);
        const base = ice ? '#80a7b8' : (id === 6) ? '#6b3935' : (id === 1) ? '#476548' : (id === 7) ? '#302239' : (id === 2) ? '#97734f' : '#626875';
        let points = [];
        const sides = crystal ? 6 : 13;
        for (let i = 0; i < sides; ++i) {
            const a = (i/sides)*Math.PI*2;
            const r = ice ? 40 + random()*17 : crystal ? ((i % 2) ? 29 : 60) : 42 + random()*17;
            points.push([Math.cos(a)*r, Math.sin(a)*r]);
        }
        draw.save();
        draw.translate(3, 5);
        plate(draw, points, '#06090e', '#000000');
        draw.restore();
        plate(draw, points, base, '#bfc7c333');
        draw.save();
        draw.beginPath();
        for (let i = 0, end = points.length; i < end; ++i) {
            const point = points[i];
            if (i) {
                draw.lineTo(...point);
            }
            else {
                draw.moveTo(...point);
            }
        }
        draw.closePath();
        draw.clip();
        for (let i = 0; i < 18; ++i) {
            const x = (random() - 0.5)*110;
            const y = (random() - 0.5)*110;
            const r = 3 + random()*12;
            if (ice || crystal) {
                const p = [
                    [x - r, y - r],
                    [x + r, y - r*0.5],
                    [x + r*0.3, y + r],
                    [x - r*0.6, y + r*0.4],
                ];
                plate(draw, p, color_from_shade(base, Math.round(random()*60 - 20)), '#b9f3ff22');
            }
            else {
                const g = draw.createRadialGradient(x - 2, y - 3, 1, x, y, r);
                g.addColorStop(0, '#05080977');
                g.addColorStop(0.7, '#08090c44');
                g.addColorStop(1, '#d9c8ae22');
                draw.fillStyle = g;
                draw.beginPath();
                draw.arc(x, y, r, 0, Math.PI*2);
                draw.fill();
            }
        }
        for (let i = 0; i < 7; ++i) {
            const a = (i/7)*Math.PI*2;
            const x = Math.cos(a)*random()*45;
            const y = Math.sin(a)*random()*45;
            draw.strokeStyle = ice ? '#c9f4ff88' : (id === 6) ? '#ff9e4b' : (id === 7) ? '#a576be55' : '#13151688';
            draw.lineWidth = (id === 6) ? 2.5 : 0.9;
            draw.beginPath();
            draw.moveTo(x, y);
            draw.lineTo(x + 13, y + 9);
            draw.lineTo(x + 6, y + 17);
            draw.stroke();
        }
        draw.restore();
    });
}

function scenery_surface(id, variant)
{
    if ([2, 5, 6, 7].includes(id)) {
        return rock_surface(id, variant);
    }
    return surface_asset(`scenery:${id}:${variant}`, 160, function (draw) {
        if (id === 1) {
            const g = draw.createRadialGradient(-10, -15, 3, 0, 0, 57);
            g.addColorStop(0, '#a0b568');
            g.addColorStop(0.4, '#54764e');
            g.addColorStop(1, '#122a28');
            for (let i = 0; i < 5; ++i) {
                const a = (i/5)*Math.PI*2;
                draw.save();
                draw.rotate(a);
                draw.fillStyle = g;
                draw.beginPath();
                draw.ellipse(16, 0, 40, 15, 0.2, 0, Math.PI*2);
                draw.fill();
                draw.strokeStyle = '#8ba67755';
                draw.stroke();
                draw.restore();
            }
            draw.fillStyle = '#c9e9ae';
            draw.beginPath();
            draw.arc(-4, -2, 7, 0, Math.PI*2);
            draw.fill();
            return;
        }
        if (id === 3) {
            plate(draw, [[0, -62], [26, -14], [13, 49], [-14, 62], [-27, 8]], '#789abb');
            plate(draw, [[0, -62], [0, 23], [-14, 62], [-27, 8]], '#284676');
            plate(draw, [[0, -62], [26, -14], [0, 23]], '#bddae8');
            draw.fillStyle = '#9cffff';
            draw.fillRect(-3, -18, 6, 23);
            return;
        }
        for (let i = -1; i <= 1; i += 2) {
            material_box(draw, i*27 - 17, -16, 34, 32, '#253c65');
            draw.strokeStyle = '#83a5bd66';
            draw.lineWidth = 0.7;
            for (let j = 0; j < 5; ++j) {
                draw.beginPath();
                draw.moveTo(i*27 - 15 + j*7, -15);
                draw.lineTo(i*27 - 15 + j*7, 15);
                draw.stroke();
            }
            draw.beginPath();
            draw.moveTo(i*27 - 16, 0);
            draw.lineTo(i*27 + 16, 0);
            draw.stroke();
        }
        material_box(draw, -12, -24, 24, 48, (id === 4) ? '#5c5164' : '#7c8994');
        material_box(draw, -7, -14, 14, 28, '#37444c');
        draw.fillStyle = worlds[id].accent;
        draw.fillRect(-4, -8, 8, 4);
        draw.strokeStyle = '#cad9e2';
        draw.lineWidth = 2;
        draw.beginPath();
        draw.moveTo(0, -24);
        draw.lineTo(0, -49);
        draw.stroke();
        draw.fillStyle = '#afc1c8';
        draw.beginPath();
        draw.ellipse(0, -43, 15, 5, 0, 0, Math.PI*2);
        draw.fill();
    });
}

function render_map()
{
    ctx.save();
    ctx.strokeStyle = `${worlds[campaign.world].accent}22`;
    ctx.lineWidth = 2;
    ctx.strokeRect(12, 12, world.w - 24, world.h - 24);
    for (let i = 0, end = scenery.length; i < end; ++i) {
        const v = scenery[i];
        if (!in_view(v, v.r + 30)) {
            continue;
        }
        const size = v.r*1.45;
        // Scenery is background: the ship flies through it, so it is as dim in every world as it is in the darkest ones;
        // at 0.22 in Haven, Verdant, Ion Reach and Obsidian their crystal shards and hulls passed for rocks to hit
        const alpha = 0.08;
        // every fourth is a satellite where the world has them (Haven), faded like the rest and turning slowly
        const satellite = ((i % 4) === 3) && world_art(`satellite-${(i % 3) + 1}`);
        if (satellite && sprite_draw_box(satellite, null, size*0.7, v.x, v.y, v.angle + clock*0.05, alpha + 0.1)) {
            continue;
        }
        const art = world_art(`scenery-${(i % 3) + 1}`);
        if (art && sprite_draw_still(art, null, size, v.x, v.y, v.angle, alpha)) {
            continue;
        }
        const asset = scenery_surface(campaign.world, i % 7);
        ctx.save();
        ctx.translate(v.x, v.y);
        ctx.rotate(v.angle);
        ctx.globalAlpha = alpha;
        ctx.drawImage(asset.layer, -size/2, -size/2, size, size);
        ctx.restore();
    }
    ctx.restore();
}

// The drawing a rock is drawn from, one of the world's asteroids by the rock's turn; null where the world has none
function ore_art(v)
{
    const variant = Math.abs(Math.floor(v.angle*11)) % 7;
    return world_art(v.resource ? `asteroid-rich-${(variant % 3) + 1}` : `asteroid-${(variant % 4) + 1}`);
}

// A rock broken (base_damage_ore): its drawing in pieces (rock_break). A cliff falls its own way.
function ore_pieces(v)
{
    const art = (v.type === 'cliff') ? null : ore_art(v);
    if (art) {
        rock_break(art, v.resource ? ore_color(v) : null, v.r*2.5, v);
    }
}

function render_world_ore(v)
{
    // a cliff has its own drawing (render_cliffs)
    if ((v.type === 'cliff') || !in_view(v, v.r + 8)) {
        return;
    }
    const variant = Math.abs(Math.floor(v.angle*11)) % 7;
    // The designer's asteroids: a rich one shows veins of the world's resource in its colour, and flashes when hit
    const art = ore_art(v);
    if (art && sprite_draw_still(art, v.resource ? ore_color(v) : null, v.r*2.5, v.x, v.y, v.angle)) {
        if (v.flash > 0) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = '#fff7c633';
            ctx.beginPath();
            ctx.arc(v.x, v.y, v.r*0.9, 0, Math.PI*2);
            ctx.fill();
            ctx.restore();
        }
        ore_hp_bar(v);
        return;
    }
    const asset = rock_surface(campaign.world, variant);
    const size = v.r*2.55;
    ore_glow(v);
    ctx.save();
    ctx.translate(v.x, v.y);
    ctx.rotate(v.angle);
    ctx.drawImage(asset.layer, -size/2, -size/2, size, size);
    ore_veins(v);
    ctx.fillStyle = (v.flash > 0) ? '#fff7c6' : '#dfb857';
    ctx.strokeStyle = '#fff1b666';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(v.r*0.08, -v.r*0.25);
    ctx.lineTo(v.r*0.3, -v.r*0.08);
    ctx.lineTo(v.r*0.14, v.r*0.1);
    ctx.lineTo(-v.r*0.05, -v.r*0.04);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ore_hp_bar(v);
}

function ore_hp_bar(v)
{
    if (v.hp < v.max_hp) {
        ctx.fillStyle = '#0b1222';
        ctx.fillRect(v.x - v.r, v.y - v.r - 9, v.r*2, 3);
        ctx.fillStyle = gold;
        ctx.fillRect(v.x - v.r, v.y - v.r - 9, (v.r*2*v.hp)/v.max_hp, 3);
    }
}

function station_surface(id)
{
    return surface_asset(`station:${id}`, 512, function (draw) {
        const accent = worlds[id].accent;
        const base = (id === 2) ? '#847262' : (id === 5) ? '#8bafc0' : (id === 7) ? '#514560' : '#77838f';
        const random = visual_random_from_seed(781 + id*18);
        draw.fillStyle = '#00000055';
        draw.beginPath();
        draw.ellipse(7, 14, 163, 128, 0, 0, Math.PI*2);
        draw.fill();
        if (id === 1) {
            for (let i = 0; i < 7; ++i) {
                draw.save();
                draw.rotate((i/7)*Math.PI*2);
                const g = draw.createLinearGradient(15, -28, 130, 30);
                g.addColorStop(0, '#94af6c');
                g.addColorStop(0.6, '#496d48');
                g.addColorStop(1, '#172b2b');
                draw.fillStyle = g;
                draw.beginPath();
                draw.ellipse(80, 0, 71, 27, 0, 0, Math.PI*2);
                draw.fill();
                draw.strokeStyle = '#b4ca8566';
                draw.stroke();
                draw.strokeStyle = '#233c2e';
                draw.beginPath();
                draw.moveTo(27, 0);
                draw.lineTo(146, 0);
                draw.stroke();
                draw.restore();
            }
        }
        else if ((id === 2) || (id === 4)) {
            material_box(draw, -78, -70, 156, 140, base);
            for (let i = -1; i <= 1; i += 2) {
                for (let j = -1; j <= 1; j += 2) {
                    const tank = draw.createLinearGradient(i*113 - 29, j*49, i*113 + 29, j*49);
                    tank.addColorStop(0, color_from_shade(base, 45));
                    tank.addColorStop(0.4, base);
                    tank.addColorStop(1, color_from_shade(base, -40));
                    draw.fillStyle = tank;
                    draw.beginPath();
                    draw.ellipse(i*113, j*49, 29, 43, 0, 0, Math.PI*2);
                    draw.fill();
                    draw.strokeStyle = '#10161d';
                    draw.lineWidth = 3;
                    draw.stroke();
                    draw.strokeStyle = '#d3c3ae55';
                    draw.lineWidth = 1;
                    draw.beginPath();
                    draw.ellipse(i*113 - 3, j*49 - 5, 22, 31, 0, Math.PI, Math.PI*2);
                    draw.stroke();
                }
            }
        }
        else if (id === 7) {
            for (let i = 0; i < 8; ++i) {
                draw.save();
                draw.rotate((i/8)*Math.PI*2);
                plate(draw, [[21, -17], [178, 0], [21, 17]], base);
                plate(draw, [[28, -9], [153, 0], [28, 5]], '#251e35');
                draw.restore();
            }
        }
        else {
            draw.strokeStyle = '#0d1723';
            draw.lineWidth = 31;
            draw.beginPath();
            draw.arc(0, 0, (id === 3) ? 110 : 94, 0, Math.PI*2);
            draw.stroke();
            draw.strokeStyle = material_gradient(draw, base, 140);
            draw.lineWidth = 23;
            draw.beginPath();
            draw.arc(0, 0, (id === 3) ? 110 : 94, 0, Math.PI*2);
            draw.stroke();
            draw.strokeStyle = `${accent}66`;
            draw.lineWidth = 3;
            draw.beginPath();
            draw.arc(0, 0, (id === 3) ? 103 : 88, 0.2, Math.PI*1.6);
            draw.stroke();
            const count = (id === 5) ? 6 : 4;
            for (let i = 0; i < count; ++i) {
                draw.save();
                draw.rotate((i/count)*Math.PI*2);
                material_box(draw, 72, -18, 92, 36, base);
                material_box(draw, 101, -11, 46, 22, '#1b334c');
                draw.fillStyle = accent;
                draw.fillRect(103, -8, 3, 16);
                draw.restore();
            }
        }
        const p = [];
        for (let i = 0; i < 8; ++i) {
            const a = (i/8)*Math.PI*2;
            p.push([Math.cos(a)*61, Math.sin(a)*61]);
        }
        plate(draw, p, base);
        plate(
            draw,
            p.map(v => [v[0]*0.77, v[1]*0.77]),
            '#283746'
        );
        const core = draw.createRadialGradient(-7, -9, 3, 0, 0, 32);
        core.addColorStop(0, '#f2ffff');
        core.addColorStop(0.25, accent);
        core.addColorStop(1, color_from_shade(accent, -95));
        draw.fillStyle = core;
        draw.beginPath();
        draw.arc(0, 0, 30, 0, Math.PI*2);
        draw.fill();
        draw.strokeStyle = '#d7e9ed88';
        draw.lineWidth = 3;
        draw.stroke();
        for (let i = 0; i < 42; ++i) {
            const a = random()*Math.PI*2;
            const r = 65 + random()*84;
            const x = Math.cos(a)*r;
            const y = Math.sin(a)*r;
            draw.fillStyle = (i % 3) ? accent : '#e8e4d0';
            draw.fillRect(x, y, 2.2, 1.2);
        }
    });
}

function render_world_station()
{
    if (!in_view(station, station_shelter + 50)) {
        return;
    }
    const asset = station_surface(campaign.world);
    const w = worlds[campaign.world];
    // the drawing fills about 97.5% of its canvas, so its box is a little wider than the station is long
    const box = station_size*1.025;
    ctx.save();
    ctx.strokeStyle = `${w.accent}18`;
    ctx.setLineDash([5, 15]);
    ctx.beginPath();
    ctx.arc(station.x, station.y, station_shelter, 0, Math.PI*2);
    ctx.stroke();
    ctx.setLineDash([]);
    // The designer's station turns its habitat ring slowly; its berths reach the edge, so the name goes below them
    const art = world_art('station');
    const drawn = art && sprite_draw_still(art, w.accent, box, station.x, station.y, 0, 1, clock*0.04);
    if (!drawn) {
        ctx.drawImage(asset.layer, station.x - box/2, station.y - box/2, box, box);
    }
    const [name, line] = arcade.active ? ['DEPOT', arcade_depot_over() ? 'Closed' : 'Opens between worlds'] : [w.station.toUpperCase(), 'Station · R dock'];
    world_label(station.x, station.y + station_size/2 + 70, name, line, w.accent);
    ctx.restore();
}

// The gate's frame; true when it is the designer's drawing
function render_gate_shell(v, world_gate)
{
    const radius = world_gate ? 82 : 55;
    // The designer's gates, in the colour of where they lead; the inner ring turns, a jump gate's lights run backwards
    const art = world_art(world_gate ? 'world-gate' : 'jump-gate');
    teleport_warm(v, world_gate);
    if (art && sprite_draw_still(art, v.color, radius*2.9, v.x, v.y, 0, 1, clock*(world_gate ? 0.15 : -0.25) + teleport_gate_spin(v))) {
        return true;
    }
    const asset = surface_asset(`gate:${v.color}`, 192, function (draw) {
        draw.strokeStyle = '#050c18';
        draw.lineWidth = 20;
        draw.beginPath();
        draw.arc(0, 0, 65, 0, Math.PI*2);
        draw.stroke();
        draw.strokeStyle = material_gradient(draw, '#8894a2', 75);
        draw.lineWidth = 12;
        draw.stroke();
        for (let i = 0; i < 8; ++i) {
            draw.save();
            draw.rotate((i/8)*Math.PI*2);
            material_box(draw, 57, -6, 25, 12, '#62717e');
            draw.fillStyle = v.color;
            draw.fillRect(60, -3, 12, 6);
            draw.restore();
        }
    });
    ctx.drawImage(asset.layer, v.x - radius*1.45, v.y - radius*1.45, radius*2.9, radius*2.9);
    return false;
}

function render_singularity_surface(v)
{
    const asset = surface_asset('singularity', 256, function (draw) {
        const g = draw.createRadialGradient(0, 0, 28, 0, 0, 123);
        g.addColorStop(0, '#000000');
        g.addColorStop(0.26, '#ffcc7955');
        g.addColorStop(0.55, '#b9454922');
        g.addColorStop(1, '#9c294f00');
        draw.fillStyle = g;
        draw.fillRect(-128, -128, 256, 256);
        for (let i = 0; i < 9; ++i) {
            draw.strokeStyle = (i % 2) ? '#ffd1a178' : '#ec765353';
            draw.lineWidth = 3 + i*0.4;
            draw.beginPath();
            draw.ellipse(0, 0, 42 + i*5, 14 + i*2, -0.23, 0, Math.PI*2);
            draw.stroke();
        }
        draw.fillStyle = '#000';
        draw.beginPath();
        draw.arc(0, 0, 34, 0, Math.PI*2);
        draw.fill();
        draw.strokeStyle = '#f2ac71';
        draw.lineWidth = 1.8;
        draw.stroke();
    });
    const size = v.core*7.2;
    // The designer's black hole, its core as wide as the fatal core, its accretion disk turning
    const art = world_art('black-hole');
    const drawn = art && sprite_draw_still(art, null, v.core*5.3, v.x, v.y, 0, 1, clock*0.35 + v.phase);
    if (!drawn) {
        ctx.drawImage(asset.layer, v.x - size/2, v.y - size/2, size, size);
    }
    ctx.save();
    ctx.strokeStyle = '#ff9b7555';
    ctx.lineWidth = 1;
    if (!drawn) {
        ctx.beginPath();
        ctx.ellipse(v.x, v.y, v.core*2.6, v.core*0.9, -0.23, clock*0.2, clock*0.2 + Math.PI*0.9);
        ctx.stroke();
    }
    world_label(v.x, v.y + v.core + 60, 'BLACK HOLE', 'Fatal core', pink);
    ctx.restore();
}

function ship_svg(v)
{
    // The designer's sprite, alive: see hangar_preview.js
    if (sprite(ship_sprite(v).name)) {
        return hangar_preview_html(v);
    }
    const points = ship_outline(v.shape)
        .map(vv => vv.join(','))
        .join(' ');
    return `<svg viewBox="-38 -32 76 64" aria-label="${v.name}"><defs><linearGradient id="hull_${v.id}" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="#dce6ee"/><stop offset=".4" stop-color="#8496a8"/><stop offset="1" stop-color="#293846"/></linearGradient></defs><polygon points="${points}" fill="url(#hull_${v.id})" stroke="#c8d5df" stroke-width=".7"/><path d="M19 0L-5 -5L-19 -3L-19 3L-5 5Z" fill="#c4d0d9"/><path d="M12 0L-4 -4L-7 0L-4 4Z" fill="${v.color}"/><path d="M-21 -7L-32 -7M-21 7L-32 7" stroke="${v.color}" stroke-width="3"/></svg>`;
}

function render_pickups()
{
    const radius = magnetic_radius();
    for (const pickup of pickups) {
        if (!in_view(pickup, radius)) {
            continue;
        }
        const color = pickup_color(pickup);
        const art = `pickups/${pickup_art(pickup)}`;
        if (sprite(art)) {
            const ore = (pickup.type === 'cargo') && resource_of(pickup.key);
            const alpha = (pickup.life < 5) ? 0.5 + Math.sin(clock*10)*0.3 : 1;
            if (sprite_draw_box(art, ore ? color : null, sprite_sizes.pickup, pickup.x, pickup.y, Math.sin(clock*1.5 + pickup.x)*0.25, alpha)) {
                pickup_tether(pickup, color, radius);
                continue;
            }
        }
        const asset = surface_asset(`pickup:${pickup.type}${pickup.key ? `:${pickup.key}` : ''}`, 64, function (draw) {
            material_box(draw, -13, -11, 26, 22, '#55616e');
            material_box(draw, -10, -8, 20, 16, '#152635');
            draw.fillStyle = color;
            if (pickup.type === 'artifact') {
                plate(draw, [[0, -8], [7, 0], [0, 8], [-7, 0]], '#a68733', gold);
                draw.fillStyle = '#ffe8a4';
                draw.fillRect(-1, -4, 2, 5);
            }
            else {
                draw.fillRect(-6, -1, 12, 2);
                if ((pickup.type === 'medkit') || (pickup.type === 'health')) {
                    draw.fillRect(-1, -6, 2, 12);
                }
                else if (pickup.type === 'cargo') {
                    draw.fillRect(-6, -5, 12, 2);
                    draw.fillRect(-6, 3, 12, 2);
                }
                else if (pickup.type === 'energy') {
                    draw.beginPath();
                    draw.moveTo(1, -7);
                    draw.lineTo(-4, 1);
                    draw.lineTo(1, 0);
                    draw.lineTo(-1, 7);
                    draw.lineTo(5, -2);
                    draw.lineTo(0, -1);
                    draw.closePath();
                    draw.fill();
                }
            }
            draw.fillStyle = color;
            draw.fillRect(-12, -10, 2, 2);
            draw.fillRect(10, 8, 2, 2);
        });
        const size = (pickup.type === 'artifact') ? 26 : 32;
        ctx.save();
        ctx.globalAlpha = (pickup.life < 5) ? 0.5 + Math.sin(clock*10)*0.3 : 1;
        ctx.drawImage(asset.layer, pickup.x - size/2, pickup.y - size/2, size, size);
        ctx.restore();
        pickup_tether(pickup, color, radius);
    }
    render_pickup_glints();
}

// The pickup's file among the drawings, the same in every world: a cargo canister of a resource is an ore chunk
function pickup_art(pickup)
{
    if (pickup.type === 'cargo') {
        return resource_of(pickup.key) ? 'pickup-ore' : 'pickup-cargo';
    }
    return `pickup-${{health: 'repair', artifact: 'salvage'}[pickup.type] || pickup.type}`;
}

// A faint line from a pickup within the magnet's reach to the ship
function pickup_tether(pickup, color, radius)
{
    if (full_fx && (distance(pickup, player) < radius)) {
        ctx.save();
        ctx.globalAlpha = 0.16;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pickup.x, pickup.y);
        ctx.lineTo(player.x, player.y);
        ctx.stroke();
        ctx.restore();
    }
}
