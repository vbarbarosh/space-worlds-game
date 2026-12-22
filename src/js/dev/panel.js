// The dev panel: tabs, theme, collapse, the controls of the other dev files, and the readout.
const dev_tab_options = [
    {value: 'scenario', label: 'Scenario'},
    {value: 'screens', label: 'Screens'},
    {value: 'ships', label: 'Ships'},
    {value: 'weapons', label: 'Weapons'},
    {value: 'enemies', label: 'Enemies'},
    {value: 'upgrades', label: 'Upgrades'},
    {value: 'sounds', label: 'Sounds'},
];
const dev_world_options = worlds.map((v, i) => ({value: i, label: `${i + 1} · ${v.name} · ${world_rules[i].name}`}));
const dev_ship_options = ship_catalog.map(v => ({value: v.id, label: v.name}));
const dev_weapon_options = weapon_catalog.map(v => ({value: v.id, label: v.name}));

// Read-only view of the world for tests and debugging: bin-less checks call window.dev_state() from a browser driver.
window.dev_state = function () {
    return {state, zoom, evasive: upgrades.evasive, evading: player?.evading || 0, enemies: enemies.filter(v => v.hp > 0).map(v => ({x: Math.round(v.x), y: Math.round(v.y), r: v.r, leviathan: !!v.leviathan})), holes: black_holes.map(v => ({x: Math.round(v.x), y: Math.round(v.y), core: v.core, radius: Math.round(v.radius), reach: Math.round(gravity_reach(v))})), contracts: campaign.contracts.map(v => ({title: v.title, type: v.type, progress: v.progress, target: v.target, ready: v.ready, stage: v.stage_index})), camera: {...camera}, player: player ? {x: player.x, y: player.y} : null,
        // your ship on the screen, in screen px, and its halo's radius (bin/layout-check keeps it clear of the HUD)
        ship: player ? {x: ox + (player.x - camera.x)*zoom*scale, y: oy + (player.y - camera.y)*zoom*scale, r: ship_halo()*zoom*scale} : null, station: {...station}, world: {...world},
        ore: ore_nodes.filter(v => v.hp > 0).map(v => ({x: Math.round(v.x), y: Math.round(v.y), r: v.r, resource: v.resource || null, cliff: v.type === 'cliff', nest: v.type === 'brood_nest'})),
        // Verdant's brood nests (arcade Free, arcade_nests.js), the burnt ones too, and how many the world's task asks for
        nests: brood_nests.map(v => ({x: v.x, y: v.y, r: v.r, burnt: !v.rock})),
        nests_asked: (arcade_task() && (arcade_task() === arcade_tasks[brood_nest_world])) ? brood_nest_count : 0,
        // Dustfall's cliffs (arcade) and where each one's rubble will lie once it falls
        cliffs: cliffs.map(v => ({x: Math.round(v.rock.x), y: Math.round(v.rock.y), r: v.rock.r, hp: v.rock.hp, rubble: v.rubble.map(vv => ({x: Math.round(vv.x), y: Math.round(vv.y), r: vv.r}))})),
        debris: drifting_debris.map(v => ({x: Math.round(v.x), y: Math.round(v.y), r: Math.round(v.r), kind: v.kind})),
        scenery: scenery.map(v => ({x: Math.round(v.x), y: Math.round(v.y), r: Math.round(v.r)})),
        arcade: arcade.active, world_name: worlds[campaign.world].name, station_size, station_reach, gate_reach, ship_radius: Math.max(...ship_catalog.map(v => v.radius)),
        gates: world_gates.map(v => ({x: Math.round(v.x), y: Math.round(v.y), r: v.r, to: worlds[v.destination].name, bearing: galaxy_bearing(campaign.world, v.destination)})),
        portals: portals.map(v => ({x: Math.round(v.x), y: Math.round(v.y), r: v.r, label: v.label, destination: v.destination})),
        beacons: beacons.map(v => ({x: Math.round(v.x), y: Math.round(v.y)})), combat_zone: {...combat_zone},
        // whether the world asks for arc pylons and charge fields, Ion Reach's but in a Free run; those with their reach
        // (ion_pylons.js), and the storms they keep clear of
        pylons_asked: (campaign.world === pylon_world) && !circuit_on(),
        pylons: pylons.map(v => ({x: Math.round(v.x), y: Math.round(v.y), reach: pylon_reach, phase: v.phase})),
        charge_fields: charge_fields.map(v => ({x: Math.round(v.x), y: Math.round(v.y), r: v.r, beside: !!v.pylon})),
        storms: world_zones.map(v => ({x: Math.round(v.x), y: Math.round(v.y), r: v.r})),
        // Obsidian's magnetic spires, their solid body and their field's reach (obsidian_spires.js)
        spires: spires.map(v => ({x: Math.round(v.x), y: Math.round(v.y), r: v.r, reach: spire_reach})),
        // the map file the map was made from (src/maps/, or the map editor's edit: dev/map_editor.js), or null
        map_file: map_file_current() ? `${map_file_name()}.json` : null,
        escort: escort ? {x: escort.x, y: escort.y, hp: escort.hp, active: escort.active} : null, formation: !!formation.leader,
        // the world's guard wing (guards.js)
        guards: guards.map(v => ({x: Math.round(v.x), y: Math.round(v.y), r: v.r, hp: Math.round(v.hp), shield: Math.round(v.shield)})), guard_mode: guard_wing.mode,
        races: arcade.active ? [] : race_variants.map((v, i) => race_course_make(campaign.world, i)),
        race: {phase: race.phase, clock: race.clock, place: race.place, prize: race.prize, racers: race.racers.map(v => ({name: v.name, you: v.you, next: v.next, time: v.time, out: v.out, x: Math.round(v.x), y: Math.round(v.y), speed: Math.round(Math.hypot(v.vx || 0, v.vy || 0))}))},
        cargo: {...campaign.cargo}, salvage, kills, xp: campaign.xp, turbo: !!player?.turbo_active, energy: player ? Math.round(player.energy*10)/10 : null, heat: player ? Math.round((player.heat || 0)*10)/10 : null, bullets: bullets.length, canisters: pickups.filter(v => v.type === 'cargo').map(v => ({x: Math.round(v.x), y: Math.round(v.y), key: v.key, amount: v.amount}))};
};

