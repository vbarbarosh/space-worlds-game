// A ship that blows up breaks into pieces of its own hull: two or three for a raider, five for a flagship, three for
// your ship. Each piece is the ship's drawing cut along jagged lines through its middle, burnt dark, its cut edges
// glowing and cooling as it tumbles away and fades. The guns it carried are thrown off their mounts whole. Only with
// full effects, as the wrecks; the newest 24 are kept.
// Their randomness is the explosions' own (explosion_random).
// A rock that breaks does the same with its own drawing (rock_break), cold: darkened a little, no edge glowing. Its
// pieces are counted apart, eight in flight at most, so a field that goes up in a chain takes no hull's pieces away
// and adds little to the heaviest frames.
let hull_pieces = [];
const hull_piece_limit = 24;
const rock_piece_limit = 8;
// A flagship stays whole through the chain of blasts across it (explode_flagship) and breaks with the last one: here it
// is until then (hull_break_flagship). It slides to a stop: at its speed for so many seconds, no farther than this. A
// blast by it throws it off by so much and turns it by so much, over about so long, and whitens it a moment.
let hull_dying = [];
const hull_dying_slide = {time: 0.15, most: 30};
const hull_dying_jolt = {off: 6, turn: 0.05, time: 0.08, white: 0.05};

// A raster with `color` laid over its drawn pixels, `amount` of the way (a burnt hull, a dark far rock, a hull lit by
// a blast): made once per raster, colour and amount, and dropped with the rest past 96
const sprite_tints = new Map();
pictures_keep(function () {
    sprite_tints.clear();
    // (a piece in flight holds its own two)
    hull_pieces = [];
    hull_dying = [];
});

function sprite_tint(raster, color, amount)
{
    let by_key = sprite_tints.get(raster);
    if (!by_key) {
        if (sprite_tints.size >= 96) {
            sprite_tints.clear();
        }
        by_key = new Map();
        sprite_tints.set(raster, by_key);
    }
    const key = `${color}:${amount}`;
    let out = by_key.get(key);
    if (!out) {
        out = picture_canvas(raster.width, raster.height);
        const draw = out.getContext('2d');
        draw.drawImage(raster, 0, 0);
        draw.globalCompositeOperation = 'source-atop';
        draw.globalAlpha = amount;
        draw.fillStyle = color;
        draw.fillRect(0, 0, out.width, out.height);
        by_key.set(key, out);
    }
    return out;
}

// A raider killed (kill in combat.js): its hull in pieces where it was, going the way it flew
function hull_break_enemy(enemy)
{
    if (enemy.type === 'boss') {
        hull_break_flagship(enemy);
        return;
    }
    const art = enemy_sprite(enemy);
    const drift = raider_trail_velocity(enemy);
    const count = (enemy.type === 'tank') ? 3 : (enemy.type === 'shard') ? 2 : 2 + Math.floor(explosion_random()*2);
    hull_break_add(art.name, enemy.color || pink, art.length, enemy.x, enemy.y, raider_draw_angle(enemy), drift, count, 0);
    const {gun} = enemy;
    if (gun && !gun.hull) {
        hull_break_gun(gun.weapon, gun.box, enemy, raider_gun_point(enemy, gun, {x: 0, y: 0}), gun.a, drift, 0);
    }
}

// A flagship killed: whole until the last blast of its chain, then in pieces where it came to a stop. What crushes it
// (`crushed`: jaws, all the iron of a world) breaks it there and then. One that its world's task draws (arcade_tasks)
// comes apart by the task's own drawing.
function hull_break_flagship(enemy)
{
    if (enemy.task || !full_fx) {
        return;
    }
    const drift = raider_trail_velocity(enemy);
    if (enemy.crushed) {
        hull_break_whole(enemy, drift);
        return;
    }
    const speed = Math.hypot(drift.x, drift.y);
    const slide = speed ? Math.min(speed*hull_dying_slide.time, hull_dying_slide.most)/speed : 0;
    // a stand-in of its own: the game may do as it likes with the one that is dead
    const body = {...enemy, x: enemy.x + drift.x*slide, y: enemy.y + drift.y*slide};
    boss_look_copy(enemy, body);
    hull_dying.push({body, from: {x: enemy.x - body.x, y: enemy.y - body.y}, t: 0, jolt: {x: 0, y: 0, turn: 0, t: 9}});
}

// A flagship's hull in pieces, going the way `drift`, its guns thrown off with them
function hull_break_whole(enemy, drift)
{
    const art = enemy_sprite(enemy);
    hull_break_add(art.name, enemy.color || pink, art.length, enemy.x, enemy.y, enemy.angle, drift, 5, 0);
    for (const {gun, x, y} of boss_guns_out(enemy)) {
        hull_break_gun(gun.weapon, gun.box, enemy, {x, y}, gun.a, drift, 0);
    }
}

