// &worm=wakes|column|rear|lunge|maw|fire|tied|harvester|stands|saw|stuck|jaws|throat|mount|ride|leap|dives with
// Dustfall's Free world (&world=dustfall, &screen=arcade, &wave=n its stage): a moment of its worm
// (js/arcade_worm.js), for trying it and its screenshots: wakes, a ridge comes to the first column; column, it comes
// along your line, a column of crawlers on it; rear, it rears; lunge, it throws itself at where you were; maw, it
// comes up where the noise ended; fire, it breathes fire; tied, two harpooners hold it (&wave=2); harvester, that on
// three tracks, and stands, on none (&wave=3); saw, the Sawtooth charges, stuck, its saw is in the sand, and jaws,
// the worm has it (&wave=flagship); throat, it has you; mount, it comes up under you, ride, you steer it, leap, it
// leaps with you, and dives, without you (&wave=flagship). &rings=n is how long the worm is, and &speed=0.1 makes the
// moment last.
const dev_worm = new URLSearchParams(location.search).get('worm');
const dev_worm_rings = Number(new URLSearchParams(location.search).get('rings')) || 0;

function dev_worm_open()
{
    if (!dev_worm || !player || !worm_on()) {
        return;
    }
    // the world's first stage would begin at its first frame
    if (arcade.world !== campaign.world) {
        arcade.world = campaign.world;
        arcade.world_start = {score, kills, run_time};
        arcade_wave_start(1);
    }
    dev_worm_line();
    dev_worm_moments[dev_worm]?.();
    hostile = [];
    update_camera(0, true);
    update_hud();
}

// You fly east to the middle of the board, the worm behind you on your line and up out of the sand. It is flown twice:
// a worm rides up and down by how far it has gone, and the second time that is so shifted that it ends on top
function dev_worm_line()
{
    const s = worm_run;
    const {x, y} = worm_middle;
    const wave = 215*Math.PI*2;
    let base = 0;
    for (let turn = 0; turn < 2; ++turn) {
        const far = 1700;
        const line = [];
        for (let i = arcade_mode_pick(worm_follow); i >= 0; i -= worm_line_step) {
            line.push({x: x - far - i, y, at: 0});
        }
        Object.assign(player, {x: x - far, y, vx: cruise_speed(), vy: 0, angle: 0, engine_thrust: 1});
        // (it hears you for a while yet, though no key is held)
        Object.assign(s, {t: 9, line, silent: -20, herd: [], meal: null, meals: [], over: 0, waking: false, herd_left: 99, runner_left: 99, harpoon_left: 99, raider_left: 99});
        enemies = enemies.filter(v => v.type === 'boss');
        const w = worm_new(line[0].x, line[0].y, 0);
        w.base += base;
        w.d += base;
        s.worm = w;
        if (dev_worm_rings) {
            w.rings = w.grown = clamp(dev_worm_rings, worm_body.rings, worm_body.most);
        }
        Object.assign(w, {mode: 'hunt', pace: cruise_speed(), lunge_left: 99});
        dev_worm_run(function () {
            player.x = Math.min(x, player.x + player.vx/30);
            player.y = y + Math.sin((x - player.x)/330)*90;
            return player.x >= x;
        });
        base = 434 - (w.d % wave);
    }
}

// A column across your line, `back` m behind you
function dev_worm_column(kinds, back, turn = 0.35)
{
    const s = worm_run;
    const column = {id: 1, a: turn, bend: 0};
    for (const [i, kind] of kinds.entries()) {
        const at = (i - 1)*worm_column.apart;
        s.herd.push(worm_prey_new(kind, player.x - back - Math.cos(turn)*at, player.y - Math.sin(turn)*at, turn, {column, i, came: 5, armed: (kind === 'hauler') || (i === 0), shot_left: 99}));
    }
    dev_worm_look();
}

// Those it would take are lit as they would be after a while
function dev_worm_look()
{
    const s = worm_run;
    worm_look();
    for (const v of [...s.herd, ...(s.harvester?.tracks || [])]) {
        v.gold = v.due ? 1 : 0;
    }
}

