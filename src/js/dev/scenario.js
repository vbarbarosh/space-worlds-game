// A sandbox run is a checkpoint made up on the spot and resumed: any world, ship, weapon and loadout, already in flight.
const dev_scenario = dev_scenario_from_url();
const dev_difficulty_options = [
    {value: 'chill', label: 'Chill'},
    {value: 'normal', label: 'Standard'},
    {value: 'overload', label: 'Overload'},
];
// the arcade's kinds (arcade_scroll.js), for the Scenario's Arcade button and the screens
const dev_kind_options = Object.keys(arcade_kinds).map(v => ({value: v, label: arcade_kinds[v].name}));
const dev_speed_options = [
    {value: 0.1, label: '×0.1'},
    {value: 0.25, label: '×0.25'},
    {value: 1, label: '×1'},
    {value: 2, label: '×2'},
    {value: 4, label: '×4'},
];

dev_time.scale = dev_scenario.speed;
if (dev_scenario.look) {
    ship_look_show(dev_scenario.look);
}

function dev_scenario_from_url()
{
    const params = new URLSearchParams(location.search);
    // a world by its number or its file name: world=3, world=ion-reach
    const named = worlds.findIndex((v, i) => world_slug(i) === params.get('world'));
    const world = (named >= 0) ? named : Number(params.get('world'));
    function flag(name, fallback) {
        return params.has(name) ? (params.get(name) === '1') : fallback;
    }
    return {
        started: params.has('world'),
        world: (Number.isInteger(world) && worlds[world]) ? world : 0,
        ship: ship_catalog.some(v => v.id === params.get('ship')) ? params.get('ship') : 'scout',
        // look=falcon: the Scout's look (ship_looks.js); else the one picked in this browser
        look: params.get('look'),
        weapon: weapon_catalog.some(v => v.id === params.get('weapon')) ? params.get('weapon') : 'plasma',
        tier: clamp(Number(params.get('tier')) || 1, 1, 5),
        difficulty: ['chill', 'normal', 'overload'].includes(params.get('difficulty')) ? params.get('difficulty') : 'normal',
        speed: [0.1, 0.25, 1, 2, 4].includes(Number(params.get('speed'))) ? Number(params.get('speed')) : 1,
        tab: params.get('tab') || 'scenario',
        // kit=start: you own only the ship and the gun chosen (and the start ones), so the hangar and the arsenal show
        // what is for sale and what a later world opens; else every ship and gun is yours
        kit: (params.get('kit') === 'start') ? 'start' : 'all',
        // xp=8400: the pilot's experience, so the hangar and the arsenal show the licences a rank still holds back;
        // else a Legend's, every licence yours
        xp: params.has('xp') ? Math.max(0, Math.round(Number(params.get('xp')) || 0)) : null,
        god: flag('god', true),
        energy: flag('energy', false),
        spawns: flag('spawns', false),
        // the arcade's kind: kind=scroll for a run on a lane that scrolls by itself (an older link's kind=base too: Base is
        // Scroll now)
        kind: ['scroll', 'base'].includes(params.get('kind')) ? 'scroll' : 'free',
        // step=1..8: the arcade world as the run's first, second, ... (arcade_route.js); else its place on the map
        step: params.has('step') ? clamp(Math.round(Number(params.get('step')) || 1), 1, arcade_worlds) : null,
        // rep=-6: the world's reputation; rep=haven:-6,verdant:9 each world's, and those worlds visited
        rep: params.get('rep'),
        // careers=hunter:3,escort:1: the career lines' chapters done (careers=all: every seat)
        careers: params.get('careers'),
        // story=8: the chapters behind you (8: act II's first is next)
        story: clamp(Math.round(Number(params.get('story')) || 0), 0, story.length),
    };
}

// The reputation a rep= of the URL gives, world by world ({0: -6, 1: 9}), the scenario's world when none is named
function dev_scenario_reputation(world)
{
    const out = {};
    for (const part of (dev_scenario.rep || '').split(',').filter(Boolean)) {
        const [name, value] = part.includes(':') ? part.split(':') : [String(world), part];
        const id = worlds.findIndex((v, i) => (world_slug(i) === name) || (String(i) === name));
        if ((id >= 0) && Number.isFinite(Number(value))) {
            out[id] = clamp(Math.round(Number(value)), reputation_min, reputation_max);
        }
    }
    return out;
}

