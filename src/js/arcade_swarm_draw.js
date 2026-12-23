// How Verdant's swarm looks (its rules: arcade_swarm.js): the blossoms and the hives (src/sprites/worlds/verdant/swarm-*.svg),
// the thornlings, the fire that runs through them, and what is said over them. A thornling is a small picture of an atlas
// painted once: by its colour, its wings open or shut, and which way it flies.

// how many ways a thornling can face, the side of its cell in the atlas (px), and how large it is drawn (m)
const swarm_turns = 24;
const swarm_cell_px = 48;
const swarm_bug_size = 38;
// the atlas' rows: a colour each, wings open and shut
const swarm_rows = {green: 0, violet: 2, gold: 4, lit: 6};
const swarm_row_colors = [['#8fe85c', '#d9ffb8'], ['#b77cf0', '#ecd4ff'], ['#ffcf4d', '#fff1b8'], ['#fff6d8', '#ffb35e']];
// a burst: its flash, its ball of fire and its smoke, how long each lasts (s) and how wide they grow (m)
const swarm_burst_looks = {flash: [0.09, 15, 30], ball: [0.36, 13, 38], smoke: [1.25, 20, 58]};
const swarm_bursts_most = 340;
// how wide each drawing's canvas is drawn (m); the Beetle's wing cases in radii of its hull, and how far they swing open
const swarm_sizes = {hive: 230, blossom: 138, bud: 118, warden: 108, wing: 2.56};
const swarm_wing_swing = 1.05;
// where a hive's sacs and its mouth are, in shares of its drawing's half, and how large
const swarm_hive_marks = {sac: 0.367, wide: 0.112, high: 0.09, mouth: 0.12};
// the great moth: between which veins of its wing an eye stands, how far out, and how large (m); its own body and its light
const swarm_moth_eyes = [[0, 1, 0.64, 40], [3, 4, 0.55, 29]];
const swarm_moth_colors = {body: '#2c1640', fur: '#7b4fae', wet: '110, 150, 190', wing: '178, 120, 240', gold: '255, 208, 92'};
// how much of its ripening a blossom takes to open
const swarm_blossom_opens = 0.1;

let swarm_atlas = null;
let swarm_warden_art = null;
let swarm_soft = {};
pictures_keep(function () {
    swarm_atlas = null;
    swarm_soft = {};
});
// the bursts as they fade: {x, y, vx, vy, at, seed}
let swarm_bursts = [];

// The atlas of thornlings, painted the first time it is asked for
function swarm_atlas_get()
{
    if (swarm_atlas) {
        return swarm_atlas;
    }
    swarm_atlas = picture_canvas(swarm_turns*swarm_cell_px, swarm_row_colors.length*2*swarm_cell_px);
    const draw = swarm_atlas.getContext('2d');
    for (const [i, [body, wing]] of swarm_row_colors.entries()) {
        for (let k = 0; k < swarm_turns*2; ++k) {
            draw.save();
            draw.translate(((k % swarm_turns) + 0.5)*swarm_cell_px, (i*2 + Math.floor(k/swarm_turns) + 0.5)*swarm_cell_px);
            draw.rotate((k % swarm_turns)/swarm_turns*Math.PI*2);
            swarm_bug_paint(draw, swarm_cell_px/26, body, wing, k < swarm_turns);
            draw.restore();
        }
    }
    return swarm_atlas;
}

// One thornling, its nose to the right, k px a unit
function swarm_bug_paint(draw, k, body, wing, open)
{
    draw.scale(k, k);
    draw.lineJoin = 'round';
    for (const side of [-1, 1]) {
        draw.fillStyle = `${wing}${open ? '99' : 'cc'}`;
        draw.beginPath();
        draw.moveTo(2, side*0.5);
        draw.quadraticCurveTo(0, side*(open ? 10 : 6), -7, side*(open ? 9 : 4));
        draw.quadraticCurveTo(-6, side*2.5, -2, side*0.8);
        draw.fill();
    }
    draw.fillStyle = body;
    draw.strokeStyle = '#08140d';
    draw.lineWidth = 1.5;
    draw.beginPath();
    draw.moveTo(9.5, 0);
    draw.quadraticCurveTo(5, 3.8, -4, 2.6);
    draw.lineTo(-9.5, 0);
    draw.lineTo(-4, -2.6);
    draw.quadraticCurveTo(5, -3.8, 9.5, 0);
    draw.closePath();
    draw.stroke();
    draw.fill();
    draw.fillStyle = '#08140d88';
    draw.fillRect(-1.6, -2.5, 1.2, 5);
    draw.fillRect(-4.6, -1.9, 1.1, 3.8);
}