// Your ship, under its last blast (explode_ship_death)
function hull_break_player()
{
    if (!player) {
        return;
    }
    const art = ship_sprite(current_ship());
    const drift = {x: player.vx*0.3, y: player.vy*0.3};
    hull_break_add(art.name, null, art.length, player.x, player.y, player.angle, drift, 3, 0.3, false, player_pose_stance());
    const guns = mounted_weapons();
    const points = mount_points();
    for (let i = 0, end = points.length; i < end; ++i) {
        if (guns[i]) {
            const {x, y} = points[i];
            const mount = {
                x: player.x + Math.cos(player.angle)*x - Math.sin(player.angle)*y,
                y: player.y + Math.sin(player.angle)*x + Math.cos(player.angle)*y,
            };
            hull_break_gun(guns[i], gun_boxes[points[i].size], player, mount, player.turret_angle ?? player.angle, drift, 0.3);
        }
    }
}

// A gun thrown off its mount (x, y) as the hull round `middle` breaks: whole, burnt as the hull's pieces are, the root
// it was torn off by glowing. It goes the way its mount lies from the middle, faster than the pieces and turning over.
function hull_break_gun(weapon, box, middle, {x, y}, angle, drift, delay)
{
    const name = `weapons/turret-${weapon.id}`;
    const s = sprite(name);
    const raster = (full_fx && s) ? sprite_raster(name, weapon.color, Math.min(256, sprite_raster_px(s, box, {a: dpr*scale*zoom, b: 0}))) : null;
    if (!raster) {
        return;
    }
    const half = box/2;
    const whole = [{x: -half, y: -half}, {x: half, y: -half}, {x: half, y: half}, {x: -half, y: half}];
    const root = [{x: -box*0.1, y: 0}, {x: box*0.1, y: 0}];
    const heading = Math.atan2(y - middle.y, x - middle.x) + (explosion_random() - 0.5)*2.4;
    const speed = box*(1.6 + explosion_random()*1.2);
    hull_pieces.push({
        ...hull_piece_cut(raster, box, whole, [root], false),
        x,
        y,
        angle,
        vx: drift.x + Math.cos(heading)*speed,
        vy: drift.y + Math.sin(heading)*speed,
        spin: ((explosion_random() < 0.5) ? -1 : 1)*(3 + explosion_random()*4),
        t: -delay,
        duration: 1.5 + explosion_random()*0.4,
        cold: false,
    });
    hull_pieces_trim();
}

// A rock broken (base_damage_ore) or a drifting rock or wreck shot apart (drifting_debris_hit): three or four pieces
// of the drawing `name` it was drawn from, `size` across, where `rock` was and going its way. With no room left for
// four (a chain of rocks), it breaks without: the pieces in flight are not cut short for it.
function rock_break(name, color, size, rock)
{
    if (!full_fx) {
        return;
    }
    let flying = 0;
    for (const v of hull_pieces) {
        flying += v.cold ? 1 : 0;
    }
    if (flying + 4 > rock_piece_limit) {
        return;
    }
    const count = 3 + Math.floor(explosion_random()*2);
    hull_break_add(name, color, (size*sprite_span)/256, rock.x, rock.y, rock.angle, {x: (rock.vx || 0)*0.5, y: (rock.vy || 0)*0.5}, count, 0, true);
}

