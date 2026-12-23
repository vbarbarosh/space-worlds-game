// Eclipse's last two stages (arcade_sun.js). The great glass hangs over the Black Crown: what light you send into it
// goes out on the far side as a ray, and only that burns the five Nights. Then the Eclipse Eye rises before the sun:
// where it looks is night. What burns beside it burns it; at last it tears the pieces of the sun out of you, and with
// the sixth you have fetched back you are the sun, until it is out and the disc moves off the real one.

// The glass: its size; from how far your light goes into it, and how near is too near (m); the ray: how far it goes,
// half its width (rad); how long it takes to rise (s). It bends to a Night that is near its way: within so much of it
// (rad), by this share
const sun_glass = {r: 92, takes: 640, least: 46, long: 1500, half: 0.07, rises: 1.5, bends: 0.2, bent: 0.6};
// The Nights: how many, how wide, how far from the middle (m); the ray's time on one to burst it, and how fast it cools
// (a share a second); which burst gives a piece of the sun; how fast the last ones go round (rad/s), once so few are
// left; so far burnt it calls so many of the shades near you to leap
const sun_night = {count: 5, r: 60, far: 800, holds: {chill: 1.2, normal: 1.7, overload: 2.1}, cools: 0.16, pieces: [3, 5], walks: 0.085, few: 2, rises: 1.2, calls: {at: 0.3, pack: {chill: 2, normal: 4, overload: 6}}};
// Each lets shades out: s between two breaths, how many at once, and how many there are here at most
const sun_breath = {gap: {chill: 4.4, normal: 3.4, overload: 2.6}, count: 3, most: {chill: 44, normal: 64, overload: 84}};
// One that bursts lights up all within so far (m), and counts for so many
const sun_night_burst = {reach: 330, worth: 5};
// The crowd that is here as the glass rises
const sun_glass_crowd = {chill: 20, normal: 32, overload: 40};

// The Eye: its size; how fast its gaze turns (rad/s) at first and after the eclipse, half its width (rad) and how far
// it goes (m); how fast your light goes out in it, and comes back (1/s); how long it takes to rise (s); how fast it
// comes after you, and runs from you (m/s), and how far from the middle it keeps (m)
const sun_eye = {r: 104, turns: [0.42, 0.5], half: 0.3, long: 1150, dims: 4.5, clears: 1.8, rises: 2, moves: 85, runs: 140, keeps: 760};
// So many shades that burn within so far of it (m) are its whole hull; the eclipse comes at this share of it
const sun_eye_hits = {chill: 85, normal: 120, overload: 155, near: 330, eclipse: 0.5};
// It fires along its gaze when you stay in it: s in it before that, s between two, s it is seen before; what it takes
const sun_eye_rail = {after: 0.9, gap: 1.7, harm: 17};
// The storm round it: how many, how far from it (m), and how soon they come again, so many a second
const sun_storm = {count: {chill: 32, normal: 44, overload: 58}, rim: [150, 292], comes: 7, waits: 2.2};
// The eclipse: how long none of them leaps (s); how far from the middle the pieces fly (m); how many shades come, and
// how many more with each piece, or after so long without one (s)
const sun_eclipse = {still: 3.4, far: [430, 790], crowd: {chill: 44, normal: 60, overload: 80}, more: {chill: 6, normal: 10, overload: 14}, gap: 3.2, waits: 0.9};
// You as the sun: how far your light reaches (m), how much faster you are, how long it takes to burn the Eye out (s),
// and how often it cries meanwhile (s)
const sun_as_sun = {reach: 640, haste: 1.35, burns: 2.3, cries: 0.35};
// The dawn: s until the light breaks out, how fast it runs (m/s), and how many are still out there for it
const sun_dawn = {waits: 1.1, speed: 950, crowd: {chill: 70, normal: 90, overload: 120}};

// ---- the great glass