// A soft round spot of these stops, painted once by its name
function swarm_spot_get(name, stops)
{
    swarm_soft[name] = swarm_soft[name] || arcade_canvas(96, function (draw) {
        const g = draw.createRadialGradient(48, 48, 0, 48, 48, 48);
        for (const [at, color] of stops) {
            g.addColorStop(at, color);
        }
        draw.fillStyle = g;
        draw.fillRect(0, 0, 96, 96);
    });
    return swarm_soft[name];
}

// Under all that flies: the blossoms, the hives
function swarm_render_ground()
{
    const s = swarm_run;
    if (!s.stage) {
        return;
    }
    for (const v of s.blossoms) {
        if (in_view(v, 160)) {
            swarm_render_blossom(v);
        }
    }
    for (const v of s.hives) {
        if (in_view(v, 260)) {
            swarm_render_hive(v);
        }
    }
}

// A blossom: a bud that grows as it ripens, and opens at the end of that; ripe, it is alight with pollen
function swarm_render_blossom(v)
{
    const beat = 0.5 + 0.5*Math.sin(clock*2.4 + v.seed*9);
    const turn = v.a + Math.sin(clock*0.5 + v.seed*6)*0.06;
    const open = clamp((v.ripe - 1 + swarm_blossom_opens)/swarm_blossom_opens, 0, 1);
    if (open < 1) {
        sprite_draw_box(world_art('swarm-bud') || 'swarm-bud', null, swarm_sizes.bud*(0.45 + clamp(v.ripe, 0, 1)*0.55), v.x, v.y, turn);
    }
    if (open <= 0) {
        return;
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    arcade_glow(v.x, v.y, swarm_sizes.blossom*1.15, swarm_colors.ripe, (0.22 + beat*0.1)*open);
    ctx.restore();
    // it opens past its size and settles
    const size = swarm_sizes.blossom*(0.4 + 0.6*open + 0.25*Math.sin(open*Math.PI))*(1 + beat*0.03);
    sprite_draw_box(world_art('swarm-blossom') || 'swarm-blossom', null, size, v.x, v.y, turn + (1 - open)*0.9);
}

// A hive: a nest of thorns with a sac for each swarm still in it, alight; it shakes and its mouth opens before the next
// comes out; burnt it is a husk that glows, withered a dead one
function swarm_render_hive(v)
{
    const s = swarm_run;
    const near = (!v.brood && !v.gone) ? clamp(1 - (v.next_at - s.t)/swarm_hive.told, 0, 1) : 0;
    const shake_by = near*4 + v.flash*3;
    const x = v.x + Math.sin(clock*47)*shake_by;
    const y = v.y + Math.cos(clock*53)*shake_by;
    const beat = 0.5 + 0.5*Math.sin(clock*(v.awake ? 2.6 + near*12 : 1.2) + v.seed*6);
    const color = swarm_colors[v.tint];
    const size = swarm_sizes.hive*(1 + near*0.1*beat);
    if (v.gone) {
        const burnt = v.gone === 'burnt';
        const art = burnt ? 'swarm-hive-burnt' : 'swarm-hive';
        sprite_draw_box(world_art(art) || art, burnt ? null : '#6b6a4a', size, x, y, v.a, burnt ? 1 : 0.4);
        if (burnt) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            arcade_glow(x, y, size*0.46, swarm_colors.hot, 0.14 + 0.05*Math.sin(clock*9 + v.seed*7) + 0.5*Math.max(0, 1 - (s.t - v.gone_at)/2));
            ctx.restore();
        }
        return;
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    arcade_glow(x, y, size*0.8, color, v.awake ? 0.24 + near*0.4 + beat*0.08 : 0.1);
    if (v.gold > 0.05) {
        arcade_glow(x, y, size, swarm_colors.gold, 0.45*v.gold);
    }
    ctx.restore();
    if (v.awake) {
        swarm_render_reach(v);
    }
    sprite_draw_box(world_art('swarm-hive') || 'swarm-hive', color, size, x, y, v.a);
    swarm_render_sacs(v, x, y, size/2, color, near);
    if (v.flash > 0.05) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        arcade_glow(x, y, size*0.42, swarm_colors.hot, 0.75*v.flash);
        ctx.restore();
    }
    swarm_render_left(v, x, y, size*0.53, color, beat);
}

