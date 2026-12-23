// &frost=<moment> with Cryosphere's Free world (&world=cryosphere, &screen=arcade, &wave=n its stage): a moment of its
// stopped clock (js/arcade_frost.js), for trying it and its screenshots. As no key is held, time stands in it, and it
// stays as it is until you steer. With the first stage: lines, you stopped in the midst of a star and they aim; fire,
// they have fired; chain, they break; burst, an ice star goes up among them; turbo, you have cut a rank; back, time
// runs back; lesson, what you are told as icicles come near; cold, you have stood too long. With &wave=2: clock, the
// hour strikes; last, one hour is left. With &wave=3: mirror, your reflection; five, it is broken once; eleven, twice.
// With &wave=flagship: crystal, its icicles hang round it; heart, its arms are off and it has the clock's hands; army,
// it calls them all; cuts, only you go on; breaks, time goes on. &speed=0.1 makes the last three last.
const dev_frost = new URLSearchParams(location.search).get('frost');

function dev_frost_open()
{
    if (!dev_frost || !player || !frost_on()) {
        return;
    }
    // the world's first stage would begin at its first frame
    if (arcade.world !== campaign.world) {
        arcade.world = campaign.world;
        arcade.world_start = {score, kills, run_time};
        arcade_wave_start(1);
    }
    Object.assign(frost_run, {woke: true, taught: new Set(['stop', 'gold', 'turbo', 'space', 'star', 'hand', 'rings', 'wreath', 'cold', 'cold_comes']), raider_left: 99});
    dev_frost_moments[dev_frost]?.();
    update_camera(0, true);
    update_hud();
}

const dev_frost_moments = {
    lines: function () {
        dev_frost_midst('star');
        dev_frost_stop();
    },
    fire: function () {
        dev_frost_midst('star');
        dev_frost_fire(0.42);
    },
    chain: function () {
        dev_frost_midst('flake');
        dev_frost_fire(0);
        dev_frost_run(() => frost_run.chain?.n > 9);
    },
    burst: function () {
        dev_frost_midst('spiral');
        frost_run.stars.push({x: player.x + 150, y: player.y - 40, star: true, a: 0, slot: {x: 150, y: -40}, figure: frost_run.figures[0], up: 1, cut: null, seed: 0.5, r: frost_star.r});
        dev_frost_for(0.05);
        frost_star_burst(frost_run.stars[frost_run.stars.length - 1], 0);
        dev_frost_for(0.16);
    },
    turbo: function () {
        const s = frost_run;
        dev_frost_midst('ranks');
        const [f] = s.figures;
        f.a = 0;
        dev_frost_for(1);
        const rank = s.men.filter(v => v.x > f.x).sort((v, vv) => vv.y - v.y);
        s.dash = rank.map(v => ({x: v.x, y: v.y}));
        for (const v of rank) {
            v.cut = {a: -Math.PI/2};
            s.cuts.push(v);
        }
        Object.assign(s, {dash_at: s.t, cut_left: 0.3});
        Object.assign(player, {x: f.x + 230, y: f.y - 380, angle: -Math.PI/2});
        dev_frost_for(0.36);
    },
    back: function () {
        dev_frost_midst('star');
        dev_frost_fire(0.5);
        player.energy = 100;
        frost_space();
        dev_frost_for(0.1);
    },
    lesson: function () {
        dev_frost_midst('star');
        dev_frost_fire(0.12);
        frost_run.taught.delete('space');
        frost_run.taught_at = -9;
        frost_run.act = 3;
        dev_frost_stop();
    },
    cold: function () {
        dev_frost_midst('ring');
        dev_frost_stop();
        Object.assign(frost_run, {stood: 9, cold: 0.8});
    },
    clock: function () {
        const s = frost_run;
        dev_frost_stand(330, 60);
        dev_frost_run(() => (s.rises >= 1) && (s.hours.every(v => v.up >= 1)));
        const next = frost_hour_next();
        dev_frost_stand((next.x - frost_face.x)*0.45, (next.y - frost_face.y)*0.45);
        dev_frost_run(() => next.struck > s.t - 0.3);
        dev_frost_for(0.22);
    },
    last: function () {
        const s = frost_run;
        dev_frost_stand(330, 60);
        dev_frost_run(() => (s.rises >= 1) && (s.hours.every(v => v.up >= 1)));
        for (const v of s.hours.slice(0, 11)) {
            Object.assign(v, {hull: 0, gone: true});
        }
        Object.assign(s, {fed: 184, act_at: s.t + 9});
        dev_frost_stand(-330, -120);
        dev_frost_for(0.6);
    },
    mirror: function () {
        dev_frost_stand(-330, 60);
        dev_frost_for(3);
    },
    five: function () {
        dev_frost_mirror(1);
    },
    eleven: function () {
        dev_frost_mirror(2);
    },
    crystal: function () {
        const s = frost_run;
        dev_frost_stand(60, 300);
        dev_frost_run(() => s.darts.filter(v => v.hangs).length > 20);
        dev_frost_stop();
    },
    heart: function () {
        dev_frost_heart();
        dev_frost_run(() => frost_run.darts.filter(v => v.hangs).length > 20);
        dev_frost_stop();
    },
    army: function () {
        dev_frost_heart();
        frost_end_begin();
        dev_frost_for(1.6);
    },
    cuts: function () {
        dev_frost_cuts(3.2);
    },
    breaks: function () {
        dev_frost_cuts(4.4);
        frost_run.frozen.left = 0;
        dev_frost_run(() => frost_run.chain?.n > 60);
    },
};

