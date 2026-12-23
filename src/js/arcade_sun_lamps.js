// Eclipse's first two stages (arcade_sun.js). In the dark: three search lamps, each with a piece of the sun in it, turn
// over rows of sleepers. In their light you are seen; touch one, and its piece is yours. The lantern: the dark comes to
// you in crowds, some of them under a shroud that no light goes through.

// A lamp: its size; its light: how far, half its width (rad), how fast it turns and how fast it follows you once you
// are seen (rad/s); how long you are in it before that, and how long out of it before it loses you (s); when it has
// held you for so long the card sends you at the lamp (s)
const sun_lamp = {r: 46, long: 660, half: 0.28, turns: 0.6, holds: 1.7, sees: {chill: 0.7, normal: 0.45, overload: 0.35}, loses: 0.9, hides: 7};
// It fires along the middle of its light: s between two, s it is seen before; what it takes, how wide it is (m)
const sun_rail = {gap: 1.5, tell: 0.5, harm: 13, wide: 15};
// where the three stand, from the middle (m), and how many lights each has
const sun_lamps_at = [[-470, -270, 1], [610, -250, 2], [70, 720, 3]];
// The rows of the sleepers: the middle of each block, how it is turned, how many wide and deep; how far apart they lie
// (m)
const sun_sleepers = {blocks: [[-390, 60, 0.2, 6, 4], [330, -430, -0.4, 6, 4], [420, 330, 0.7, 6, 4], [-330, 520, -0.2, 6, 4], [-60, -640, 0.1, 6, 3]], apart: 48};
// A lamp taken wakes those within so far (m), and so many more come out of the dark
const sun_theft = {wakes: 900, more: {chill: [14, 18, 30], normal: [18, 24, 40], overload: [24, 32, 54]}};
// The first stage is over once so few are left (after its last piece)
const sun_left = 7;

// The second stage's crowds: how many come from all round, from how many sides (0: from everywhere), and how many
// shrouds with how many under each; a column of so many ranks. The next one comes when so few are left, or after so
// long (s). The last is the great shroud, with a piece of the sun under it; the stage is over once no more than `last`
// are left
const sun_acts = [
    {crowd: 50, sides: 0, shrouds: 0, under: 0},
    {crowd: 26, sides: 1, shrouds: 1, under: 26},
    {crowd: 0, sides: 0, shrouds: 0, under: 0, column: 26},
    {crowd: 56, sides: 2, shrouds: 0, under: 0},
    {crowd: 22, sides: 0, shrouds: 2, under: 24},
    {crowd: 20, sides: 0, shrouds: 1, under: 52, great: true},
];
const sun_act = {few: 18, wait: 11, last: 9, share: {chill: 0.75, normal: 1, overload: 1.3}};
// A shroud: how wide its dome is, and the great one's (m); how fast it comes (m/s), and how near (m); its hull, of a
// plain tank's here
const sun_shroud = {reach: 150, great: 215, speed: 78, near: 250, hull: {chill: 0.7, normal: 1, overload: 1.3}};

// The column: so many files, how far apart its ranks and its files are (m); it marches round the middle so far out (m),
// so fast (m/s), and breaks up after so long (s). What burns lights up the next, so the fire runs along it like a fuse
const sun_column = {files: 3, rank: 44, file: 36, far: 800, speed: 105, lasts: 17};

function sun_lamps_begin()
{
    const s = sun_run;
    for (const [x, y, cones] of sun_lamps_at) {
        const side = (s.lamps.length % 2) ? -1 : 1;
        // (no light on you as you begin)
        const a = Math.atan2(-y, -x) + side*0.8;
        s.lamps.push({x: sun_crown.x + x, y: sun_crown.y + y, r: sun_lamp.r, a, side, cones, lights: [], holds: false, held_at: 0, by: 0, seen: 0, lost: 0, rail: sun_rail.gap, fired: -9, shot: null, gone: false});
    }
    const {blocks, apart} = sun_sleepers;
    for (const [x, y, a, wide, deep] of blocks) {
        for (let i = 0; i < wide; ++i) {
            for (let j = 0; j < deep; ++j) {
                const px = (i - (wide - 1)/2)*apart;
                const py = (j - (deep - 1)/2)*apart;
                sun_shade_new(sun_crown.x + x + px*Math.cos(a) - py*Math.sin(a), sun_crown.y + y + px*Math.sin(a) + py*Math.cos(a), {mode: 'sleeps', a, open: 0, wakes: 0});
            }
        }
    }
}