// The Races mode's Turbo tracks of this world, one a difficulty (bin/map-check): the share of its width the track of
// the course it takes keeps clear of gates, beacons and pulls, 0.6 asked (race_mode_contract), or null
window.dev_turbo_tracks = function () {
    const kind = race_mode.kind;
    race_mode.kind = 'turbo';
    const out = Object.keys(race_rail_levels).map(function (level) {
        const course = race_mode_contract(campaign.world, level).race;
        return {level, rings: course.rings.length, room: [0.6, 0.3, 0].find(v => race_rail_fits(course, level, v)) ?? null};
    });
    race_mode.kind = kind;
    return out;
};

dev_panel_init();

function dev_panel_init()
{
    const panel = document.getElementById('dev_panel');
    panel.addEventListener('keydown', dev_panel_keydown);
    panel.addEventListener('keyup', function (event) {
        event.stopPropagation();
    });
    addEventListener('keydown', dev_panel_keydown);
    addEventListener('pointerdown', start_audio, {once: true});
    document.getElementById('dev_collapse').addEventListener('click', dev_panel_collapse_toggle);
    document.getElementById('dev_open').addEventListener('click', dev_panel_collapse_toggle);
    document.getElementById('dev_pause').addEventListener('click', dev_time_pause_toggle);
    document.getElementById('dev_step').addEventListener('click', dev_time_step);
    document.getElementById('dev_start').addEventListener('click', dev_scenario_start);
    document.getElementById('dev_arcade').addEventListener('click', dev_arcade_start);
    document.getElementById('dev_clear').addEventListener('click', dev_cheats_clear_enemies);
    document.getElementById('dev_salvage').addEventListener('click', function () {
        salvage += 500;
        update_hud();
    });
    document.getElementById('dev_enemy_spawn').addEventListener('click', function () {
        dev_enemy_spawn(false);
    });
    document.getElementById('dev_dummy_spawn').addEventListener('click', function () {
        dev_enemy_spawn(true);
    });
    document.getElementById('dev_enemy_clear').addEventListener('click', dev_enemies_clear);
    for (const button of document.querySelectorAll('[data-dev-explosion]')) {
        button.addEventListener('click', function () {
            dev_explosion_preview(button.dataset.devExplosion);
        });
    }
    for (const key of ['god', 'energy', 'spawns']) {
        const input = document.getElementById(`dev_${key}`);
        input.checked = dev_scenario[key];
        input.addEventListener('change', function () {
            dev_scenario[key] = input.checked;
            dev_scenario_save();
        });
    }
    for (const button of document.querySelectorAll('[data-dev-theme]')) {
        button.addEventListener('click', function () {
            dev_theme_set(button.dataset.devTheme);
        });
    }
    dev_select_fill('dev_world', dev_world_options, dev_scenario.world, function (value) {
        dev_scenario.world = value;
        dev_scenario_save();
        dev_wave_fill();
    });
    dev_select_fill('dev_enemy_type', dev_enemy_type_options, 'chaser', null);
    dev_theme_set(dev_theme_initial());
    dev_panel_refresh();
    const sounds_made = dev_maker_sounds_apply();
    setTimeout(function () {
        // a fight or the station needs a flight under way: in Haven when the URL names no world (screen=station-arsenal
        // alone used to throw, with no station to dock at)
        if (dev_scenario.started || (dev_screen === 'combat') || !!dev_screen?.startsWith('station-')) {
            dev_scenario_start();
        }
        dev_screen_open();
        dev_pylon_open();
        dev_spire_open();
        dev_star_open();
        dev_circuit_open();
        dev_train_open();
        dev_map_play_note();
        dev_maker_fly_note(sounds_made);
    }, 0);
}