// The sacs of a hive, alight while a swarm is in each, and its mouth, which gapes before the next comes out
function swarm_render_sacs(v, x, y, r, color, near)
{
    const {sac, wide, high, mouth} = swarm_hive_marks;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(v.a);
    for (let i = 0; i < Math.min(v.left, swarm_hive.broods); ++i) {
        const a = i/swarm_hive.broods*Math.PI*2;
        const beat = Math.sin(clock*3 + i*1.7);
        const px = Math.cos(a)*r*sac;
        const py = Math.sin(a)*r*sac;
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.72 + 0.2*beat;
        ctx.beginPath();
        ctx.ellipse(px, py, r*wide*(1 + 0.05*beat), r*high*(1 + 0.05*beat), a, 0, Math.PI*2);
        ctx.fill();
        // what sleeps in it, curled up and dark, and the light on its skin
        ctx.fillStyle = swarm_colors.line;
        ctx.globalAlpha = 0.5;
        ctx.beginPath();
        ctx.arc(px, py, r*0.045, clock*0.7 + i, clock*0.7 + i + 4);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 0.6;
        ctx.beginPath();
        ctx.arc(px + Math.cos(-2.3 - v.a)*r*0.05, py + Math.sin(-2.3 - v.a)*r*0.05, r*0.018, 0, Math.PI*2);
        ctx.fill();
    }
    if (near > 0) {
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#04110a';
        ctx.beginPath();
        ctx.arc(0, 0, r*(mouth + near*0.1), 0, Math.PI*2);
        ctx.fill();
        ctx.fillStyle = color;
        ctx.globalAlpha = near*0.85;
        ctx.beginPath();
        ctx.arc(0, 0, r*(mouth + near*0.1)*near*0.8, 0, Math.PI*2);
        ctx.fill();
    }
    ctx.restore();
}

// Round a hive, how much of it is left, and gold what a fire through the swarm that glows would take of that now
function swarm_render_left(v, x, y, r, color, beat)
{
    if ((v.hull >= v.max) && (v.gold <= 0.02)) {
        return;
    }
    const left = Math.max(0, v.hull/v.max);
    const top = -Math.PI/2;
    ctx.lineWidth = 9;
    ctx.strokeStyle = '#0b1a12c0';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI*2);
    ctx.stroke();
    for (const [from, to, fill, wide] of [[0, left*(1 - v.gold), color, 4], [left*(1 - v.gold), left, swarm_colors.gold, 6 + beat]]) {
        if (to > from) {
            ctx.lineWidth = wide;
            ctx.strokeStyle = fill;
            ctx.beginPath();
            ctx.arc(x, y, r, top + Math.PI*2*from, top + Math.PI*2*to);
            ctx.stroke();
        }
    }
}

// Round a hive, how near a swarm must burn to burn it too: brighter as more of one that glows is within
function swarm_render_reach(v)
{
    ctx.save();
    ctx.globalAlpha = 0.16 + 0.5*v.gold;
    ctx.strokeStyle = (v.gold > 0.05) ? swarm_colors.gold : swarm_colors[v.tint];
    ctx.lineWidth = 2/zoom;
    ctx.setLineDash([10/zoom, 9/zoom]);
    ctx.lineDashOffset = -clock*14/zoom;
    ctx.beginPath();
    ctx.arc(v.x, v.y, swarm_hive.reach, 0, Math.PI*2);
    ctx.stroke();
    ctx.restore();
}