// You so far from the middle of the clock, and not moving
function dev_frost_stand(dx, dy)
{
    Object.assign(player, {x: frost_face.x + dx, y: frost_face.y + dy, vx: 0, vy: 0, energy: 100});
}

// One figure round you, all of it loaded, and nobody else on the lake
function dev_frost_midst(kind)
{
    const s = frost_run;
    Object.assign(s, {figures: [], men: [], stars: [], darts: [], act: 9});
    dev_frost_stand(0, 0);
    const f = frost_figure_new(kind, player.x, player.y, 0.3);
    f.stays = true;
    for (const v of f.men) {
        Object.assign(v, {up: 1, load: 1, wait: 0, waits: 99, a: Math.atan2(player.y - v.y, player.x - v.x)});
    }
    for (const v of s.stars) {
        v.up = 1;
    }
    s.act_at = s.t;
    dev_frost_for(0.05);
}

// Time stands, and they aim
function dev_frost_stop()
{
    Object.assign(frost_run, {stands: true, idle: 1, stood: 0.6, pace: frost_time.still});
    frost_stops();
}

// They have aimed and fired, you on your way out between their lines
function dev_frost_fire(seconds)
{
    frost_stops();
    frost_goes();
    Object.assign(player, {vx: 190, vy: -250, angle: -0.9});
    dev_frost_for(seconds);
}

// The mirror broken so many times, you between the columns
function dev_frost_mirror(n)
{
    for (let i = 1; i <= n; ++i) {
        frost_columns_grow(i);
    }
    for (const v of frost_run.columns.slice(0, n*16)) {
        v.gone = true;
    }
    dev_frost_stand(-300, 130);
    frost_mirror_new(n);
    dev_frost_for(4);
}

// All six arms are off, its heart lies bare
function dev_frost_heart()
{
    const s = frost_run;
    dev_frost_stand(-60, 330);
    dev_frost_run(() => s.crystal?.up >= 1);
    const {crystal: c} = s;
    for (const v of c.arms) {
        Object.assign(v, {hull: 0, gone: true});
    }
    Object.assign(c.core, {shut: false, hull: Math.ceil(c.core.all*0.6)});
    dev_frost_run(() => c.hands >= 1);
}