function sun_glass_begin()
{
    const s = sun_run;
    s.glass = {x: sun_crown.x, y: sun_crown.y, r: sun_glass.r, t: 0, up: 0, ray: null, a: 0, burst: 0, on: null};
    for (let i = 0; i < sun_night.count; ++i) {
        const a = -Math.PI/2 + i*Math.PI*2/sun_night.count;
        const at = sun_night_at(a);
        s.nights.push({night: true, i, a, ...at, r: sun_night.r, up: -i*0.18, heat: 0, breath: 2.4 + i*0.6, points: sun_round(at.x, at.y, sun_night.r, 10)});
    }
    sun_crowd(arcade_mode_pick(sun_glass_crowd));
    sfx('sun_glass');
}

function sun_night_at(a)
{
    return {x: sun_crown.x + Math.cos(a)*sun_night.far, y: sun_crown.y + Math.sin(a)*sun_night.far};
}

function sun_glass_update(dt)
{
    const s = sun_run;
    const {glass: g} = s;
    if (!g) {
        return;
    }
    g.t += dt;
    g.up = clamp(g.up + (g.done ? -dt : dt)/sun_glass.rises, 0, 1);
    sun_ray_update(g);
    g.on = null;
    for (const v of s.nights) {
        sun_night_update(v, dt);
    }
    s.nights = s.nights.filter(v => !v.gone);
    // the ray burns raiders too
    for (const v of g.ray ? enemies : []) {
        if ((v.hp > 0) && !v.task && (sun_light_at(g.ray, v) > 0)) {
            damage_enemy(v, v.max_hp*0.9*dt);
        }
    }
}

// Your light goes in where nothing stands between you and the glass, and comes out opposite to you
function sun_ray_update(g)
{
    const s = sun_run;
    const d = distance(player, g);
    const {least, takes, long, half} = sun_glass;
    g.ray = null;
    if ((g.up < 1) || g.done || (d < least) || (d > takes) || s.over) {
        return;
    }
    const to = Math.atan2(g.y - player.y, g.x - player.x);
    if (sun_ray_far(player, Math.cos(to), Math.sin(to), s.blocks, d) < d) {
        return;
    }
    g.a = to;
    for (const v of s.nights) {
        const off = sun_angle_to(to, v.a);
        if ((v.up >= 1) && (Math.abs(off) < sun_glass.bends)) {
            g.a = to + off*sun_glass.bent;
        }
    }
    g.ray = sun_light_make(g, long, s.blocks, g.a - half, half*2);
}

function sun_night_update(v, dt)
{
    const s = sun_run;
    const {glass: g} = s;
    v.up = Math.min(1, v.up + dt/sun_night.rises);
    if (v.up < 1) {
        return;
    }
    // the last ones go round
    if ((s.nights.length <= sun_night.few) && !g.done) {
        v.a += sun_night.walks*dt;
        Object.assign(v, sun_night_at(v.a));
        v.points = sun_round(v.x, v.y, v.r, 10);
    }
    const off = g.ray ? Math.abs(sun_angle_to(g.a, v.a)) : 9;
    const hit = (off < Math.atan2(v.r, sun_night.far) + sun_glass.half*0.5) && (sun_ray_far(g, Math.cos(v.a), Math.sin(v.a), s.blocks.filter(vv => vv !== v), sun_night.far) >= sun_night.far - v.r - 1);
    v.lit = hit;
    if (hit) {
        g.on = v;
        v.heat += dt/arcade_mode_pick(sun_night.holds);
        if (!v.called && (v.heat > sun_night.calls.at)) {
            v.called = true;
            sfx('sun_night_calls', 1, sun_near_ear(v));
            sun_pack_leaps(s.shades.filter(vv => (vv.mode === 'lurks') && (vv.lit <= 0) && (distance(vv, player) < sun_leap.from)), arcade_mode_pick(sun_night.calls.pack));
        }
        if (v.heat >= 1) {
            sun_night_bursts(v);
            return;
        }
    }
    else {
        v.heat = Math.max(0, v.heat - sun_night.cools*dt);
    }
    v.breath -= dt;
    if ((v.breath <= 0) && !s.ends) {
        // (the fewer Nights are left, the sooner each: as many come in all)
        v.breath = arcade_mode_pick(sun_breath.gap)*rand(0.8, 1.2)*s.nights.length/sun_night.count;
        const room = arcade_mode_pick(sun_breath.most) - s.shades.length;
        for (let i = 0; i < Math.min(room, sun_breath.count); ++i) {
            const a = v.a + Math.PI + rand(-1.2, 1.2);
            sun_shade_new(v.x + Math.cos(a)*(v.r + 20), v.y + Math.sin(a)*(v.r + 20), {open: 0, a});
        }
    }
}

