// &swarm=gold|fire|hive|snake|warden|moth|folded|shell|open with Verdant's Free world (&world=verdant, &screen=arcade,
// &wave=n its stage): a moment of its swarm (js/arcade_swarm.js), for trying it and its screenshots: gold, a swarm bunched
// up over its hive, all of it to burn, and you beside it; fire, the fire half way through that; hive, the hive goes up with
// it; snake, the fire in a snake; warden, one in its mist over a swarm (&wave=3); moth, the great moth with its wings open
// (&wave=3), and folded, as it folds them, all of it to burn; shell, the Beetle in its shell (&wave=flagship); open, it
// stands open. &speed=0.1 makes the moment last.
const dev_swarm = new URLSearchParams(location.search).get('swarm');

function dev_swarm_open()
{
    if (!dev_swarm || !player || !swarm_on()) {
        return;
    }
    const s = swarm_run;
    // the world's first stage would begin at its first frame
    if (arcade.world !== campaign.world) {
        arcade.world = campaign.world;
        arcade.world_start = {score, kills, run_time};
        arcade_wave_start(1);
    }
    if (['shell', 'open'].includes(dev_swarm)) {
        dev_swarm_beetle();
    }
    else if (['moth', 'folded'].includes(dev_swarm)) {
        dev_swarm_moth();
    }
    else {
        dev_swarm_hive(s.hives[0]);
    }
    update_hud();
}

// A moment at this hive
function dev_swarm_hive(hive)
{
    const s = swarm_run;
    if (dev_swarm === 'snake') {
        // (its snake is the second hive's in the first stage)
        hive.way = 'snake';
    }
    if (dev_swarm === 'warden') {
        dev_swarm_place(hive, 330);
        dev_swarm_run(() => enemies.some(v => (v.task?.part === 'warden') && (distance(v, hive) > 120)));
        return;
    }
    dev_swarm_place(hive, 90);
    const group = dev_swarm_run(() => s.groups.find(swarm_group_ready));
    // (the warden of a later stage would keep it wet)
    if (!group || (dev_swarm === 'gold')) {
        return;
    }
    const first = group.all.reduce((best, v) => (distance(v, player) < distance(best, player)) ? v : best);
    swarm_spark(first.x, first.y, swarm_flame_reach);
    if (dev_swarm === 'hive') {
        dev_swarm_run(() => hive.gone);
        dev_swarm_for(0.2);
        return;
    }
    dev_swarm_run(() => s.fires.some(v => v.n > group.n*0.4) || !s.bugs.length);
}

// The great moth out of the last hive's ashes, as it comes at you with its wings open or folds them
function dev_swarm_moth()
{
    const s = swarm_run;
    for (const v of s.hives) {
        Object.assign(v, {gone: 'burnt', gone_at: s.t, brood: null});
    }
    Object.assign(s, {broods: [], bugs: []});
    dev_swarm_place(s.hives[0], 360);
    dev_swarm_run(() => (s.moth?.b?.dry > 0.8) && ((dev_swarm === 'moth') ? (s.moth.b.open > 0.8) : (s.moth.b.gold > 0.9)));
}

// The Beetle at its place and its first swarm round it; for 'open' that burns beside it
function dev_swarm_beetle()
{
    const s = swarm_run;
    const boss = swarm_boss();
    if (!boss) {
        return;
    }
    boss_states.get(boss) || boss_state_new(boss);
    dev_swarm_place(boss, 330);
    dev_swarm_run(() => s.bugs.some(v => v.brood.boss && !(v.wait > 0)) && (s.broods[0].t > 1.6));
    if (dev_swarm === 'shell') {
        return;
    }
    const group = dev_swarm_run(() => (s.broods[0]?.mode !== 'shell') && s.groups.find(v => v.gold && swarm_reaches_boss(v, boss)));
    if (group) {
        const [first] = group.all;
        swarm_spark(first.x, first.y, swarm_flame_reach);
        dev_swarm_run(() => boss_states.get(boss).exposed > 0);
        dev_swarm_for(0.3);
    }
}

// You so far from p, toward the middle of the board
function dev_swarm_place(p, far)
{
    const a = Math.atan2(swarm_middle.y - p.y, swarm_middle.x - p.x);
    Object.assign(player, {x: p.x + Math.cos(a)*far, y: p.y + Math.sin(a)*far, vx: 0, vy: 0});
    update_camera(0, true);
}

// The swarm flies on by itself, what it blew up with it, nobody stung and no raider coming, until `there` gives something,
// which it hands back; not past a minute
function dev_swarm_run(there)
{
    let out = there();
    for (let i = 0; (i < 1800) && !out; ++i) {
        dev_swarm_step(1/30);
        out = there();
    }
    hostile = [];
    return out;
}

function dev_swarm_for(seconds)
{
    for (let t = 0; t < seconds; t += 1/30) {
        dev_swarm_step(1/30);
    }
}

function dev_swarm_step(dt)
{
    const s = swarm_run;
    Object.assign(s, {sting_left: 1, raiders: 0});
    swarm_update(dt);
    update_effects(dt);
    const boss = swarm_boss();
    const state = boss && boss_states.get(boss);
    if (state?.duel) {
        boss_duel_kinds.swarm.frame(boss, state, state.duel, dt);
    }
}

// What is wrong with Verdant's board as the dice lay it, over count runs begun there, each stage's hives, at the steps of
// a run Verdant comes at (bin/map-check): a hive missing, one near the map's edge, by a rock or the station, on a blossom
// or on another hive, or over the place you are set down; a blossom on a rock; a line each
window.dev_swarm_boards = function (count) {
    const out = [];
    for (let i = 0; i < count; ++i) {
        arcade_start(swarm_world, null, [...[0, 2, 3, 6].slice(0, i % 5), swarm_world]);
        const s = swarm_run;
        for (let n = 1; n <= swarm_stage_most; ++n) {
            s.hives = [];
            swarm_hives_lay(n);
            const where = `${swarm_stage_names[n]}, step ${arcade_level() + 1} (dice ${arcade.seed})`;
            if (s.hives.length !== swarm_stages[n].length) {
                out.push(`${s.hives.length} hives, need ${swarm_stages[n].length}: ${where}`);
            }
            for (const v of [...s.hives, ...s.blossoms]) {
                const name = v.way ? 'hive' : 'blossom';
                const edge = Math.min(v.x, v.y, world.w - v.x, world.h - v.y);
                const rock = Math.min(...ore_nodes.map(vv => distance(v, vv) - vv.r));
                const home = distance(v, station) - station_size/2;
                if ((edge < 300) || (rock < 160) || (home < 300)) {
                    out.push(`a ${name} ${Math.round(edge)} m from the map's edge (need 300), ${Math.round(rock)} m from a rock (160), ${Math.round(home)} m from the station (300): ${where}`);
                }
            }
            for (const v of s.hives) {
                const next = Math.min(Infinity, ...s.hives.filter(vv => vv !== v).map(vv => distance(v, vv)));
                const flower = Math.min(...s.blossoms.map(vv => distance(v, vv)));
                const start = distance(v, swarm_start);
                if ((next < 450) || (flower < 140) || (start < 260)) {
                    out.push(`a hive ${Math.round(next)} m from another (need 450), ${Math.round(flower)} m from a blossom (140), ${Math.round(start)} m from where you are set down (260): ${where}`);
                }
            }
        }
    }
    return out;
};