// Under the raiders: the flame behind you, the light of the swarms, the way one is about to strike
function swarm_render_under()
{
    const s = swarm_run;
    if (!s.stage) {
        return;
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const b of s.broods) {
        if (b.shape === 'cloud') {
            arcade_glow(b.x, b.y, b.wide*1.5 + 40, swarm_colors[b.tint], 0.13);
        }
    }
    for (const v of s.flame) {
        const k = 1 - (s.t - v.at)/swarm_flame_time;
        arcade_glow(v.x, v.y, 20 + k*34, (k > 0.55) ? swarm_colors.gold : swarm_colors.hot, 0.5*k);
    }
    ctx.restore();
    for (const v of s.hives) {
        if (!v.gone && (v.aim !== null)) {
            const {count, spread, reach, tell} = swarm_thorns;
            for (let i = 0; i < count; ++i) {
                const a = v.aim + (i/(count - 1) - 0.5)*spread;
                boss_dash(v.x + Math.cos(a)*90, v.y + Math.sin(a)*90, v.x + Math.cos(a)*reach*0.7, v.y + Math.sin(a)*reach*0.7, '#ff5b6e', 0.2 + 0.5*(1 - v.shot_left/tell), 2/zoom);
            }
            ctx.globalAlpha = 1;
        }
    }
    if (s.moth?.b?.shape === 'moth') {
        swarm_render_moth(s.moth.b);
    }
    for (const b of s.broods) {
        if (b.darts) {
            const far = distance(b, player) + 260;
            boss_dash(b.x + b.cos*120, b.y + b.sin*120, b.x + b.cos*far, b.y + b.sin*far, '#ff5b6e', 0.8, 3/zoom);
            ctx.globalAlpha = 1;
        }
        if ((b.mode === 'gather') && (b.t > 0.35)) {
            const a = b.aim ?? Math.atan2(player.y - b.y, player.x - b.x);
            boss_dash(b.x + Math.cos(a)*b.wide, b.y + Math.sin(a)*b.wide, b.x + Math.cos(a)*(distance(b, player) + 460), b.y + Math.sin(a)*(distance(b, player) + 460), '#ff5b6e', (b.aim === null) ? 0.4 : 0.9, 3/zoom);
            ctx.globalAlpha = 1;
        }
    }
    swarm_render_mists(0.6);
}

// The great moth under the thornlings it is made of: its wings between their veins, thin as gauze, with an eye on each
// that opens as they dry and looks at you, and its body; all of it gold as it folds, and gone as it burns
function swarm_render_moth(b)
{
    const s = swarm_run;
    const {veins} = swarm_moth_figure;
    const show = clamp((s.t - s.moth.at)/1.8, 0, 1)*(b.n/b.n0);
    if (!in_view(b, 420) || (show <= 0)) {
        return;
    }
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.a);
    const {wet, wing, gold} = swarm_moth_colors;
    const color = (b.gold > 0.5) ? gold : (b.dry < 0.5) ? wet : wing;
    const light = ctx.createRadialGradient(0, 0, 20, 0, 0, 380*b.size);
    for (const [at, alpha] of (b.gold > 0.5) ? [[0, 0.72], [0.75, 0.36], [1, 0.6]] : [[0, 0.6], [0.75, 0.2], [1, 0.5]]) {
        light.addColorStop(at, `rgba(${color}, ${(alpha*show).toFixed(3)})`);
    }
    ctx.lineJoin = 'round';
    for (const side of [1, -1]) {
        for (const wing_veins of [veins.slice(0, 3), veins.slice(3)]) {
            swarm_moth_wing(b, wing_veins, side);
            ctx.fillStyle = light;
            ctx.fill();
            ctx.strokeStyle = `rgba(${color}, ${(0.75*show).toFixed(3)})`;
            ctx.lineWidth = 2.5;
            ctx.stroke();
        }
        for (const [one, other, at, r] of swarm_moth_eyes) {
            swarm_moth_eye(b, [veins[one], veins[other]], at, r*b.size, side, show);
        }
    }
    swarm_moth_body(b, show);
    ctx.restore();
}