function sun_lamps_update(dt)
{
    const s = sun_run;
    for (const v of s.lamps) {
        const {long, half, turns, holds} = sun_lamp;
        const each = Math.PI*2/v.cones;
        if (v.holds) {
            const off = sun_angle_to(v.a + v.by*each, Math.atan2(player.y - v.y, player.x - v.x));
            v.a += clamp(off, -holds*dt, holds*dt);
        }
        else {
            v.a += v.side*turns*dt;
        }
        v.lights = Array.from({length: v.cones}, (_, i) => sun_light_make(v, long, s.blocks, v.a + i*each - half, half*2));
        sun_lamp_sees(v, dt);
        if (distance(v, player) < v.r + player.r + 16) {
            sun_lamp_taken(v);
        }
    }
    s.lamps = s.lamps.filter(v => !v.gone);
}

// The way from angle a to b, the shorter one (rad)
function sun_angle_to(a, b)
{
    return Math.atan2(Math.sin(b - a), Math.cos(b - a));
}

// It sees you after a moment in its light, holds on to you as long as you are in it, and fires along it
function sun_lamp_sees(v, dt)
{
    const s = sun_run;
    const by = v.lights.findIndex(vv => sun_light_at(vv, player) > 0);
    const lit = (by >= 0) && s.moved && !s.over && !s.ends;
    v.seen = clamp(v.seen + (lit ? dt/arcade_mode_pick(sun_lamp.sees) : -dt*0.9), 0, 1);
    if (!v.holds) {
        if (v.seen >= 1) {
            Object.assign(v, {holds: true, held_at: s.t, by, lost: 0, rail: 0.7});
            sun_wake(player, 420);
            show_toast('IT SEES YOU', 'PUT A STONE BETWEEN', 1.8, 'danger');
            sfx('sun_seen', 1, v);
        }
        return;
    }
    v.lost = lit ? 0 : v.lost + dt;
    if (v.lost > sun_lamp.loses) {
        Object.assign(v, {holds: false, seen: 0});
        return;
    }
    const before = v.rail;
    v.rail -= dt;
    if ((v.rail < sun_rail.tell) && (before >= sun_rail.tell)) {
        sfx('sun_rail_loads', 1, v);
    }
    if (v.rail > 0) {
        return;
    }
    v.rail = sun_rail.gap;
    sun_rail_fires(v, v.a + v.by*Math.PI*2/v.cones, sun_lamp.long*1.2, sun_rail.harm);
}

// A shot along a light, as far as it goes
function sun_rail_fires(v, a, long, harm)
{
    const c = Math.cos(a);
    const e = Math.sin(a);
    const far = sun_ray_far(v, c, e, sun_run.blocks.filter(vv => vv !== v), long);
    Object.assign(v, {fired: sun_run.t, shot: {x: v.x + c*far, y: v.y + e*far}});
    sfx('sun_rail', 1, v);
    if (!player.turbo_active && (segment_distance(player, v, v.shot) < player.r + sun_rail.wide)) {
        damage_player(sun_harm(harm), false, 'shot', v);
    }
}

// You touch it: it goes out, and its piece of the sun is yours. All round, eyes open
function sun_lamp_taken(v)
{
    const s = sun_run;
    v.gone = true;
    s.shards.push({x: v.x, y: v.y, t: 0, flies: true, wait: 0.1});
    burst(v.x, v.y, '#ffd88a', 24, 320);
    explode(v.x, v.y, 60, '#d9c4ff', 0, 'hushed', 8, 0.1);
    hit_stop_start(0.08);
    sun_wake(v, sun_theft.wakes);
    sun_crowd(arcade_mode_pick(sun_theft.more)[s.pieces]);
    sfx('sun_lamp_out', 1, v);
}

// ---- the pieces

// One that lies about flies to you from so far (m)
const sun_piece_comes = 120;

// Pieces of the sun: one flies to you, or lies where it fell until you come near
function sun_shards_update(dt)
{
    const s = sun_run;
    for (const v of s.shards) {
        v.t += dt;
        v.wait -= dt;
        const d = Math.max(1, distance(v, player));
        if (!v.flies) {
            v.flies = (v.wait <= 0) && (d < sun_piece_comes);
            v.t = v.flies ? 0 : v.t;
            continue;
        }
        if (v.wait > 0) {
            continue;
        }
        const way = Math.min(d, (120 + v.t*900)*dt);
        v.x += (player.x - v.x)/d*way;
        v.y += (player.y - v.y)/d*way;
        if (d < player.r + 12) {
            v.gone = true;
            sun_piece_taken();
        }
    }
    s.shards = s.shards.filter(v => !v.gone);
}