// `count` pieces of the drawing `name` (its accent `color`) drawn `length` long at x, y turned to angle, flying apart
// from `delay` seconds on, drifting with `drift` (units a second). Each piece is its outline and its cut edges; a frame
// draws it from the ship's raster under a clip (hull_piece_cut). cold: a rock's pieces, with no glow; stance: how the
// hull stood (sprite_stances).
function hull_break_add(name, color, length, x, y, angle, drift, count, delay, cold = false, stance = 'rest')
{
    const s = sprite(name);
    if (!full_fx || !s) {
        return;
    }
    const canvas_size = (length*256)/sprite_span;
    // the picture the ship is drawn from in the world (render): a kill comes between frames, under the screen's
    // transform
    const px = Math.min(512, sprite_raster_px(s, canvas_size, {a: dpr*scale*zoom, b: 0}));
    const picture = sprite_hull_picture(name, color, px, stance);
    if (!picture) {
        return;
    }
    const size = canvas_size*picture.span;
    const r = length*0.62;
    // the cuts: jagged lines from a point near the middle out past the hull, each shared by the two pieces either side
    const start = explosion_random()*Math.PI*2;
    const middle = {x: (explosion_random() - 0.5)*r*0.25, y: (explosion_random() - 0.5)*r*0.25};
    const cuts = [];
    for (let i = 0; i < count; ++i) {
        const a = start + (i/count)*Math.PI*2 + (explosion_random() - 0.5)*(2.4/count);
        const line = [middle];
        for (let j = 1; j <= 4; ++j) {
            const d = (j < 4) ? (r*j)/3 : size;
            const off = (j < 3) ? (explosion_random() - 0.5)*r*0.35 : 0;
            line.push({x: middle.x + Math.cos(a)*d - Math.sin(a)*off, y: middle.y + Math.sin(a)*d + Math.cos(a)*off});
        }
        cuts.push({a, line});
    }
    const big = length > 150;
    for (let i = 0; i < count; ++i) {
        const one = cuts[i];
        const two = cuts[(i + 1) % count];
        const a1 = one.a;
        const a2 = (two.a > a1) ? two.a : two.a + Math.PI*2;
        // the piece: out along one cut, round past the drawing's corners, back along the next
        const points = [...one.line];
        for (let k = 1; k < 4; ++k) {
            const a = a1 + ((a2 - a1)*k)/4;
            points.push({x: middle.x + Math.cos(a)*size, y: middle.y + Math.sin(a)*size});
        }
        for (let k = two.line.length - 1; k > 0; --k) {
            points.push(two.line[k]);
        }
        const piece = hull_piece_cut(picture.raster, size, points, [one.line, two.line], cold);
        // away from the middle along the piece's own bisector, in the world's frame
        const heading = angle + (a1 + a2)/2;
        const speed = length*(big ? 0.18 + explosion_random()*0.15 : 0.9 + explosion_random()*0.9);
        hull_pieces.push({
            ...piece,
            x,
            y,
            angle,
            vx: drift.x + Math.cos(heading)*speed,
            vy: drift.y + Math.sin(heading)*speed,
            spin: (explosion_random() - 0.5)*(big ? 0.5 : 4),
            t: -delay,
            duration: big ? 3.2 : 1.3 + explosion_random()*0.5,
            cold,
            big,
        });
    }
    hull_pieces_trim();
}

// The oldest hull pieces go past their limit, but for the big ones, a flagship's five; the rocks' are held to theirs
// before they are made (rock_break)
function hull_pieces_trim()
{
    let over = -hull_piece_limit;
    for (const v of hull_pieces) {
        over += v.cold ? 0 : 1;
    }
    if (over > 0) {
        hull_pieces = hull_pieces.filter(v => v.cold || v.big || (over-- <= 0));
    }
}

// The piece of the drawing inside `points` and its cut `edges`, drawn each frame from two tints of the ship's raster
// made once per kind (burnt dark, and glowing hot) under clips: no canvas of its own. A canvas a piece, made at each
// kill and drawn once or twice, made every frame with pieces in view several times slower to draw on a software canvas
// (bin/perf fight-w3-z100: frame p95 12 to 150 ms; on the GPU path a texture per canvas). A cold piece (a rock's) is
// darkened less and has no hot tint.
function hull_piece_cut(raster, size, points, edges, cold)
{
    const half = size/2;
    let left = half;
    let top = half;
    let right = -half;
    let bottom = -half;
    for (const point of points) {
        left = Math.min(left, point.x);
        top = Math.min(top, point.y);
        right = Math.max(right, point.x);
        bottom = Math.max(bottom, point.y);
    }
    // the glow: a band along each cut, as wide as the old stroke, as a closed outline to clip by
    const band = Math.max(1.5, size*0.035);
    const bands = edges.map(function (edge) {
        const there = [];
        const back = [];
        for (let i = 0; i < edge.length; ++i) {
            const a = edge[Math.max(0, i - 1)];
            const b = edge[Math.min(edge.length - 1, i + 1)];
            const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
            const nx = (-(b.y - a.y)/d)*band;
            const ny = ((b.x - a.x)/d)*band;
            there.push({x: edge[i].x + nx, y: edge[i].y + ny});
            back.unshift({x: edge[i].x - nx, y: edge[i].y - ny});
        }
        return [...there, ...back];
    });
    return {
        burnt: sprite_tint(hull_piece_raster(raster), '#140e10', cold ? 0.25 : 0.45),
        hot: cold ? null : sprite_tint(hull_piece_raster(raster), '#ffc070', 1),
        size,
        points,
        bands,
        w: Math.min(half, right) - Math.max(-half, left),
        h: Math.min(half, bottom) - Math.max(-half, top),
    };
}

// The ship's raster at half its pixels for its pieces: a burnt piece tumbling away loses nothing by it, and a frame
// with pieces in view draws a quarter of the image bytes (the canvas holds a frame's drawing until the images it draws
// pass a limit, then draws it at once, in the middle of the frame)
const hull_piece_rasters = new WeakMap();