// The end, so long after the clock has stopped: you have flown from the nearest of the army to the next
function dev_frost_cuts(seconds)
{
    const s = frost_run;
    dev_frost_heart();
    frost_end_begin();
    dev_frost_run(() => s.frozen.told);
    const speed = cruise_speed()*frost_end.haste;
    let a = 0.4;
    for (let t = 0; t < seconds; t += 1/60) {
        const [next] = s.men.filter(v => !v.cut).sort((v, vv) => distance(v, player) - distance(vv, player));
        a = next ? turn_toward(a, Math.atan2(next.y - player.y, next.x - player.x), 7/60) : a;
        Object.assign(player, {previous_position: {x: player.x, y: player.y}, angle: a, vx: Math.cos(a)*speed, vy: Math.sin(a)*speed});
        dev_frost_step(1/60);
    }
}

// The lake goes on by itself, you neither hurt nor thrown off your way, until `there` gives something; not past half a
// minute
function dev_frost_run(there)
{
    const {hp, shield, vx, vy} = player;
    let out = there();
    for (let i = 0; (i < 1800) && !out; ++i) {
        dev_frost_step(1/60);
        Object.assign(player, {hp, shield, vx, vy, push_vx: 0, push_vy: 0});
        out = there();
    }
    hit_stop = 0;
    return out;
}

function dev_frost_for(seconds)
{
    let left = seconds;
    dev_frost_run(() => (left -= 1/60) < 0);
}

function dev_frost_step(dt)
{
    time += dt;
    player.x += player.vx*dt;
    player.y += player.vy*dt;
    const boss = frost_boss();
    if (boss) {
        boss_update(boss, dt, {x: 0, y: 0}, distance(boss, player));
    }
    frost_run.stands = false;
    frost_update(dt);
    update_effects(dt);
}

// What is wrong with the columns of Cryosphere's mirror as the dice lay them, over count runs begun there, at the steps
// of a run and in the modes it comes in (bin/map-check): fewer than the ice should grow, one out of the clock's ring,
// on its middle or on you as it rises, or two that leave no way for a ship; a line each
window.dev_frost_lakes = function (count) {
    const out = [];
    const mode = difficulty;
    const wide = Math.max(...ship_catalog.map(v => v.radius))*2;
    for (let i = 0; i < count; ++i) {
        difficulty = ['normal', 'chill', 'overload'][i % 3];
        arcade_start(frost_world, null, [...[0, 1, 2, 3, 4, 6].slice(0, i % 7), frost_world]);
        const s = frost_run;
        const where = `${difficulty}, step ${arcade_level() + 1} (dice ${arcade.seed})`;
        frost_wave_start(3);
        for (const [n, state] of frost_mirrors.entries()) {
            if (n) {
                // (so many broken as the mirror breaks; the ice grows again)
                for (const v of s.columns.slice(0, arcade_mode_pick(frost_mirrors[n - 1].breaks))) {
                    v.gone = true;
                }
                frost_columns_grow(n);
            }
            const grown = s.columns.slice(-arcade_mode_pick(state.grows));
            const stand = s.columns.filter(v => !v.gone);
            for (const v of grown) {
                const middle = distance(v, frost_face);
                const you = distance(v, player) - v.r - player.r;
                const way = Math.min(Infinity, ...stand.filter(vv => vv !== v).map(vv => distance(v, vv) - v.r - vv.r));
                if ((middle < frost_column.near - 1) || (middle > frost_column.far + 1) || (you < 20) || (way < wide)) {
                    out.push(`a column ${Math.round(middle)} m from the clock's middle (need ${frost_column.near} to ${frost_column.far}), ${Math.round(you)} m from you (20), ${Math.round(way)} m from another (a ship's width, ${wide}): ${where}, state ${n + 1}`);
                }
            }
        }
        if (s.columns.length !== frost_columns_all()) {
            out.push(`${s.columns.length} columns, need ${frost_columns_all()}: ${where}`);
        }
    }
    difficulty = mode;
    return out;
};