function sun_night_bursts(v)
{
    const s = sun_run;
    const {glass: g} = s;
    v.gone = true;
    g.burst++;
    s.flashes.push({x: v.x, y: v.y, t: 0, a: 0, seed: 0, reach: sun_night_burst.reach, large: true});
    sun_count(v, sun_night_burst.worth);
    hit_stop_start(0.09);
    shake = Math.max(shake, 14);
    explode(v.x, v.y, 120, '#ffb84a', 0, 'hushed', 12, 0.2);
    burst(v.x, v.y, '#ffd88a', 40, 420);
    sfx('sun_night_bursts', 1, sun_near_ear(v));
    const left = sun_night.count - g.burst;
    if (sun_night.pieces.includes(g.burst)) {
        s.shards.push({x: v.x, y: v.y, t: 0, flies: true, wait: 0.5});
    }
    if (left) {
        show_toast('A NIGHT LESS', (left === sun_night.few) ? 'THE LAST TWO GO ROUND YOU' : `${left} LEFT`, 1.8, 'income');
    }
}

function sun_glass_stage()
{
    const s = sun_run;
    if ((s.glass.burst < sun_night.count) || s.shards.length) {
        return;
    }
    s.glass.done = true;
    s.ends = true;
}

// Across from a Night: the place whose light goes through the glass on to it
function sun_across(v, far)
{
    return {x: sun_crown.x - Math.cos(v.a)*far, y: sun_crown.y - Math.sin(v.a)*far};
}

function sun_glass_card()
{
    const s = sun_run;
    const {glass: g} = s;
    const eta = `${g.burst}/${sun_night.count} Nights`;
    if (g.on) {
        return {title: 'Hold it there', still: true};
    }
    if ((s.called > clock) && (s.would >= 9)) {
        return sun_crowd_card(eta);
    }
    // the one that is the least way round from where the ray is now
    const mine = Math.atan2(sun_crown.y - player.y, sun_crown.x - player.x);
    const night = s.nights.slice().sort((v, vv) => Math.abs(sun_angle_to(mine, v.a)) - v.heat - Math.abs(sun_angle_to(mine, vv.a)) + vv.heat)[0];
    if (!night) {
        return {title: 'Take the piece', target: s.shards[0] || null, eta};
    }
    return {title: 'Get across from a Night', target: sun_across(night, clamp(distance(player, sun_crown), 290, 400)), eta};
}

// ---- the Eye

function sun_boss()
{
    return (sun_run.stage === sun_stage_most) ? enemies.find(v => (v.type === 'boss') && (v.hp > 0)) || null : null;
}

function sun_eye_begin(v)
{
    const s = sun_run;
    s.glass = null;
    s.nights = [];
    s.eye = {
        boss: v, x: v.x, y: v.y, r: sun_eye.r, points: sun_round(v.x, v.y, sun_eye.r, 16), solid: true,
        t: 0, up: 0, a: Math.PI/2, light: null, turns: 1, stays: 0, rail: 0, fired: -9, shot: null,
        // the eclipse has come; s in it; how many hits it takes in all; how much its lid is shut (0 to 1)
        out: false, since: 0, hits: arcade_mode_pick(sun_eye_hits)*arcade_card_k.flagship, shut: 1, come: sun_storm.waits, lit: 0, hurt: -9,
    };
    const count = arcade_mode_pick(sun_storm.count);
    for (let i = 0; i < count; ++i) {
        const a = i/count*Math.PI*2;
        const r = 420 + Math.random()*200;
        sun_shade_new(v.x + Math.cos(a)*r, v.y + Math.sin(a)*r, {home: s.eye, open: 0});
    }
    sfx('sun_eye_rises');
}

