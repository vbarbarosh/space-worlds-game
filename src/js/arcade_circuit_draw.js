// What Ion Reach's circuit looks like (arcade_circuit.js): the pylons, the live wire and the links, the loop as it
// would close from here, the storm shields, a loop's discharge and the whole web's. All of it is light, drawn added to
// what is under it; the bolts take their shape from the clock, never from the game's dice (docs/principles.md).

// a bolt's shape changes this many times a second
const circuit_flicker = 16;
// The soft lights and the storm shield's bubble are painted once and kept: a gradient made for each of twenty raiders a
// frame costs more than all the rest
const circuit_paint = {glow: {}, bubble: null};

// Under the ships: the loop as it would close, the pylons, the links and the wire
function circuit_render_ground()
{
    const s = circuit_run;
    if (!circuit_on() || !s.stage) {
        return;
    }
    const seed = Math.floor(clock*circuit_flicker);
    circuit_render_loop();
    for (const v of s.pylons) {
        if (in_view(v, 180)) {
            circuit_render_pylon(v);
        }
    }
    const lines = circuit_lines();
    for (let i = 0, end = lines.length; i < end; ++i) {
        const [a, b] = lines[i];
        const wire = i === end - 1;
        circuit_bolt(a, b, seed + i*131, {width: wire ? 0.9 : 1, color: (wire && (s.strain > 0.75)) ? circuit_colors.strain : circuit_colors.wire});
    }
    if (s.snapped && (s.t - s.snapped.at < 0.5)) {
        const k = 1 - (s.t - s.snapped.at)/0.5;
        const {points} = s.snapped;
        for (let i = 1; i < points.length; ++i) {
            circuit_bolt(points[i - 1], points[i], seed + i*57, {width: 0.8, alpha: k*0.7, color: circuit_colors.strain, jag: 26});
        }
    }
}