// Selections that other code can change are filled again on every refresh.
function dev_panel_refresh()
{
    dev_select_fill('dev_ship', dev_ship_options, dev_scenario.ship, dev_ship_set);
    dev_select_fill('dev_weapon', dev_weapon_options, dev_scenario.weapon, dev_weapon_set);
    dev_select_fill('dev_tier', dev_tier_options, dev_scenario.tier, dev_weapon_tier_set);
    dev_select_fill('dev_weapon_tier', dev_tier_options, dev_scenario.tier, dev_weapon_tier_set);
    dev_select_fill('dev_difficulty', dev_difficulty_options, dev_scenario.difficulty, function (value) {
        dev_scenario.difficulty = value;
        dev_scenario_save();
    });
    dev_select_fill('dev_kind', dev_kind_options, dev_scenario.kind, function (value) {
        dev_scenario.kind = value;
        dev_scenario_save();
        dev_wave_fill();
    });
    dev_wave_fill();
    const tabs = document.getElementById('dev_tabs');
    tabs.replaceChildren();
    for (const option of dev_tab_options) {
        const button = dev_button(option.label, function () {
            dev_scenario.tab = option.value;
            dev_scenario_save();
            dev_panel_refresh();
        });
        button.setAttribute('aria-pressed', String(option.value === dev_scenario.tab));
        tabs.append(button);
    }
    for (const section of document.querySelectorAll('[data-dev-section]')) {
        set_hidden(section, section.dataset.devSection !== dev_scenario.tab);
    }
    dev_screens_fill();
    dev_ships_fill();
    dev_weapons_fill();
    dev_upgrades_fill();
    dev_sounds_fill();
    dev_panel_refresh_time();
    dev_panel_refresh_readout();
}

// The waves to open a screen at, by the world and the kind picked: another of fewer keeps the wave within them
function dev_wave_fill()
{
    const options = dev_wave_options();
    dev_screen_wave_picked = Math.min(dev_screen_wave_picked, options.length);
    dev_select_fill('dev_wave', options, dev_screen_wave_picked, function (value) {
        dev_screen_wave_picked = value;
    });
}

function dev_panel_refresh_time()
{
    document.getElementById('dev_pause').textContent = dev_time.paused ? 'Resume' : 'Pause';
    const speed = document.getElementById('dev_speed');
    speed.replaceChildren();
    for (const option of dev_speed_options) {
        const button = dev_button(option.label, function () {
            dev_time_scale_set(option.value);
        });
        button.setAttribute('aria-pressed', String(option.value === dev_time.scale));
        speed.append(button);
    }
}