function dev_scenario_save()
{
    const params = new URLSearchParams();
    if (dev_scenario.started) {
        params.set('world', dev_scenario.world);
    }
    params.set('ship', dev_scenario.ship);
    if (dev_scenario.look) {
        params.set('look', dev_scenario.look);
    }
    params.set('weapon', dev_scenario.weapon);
    params.set('tier', dev_scenario.tier);
    params.set('difficulty', dev_scenario.difficulty);
    params.set('speed', dev_scenario.speed);
    params.set('tab', dev_scenario.tab);
    if (dev_scenario.kit === 'start') {
        params.set('kit', 'start');
    }
    if (dev_scenario.xp !== null) {
        params.set('xp', dev_scenario.xp);
    }
    params.set('god', dev_scenario.god ? '1' : '0');
    params.set('energy', dev_scenario.energy ? '1' : '0');
    params.set('spawns', dev_scenario.spawns ? '1' : '0');
    if (dev_scenario.kind !== 'free') {
        params.set('kind', dev_scenario.kind);
    }
    if (dev_scenario.step) {
        params.set('step', dev_scenario.step);
    }
    if (dev_scenario.rep) {
        params.set('rep', dev_scenario.rep);
    }
    if (dev_scenario.story) {
        params.set('story', dev_scenario.story);
    }
    if (dev_scenario.careers) {
        params.set('careers', dev_scenario.careers);
    }
    // the map editor's edit flown (dev/map_editor.js), again after a reload
    if (dev_map.source === 'edited') {
        params.set('map', 'edited');
    }
    // the sound maker's sounds played (dev/sound_maker.js), again after a reload
    if (dev_maker.made) {
        params.set('sounds', 'made');
    }
    history.replaceState(null, '', `${location.pathname}?${params.toString()}`);
}

function dev_scenario_start()
{
    const world = dev_scenario.world;
    const extent = world_extents[world];
    const weapon_levels = {};
    for (const weapon of weapon_catalog) {
        weapon_levels[weapon.id] = (weapon.id === dev_scenario.weapon) ? dev_scenario.tier : 1;
    }
    const reputation = dev_scenario_reputation(world);
    dev_scenario.started = true;
    difficulty = dev_scenario.difficulty;
    arcade_stop();
    checkpoint = {
        version: 4,
        wave: worlds[world].wave,
        score: 0,
        kills: 0,
        salvage: 99999,
        artifacts_count: 0,
        run_time: 0,
        upgrades: player ? {...upgrades} : initial_upgrades(),
        supplies: player ? {...supplies} : {medkit: 8, emp: 8, stasis: 8},
        difficulty,
        hp: ship_catalog.find(v => v.id === dev_scenario.ship).hull,
        energy: 100,
        position: {x: extent[0]/2, y: extent[1]/2 + 700, size: {w: extent[0], h: extent[1]}},
        campaign: {
            world,
            story: dev_scenario.story,
            contracts: [],
            completed: 0,
            visited: [...new Set([world, ...Object.keys(reputation).map(Number)])],
            reputation: worlds.map((v, i) => reputation[i] || 0),
            careers: (dev_scenario.careers === 'all') ? Object.fromEntries(career_lines.map(v => [v.id, 3])) : Object.fromEntries((dev_scenario.careers || '').split(',').filter(Boolean).map(v => v.split(':')).map(v => [v[0], Number(v[1])])),
            cargo: {ore: 0, cells: 0, relics: 0},
            maps: {},
            serial: 0,
            board: 0,
            xp: dev_scenario.xp ?? rank_thresholds[rank_thresholds.length - 1],
            xp_hull: true,
            fleet: {
                ship_id: dev_scenario.ship,
                ships: (dev_scenario.kit === 'start') ? [...new Set(['scout', dev_scenario.ship])] : ship_catalog.map(v => v.id),
                weapon_id: dev_scenario.weapon,
                weapons: (dev_scenario.kit === 'start') ? [...new Set(['plasma', dev_scenario.weapon])] : weapon_catalog.map(v => v.id),
                weapon_levels,
            },
        },
    };
    reset_run(true);
    dev_scenario_save();
    dev_panel_refresh();
}

// The route that makes the scenario's world the run's step-th: the first of the others before it; null without a step
function dev_arcade_route()
{
    const before = worlds.map((_, i) => i).filter(v => (v !== dev_scenario.world) && (v !== arcade_worlds - 1));
    return dev_scenario.step ? [...before.slice(0, dev_scenario.step - 1), dev_scenario.world] : null;
}

function dev_arcade_start()
{
    difficulty = dev_scenario.difficulty;
    arcade_kind_pick(dev_scenario.kind);
    arcade_start(dev_scenario.world, null, dev_arcade_route());
    dev_scenario_save();
    dev_panel_refresh();
}