function sun_eye_update(dt)
{
    const s = sun_run;
    const {eye: e} = s;
    const boss = sun_boss();
    if (!e || !boss || s.dawn) {
        s.dark = Math.max(0, s.dark - dt*3);
        return;
    }
    e.t += dt;
    e.up = Math.min(1, e.up + dt/sun_eye.rises);
    sun_eye_moves(e, dt);
    Object.assign(boss, {x: e.x, y: e.y});
    e.points = sun_round(e.x, e.y, e.r, 16);
    e.shut = clamp(e.shut + (((e.up < 1) || s.sun || (e.out && (e.since < 2.2))) ? dt*3 : -dt*2.5), 0, 1);
    const to = Math.atan2(player.y - e.y, player.x - e.x);
    const turn = sun_eye.turns[e.out ? 1 : 0]*dt;
    e.a += clamp(sun_angle_to(e.a, to), -turn, turn);
    e.light = (e.shut < 0.5) ? sun_light_make(e, sun_eye.long, s.blocks.filter(v => v !== e), e.a - sun_eye.half, sun_eye.half*2) : null;
    sun_eye_looks(e, dt);
    if (e.out) {
        e.since += dt;
        if (e.since < 1) {
            sun_flash_out();
        }
        sun_eclipse_update(e, boss, dt);
        return;
    }
    // the storm comes again
    const left = arcade_mode_pick(sun_storm.count) - s.shades.filter(v => v.home).length;
    e.come = (left > 0) ? e.come - dt : sun_storm.waits;
    while ((e.come < 0) && (e.up >= 1)) {
        e.come += 1/sun_storm.comes;
        sun_crowd(1, Math.random()*Math.PI*2, 0.1, {home: e});
    }
}

// It stands over the Crown; after the eclipse it comes after you, and as you are the sun it runs from you
function sun_eye_moves(e, dt)
{
    const s = sun_run;
    if (!e.out) {
        return;
    }
    const d = Math.max(1, distance(e, player));
    const ux = (player.x - e.x)/d;
    const uy = (player.y - e.y)/d;
    const speed = s.sun ? -sun_eye.runs : (d > 420) ? sun_eye.moves : 0;
    e.x += ux*speed*dt;
    e.y += uy*speed*dt;
    const off = distance(e, sun_crown);
    if (off > sun_eye.keeps) {
        e.x = sun_crown.x + (e.x - sun_crown.x)*sun_eye.keeps/off;
        e.y = sun_crown.y + (e.y - sun_crown.y)*sun_eye.keeps/off;
    }
}

// Its gaze: your light goes out in it, and when you stay there it fires along it
function sun_eye_looks(e, dt)
{
    const s = sun_run;
    const seen = !!e.light && (sun_light_at(e.light, player) > 0) && !s.sun;
    s.dark = seen ? s.dark + (1 - s.dark)*(1 - Math.exp(-dt*sun_eye.dims)) : Math.max(0, s.dark - dt*sun_eye.clears);
    e.stays = seen ? e.stays + dt : 0;
    if (e.stays < sun_eye_rail.after) {
        e.rail = sun_rail.tell + 0.05;
        return;
    }
    const before = e.rail;
    e.rail -= dt;
    if ((e.rail < sun_rail.tell) && (before >= sun_rail.tell)) {
        sfx('sun_rail_loads', 1, e);
    }
    if (e.rail <= 0) {
        e.rail = sun_eye_rail.gap;
        sun_rail_fires(e, e.a, sun_eye.long, sun_eye_rail.harm);
    }
}

// One burns near it: it burns it too
function sun_eye_singed(v)
{
    const s = sun_run;
    const {eye: e} = s;
    const boss = sun_boss();
    if (!boss || e.out || (e.up < 1) || (distance(v, e) > sun_eye_hits.near)) {
        return;
    }
    e.hurt = s.t;
    sun_eye_harm(boss, boss.max_hp*0.98/e.hits);
    if (boss.hp < boss.max_hp*sun_eye_hits.eclipse) {
        sun_eclipse_begin(e);
    }
}