const dev_worm_moments = {
    wakes: function () {
        const s = worm_run;
        Object.assign(s, {t: 0, line: [], herd_left: 0, herds: 0, worm: worm_new(0, 0, 0)});
        dev_worm_run(() => s.t > worm_opening.there - 0.5);
    },
    column: function () {
        dev_worm_column(['crawler', 'crawler', 'tanker', 'crawler', 'crawler'], 60, 0.15);
    },
    rear: function () {
        const {worm: w} = worm_run;
        dev_worm_column(['crawler', 'crawler', 'crawler', 'crawler'], -130, 0.6);
        worm_mode(w, 'rear');
        dev_worm_run(() => w.left < 0.2);
        dev_worm_look();
    },
    lunge: function () {
        const {worm: w} = worm_run;
        dev_worm_column(['crawler', 'crawler', 'crawler', 'crawler'], -60, 0.6);
        worm_mode(w, 'rear');
        dev_worm_run(() => w.left < 0.2);
        player.y -= 190;
        dev_worm_run(() => (w.mode === 'lunge') && (w.left < 0.25));
        dev_worm_look();
    },
    maw: function () {
        const s = worm_run;
        dev_worm_column(['crawler', 'crawler', 'hauler', 'crawler', 'crawler'], 90, 1.2);
        s.line = [];
        s.worm.spot = {x: player.x - 60, y: player.y};
        worm_mode(s.worm, 'rise');
        player.x += 210;
        dev_worm_run(() => (s.worm.mode === 'maw') && (s.worm.left < worm_rise.stays*0.72));
    },
    fire: function () {
        const {worm: w} = worm_run;
        w.burns = 9;
        dev_worm_column(['crawler', 'crawler', 'tanker', 'crawler', 'crawler'], 150, 0.1);
        dev_worm_for(0.3);
    },
    tied: function () {
        const s = worm_run;
        s.harpoon_left = 0;
        dev_worm_run(() => s.worm.mode === 'tied');
        dev_worm_for(0.5);
    },
    harvester: function () {
        dev_worm_harvester(1);
    },
    stands: function () {
        dev_worm_harvester(4);
    },
    saw: function () {
        dev_worm_saw(() => boss_states.get(worm_saw_boss())?.attack?.phase === 'run');
    },
    stuck: function () {
        dev_worm_saw(() => boss_states.get(worm_saw_boss())?.exposed > 0);
    },
    jaws: function () {
        dev_worm_saw(() => boss_states.get(worm_saw_boss())?.exposed > 0);
        const {worm: w} = worm_run;
        w.held = worm_saw_boss();
        worm_mode(w, 'holds');
        dev_worm_for(0.3);
    },
    throat: function () {
        worm_swallow_you();
        dev_worm_run(() => player.swallowed < worm_harm.dark*0.6);
    },
    mount: function () {
        dev_worm_ride(() => (worm_run.worm.mode === 'mount') && (worm_run.worm.left < 0.35));
    },
    ride: function () {
        dev_worm_ride(() => (worm_run.ride?.n > 11) && (worm_run.ride.left < 13));
    },
    leap: function () {
        dev_worm_ride(() => (worm_run.worm.mode === 'leap') && (worm_run.worm.left < worm_ride.leaps*0.5));
    },
    dives: function () {
        dev_worm_ride(() => (worm_run.worm.mode === 'dives') && (worm_run.worm.t > 0.8));
    },
};

// The Sawtooth is gone, and the ride goes on until `there`, you steering at the nearest of them
function dev_worm_ride(there)
{
    enemies = [];
    boss_defeated = true;
    dev_worm_run(function () {
        const {worm: w, herd} = worm_run;
        if (['ridden', 'dives'].includes(w.mode)) {
            const [near] = herd.filter(v => !v.gone).sort((v, vv) => distance(v, player) - distance(vv, player));
            player.angle = near ? turn_toward(player.angle, Math.atan2(near.y - player.y, near.x - player.x), 2.6/30) : player.angle;
            player.x += player.vx/30;
            player.y += player.vy/30;
        }
        return there();
    });
}