// The outline of a fore or a hind wing over these veins of it, scalloped from tip to tip
function swarm_moth_wing(b, veins, side)
{
    const p = {x: 0, y: 0};
    swarm_vein(b, veins[0], 0, side, p);
    ctx.beginPath();
    ctx.moveTo(p.x*0.55, p.y*0.2);
    ctx.lineTo(p.x, p.y);
    let from = {...p};
    for (const [i, vein] of veins.entries()) {
        swarm_vein(b, vein, 1.04, side, p);
        const bow = i ? 0.86 : 1.06;
        ctx.quadraticCurveTo((from.x + p.x)/2*bow, (from.y + p.y)/2*bow, p.x, p.y);
        from = {...p};
    }
    swarm_vein(b, veins[veins.length - 1], 0, side, p);
    ctx.lineTo(p.x, p.y);
    ctx.lineTo(p.x*0.55, p.y*0.2);
    ctx.closePath();
}

// An eye on its wing between two veins of that, as narrow as the wing is folded, shut while that is wet, its pupil toward
// you
function swarm_moth_eye(b, [one, other], at, r, side, show)
{
    const p = {x: 0, y: 0};
    const next = {x: 0, y: 0};
    swarm_vein(b, one, at, side, p);
    swarm_vein(b, other, at, side, next);
    p.x = (p.x + next.x)/2;
    p.y = (p.y + next.y)/2;
    const high = r*(0.25 + 0.75*b.tip)*(0.12 + 0.88*b.dry);
    const look = Math.atan2(player.y - b.y, player.x - b.x) - b.a;
    ctx.globalAlpha = 0.9*show;
    for (const [k, color] of [[1, swarm_colors.line], [0.84, swarm_colors.ripe], [0.6, swarm_colors.core], [0.42, swarm_colors.line]]) {
        const off = (k < 0.5) ? 0.2 : 0;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.ellipse(p.x + Math.cos(look)*r*off, p.y + Math.sin(look)*high*off, r*k, high*k, 0, 0, Math.PI*2);
        ctx.fill();
    }
    ctx.globalAlpha = 1;
}

// Its body, its head with two lights for eyes, and its feelers
function swarm_moth_body(b, show)
{
    const {body, fur} = swarm_moth_colors;
    const k = b.size;
    ctx.globalAlpha = 0.85*show;
    ctx.strokeStyle = fur;
    ctx.lineWidth = 3.5;
    for (const side of [1, -1]) {
        ctx.beginPath();
        ctx.moveTo(78*k, side*8*k);
        ctx.bezierCurveTo(108*k, side*12*k, 118*k, side*(26 + 16*b.open)*k, 152*k, side*(28 + 34*b.open)*k);
        ctx.stroke();
    }
    ctx.fillStyle = body;
    ctx.lineWidth = 3;
    for (const [x, long, high] of [[-34, 64, 24], [30, 38, 30], [72, 19, 18]]) {
        ctx.beginPath();
        ctx.ellipse(x*k, 0, long*k, high*k, 0, 0, Math.PI*2);
        ctx.fill();
        ctx.stroke();
    }
    ctx.fillStyle = (b.gold > 0.5) ? swarm_colors.gold : swarm_colors.core;
    for (const side of [1, -1]) {
        ctx.beginPath();
        ctx.arc(80*k, side*9*k, 5*k, 0, Math.PI*2);
        ctx.fill();
    }
    ctx.globalAlpha = 1;
}

// Over the raiders: the thornlings, what burns of them, a veil of the wardens' mist
function swarm_render_over()
{
    const s = swarm_run;
    if (!s.stage) {
        return;
    }
    const atlas = swarm_atlas_get();
    const half = swarm_bug_size/2;
    const left = camera.x - 40;
    const top = camera.y - 40;
    const right = camera.x + W/zoom + 40;
    const bottom = camera.y + H/zoom + 40;
    for (const v of s.bugs) {
        if ((v.wait > 0) || (v.x < left) || (v.x > right) || (v.y < top) || (v.y > bottom)) {
            continue;
        }
        const turn = ((Math.round(Math.atan2(v.vy, v.vx)/(Math.PI*2)*swarm_turns) % swarm_turns) + swarm_turns) % swarm_turns;
        const row = ((v.lit > 0) ? swarm_rows.lit : (v.gold > 0.5) ? swarm_rows.gold : swarm_rows[v.brood.tint]) + (Math.floor(clock*21 + v.seed*7) & 1);
        ctx.drawImage(atlas, turn*swarm_cell_px, row*swarm_cell_px, swarm_cell_px, swarm_cell_px, v.x - half, v.y - half, swarm_bug_size, swarm_bug_size);
    }
    swarm_render_bursts();
    swarm_render_mists(0.4);
    for (const v of enemies) {
        if ((v.hp > 0) && (v.task?.part === 'warden') && in_view(v, 80)) {
            swarm_render_warden(v);
        }
    }
}