function dev_panel_refresh_readout()
{
    const lines = [`fps ${dev_time.fps} · ${dev_time.paused ? 'paused' : `speed ×${dev_time.scale}`} · state ${state}`];
    if (dev_run_active()) {
        const rules = current_world_rules();
        const velocity = Math.round(Math.hypot(player.vx, player.vy));
        lines.push(`world ${campaign.world + 1} ${worlds[campaign.world].name} · ${rules.name}`);
        lines.push(`${current_ship().name} · ${current_weapon().name} T${weapon_level()}`);
        lines.push(`hull ${Math.ceil(player.hp)}/${hull_max()} · shield ${Math.ceil(player.shield)} · energy ${Math.round(player.energy)}`);
        lines.push(`speed ${velocity} · x ${Math.round(player.x)} y ${Math.round(player.y)} · map ${world.w}×${world.h}`);
        lines.push(`heat ${Math.round(player.heat || 0)} · radiation ${Math.round(player.radiation_dose || 0)} · turbo ${(player.turbo_fuel || 0).toFixed(1)} s`);
        lines.push(`enemies ${enemies.length} · bullets ${bullets.length} · enemy fire ${hostile.length} · particles ${particles.length}`);
    }
    lines.push(`zoom ${Math.round(zoom*100)}%`);
    document.getElementById('dev_readout').textContent = lines.join('\n');
}

function dev_panel_keydown(event)
{
    if ((event.code === 'Backquote') && !event.repeat) {
        event.preventDefault();
        dev_panel_collapse_toggle();
    }
    if (event.currentTarget !== window) {
        event.stopPropagation();
    }
}

function dev_panel_collapse_toggle()
{
    dev_layout.collapsed = !dev_layout.collapsed;
    document.body.classList.toggle('dev-collapsed', dev_layout.collapsed);
    set_hidden(document.getElementById('dev_open'), !dev_layout.collapsed);
    dispatchEvent(new Event('resize'));
}

function dev_theme_initial()
{
    try {
        const saved = localStorage.getItem('dev_theme');
        if (['light', 'dark'].includes(saved)) {
            return saved;
        }
    }
    catch {
        // The theme falls back to the system preference.
    }
    return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function dev_theme_set(theme)
{
    document.documentElement.dataset.theme = theme;
    for (const button of document.querySelectorAll('[data-dev-theme]')) {
        button.setAttribute('aria-pressed', String(button.dataset.devTheme === theme));
    }
    // the sound maker's picture takes the theme's colours
    if (dev_maker.open) {
        dev_maker_draw();
    }
    try {
        localStorage.setItem('dev_theme', theme);
    }
    catch {
        // Without storage the theme lasts until the page reloads.
    }
}

function dev_run_active()
{
    return !!player && !['menu', 'dead', 'won'].includes(state);
}

function dev_button(label, on_click)
{
    const out = document.createElement('button');
    out.type = 'button';
    out.textContent = label;
    out.addEventListener('click', on_click);
    return out;
}

// options are {value, label}; the handler gets the option's own value, number or string
function dev_select_fill(id, options, value, on_change)
{
    const select = document.getElementById(id);
    select.replaceChildren();
    for (let i = 0, end = options.length; i < end; ++i) {
        const item = document.createElement('option');
        item.value = String(i);
        item.textContent = options[i].label;
        item.selected = options[i].value === value;
        select.append(item);
    }
    select.onchange = function () {
        if (on_change) {
            on_change(options[Number(select.value)].value);
        }
    };
}

// rows are {value, cells}; a cell is text or a node; with on_click a row selects its value
function dev_table_fill(parent, headers, rows, selected, on_click)
{
    const table = document.createElement('table');
    const head = document.createElement('tr');
    for (const header of headers) {
        const th = document.createElement('th');
        th.textContent = header;
        head.append(th);
    }
    table.append(head);
    for (const row of rows) {
        const tr = document.createElement('tr');
        if (on_click) {
            tr.className = (row.value === selected) ? 'dev-row dev-selected' : 'dev-row';
            tr.addEventListener('click', function () {
                on_click(row.value);
            });
        }
        for (const cell of row.cells) {
            const td = document.createElement('td');
            td.append((cell instanceof Node) ? cell : String(cell));
            tr.append(td);
        }
        table.append(tr);
    }
    parent.replaceChildren(table);
}