// It is yours: your light reaches further, and flares at no cost
function sun_piece_taken()
{
    const s = sun_run;
    s.pieces = Math.min(sun_piece_most, s.pieces + 1);
    s.glow = 1;
    s.leap_left = Math.max(s.leap_left, 1.6);
    player.energy = 100;
    sun_flare_begin(true);
    sfx('sun_piece', 1, null, undefined, sun_piece_pitch(s.pieces));
    if (s.eye) {
        sun_eclipse_piece();
        return;
    }
    show_toast(`${s.pieces} OF ${sun_piece_most} PIECES`, 'YOUR LIGHT REACHES FURTHER', 2.6, 'income');
}

// The first stage: over with the last lamp taken and most of those it woke burnt
function sun_lamps_stage()
{
    const s = sun_run;
    if (!s.lamps.length && !s.shards.length && (s.shades.filter(v => v.mode !== 'sleeps').length <= sun_left)) {
        s.ends = true;
    }
}

// Behind the nearest stone, from there: where its light does not come; a narrow stone (m) counts as further off (m),
// for its shadow is soon crossed
const sun_covers = {narrow: 60, off: 160};
function sun_cover(from)
{
    let out = null;
    for (const v of sun_run.stones) {
        const a = Math.atan2(v.y - from.y, v.x - from.x);
        const at = {x: v.x + Math.cos(a)*(v.r + 40), y: v.y + Math.sin(a)*(v.r + 40)};
        const d = distance(at, player) + ((v.r < sun_covers.narrow) ? sun_covers.off : 0);
        if (!out || (d < out.d)) {
            out = {...at, d};
        }
    }
    return out;
}

function sun_lamps_card()
{
    const s = sun_run;
    const eta = `${s.pieces}/${sun_lamps_at.length} pieces`;
    const holds = s.lamps.find(v => v.holds);
    if (holds && (distance(holds, player) > 260) && (s.t - holds.held_at < sun_lamp.hides)) {
        // (in the shade: stay there until it has lost you)
        return {title: 'Out of its light', target: holds.lost ? null : sun_cover(holds), still: holds.lost > 0, eta};
    }
    const crowd = sun_crowd_card(eta);
    if ((s.called > clock) || !s.lamps.length) {
        return crowd || {title: 'Let them come close', still: true};
    }
    const lamp = s.lamps.slice().sort((v, vv) => distance(v, player) - distance(vv, player))[0];
    return {title: 'Steal their lamp', target: lamp, eta};
}

// ---- the shrouds

// A ship that carries the dark over a crowd: no light goes into its dome
function sun_shroud_new(a, under, great)
{
    const s = sun_run;
    const [wide, high] = sun_ground.extent;
    const reach = great ? sun_shroud.great : sun_shroud.reach;
    const far = Math.hypot(W, H)/zoom/2 + reach*0.7;
    const enemy = spawn_enemy('tank');
    const hull = enemy.max_hp*arcade_mode_pick(sun_shroud.hull)*(great ? 1.7 : 1);
    Object.assign(enemy, {x: clamp(player.x + Math.cos(a)*far, 160, wide - 160), y: clamp(player.y + Math.sin(a)*far, 160, high - 160), task: {part: 'shroud', great, side: (Math.random() < 0.5) ? -1 : 1}, hp: hull, max_hp: hull, shield: 0, max_shield: 0});
    sun_fit(enemy);
    const dome = {shroud: true, x: enemy.x, y: enemy.y, r: reach, reach, ship: enemy, great, t: 0, points: sun_round(enemy.x, enemy.y, reach)};
    s.shrouds.push(dome);
    for (let i = 0; i < under; ++i) {
        const at = Math.random()*Math.PI*2;
        const d = Math.sqrt(Math.random())*reach*0.8;
        sun_shade_new(dome.x + Math.cos(at)*d, dome.y + Math.sin(at)*d, {home: dome});
    }
    sfx('sun_shroud', 1, dome);
}

// It comes near you, and then goes round you
function sun_shroud_steer(v, move, d)
{
    const to = Math.atan2(player.y - v.y, player.x - v.x);
    const a = (d > sun_shroud.near + 60) ? to : to + v.task.side*((d > sun_shroud.near) ? 1.1 : 1.8);
    v.angle = turn_toward(v.angle, a, 0.03);
    return sun_shroud.speed/v.speed;
}

function sun_shrouds_update(dt)
{
    const s = sun_run;
    for (const v of s.shrouds) {
        v.t += dt;
        Object.assign(v, {x: v.ship.x, y: v.ship.y});
        v.points = sun_round(v.x, v.y, v.reach);
        if ((v.ship.hp <= 0) || !enemies.includes(v.ship)) {
            v.gone = true;
            sun_shroud_falls(v);
        }
    }
    s.shrouds = s.shrouds.filter(v => !v.gone);
}