// A warden: it floats, its vents breathing, and flinches as it is hit
function swarm_render_warden(v)
{
    const {name} = swarm_art();
    const breath = 1 + 0.05*Math.sin(clock*3 + v.x*0.01);
    const kick = (v.flash > 0) ? 1.08 : 1;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    arcade_glow(v.x, v.y, 70*breath, swarm_colors.mist, (v.flash > 0) ? 0.7 : 0.32);
    ctx.restore();
    sprite_draw_box(name, (v.flash > 0) ? '#ffffff' : swarm_colors.mist, swarm_sizes.warden*breath*kick, v.x, v.y, v.angle);
    raider_bar(v, swarm_colors.mist);
}

// A burst is shown from now on
function swarm_burst_show(v)
{
    swarm_bursts.push({x: v.x, y: v.y, vx: v.vx*0.3, vy: v.vy*0.3, at: swarm_run.t, seed: v.seed});
    if (swarm_bursts.length > swarm_bursts_most) {
        swarm_bursts.shift();
    }
}

// The bursts: smoke under fire under flashes, so the front of the fire is the brightest and it leaves smoke behind
function swarm_render_bursts()
{
    const s = swarm_run;
    swarm_bursts = swarm_bursts.filter(v => (s.t >= v.at) && (s.t - v.at < swarm_burst_looks.smoke[0]));
    if (!swarm_bursts.length) {
        return;
    }
    const smoke = swarm_spot_get('smoke', [[0, '#2a2016cc'], [0.5, '#33281a77'], [1, '#33281a00']]);
    const ball = swarm_spot_get('ball', [[0, '#fff0b0'], [0.28, '#ffb63d'], [0.6, '#f0631ecc'], [1, '#a6260a00']]);
    const flash_spot = swarm_spot_get('flash', [[0, '#ffffff'], [0.35, '#fff0b8cc'], [1, '#ffc46000']]);
    function all(name, art, light) {
        const [life, from, to] = swarm_burst_looks[name];
        for (const v of swarm_bursts) {
            const k = (s.t - v.at)/life;
            if (k >= 1) {
                continue;
            }
            const r = (from + (to - from)*Math.sqrt(k))*(0.8 + v.seed*0.45);
            ctx.globalAlpha = light*(1 - k);
            ctx.drawImage(art, v.x + v.vx*k*life - r, v.y + v.vy*k*life - r, r*2, r*2);
        }
    }
    all('smoke', smoke, 0.5);
    all('ball', ball, 0.95);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    all('flash', flash_spot, 0.8);
    ctx.fillStyle = swarm_colors.gold;
    for (const v of swarm_bursts) {
        // two sparks thrown out of each
        const k = (s.t - v.at)/swarm_burst_looks.smoke[0];
        ctx.globalAlpha = 1 - k;
        for (const side of [0, 2.2]) {
            const a = v.seed*50 + side;
            const far = 14 + 70*Math.sqrt(k)*(0.6 + ((v.seed*7) % 1)*0.6);
            ctx.fillRect(v.x + Math.cos(a)*far - 1.6, v.y + Math.sin(a)*far - 1.6 + k*k*26, 3.2, 3.2);
        }
    }
    ctx.restore();
    ctx.globalAlpha = 1;
}