// The loop as it would close now: its inside, brighter the more it would burn, and the way to its first pylon; fainter,
// what a pylon where you are would add
function circuit_render_loop()
{
    const loop = circuit_loop_now();
    if (loop.length < 2) {
        return;
    }
    ctx.fillStyle = circuit_colors.wire;
    if (loop.length > 2) {
        circuit_path(loop);
        ctx.globalAlpha = Math.min(0.26, 0.1 + circuit_catch().length*0.014);
        ctx.fill('evenodd');
    }
    if (!circuit_inside(player, loop)) {
        circuit_path([loop[0], loop[loop.length - 1], player]);
        ctx.globalAlpha = 0.07;
        ctx.fill();
    }
    ctx.globalAlpha = 0.75;
    ctx.strokeStyle = circuit_colors.near;
    ctx.lineWidth = 2;
    ctx.setLineDash([9, 11]);
    ctx.lineDashOffset = -clock*40;
    ctx.beginPath();
    ctx.moveTo(player.x, player.y);
    ctx.lineTo(loop[0].x, loop[0].y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;
    ctx.globalAlpha = 1;
}

function circuit_render_pylon(v)
{
    const s = circuit_run;
    const tied = v.state === 'tied';
    const ready = v.state === 'ready';
    const color = v.gold ? circuit_colors.gold : circuit_colors.wire;
    const light = v.gold ? circuit_colors.amber : circuit_colors.wire;
    const closes = tied && (s.chain.indexOf(v) < s.chain.length - 1);
    const beat = 0.5 + 0.5*Math.sin(clock*4 + v.x);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    circuit_glow(v.x, v.y, tied ? 140 : v.gold ? 130 : 90, light, tied ? 0.75 : ready ? 0.36 + beat*0.14 + (v.gold ? 0.35 : 0) : 0.1);
    ctx.restore();
    const art = world_art('coil');
    const alpha = (tied || ready) ? 1 : (v.state === 'rest') ? 0.5 : 0.35;
    if (!art || !sprite_draw_box(art, (tied || ready) ? color : '#4a5488', 92, v.x, v.y, 0, alpha, clock*(tied ? 2.4 : ready ? 0.5 : 0.1))) {
        polygon(v.x, v.y, 26, 8, clock*0.6, color, '#1c2347');
    }
    if (tied) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        circuit_glow(v.x, v.y, 38, circuit_colors.core, 0.95);
        ctx.restore();
    }
    ctx.lineWidth = 2;
    if (v.state === 'rest') {
        // how long until it can be used again
        ctx.strokeStyle = `${circuit_colors.wire}66`;
        ctx.beginPath();
        ctx.arc(v.x, v.y, 44, -Math.PI/2, -Math.PI/2 + Math.PI*2*(1 - Math.min(1, v.left/circuit_rest)));
        ctx.stroke();
        return;
    }
    if (v.state === 'asleep') {
        return;
    }
    // where a wire is taken or tied; cyan where one of the chain closes the loop
    ctx.strokeStyle = closes ? circuit_colors.near : color;
    ctx.globalAlpha = closes ? 0.6 + beat*0.4 : tied ? 0.25 : 0.4 + beat*0.25;
    ctx.setLineDash(closes ? [] : [10, 9]);
    ctx.beginPath();
    ctx.arc(v.x, v.y, circuit_touch - 10, clock*0.4, clock*0.4 + Math.PI*2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
}

// The storm about to strike a pylon: a gold ring closing on it, its reach dashed; and the bolt as it comes down
function circuit_render_bolt()
{
    const s = circuit_run;
    if (s.bolt && in_view(s.bolt.pylon, 400)) {
        const {pylon} = s.bolt;
        const k = Math.min(1, s.bolt.t/circuit_gold_tell);
        ctx.strokeStyle = circuit_colors.gold;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.35 + k*0.4;
        ctx.setLineDash([12, 10]);
        ctx.beginPath();
        ctx.arc(pylon.x, pylon.y, circuit_bolt_reach, 0, Math.PI*2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.lineWidth = 2 + k*4;
        ctx.globalAlpha = 0.4 + k*0.6;
        ctx.beginPath();
        ctx.arc(pylon.x, pylon.y, circuit_bolt_reach + (1 - k)*220, 0, Math.PI*2);
        ctx.stroke();
        ctx.globalAlpha = 1;
    }
    if (s.struck && (s.t - s.struck.at < 0.5)) {
        const k = 1 - (s.t - s.struck.at)/0.5;
        const seed = Math.floor(s.t*24);
        for (let i = 0; i < 2; ++i) {
            circuit_bolt({x: s.struck.x + 260 - i*420, y: s.struck.y - 900}, s.struck, seed + i*61, {width: 1.6 + k, alpha: k, color: circuit_colors.gold, jag: 34});
        }
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        circuit_glow(s.struck.x, s.struck.y, 190, circuit_colors.amber, k*0.9);
        ctx.restore();
    }
}

// The cutters' way, while they tell it: a dashed line across the link
function circuit_render_cuts()
{
    for (const v of enemies) {
        if ((v.storm?.kind !== 'cutter') || (v.storm.phase !== 'tell') || (v.hp <= 0) || !in_view(v, circuit_cutter_cut)) {
            continue;
        }
        const k = 1 - Math.max(0, v.storm.t)/circuit_cutter_tell;
        ctx.strokeStyle = circuit_colors.strain;
        ctx.lineWidth = 2 + k*2;
        ctx.globalAlpha = 0.4 + k*0.5;
        ctx.setLineDash([14, 10]);
        ctx.beginPath();
        ctx.moveTo(v.x, v.y);
        ctx.lineTo(v.x + Math.cos(v.storm.way)*circuit_cutter_off*2, v.y + Math.sin(v.storm.way)*circuit_cutter_off*2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
    }
}

// The Storm Wheel's ground: the triangle it rolls to next and the way there
function circuit_wheel_draw(v, s, d)
{
    const to = (s.exposed > 0) ? null : d.rolls ? d.cell : d.next;
    if (!to) {
        return;
    }
    const told = d.rolls ? 1 : clamp(1 - d.left/circuit_wheel_tell, 0, 1);
    circuit_path(to.pylons);
    ctx.closePath();
    ctx.fillStyle = circuit_colors.strain;
    ctx.globalAlpha = 0.05 + 0.08*told;
    ctx.fill();
    ctx.strokeStyle = circuit_colors.strain;
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.35 + 0.35*told;
    ctx.setLineDash([16, 12]);
    ctx.lineDashOffset = -clock*60;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(v.x, v.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;
    ctx.globalAlpha = 1;
}

// Over its hull: the storm shield no gun breaks, or the hub lit while it stands open
function circuit_wheel_over(v, s, d)
{
    if (s.exposed > 0) {
        boss_glow(v.x, v.y, v.r*(0.5 + Math.sin(clock*8)*0.04), circuit_colors.near, 0.95);
        return;
    }
    const r = v.r + 28;
    ctx.globalAlpha = 0.95;
    ctx.drawImage(circuit_bubble(), v.x - r*1.1, v.y - r*1.1, r*2.2, r*2.2);
    ctx.globalAlpha = 1;
    // sparks run round its rim
    const seed = Math.floor(clock*circuit_flicker);
    for (let i = 0; i < 5; ++i) {
        const a = d.turn + i*Math.PI*0.4;
        circuit_bolt({x: v.x + Math.cos(a)*r, y: v.y + Math.sin(a)*r}, {x: v.x + Math.cos(a + 0.8)*r, y: v.y + Math.sin(a + 0.8)*r}, seed + i*17, {width: 0.8, color: circuit_colors.storm, jag: 9});
    }
}

// Over the ships: the storm shields, the loops that strike and the web's discharge
function circuit_render_over()
{
    const s = circuit_run;
    if (!circuit_on() || !s.stage) {
        return;
    }
    const inside = new Set(circuit_catch());
    circuit_render_bolt();
    circuit_render_cuts();
    for (const v of enemies) {
        if (v.storm && (v.hp > 0) && (v.type !== 'boss') && (v.storm.kind !== 'cutter') && in_view(v, 60)) {
            circuit_render_shield(v, inside.has(v));
        }
    }
    for (const strike of s.strikes) {
        circuit_render_strike(strike);
    }
    circuit_render_web();
    for (const strike of s.strikes) {
        circuit_render_count(strike);
    }
}

// How many a loop caught, said over it, the larger the more, or what it did to the Storm Wheel; kept in view
function circuit_render_count(strike)
{
    const {points, t, count, wheel} = strike;
    // (the Wheel is the first it strikes: until then nobody knows whether it opens or falls)
    if (wheel ? !strike.hits[0].done : (count < 2)) {
        return;
    }
    const open = !!wheel && (wheel.hp > 0);
    const text = open ? 'IT IS OPEN' : wheel ? 'IT IS DOWN' : `${count} AT ONCE`;
    const line = open ? 'FIRE' : [strike.points_won && `+${ui_number(strike.points_won)}`, strike.pay && `◆ +${strike.pay}`].filter(Boolean).join('  ');
    const size = (24 + Math.min(20, count)*1.8)*(1.4 - 0.4*Math.min(1, t/0.12))/zoom;
    const x = points.reduce((sum, v) => sum + v.x, 0)/points.length;
    const y = points.reduce((sum, v) => sum + v.y, 0)/points.length - t*16/zoom;
    const at = {x: clamp(x, camera.x + 160/zoom, camera.x + (W - 160)/zoom), y: clamp(y, camera.y + 190/zoom, camera.y + (H - 150)/zoom)};
    ctx.save();
    ctx.globalAlpha = clamp((1.7 - t)/0.5, 0, 1);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#080c23d0';
    ctx.lineWidth = size*0.16;
    ctx.fillStyle = wheel ? circuit_colors.near : (count >= circuit_crowd_most()) ? circuit_colors.gold : circuit_colors.core;
    ctx.font = `800 ${size}px Inter, system-ui, sans-serif`;
    ctx.strokeText(text, at.x, at.y);
    ctx.fillText(text, at.x, at.y);
    if (line) {
        ctx.font = `700 ${size*0.45}px "JetBrains Mono", ui-monospace, monospace`;
        ctx.strokeText(line, at.x, at.y + size*0.78);
        ctx.fillText(line, at.x, at.y + size*0.78);
    }
    ctx.restore();
}

// A storm shield: a bubble that no gun breaks; lit while the loop would catch it, crackling while lightning holds it
function circuit_render_shield(v, lit)
{
    const r = v.r + 11;
    if (!v.storm.down) {
        ctx.globalAlpha = lit ? 1 : 0.8;
        ctx.drawImage(circuit_bubble(), v.x - r*1.1, v.y - r*1.1, r*2.2, r*2.2);
        ctx.globalAlpha = 1;
    }
    if (lit) {
        ctx.strokeStyle = circuit_colors.near;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(v.x, v.y, r + 4, 0, Math.PI*2);
        ctx.stroke();
    }
    if (v.storm.held) {
        const random = visual_random_from_seed(Math.floor(clock*20) + Math.round(v.phase*1000));
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = circuit_colors.core;
        ctx.lineWidth = 1.6;
        ctx.globalAlpha = 0.85;
        for (let i = 0; i < 3; ++i) {
            const a = random()*Math.PI*2;
            const b = a + 0.8 + random()*1.4;
            circuit_path(circuit_jag({x: v.x + Math.cos(a)*r, y: v.y + Math.sin(a)*r}, {x: v.x + Math.cos(b)*r, y: v.y + Math.sin(b)*r}, random, 7, 4));
            ctx.stroke();
        }
        ctx.restore();
    }
}

// A loop that struck: its inside flashes and dies away, its links blaze, a bolt runs to each raider as it burns
function circuit_render_strike(strike)
{
    const {points, t} = strike;
    const k = Math.max(0, 1 - t/1.1);
    const color = strike.gold ? circuit_colors.gold : circuit_colors.wire;
    const seed = strike.seed*7919 + Math.floor(t*24);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    circuit_path(points);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.globalAlpha = (t < 0.09) ? 0.75 : k*k*0.42;
    ctx.fill('evenodd');
    ctx.restore();
    if (t < 0.75) {
        const fade = 1 - t/0.75;
        for (let i = 0; i < points.length; ++i) {
            circuit_bolt(points[i], points[(i + 1) % points.length], seed + i*31, {width: 1.2 + fade*1.4, alpha: 0.35 + fade*0.65, color, jag: 24});
        }
    }
    for (let i = 0; i < strike.hits.length; ++i) {
        const hit = strike.hits[i];
        const age = t - hit.at;
        if ((age < 0) || (age > 0.32)) {
            continue;
        }
        const from = points.reduce((best, v) => (distance(v, hit) < distance(best, hit)) ? v : best, points[0]);
        circuit_bolt(from, hit, seed + 500 + i*17, {width: 0.75, alpha: 1 - age/0.32, color, jag: 22});
    }
}

// The whole web's discharge: every edge of it lit as the front reaches it
function circuit_render_web()
{
    const s = circuit_run;
    if (!s.web || (s.web.t > circuit_web_time)) {
        return;
    }
    const reach = s.web.t*circuit_web_speed;
    const k = 1 - s.web.t/circuit_web_time;
    const seed = Math.floor(clock*22);
    for (let i = 0; i < s.links.length; ++i) {
        const [a, b] = s.links[i];
        const near = Math.min(distance(a, s.web), distance(b, s.web));
        if (near < reach) {
            circuit_bolt(a, b, seed + i*41, {width: 1 + k*1.6, alpha: Math.min(1, k*1.5), jag: 24});
        }
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = circuit_colors.core;
    ctx.globalAlpha = k*0.6;
    ctx.lineWidth = 6 + 20*k;
    ctx.beginPath();
    ctx.arc(s.web.x, s.web.y, Math.max(1, reach), 0, Math.PI*2);
    ctx.stroke();
    ctx.restore();
}

// Over the whole screen: the light of a loop that strikes, brighter the more it caught, and of the web's discharge
function circuit_render_light()
{
    const s = circuit_run;
    if (!full_fx || !circuit_on() || !s.stage) {
        return;
    }
    let light = (s.web && (s.web.t < 0.5)) ? (1 - s.web.t/0.5)*0.5 : 0;
    for (const v of s.strikes) {
        light = Math.max(light, (v.t < 0.3) ? (1 - v.t/0.3)*Math.min(0.42, 0.12 + v.count*0.03) : 0);
    }
    if (light) {
        ctx.fillStyle = `rgba(214,222,255,${light})`;
        ctx.fillRect(0, 0, W, H);
    }
}

// The names at the pylons, and the marks at the screen's edge for the ones out of view: where to take the wire, where
// to tie it, where it closes and on how many
function circuit_render_marks()
{
    const s = circuit_run;
    if (!circuit_on() || !s.stage || s.web || (state !== 'playing')) {
        return;
    }
    const next = circuit_next();
    if (!s.chain.length) {
        const free = s.pylons.filter(v => v.state === 'ready').sort((a, b) => distance(a, player) - distance(b, player));
        // the nearest, and the next one while it is in sight; with the Storm Wheel about, the one to begin round it at
        for (const v of next ? [next] : free.slice(0, 2).filter((vv, i) => !i || in_view(vv, 0))) {
            circuit_mark(v, 'PYLON', v.gold ? circuit_colors.gold : circuit_colors.wire);
        }
        return;
    }
    if (s.chain.length > 1) {
        const loop = circuit_loop_now();
        const caught = circuit_catch();
        const held = caught.some(v => v.type === 'boss') ? 'WHEEL INSIDE' : `${caught.length} ${circuit_golden(loop) ? 'IN REACH' : 'INSIDE'}`;
        const closes = circuit_closes(loop);
        circuit_mark(loop[0], closes ? `CLOSE · ${held}` : 'FIRST PYLON', circuit_colors.near, closes ? 15 : 12);
    }
    if (next) {
        circuit_mark(next, 'TIE', next.gold ? circuit_colors.gold : circuit_colors.wire);
    }
}

// A pylon's mark: beside it while it is in view, dark round its letters, for raiders fly there too, and `size` px high;
// at the screen's edge with its distance while it is not
function circuit_mark(v, text, color, size = 12)
{
    if (in_view(v, 0)) {
        const at = circuit_mark_spot(radar_screen(v), text.length*size*0.3 + 6, size);
        if (!at) {
            return;
        }
        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.font = `700 ${size}px "JetBrains Mono", ui-monospace, monospace`;
        ctx.textAlign = 'center';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#080c23d0';
        ctx.lineWidth = 4;
        ctx.fillStyle = color;
        ctx.strokeText(text, at.x, at.y);
        ctx.fillText(text, at.x, at.y);
        ctx.restore();
        return;
    }
    const m = hud_edge_marker(radar_screen(v), 40);
    if (m.offscreen) {
        draw_edge_marker(m, `${text} · ${radar_distance_text(distance(v, player))}`, color);
    }
}

// Where a mark `half` its width stands by its pylon at `spot`, px of the window: over it, or under it where the
// screen's edge or a panel is in the way; null with no room at either
function circuit_mark_spot(spot, half, size)
{
    const x = clamp(spot.x, half + 4, hud_layout.width - half - 4);
    const off = (circuit_touch + 6)*zoom;
    for (const y of [spot.y - off, spot.y + off + size]) {
        const box = {left: x - half, right: x + half, top: y - size - 2, bottom: y + 4};
        if ((box.top > 0) && (box.bottom < hud_layout.height) && !hud_layout.rects.some(v => hud_rects_hit(box, v))) {
            return {x, y};
        }
    }
    return null;
}

// On the minimap and the map (charting.js), under their icons, `x` and `y` their scale: the pylons, the chain
// with its wire to you
function circuit_render_map(draw, x, y, left = 0, top = 0)
{
    const s = circuit_run;
    if (!circuit_on() || !s.stage) {
        return;
    }
    draw.save();
    draw.translate(-left*x, -top*y);
    draw.strokeStyle = '#8d9cff2e';
    draw.lineWidth = 1;
    for (const [a, b] of s.links) {
        draw.beginPath();
        draw.moveTo(a.x*x, a.y*y);
        draw.lineTo(b.x*x, b.y*y);
        draw.stroke();
    }
    draw.strokeStyle = circuit_colors.core;
    draw.lineWidth = 2;
    for (const [a, b] of circuit_lines()) {
        draw.beginPath();
        draw.moveTo(a.x*x, a.y*y);
        draw.lineTo(b.x*x, b.y*y);
        draw.stroke();
    }
    for (const v of s.pylons) {
        draw.fillStyle = (v.state === 'tied') ? circuit_colors.core : v.gold ? circuit_colors.gold : (v.state === 'ready') ? circuit_colors.wire : '#4a5488';
        draw.beginPath();
        draw.arc(v.x*x, v.y*y, (v.state === 'tied') ? 3.4 : 2.6, 0, Math.PI*2);
        draw.fill();
    }
    draw.restore();
}

// A bolt of lightning from a to b: a wide glow, a body and a white core, a second thin strand beside it
function circuit_bolt(a, b, seed, {width = 1, alpha = 1, color = circuit_colors.wire, jag = 13} = {})
{
    if (!circuit_line_seen(a, b)) {
        return;
    }
    const random = visual_random_from_seed(seed >>> 0);
    const main = circuit_jag(a, b, random, jag);
    const thin = circuit_jag(a, b, random, jag*1.7);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    circuit_path(main);
    for (const [stroke, wide, light] of [[color, 13, 0.13], [color, 6, 0.36], [circuit_colors.core, 2.3, 0.95]]) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = width*wide;
        ctx.globalAlpha = alpha*light;
        ctx.stroke();
    }
    circuit_path(thin);
    ctx.strokeStyle = color;
    ctx.lineWidth = width*1.3;
    ctx.globalAlpha = alpha*0.6;
    ctx.stroke();
    ctx.restore();
}

// Whether a line from a to b may be in view, by the box round it
function circuit_line_seen(a, b)
{
    return in_view({x: (a.x + b.x)/2, y: (a.y + b.y)/2}, Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y))/2 + 40);
}

// The jagged way of a bolt, a bend about every 26 m, each up to `jag` m off the line and less at its ends
function circuit_jag(a, b, random, jag, steps = 0)
{
    const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const count = steps || clamp(Math.round(length/26), 4, 40);
    const nx = -(b.y - a.y)/length;
    const ny = (b.x - a.x)/length;
    const out = [a];
    let off = 0;
    for (let i = 1; i < count; ++i) {
        off = off*0.45 + (random() - 0.5)*2*jag;
        const k = i/count;
        const bend = off*(0.25 + 0.75*Math.sin(Math.PI*k));
        out.push({x: a.x + (b.x - a.x)*k + nx*bend, y: a.y + (b.y - a.y)*k + ny*bend});
    }
    out.push(b);
    return out;
}

function circuit_path(points)
{
    ctx.beginPath();
    for (let i = 0; i < points.length; ++i) {
        if (i) {
            ctx.lineTo(points[i].x, points[i].y);
        }
        else {
            ctx.moveTo(points[i].x, points[i].y);
        }
    }
}

// A soft round light of a colour, r its radius
function circuit_glow(x, y, r, color, alpha)
{
    let art = circuit_paint.glow[color];
    if (!art) {
        art = circuit_paint.glow[color] = circuit_canvas(128, function (draw) {
            const g = draw.createRadialGradient(64, 64, 0, 64, 64, 64);
            g.addColorStop(0, color);
            g.addColorStop(0.35, `${color}77`);
            g.addColorStop(1, `${color}00`);
            draw.fillStyle = g;
            draw.fillRect(0, 0, 128, 128);
        });
    }
    ctx.globalAlpha = alpha;
    ctx.drawImage(art, x - r, y - r, r*2, r*2);
    ctx.globalAlpha = 1;
}

// The storm shield's bubble
function circuit_bubble()
{
    circuit_paint.bubble = circuit_paint.bubble || circuit_canvas(128, function (draw) {
        const g = draw.createRadialGradient(44, 40, 4, 64, 64, 58);
        g.addColorStop(0, '#ffe6fa33');
        g.addColorStop(0.7, '#d96fff22');
        g.addColorStop(1, '#ff8fe099');
        draw.fillStyle = g;
        draw.beginPath();
        draw.arc(64, 64, 58, 0, Math.PI*2);
        draw.fill();
        draw.strokeStyle = circuit_colors.storm;
        draw.lineWidth = 5;
        draw.stroke();
    });
    return circuit_paint.bubble;
}

function circuit_canvas(size, paint)
{
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    paint(canvas.getContext('2d'));
    return canvas;
}