function hull_piece_raster(raster)
{
    let out = hull_piece_rasters.get(raster);
    if (!out) {
        out = picture_canvas(Math.max(1, Math.round(raster.width/2)), Math.max(1, Math.round(raster.height/2)));
        out.getContext('2d').drawImage(raster, 0, 0, out.width, out.height);
        hull_piece_rasters.set(raster, out);
    }
    return out;
}

function hull_piece_path(points)
{
    for (let i = 0; i < points.length; ++i) {
        if (i) {
            ctx.lineTo(points[i].x, points[i].y);
        }
        else {
            ctx.moveTo(points[i].x, points[i].y);
        }
    }
    ctx.closePath();
}

// The flagships going down, a frame on: each blast that goes off by one jolts it, away from the blast, and the last
// breaks it
function update_hull_dying(dt)
{
    if (!hull_dying.length) {
        return;
    }
    for (const v of hull_dying) {
        const {body} = v;
        v.t += dt;
        v.jolt.t += dt;
        for (const blast of explosions) {
            if ((blast.kind === 'blast') && (blast.t > 0) && (blast.t <= dt) && (distance(blast, body) < body.r*1.5)) {
                const a = Math.atan2(body.y - blast.y, body.x - blast.x);
                v.jolt = {x: Math.cos(a), y: Math.sin(a), turn: Math.sin(a - body.angle), t: 0};
            }
        }
        boss_look_down(body, dt);
        if (v.t >= explosion_flagship.last) {
            hull_break_whole(body, {x: 0, y: 0});
        }
    }
    hull_dying = hull_dying.filter(v => v.t < explosion_flagship.last);
}

// Drawn in world units, under the raiders (render_enemies): the hull and its guns, without its engines' flames
function render_hull_dying()
{
    for (const {body, from, t, jolt} of hull_dying) {
        if (!enemy_in_view(body)) {
            continue;
        }
        const art = enemy_sprite(body);
        const slid = Math.exp(-t/hull_dying_slide.time);
        const shaken = Math.exp(-jolt.t/hull_dying_jolt.time);
        const hit = jolt.t < hull_dying_jolt.white;
        ctx.save();
        ctx.translate(body.x + from.x*slid + jolt.x*hull_dying_jolt.off*shaken, body.y + from.y*slid + jolt.y*hull_dying_jolt.off*shaken);
        ctx.rotate(jolt.turn*hull_dying_jolt.turn*shaken);
        ctx.translate(-body.x, -body.y);
        const color = surface_ship_tint({sprite: art, color: body.color || pink, hit});
        sprite_draw(art.name, color, art.length, body.x, body.y, body.angle, 1, boss_look_pose(body));
        boss_guns_draw(body);
        ctx.restore();
    }
}

function update_hull_breaks(dt)
{
    if (!hull_pieces.length) {
        return;
    }
    for (const v of hull_pieces) {
        v.t += dt;
    }
    hull_pieces = hull_pieces.filter(v => v.t < v.duration);
}

// Drawn in world units, under the blasts (render_explosions), so the fireball of the kill burns over its pieces. The
// rocks' pieces (cold) are drawn apart, with the rocks (base_render_navigation_objects): under every hull, shot and
// pickup, so they hide nothing of the fight.
function render_hull_breaks(cold)
{
    if (!hull_pieces.length) {
        return;
    }
    for (let i = 0; i < hull_pieces.length; ++i) {
        const v = hull_pieces[i];
        if ((v.t < 0) || (v.cold !== cold)) {
            continue;
        }
        // drag: the pieces slow as they go, a second and a half to come almost to rest
        const travel = (1 - Math.exp(-1.6*v.t))/1.6;
        const x = v.x + v.vx*travel;
        const y = v.y + v.vy*travel;
        if (!in_view({x, y}, v.w + v.h)) {
            continue;
        }
        const p = v.t/v.duration;
        const heat = Math.max(0, 1 - p*1.8);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(v.angle + v.spin*v.t);
        ctx.globalAlpha = (p < 0.55) ? 1 : 1 - (p - 0.55)/0.45;
        ctx.beginPath();
        hull_piece_path(v.points);
        ctx.clip();
        ctx.drawImage(v.burnt, -v.size/2, -v.size/2, v.size, v.size);
        if (v.hot && (heat > 0)) {
            // the cut edges glow hot on the hull's own pixels and cool out
            ctx.beginPath();
            for (const band of v.bands) {
                hull_piece_path(band);
            }
            ctx.clip();
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = heat*heat;
            ctx.drawImage(v.hot, -v.size/2, -v.size/2, v.size, v.size);
        }
        ctx.restore();
    }
}