// A hive flies apart: its walls in pieces, over the husk that stays
function swarm_hive_show(v)
{
    hull_break_add('worlds/verdant/swarm-hive', swarm_colors[v.tint], swarm_sizes.hive*sprite_span/256, v.x, v.y, v.a, {x: 0, y: 0}, 5, 0);
    burst(v.x, v.y, '#347a4c', 46, 460);
    burst(v.x, v.y, swarm_colors[v.tint], 30, 380);
    burst(v.x, v.y, swarm_colors.gold, 40, 520);
    ring(v.x, v.y, swarm_colors.gold, 520, 0.7);
}

// A blossom's petals fly
function swarm_blossom_show(v)
{
    hull_break_add('worlds/verdant/swarm-blossom', null, swarm_sizes.blossom*sprite_span/256, v.x, v.y, v.a, {x: 0, y: 0}, 4, 0);
    burst(v.x, v.y, '#f07fa6', 34, 420);
    burst(v.x, v.y, swarm_colors.gold, 26, 320);
    ring(v.x, v.y, swarm_colors.ripe, swarm_blossom.lights*1.6, 0.5);
}

// The drawing of a raider of the swarm's own (arcade_tasks), a warden: made once and kept, for it is asked for every frame
function swarm_art()
{
    swarm_warden_art = swarm_warden_art || {name: 'worlds/verdant/swarm-warden', length: swarm_sizes.warden*sprite_span/256};
    return swarm_warden_art;
}

// The wardens' mist, in which nothing burns: most of it under a warden, so that is seen, and a thin veil over what flies
// in it
function swarm_render_mists(alpha)
{
    const art = swarm_spot_get('mist', [[0, '#bfeaff66'], [0.75, '#9fdcff50'], [0.94, '#c9f1ff99'], [1, '#c9f1ff00']]);
    for (const v of enemies) {
        if ((v.hp > 0) && (v.task?.part === 'warden') && in_view(v, swarm_warden.mist + 20)) {
            const r = swarm_warden.mist*(1 + 0.02*Math.sin(clock*2 + v.x*0.01));
            ctx.globalAlpha = alpha;
            ctx.drawImage(art, v.x - r, v.y - r, r*2, r*2);
        }
    }
    ctx.globalAlpha = 1;
}

// Over your ship: how many a spark would take now, over each group that glows; what the fires took
function swarm_render_top()
{
    const s = swarm_run;
    if (!s.stage) {
        return;
    }
    if (!s.over) {
        for (const v of s.groups) {
            if (v.gold && in_view(v, 0)) {
                swarm_render_number(v);
            }
        }
    }
    for (const fire of s.fires) {
        swarm_render_fire(fire);
    }
}

function swarm_render_number(v)
{
    const size = 25/zoom;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.font = `800 ${size}px Inter, system-ui, sans-serif`;
    ctx.lineWidth = size*0.2;
    ctx.strokeStyle = '#1c1204e0';
    ctx.fillStyle = swarm_colors.gold;
    ctx.strokeText(v.n, v.x, v.y);
    ctx.fillText(v.n, v.x, v.y);
    ctx.restore();
}

// How many a fire has taken so far, above it so it hides nothing of it, then what it paid
function swarm_render_fire(fire)
{
    if (fire.n < 5) {
        return;
    }
    const over = fire.over < Infinity;
    const age = swarm_run.t - fire.over;
    const paid = [fire.points && `+${ui_number(fire.points)}`, fire.pay && `◆ +${fire.pay}`].filter(Boolean).join('  ');
    // one beside the Beetle over what is said of that too
    const boss = swarm_boss();
    const top = (boss && (distance(fire, boss) < 340)) ? Math.min(fire.top, boss.y - boss.r*swarm_boss_above) : fire.top;
    arcade_count_draw({x: fire.x, y: top - 58}, `${fire.n} AT ONCE`, over ? paid : '', {
        size: 24 + Math.min(30, fire.n*0.22),
        pop: over ? age : 0.12,
        rise: over ? age : 0,
        alpha: over ? clamp((2.2 - age)/0.5, 0, 1) : 1,
        color: (fire.n >= 100) ? swarm_colors.gold : swarm_colors.core,
        dark: '#1c0d04d0',
    });
}