// So much off its hull, but never the last of it
function sun_eye_harm(boss, harm)
{
    const s = sun_run;
    s.striking = true;
    damage_enemy(boss, Math.min(harm/Math.max(0.1, 1 - (boss.armor || 0)), Math.max(1, boss.hp - boss.max_hp*0.04)));
    // (in your light as the sun it is hurt in every frame: it cries now and then)
    if (!s.sun || (Math.floor(s.sun.t/sun_as_sun.cries) !== Math.floor((s.sun.t - 1/60)/sun_as_sun.cries))) {
        sfx('sun_hurt', 1, sun_near_ear(boss));
    }
    s.striking = false;
}

// ---- the eclipse

// It tears the pieces out of you, and they fly to six places round the Crown (said by the duel's second phase, at the
// same share of its hull: boss_phase_two)
function sun_eclipse_begin(e)
{
    const s = sun_run;
    Object.assign(e, {out: true, since: 0, solid: false, stays: 0, more: sun_eclipse.gap*2});
    Object.assign(s, {flare: -1, pieces: 0, glow: 1, called: 0, leap_left: sun_eclipse.still});
    // nothing left to throw either, until you have the first piece again: for that long there is the dark, and a heart
    player.energy = 0;
    const [least, most] = sun_eclipse.far;
    const turn = Math.random()*Math.PI*2;
    for (let i = 0; i < sun_piece_most; ++i) {
        const at = sun_open_place(turn + i*Math.PI*2/sun_piece_most, least, most);
        s.shards.push({x: player.x, y: player.y, from: {x: player.x, y: player.y}, to: at, t: 0, flies: false, wait: sun_eclipse.waits, thrown: true});
    }
    for (const v of s.shades) {
        v.home = null;
        v.think = 0;
    }
    sun_crowd(arcade_mode_pick(sun_eclipse.crowd));
    arcade_view_widen(sun_views[5]);
    drop_pickup(sun_crown.x, sun_crown.y, 'medkit');
    hit_stop_start(0.16);
    arcade.slowmo = 1;
    shake = Math.max(shake, 16);
    sfx('sun_eclipse');
}

// The place on that bearing that is the furthest from any stone
function sun_open_place(a, least, most)
{
    let out = null;
    let room = -Infinity;
    for (let r = least; r <= most; r += 30) {
        for (const off of [-0.16, 0, 0.16]) {
            const at = {x: sun_crown.x + Math.cos(a + off)*r, y: sun_crown.y + Math.sin(a + off)*r};
            const gap = Math.min(...sun_run.stones.map(v => distance(v, at) - v.r));
            if (Math.min(gap, 130) > room) {
                room = Math.min(gap, 130);
                out = at;
            }
        }
    }
    return out;
}

// One is home: more come after you; with the sixth you are the sun
function sun_eclipse_piece()
{
    const s = sun_run;
    if (s.pieces < sun_piece_most) {
        sun_crowd(arcade_mode_pick(sun_eclipse.more));
        show_toast(`${s.pieces} OF ${sun_piece_most}`, 'YOUR LIGHT GROWS', 1.4, 'income');
        return;
    }
    s.sun = {t: 0};
    sun_chain_end();
    show_toast('YOU ARE THE SUN', 'BURN THE EYE', 3, 'income');
    hit_stop_start(0.14);
    shake = Math.max(shake, 14);
    sfx('sun_risen');
}

function sun_eclipse_update(e, boss, dt)
{
    const s = sun_run;
    // the pieces fly out to where they lie
    for (const v of s.shards) {
        if (v.thrown) {
            const k = Math.min(1, v.t/sun_eclipse.waits);
            const eased = 1 - Math.pow(1 - k, 3);
            v.x = v.from.x + (v.to.x - v.from.x)*eased;
            v.y = v.from.y + (v.to.y - v.from.y)*eased;
            v.thrown = k < 1;
        }
    }
    if (!s.sun) {
        e.more -= dt;
        if (e.more < 0) {
            e.more = sun_eclipse.gap;
            sun_crowd(Math.round(arcade_mode_pick(sun_eclipse.more)*0.7));
        }
        return;
    }
    s.sun.t += dt;
    player.energy = 100;
    e.lit = (sun_light_at(s.light, e) > 0) ? 1 : 0;
    if (!e.lit) {
        return;
    }
    e.hurt = s.t;
    sun_eye_harm(boss, arcade_flagship_whole(boss)*sun_eye_hits.eclipse/sun_as_sun.burns*dt);
    if (boss.hp <= boss.max_hp*0.05) {
        sun_dawn_begin(e, boss);
    }
}

