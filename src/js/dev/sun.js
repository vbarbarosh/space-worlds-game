// &sun=<moment> with Eclipse's Free world (&world=eclipse, &screen=arcade, &wave=n its stage): a moment of its stolen
// sun (js/arcade_sun.js), for trying it and its screenshots. With the first stage: lamp, you come at a search lamp from
// behind; seen, it has you in its light and is about to fire; theft, its piece is yours and they wake. With &wave=2:
// dark, they gather round your light; flare, it has flared in the midst of them; column, a column burns from its end;
// shroud, one comes with a crowd under it; great, the great one. With &wave=3: glass, your light goes through it on to
// a Night; burst, a Night bursts. With &wave=flagship: eye, they burn beside it; gaze, your light goes out in its gaze;
// eclipse, the six pieces lie about; three, you have three of them; risen, you are the sun; dawn, the sun comes back.
// &speed=0.1 makes the moment last.
const dev_sun = new URLSearchParams(location.search).get('sun');

function dev_sun_open()
{
    if (!dev_sun || !player || !sun_on()) {
        return;
    }
    // the world's first stage would begin at its first frame
    if (arcade.world !== campaign.world) {
        arcade.world = campaign.world;
        arcade.world_start = {score, kills, run_time};
        arcade_wave_start(1);
    }
    Object.assign(sun_run, {taught: new Set(['space', 'shroud', 'stones', 'glass', 'gaze']), raider_left: 99, leap_left: 99});
    dev_sun_moments[dev_sun]?.();
    update_camera(0, true);
    update_hud();
}

const dev_sun_moments = {
    lamp: function () {
        const lamp = sun_run.lamps[1];
        dev_sun_pieces(1);
        dev_sun_stand(lamp.x - sun_crown.x - 60, lamp.y - sun_crown.y + 300, -Math.PI/2);
        Object.assign(lamp, {a: -0.35, side: 1});
        dev_sun_for(0.3);
    },
    seen: function () {
        const [lamp] = sun_run.lamps;
        dev_sun_stand(lamp.x - sun_crown.x + 150, lamp.y - sun_crown.y + 330, -2);
        lamp.a = Math.atan2(player.y - lamp.y, player.x - lamp.x);
        dev_sun_run(() => lamp.holds && (lamp.rail < 0.25));
    },
    theft: function () {
        const [lamp] = sun_run.lamps;
        dev_sun_stand(lamp.x - sun_crown.x + 44, lamp.y - sun_crown.y + 34, -2.4);
        dev_sun_run(() => sun_run.pieces > 0);
        dev_sun_for(0.3);
    },
    dark: function () {
        dev_sun_empty(-60, 60);
        dev_sun_shades(54, 330, 470, 7);
        dev_sun_for(0.8);
    },
    flare: function () {
        dev_sun_empty(-60, 60);
        dev_sun_shades(90, 210, 620, 11);
        dev_sun_for(0.1);
        sun_space();
        dev_sun_for(0.26);
    },
    column: function () {
        dev_sun_empty(-440, 300);
        sun_column_new(20);
        const {column: c} = sun_run;
        c.a = Math.atan2(player.y - sun_crown.y, player.x - sun_crown.x) + 0.25*c.side;
        for (const v of sun_run.shades) {
            const at = sun_column_place(c, v.rank_at, v.file);
            Object.assign(v, {x: at.x, y: at.y, open: 1});
        }
        dev_sun_for(0.5);
        sun_space();
        dev_sun_for(0.62);
    },
    shroud: function () {
        dev_sun_shroud(false);
    },
    great: function () {
        dev_sun_shroud(true);
    },
    glass: function () {
        const s = sun_run;
        dev_sun_stand(120, 330, -2);
        dev_sun_run(() => (s.glass.up >= 1) && s.nights.every(v => v.up >= 1));
        dev_sun_across();
        dev_sun_run(() => s.glass.on?.heat > 0.55);
    },
    burst: function () {
        const s = sun_run;
        dev_sun_across();
        dev_sun_run(() => s.glass.burst > 0);
        dev_sun_for(0.2);
    },
    eye: function () {
        const s = sun_run;
        dev_sun_eye(-300, 170);
        s.eye.a = -0.9;
        sun_space();
        dev_sun_for(0.22);
    },
    gaze: function () {
        const s = sun_run;
        dev_sun_eye(-60, 330);
        s.taught.delete('gaze');
        s.taught_at = -9;
        s.eye.a = Math.atan2(player.y - s.eye.y, player.x - s.eye.x);
        dev_sun_run(() => (s.eye.stays > sun_eye_rail.after) && (s.eye.rail < 0.3));
    },
    eclipse: function () {
        dev_sun_eclipse();
        dev_sun_for(1.7);
    },
    three: function () {
        const s = sun_run;
        dev_sun_eclipse();
        dev_sun_for(1.3);
        for (let i = 0; i < 3; ++i) {
            const at = s.shards[0];
            dev_sun_stand(at.x - sun_crown.x, at.y - sun_crown.y, 0.6);
            dev_sun_run(() => s.pieces > i);
        }
        dev_sun_for(0.3);
    },
    risen: function () {
        dev_sun_risen();
        dev_sun_for(1);
    },
    dawn: function () {
        const s = sun_run;
        dev_sun_risen();
        sun_dawn_begin(s.eye, sun_boss());
        arcade.slowmo = 0;
        dev_sun_run(() => s.dawn.front > 900);
    },
};