// It is down: the dome is gone, and the light falls on all that were under it
function sun_shroud_falls(v)
{
    const s = sun_run;
    for (const w of s.shades) {
        if (w.home === v) {
            Object.assign(w, {home: null, think: 0.35, goal: {x: w.x, y: w.y}});
        }
    }
    ring(v.x, v.y, '#b58cff', v.reach*1.5, 0.6);
    shake = Math.max(shake, 9);
    sfx('sun_shroud_falls', 1, v);
    if (v.great) {
        s.shards.push({x: v.x, y: v.y, t: 0, flies: true, wait: 0.7});
    }
}

// The second stage: one crowd after another; over with the last piece of it yours and few left
function sun_shrouds_stage(dt)
{
    const s = sun_run;
    s.act_left -= dt;
    const few = s.shades.length <= sun_act.few;
    if (s.act >= sun_acts.length) {
        if ((s.pieces > 3) && !s.shrouds.length && !s.shards.length && ((s.shades.length <= sun_act.last) || (s.act_left < -6))) {
            s.ends = true;
        }
        return;
    }
    if ((s.act_left > 0) && !(few && (s.act_left < sun_act.wait - 3))) {
        return;
    }
    const {crowd, sides, shrouds, under, column, great} = sun_acts[s.act];
    s.act++;
    s.act_left = sun_act.wait;
    const k = arcade_mode_pick(sun_act.share);
    const a = Math.random()*Math.PI*2;
    if (sides) {
        for (let i = 0; i < sides; ++i) {
            sun_crowd(Math.round(crowd*k/sides), a + Math.PI + i*Math.PI*2/sides, 0.5);
        }
    }
    else {
        sun_crowd(Math.round(crowd*k));
    }
    if (column) {
        sun_column_new(Math.round(column*k));
    }
    for (let i = 0; i < shrouds; ++i) {
        sun_shroud_new(a + i*Math.PI*2/shrouds, Math.round(under*k), !!great);
    }
    if (great) {
        show_toast('THE GREAT SHROUD', 'A PIECE OF THE SUN IS UNDER IT', 2.8, 'danger');
    }
    sfx('sun_crowd');
}

// ---- the column

// It opens its eyes along the ring of the Nights, on the far side from you, rank after rank, and marches
function sun_column_new(ranks)
{
    const s = sun_run;
    const side = (Math.random() < 0.5) ? -1 : 1;
    const away = Math.atan2(sun_crown.y - player.y, sun_crown.x - player.x);
    const long = ranks*sun_column.rank/sun_column.far;
    s.column = {column: true, side, a: away + side*long/2, t: 0, ranks};
    for (let i = 0; i < ranks; ++i) {
        for (let k = 0; k < sun_column.files; ++k) {
            const at = sun_column_place(s.column, i, k);
            sun_shade_new(at.x, at.y, {home: s.column, rank_at: i, file: k, open: -0.4 - i*0.35, a: at.a});
        }
    }
    show_toast('A COLUMN MARCHES', 'LIGHT ONE END OF IT', 3, 'danger');
    sfx('sun_column');
}

function sun_column_place(c, rank, file)
{
    const a = c.a - c.side*rank*sun_column.rank/sun_column.far;
    const r = sun_column.far + (file - (sun_column.files - 1)/2)*sun_column.file;
    return {x: sun_crown.x + Math.cos(a)*r, y: sun_crown.y + Math.sin(a)*r, a: a + c.side*Math.PI/2};
}

function sun_column_update(dt)
{
    const s = sun_run;
    const {column: c} = s;
    if (!c) {
        return;
    }
    c.t += dt;
    c.a += c.side*sun_column.speed/sun_column.far*dt;
    const left = s.shades.filter(v => v.home === c);
    if (!left.length || (c.t > sun_column.lasts)) {
        for (const v of left) {
            v.home = null;
        }
        s.column = null;
    }
}

function sun_shrouds_card()
{
    const s = sun_run;
    const eta = `${s.fed} burnt`;
    if (s.called > clock) {
        return sun_crowd_card(eta);
    }
    if (s.column) {
        const next = s.shades.filter(v => v.home === s.column).sort((v, vv) => distance(v, player) - distance(vv, player))[0];
        return {title: 'Light one end of the column', target: next || null, eta};
    }
    const shroud = s.shrouds.slice().sort((v, vv) => distance(v, player) - distance(vv, player))[0];
    if (shroud) {
        return {title: shroud.great ? 'Break the great shroud' : 'Shoot the shroud down', target: shroud, eta};
    }
    return sun_crowd_card(eta) || {title: 'Let them come close', still: true};
}