// No white over the whole view here: over so dark a floor it is a grey veil, and the light that breaks out is to be the
// only one
function sun_flash_out()
{
    flash = 0;
    for (const v of explosions) {
        v.flash = 0;
    }
}

// ---- the dawn

// The Eye is out: the disc moves off the sun, and its light runs over the whole floor
function sun_dawn_begin(e, boss)
{
    const s = sun_run;
    s.dawn = {t: 0, front: 0, broke: false};
    s.striking = true;
    damage_enemy(boss, boss.max_hp*20);
    sfx('sun_ends');
    s.striking = false;
    sun_flash_out();
    // whoever is still out there, over all of the floor
    const [wide, high] = sun_ground.extent;
    for (let i = 0; i < arcade_mode_pick(sun_dawn.crowd); ++i) {
        const at = {x: rand(60, wide - 60), y: rand(60, high - 60)};
        if ((distance(at, player) > sun_as_sun.reach) && !in_view(at, 30)) {
            sun_shade_new(at.x, at.y);
        }
    }
    hit_stop_start(0.16);
    arcade.slowmo = 1;
}

function sun_dawn_update(dt)
{
    const s = sun_run;
    const {dawn: w} = s;
    if (!w) {
        return;
    }
    w.t += dt;
    if (w.t < sun_dawn.waits) {
        return;
    }
    if (!w.broke) {
        w.broke = true;
        w.front = sun_crown.r;
        shake = Math.max(shake, 18);
        sfx('sun_dawn');
        show_toast('DAWN', 'THE SUN IS BACK', 4, 'income');
    }
    w.front += sun_dawn.speed*dt;
    if (!s.over && (w.front > 2700) && !s.chain) {
        s.ends = true;
        s.over = 0.001;
    }
}

function sun_eye_card()
{
    const s = sun_run;
    const {eye: e} = s;
    if (!e || s.dawn) {
        return s.dawn ? {title: 'The sun is back', still: true} : null;
    }
    if (s.sun) {
        return {title: 'You are the sun: burn it', target: e, eta: 'the Eye runs'};
    }
    const eta = e.out ? `${s.pieces}/${sun_piece_most} pieces` : `${s.fed} burnt`;
    if (e.out) {
        // (while one flies out: where it comes down)
        const places = s.shards.map(v => v.thrown ? v.to : v).sort((v, vv) => distance(v, player) - distance(vv, player));
        return {title: 'Fetch the pieces', target: places[0], still: !places.length, eta};
    }
    if (s.dark > 0.35) {
        return {title: 'Out of its gaze', target: sun_eye_side(e, 1.25, 330), eta};
    }
    if (s.called > clock) {
        return sun_crowd_card(eta);
    }
    return {title: 'Get round behind it', target: sun_eye_side(e, 2.3, 330), eta};
}

// A place so far round from where the Eye looks (rad), on the side you are on
function sun_eye_side(e, off, far)
{
    const mine = Math.atan2(player.y - e.y, player.x - e.x);
    const side = (sun_angle_to(e.a, mine) < 0) ? -1 : 1;
    return {x: e.x + Math.cos(e.a + side*off)*far, y: e.y + Math.sin(e.a + side*off)*far};
}

boss_duel_kinds.sun = {
    start: function (v) {
        sun_eye_begin(v);
    },
    frame: function (v, s) {
        v.portal_cd = 1;
        v.shield = 0;
        s.attack = null;
        s.gap = 9;
        if (sun_run.eye) {
            Object.assign(v, {x: sun_run.eye.x, y: sun_run.eye.y});
        }
    },
    move: function () {
        return true;
    },
    factor: function () {
        return sun_run.striking ? 1 : 0;
    },
    open: function () {
        return false;
    },
    draw: function () {},
    over: function () {},
    card: sun_eye_card,
    // (flown by sun_pilot.js)
    pilot: function () {
        return null;
    },
};