// The harvester before you, so many of its tracks gone
function dev_worm_harvester(gone)
{
    const s = worm_run;
    if (!s.harvester) {
        return;
    }
    Object.assign(s.harvester, {x: player.x + 330, y: player.y + 20, a: Math.PI - 0.25, came: 9, drop_left: 99});
    for (const v of s.harvester.tracks.slice(0, gone)) {
        v.left = 0;
    }
    dev_worm_look();
}

// The Sawtooth's fight goes on until `there`, you out of its lane
function dev_worm_saw(there)
{
    const boss = worm_saw_boss();
    if (!boss) {
        return;
    }
    const state = boss_states.get(boss) || boss_state_new(boss);
    Object.assign(boss, {x: player.x + 520, y: player.y - 60, angle: Math.PI});
    for (let i = 0; (i < 900) && !there(); ++i) {
        boss_update(boss, 1/30, {x: 0, y: 0}, distance(boss, player));
        dev_worm_step(1/30);
        // (out of its lane, and the worm waits)
        Object.assign(player, {y: worm_middle.y + ((state.attack?.p.kind === 'charge') ? 230 : 0), vx: 0, vy: 0});
        state.effects = [];
    }
    // (your line, as if you had flown straight there)
    const {worm: w} = worm_run;
    const n = Math.ceil(distance(w, player)/worm_line_step);
    worm_run.line = Array.from({length: n}, (_, i) => ({x: w.x + (player.x - w.x)*(i + 1)/n, y: w.y + (player.y - w.y)*(i + 1)/n, at: worm_run.t}));
}

// The desert goes on by itself, nobody hurt and nothing coming, until `there` gives something; not past half a minute
function dev_worm_run(there)
{
    let out = there();
    for (let i = 0; (i < 900) && !out; ++i) {
        dev_worm_step(1/30);
        out = there();
    }
    return out;
}

function dev_worm_for(seconds)
{
    for (let t = 0; t < seconds; t += 1/30) {
        dev_worm_step(1/30);
    }
}

function dev_worm_step(dt)
{
    worm_update(dt);
    update_effects(dt);
}

// What is wrong with Dustfall's desert as the dice lay it, over count runs begun there, at the steps of a run it comes
// at (bin/map-check): a mesa missing, near the map's edge, by the depot or where you are set down, or so near another
// that the worm at its largest does not go between; no room for the first column by you; the harvester coming in
// against a mesa; a line each
window.dev_worm_boards = function (count) {
    const out = [];
    for (let i = 0; i < count; ++i) {
        arcade_start(worm_world, null, [...[0, 1, 3, 6].slice(0, i % 5), worm_world]);
        const s = worm_run;
        const where = `step ${arcade_level() + 1} (dice ${arcade.seed})`;
        if (s.mesas.length !== worm_mesas) {
            out.push(`${s.mesas.length} mesas, need ${worm_mesas}: ${where}`);
        }
        for (const v of s.mesas) {
            const edge = Math.min(v.x, v.y, world.w - v.x, world.h - v.y) - v.r;
            const next = Math.min(Infinity, ...s.mesas.filter(vv => vv !== v).map(vv => distance(v, vv) - v.r - vv.r));
            const home = distance(v, station) - v.r - station_size/2;
            const start = distance(v, worm_start) - v.r;
            if ((edge < 200) || (next < 240) || (home < 300) || (start < 260)) {
                out.push(`a mesa ${Math.round(edge)} m from the map's edge (need 200), ${Math.round(next)} m from another (240), ${Math.round(home)} m from the station (300), ${Math.round(start)} m from where you are set down (260): ${where}`);
            }
        }
        worm_wave_start(1);
        if (!worm_column_new(330)) {
            out.push(`no room for the first column by you: ${where}`);
        }
        const v = worm_harvester_new();
        const near = Math.min(...s.mesas.map(vv => distance(vv, v) - vv.r));
        if (near < worm_harvester.half[0] + 60) {
            out.push(`the harvester comes in ${Math.round(near)} m from a mesa (need ${worm_harvester.half[0] + 60}): ${where}`);
        }
    }
    return out;
};