// On the screen's edge, for what is out of view: the wardens, the swarms, the hives that are awake
function swarm_render_marks()
{
    const s = swarm_run;
    if (!s.stage || s.over || (state !== 'playing')) {
        return;
    }
    for (const v of enemies) {
        if ((v.hp > 0) && (v.task?.part === 'warden')) {
            swarm_mark(v, 'WARDEN', swarm_colors.mist);
        }
    }
    for (const b of s.broods) {
        if (b.n && !b.boss) {
            swarm_mark(b, `${b.n} ${(b.mode === 'feed') ? 'FEED' : 'THORNLINGS'}`, swarm_colors[b.tint]);
        }
    }
    for (const v of s.hives) {
        if (!v.gone && v.awake) {
            swarm_mark(v, 'HIVE', swarm_colors.ripe);
        }
    }
}

function swarm_mark(p, text, color)
{
    if (in_view(p, 0)) {
        return;
    }
    const m = hud_edge_marker(radar_screen(p), 40);
    if (m.offscreen) {
        draw_edge_marker(m, `${text} · ${radar_distance_text(distance(p, player))}`, color);
    }
}

// On the minimap and the map (charting.js), under their icons, `sx` and `sy` their scale: the blossoms, the hives and the
// thornlings
function swarm_render_map(draw, sx, sy, w, h, left = 0, top = 0)
{
    const s = swarm_run;
    if (!s.stage) {
        return;
    }
    draw.save();
    draw.translate(-left*sx, -top*sy);
    for (const v of s.blossoms) {
        draw.fillStyle = (v.ripe >= 1) ? '#f07fa6' : '#4f8a5877';
        draw.beginPath();
        draw.arc(v.x*sx, v.y*sy, 3, 0, Math.PI*2);
        draw.fill();
    }
    for (const v of s.hives) {
        draw.fillStyle = v.gone ? '#6b6a4a88' : swarm_colors.ripe;
        draw.beginPath();
        draw.arc(v.x*sx, v.y*sy, v.gone ? 3 : 4.5, 0, Math.PI*2);
        draw.fill();
    }
    for (const v of s.bugs) {
        if (!(v.wait > 0)) {
            draw.fillStyle = (v.gold > 0.5) ? swarm_colors.gold : swarm_colors[v.brood.tint];
            draw.fillRect(v.x*sx - 0.8, v.y*sy - 0.8, 1.6, 1.6);
        }
    }
    draw.restore();
}

// Under the Beetle: the light of its hive; gold, when the swarm that glows would burn it
function swarm_boss_draw(v, s)
{
    const gold = swarm_run.groups.some(vv => vv.gold && swarm_reaches_boss(vv, v)) ? 0.45 : 0;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    arcade_glow(v.x, v.y, v.r*2.6, (s.exposed > 0) ? swarm_colors.hot : swarm_colors.green, 0.3 + 0.08*Math.sin(clock*3));
    if (gold) {
        arcade_glow(v.x, v.y, v.r*3.2, swarm_colors.gold, gold + 0.1*Math.sin(clock*9));
    }
    ctx.restore();
}

// Over its hull: its wing cases, which no gun goes through while they are shut (d.wing 0); they lift as a swarm comes out
// from under them, and swing right open (1), its core alight, while it stands open
function swarm_boss_over(v, s, d)
{
    const size = v.r*swarm_sizes.wing;
    const turn = d.wing*swarm_wing_swing;
    // each case swings about its hinge near the bow
    const hinge = v.r*0.6;
    // (the middle of a case's drawing is this far behind the Beetle's)
    const behind = v.r*0.48;
    ctx.save();
    ctx.translate(v.x, v.y);
    ctx.rotate(v.angle);
    for (const [name, side] of [['swarm-wing-left', -1], ['swarm-wing-right', 1]]) {
        ctx.save();
        ctx.translate(hinge, side*v.r*0.06*d.wing);
        // (a case reaches back from its hinge, so it opens by turning the other way round than its side)
        ctx.rotate(-side*turn);
        sprite_draw_box(world_art(name) || name, null, size, -hinge - behind, 0, 0);
        ctx.restore();
    }
    ctx.restore();
    if (s.exposed > 0) {
        boss_glow(v.x, v.y, v.r*(0.5 + Math.sin(clock*8)*0.04)*Math.min(1, d.wing*1.4), swarm_colors.core, 0.95);
    }
}