// You so far from the Crown's middle, not moving, your light all there
function dev_sun_stand(dx, dy, angle)
{
    Object.assign(player, {x: sun_crown.x + dx, y: sun_crown.y + dy, vx: 0, vy: 0, angle, energy: 100});
    sun_run.glow = 1;
}

// So many pieces of the sun in your light
function dev_sun_pieces(n)
{
    Object.assign(sun_run, {pieces: n, reach: sun_reaches[n], glow: 1});
}

// The second stage with nobody in it yet and nobody coming, you so far from the Crown's middle
function dev_sun_empty(dx, dy)
{
    Object.assign(sun_run, {shades: [], shrouds: [], act: 1, act_left: 99});
    dev_sun_stand(dx, dy, -1);
}

// So many shades round you, between two distances of you (m), none on a stone; the same every time
function dev_sun_shades(count, least, most, seed)
{
    const random = visual_random_from_seed(seed);
    for (let i = 0; (i < count*9) && (sun_run.shades.length < count); ++i) {
        const a = random()*Math.PI*2;
        const d = least + random()*(most - least);
        const at = {x: player.x + Math.cos(a)*d, y: player.y + Math.sin(a)*d, r: sun_shade.r};
        const free = sun_run.stones.every(v => sun_shape_gap(v, at).d > at.r) && sun_run.shades.every(v => distance(v, at) > sun_shade.apart);
        if (free) {
            sun_shade_new(at.x, at.y, {a: a + Math.PI, think: 1 + random()});
        }
    }
}

// A shroud beside you with its crowd under it
function dev_sun_shroud(great)
{
    dev_sun_empty(-60, 60);
    sun_shroud_new(0, great ? 44 : 22, great);
    const [dome] = sun_run.shrouds;
    const at = {x: player.x + (great ? 330 : 300), y: player.y - 120};
    const by = {x: at.x - dome.x, y: at.y - dome.y};
    for (const v of [dome, dome.ship, ...sun_run.shades]) {
        v.x += by.x;
        v.y += by.y;
    }
    dev_sun_shades(sun_run.shades.length + 24, 330, 470, 5);
    dev_sun_for(0.5);
}

// You across from the second Night, the glass between
function dev_sun_across()
{
    const at = sun_across(sun_run.nights[1], 330);
    dev_sun_stand(at.x - sun_crown.x, at.y - sun_crown.y, sun_run.nights[1].a);
}

// The Eye is up with its storm round it, you so far from the Crown's middle
function dev_sun_eye(dx, dy)
{
    const s = sun_run;
    dev_sun_stand(330, 330, -2);
    dev_sun_run(() => (s.eye?.up >= 1) && (s.eye.shut <= 0));
    dev_sun_run(() => s.shades.length > 26);
    dev_sun_for(2);
    dev_sun_stand(dx, dy, -1);
    dev_sun_for(0.1);
}

// Its hull is down to the eclipse, and it has come
function dev_sun_eclipse()
{
    const s = sun_run;
    dev_sun_eye(60, 330);
    const boss = sun_boss();
    s.striking = true;
    damage_enemy(boss, (boss.hp - boss.max_hp*0.495)/Math.max(0.1, 1 - (boss.armor || 0)));
    s.striking = false;
    sun_eclipse_begin(s.eye);
    arcade.slowmo = 0;
}

// All six are yours again
function dev_sun_risen()
{
    const s = sun_run;
    dev_sun_eclipse();
    dev_sun_for(1.2);
    s.shards = [];
    dev_sun_stand(-250, 190, -0.6);
    for (let i = 0; i < sun_piece_most; ++i) {
        s.pieces++;
        sun_eclipse_piece();
    }
    Object.assign(s, {flare: -1, reach: sun_as_sun.reach*0.7});
}

// The floor goes on by itself, you neither hurt nor moved, until `there` gives something; not past half a minute
function dev_sun_run(there)
{
    const {hp, shield, x, y, angle} = player;
    let out = there();
    for (let i = 0; (i < 1800) && !out; ++i) {
        dev_sun_step(1/60);
        Object.assign(player, {hp, shield, x, y, angle, vx: 0, vy: 0, push_vx: 0, push_vy: 0});
        out = there();
    }
    hit_stop = 0;
    return out;
}

function dev_sun_for(seconds)
{
    let left = seconds;
    dev_sun_run(() => (left -= 1/60) < 0);
}

function dev_sun_step(dt)
{
    time += dt;
    const boss = sun_boss();
    if (boss) {
        boss_update(boss, dt, {x: 0, y: 0}, distance(boss, player));
    }
    sun_update(dt);
    update_effects(dt);
}
