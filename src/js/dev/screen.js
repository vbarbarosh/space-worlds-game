// Screens: `?screen=` opens one screen of the game straight from the URL, with the dev panel folded, so the layout
// check (bin/layout-check) reaches every screen at every window size.
const dev_screen_options = [
    {value: 'flight', label: 'Flight'},
    {value: 'combat', label: 'Flight in a fight'},
    {value: 'arcade', label: 'Arcade'},
    {value: 'crowded', label: 'Arcade: arrival in a fight, a burst of news'},
    {value: 'arcade-world-cleared', label: 'Arcade: world cleared'},
    {value: 'arcade-cleared', label: 'Arcade: a world cleared, the break'},
    {value: 'arcade-depot', label: 'Arcade: the depot before the next world'},
    {value: 'arcade-first', label: 'Arcade: the first world of a run'},
    {value: 'arcade-pick', label: 'Arcade: the break, a card to take'},
    {value: 'arcade-route', label: 'Arcade: the break, the next world'},
    {value: 'arcade-finale', label: 'Arcade: finale'},
    {value: 'arcade-lost', label: 'Arcade: a life lost, retry the world'},
    {value: 'arcade-over', label: 'Arcade: the last life lost, the run over'},
    {value: 'rocks', label: 'Facing a mining field'},
    {value: 'race', label: 'Race: lined up, the count'},
    {value: 'race-mid', label: 'Race: mid-race, the standings'},
    {value: 'race-finish', label: 'Race: over the line, the results'},
    {value: 'race-results', label: 'Races mode: the results'},
    {value: 'races-turbo', label: 'Races mode, Turbo: lined up, the count'},
    {value: 'races-turbo-mid', label: 'Races mode, Turbo: on the turbo into a bend'},
    {value: 'station-jobs', label: 'Station: contracts'},
    {value: 'station-arsenal', label: 'Station: arsenal'},
    {value: 'station-outfit', label: 'Station: modules'},
    {value: 'station-career', label: 'Station: goals'},
    {value: 'station-market', label: 'Station: market'},
    {value: 'station-intel', label: 'Station: trade intel'},
    {value: 'station-hangar', label: 'Station: hangar'},
    {value: 'map-plan', label: 'Map: mission plan'},
    {value: 'map-local', label: 'Map: world map'},
    {value: 'map-worlds', label: 'Map: worlds and lanes'},
    {value: 'pause', label: 'Pause'},
    {value: 'settings', label: 'Settings over the flight'},
    {value: 'menu', label: 'Main menu'},
    {value: 'map-editor', label: 'Map editor (&kind=free or scroll for the arcade\'s)'},
    {value: 'sound-maker', label: 'Sound maker (&sound=blast opens that one)'},
];
const dev_screen = new URLSearchParams(location.search).get('screen');
// &wave=n with &screen=arcade (dev_screen_arcade_wave), read before the scenario writes the URL over; &wave=flagship
// is the wave the world's flagship comes in (a Scroll lane's third; a Free world's last stage, but Nova Forge's fourth
// of five), and a number past the world's last is that one
const dev_screen_wave_given = new URLSearchParams(location.search).get('wave');
const dev_screen_wave = (dev_screen_wave_given === 'flagship') ? Infinity : Math.max(1, Math.round(Number(dev_screen_wave_given) || 1));
// the wave the panel's Screens tab opens an arcade screen at
let dev_screen_wave_picked = dev_screen_wave;
// read at load: starting the scene rewrites the URL
const dev_screen_modules = new URLSearchParams(location.search).get('modules') || '';
// &play_log=full or empty: the play log on the pause panel (dev_screen_play_log_set), read at load too
const dev_screen_play_log = new URLSearchParams(location.search).get('play_log');
// &t=7.5 holds the finale (or a world's cleared screen) at one moment
const dev_screen_time = new URLSearchParams(location.search).get('t');
// &lives=n: the arcade's lives (with &screen=arcade, the ones lost blinking as after a retry), or those left after the
// death of arcade-lost; &long=1 gives arcade-lost and arcade-over a very long world name and a huge score, and the
// depot (arcade-depot) its header at its widest
const dev_screen_lives = new URLSearchParams(location.search).get('lives');
const dev_screen_long = new URLSearchParams(location.search).get('long') === '1';
// &rival=ahead or behind, with &screen=arcade: the HUD at its fullest, Free or Scroll, a seven-digit score, a
// streak of 123 at ×19 held there, and the Best box millions ahead of your best run or behind it (arcade_rank.js)
const dev_screen_rival = new URLSearchParams(location.search).get('rival');
// &save=none, &slots=1 and &row=arcade: the menu with no game to continue, with saved slots (its Load row), with a row
// open (dev_screen_menu_open)
const dev_screen_save = new URLSearchParams(location.search).get('save');
const dev_screen_slots = new URLSearchParams(location.search).get('slots');
const dev_screen_row = new URLSearchParams(location.search).get('row');
// &contracts=full and &cargo=all: the station's crowded states (dev_screen_station_set)
const dev_screen_contracts = new URLSearchParams(location.search).get('contracts');
const dev_screen_cargo = new URLSearchParams(location.search).get('cargo');
// &station=full: the station's header and NEXT strip at their longest (dev_screen_station_set)
const dev_screen_station = new URLSearchParams(location.search).get('station');
// &swap=scout: at the arcade's depot, that ship taken, its reactor taking out what it cannot hold (dev_screen_depot_open)
const dev_screen_swap = new URLSearchParams(location.search).get('swap');
// The crowded screen's burst: the news of a busy arrival, danger among it, the same title twice, a long line
const dev_screen_news = [
    ['PUSH WAVE', 'THROW THEM INTO EACH OTHER · EVERY CRASH AND BLAST GOES ON THE CHAIN', 'info'],
    ['MARKSMEN', 'A DASHED LINE IS WHERE THEY AIM · TURN OFF IT', 'danger'],
    ['MISSILES', 'A DASH IS NO SHIELD FROM THE BLAST · OUTTURN THEM', 'danger'],
    ['SALVAGE ◆', 'SPEND IT AT THE DEPOT · AFTER THIS WORLD', 'info'],
    ['ACE DOWN', 'Its salvage is yours · ◆ 120', 'income'],
    ['SURVEY ROBOT LOST', 'SCAN SET BACK A THIRD · ANOTHER LAUNCHES IN 5 s', 'danger'],
    ['SURVEY ROBOT LOST', 'SCAN SET BACK A THIRD · ANOTHER LAUNCHES IN 5 s', 'danger'],
    ['RAID ON YOUR CONVOY FREIGHTER AT THE FAR SIDE OF THE NEBULA', 'A_PATH_WITH_NO_SPACES_AT_ALL_TO_BREAK_IT · 1240 m AWAY · DEFEND IT BEFORE THEY TEAR IT DOWN', 'danger'],
];

// The panel's Screens tab: a button a screen, the map editor and the sound maker first, each opening it with the
// Scenario's choices
function dev_screens_fill()
{
    const box = document.getElementById('dev_screens');
    box.replaceChildren();
    const tools = dev_screen_options.filter(v => ['map-editor', 'sound-maker'].includes(v.value));
    for (const option of [...tools, ...dev_screen_options.filter(v => !tools.includes(v))]) {
        const button = dev_button(option.label.replace(/ \(&.*\)$/, ''), function () {
            dev_screen_go(option.value);
        });
        button.classList.toggle('dev-primary', tools.includes(option));
        box.append(button);
    }
}

// The dice (arcade.seed) whose next worlds offered have the longest names
function dev_offers_longest()
{
    let out = 0;
    let most = 0;
    for (let i = 0; i < 40; ++i) {
        arcade.seed = i;
        const {length} = arcade_route_offers().map(v => worlds[v].name).join('');
        if (length > most) {
            most = length;
            out = i;
        }
    }
    return out;
}

// The waves of the Scenario's world and kind, as its run names them: a lane's three, a task's own (arcade_tasks)
function dev_wave_options()
{
    const lane = dev_scenario.kind !== 'free';
    const task = lane ? null : arcade_tasks[dev_scenario.world];
    const count = task ? task.waves : arcade_waves;
    const flagship = task?.flagship || count;
    const out = [];
    for (let i = 1; i <= count; ++i) {
        const parts = [`${task?.word || 'Wave'} ${i}`, task?.names?.[i], (i === flagship) && 'flagship'];
        out.push({value: i, label: parts.filter(Boolean).join(' · ')});
    }
    return out;
}

// Opens a screen: the page again with the Scenario's world, ship, weapon, difficulty and kind, and the wave picked
function dev_screen_go(screen)
{
    dev_scenario.started = true;
    dev_scenario_save();
    const params = new URLSearchParams(location.search);
    params.set('screen', screen);
    params.delete('map');
    if (dev_screen_wave_picked > 1) {
        params.set('wave', dev_screen_wave_picked);
    }
    location.assign(`${location.pathname}?${params.toString()}`);
}

function dev_screen_open()
{
    dev_screen_modules_set();
    if (!dev_screen_options.some(v => v.value === dev_screen)) {
        return;
    }
    if (!dev_layout.collapsed) {
        dev_panel_collapse_toggle();
    }
    if (dev_screen === 'menu') {
        dev_screen_menu_open();
        return;
    }
    // the world's map from above, to edit (src/js/dev/map_editor.js)
    if (dev_screen === 'map-editor') {
        dev_map_editor_open();
        return;
    }
    // the game's sounds as layers, to make by ear (src/js/dev/sound_maker.js)
    if (dev_screen === 'sound-maker') {
        dev_maker_open();
        return;
    }
    if (dev_screen === 'arcade') {
        dev_arcade_start();
        dev_screen_modules_set();
        dev_screen_arcade_wave();
        dev_raiders_open();
        dev_break_card_hud();
        if (dev_screen_lives !== null) {
            arcade.lives = clamp(Math.round(Number(dev_screen_lives)) || 0, 0, arcade_lives);
            arcade.life_flash = (arcade.lives < arcade_lives) ? arcade_life_flash : 0;
        }
        // after the world's first frame, which starts its streak from nothing (arcade_update)
        if (dev_screen_rival) {
            setTimeout(function () {
                rank_rival.best = Array(arcade_worlds*10).fill((dev_screen_rival === 'behind') ? 9999999 : 0);
                score = 1234567;
                streak.count = 123;
                combo = 19;
                combo_timer = 1e6;
            }, 200);
        }
        return;
    }
    // the break between worlds (src/js/dev/arcade_break.js)
    if (['arcade-first', 'arcade-pick', 'arcade-route'].includes(dev_screen)) {
        dev_break_open(dev_screen);
        return;
    }
    // the author's moment: the world's title over a fight that has just begun, and a burst of news at once
    if (dev_screen === 'crowded') {
        dev_arcade_start();
        dev_screen_modules_set();
        dev_screen_raiders();
        show_world_arrival();
        for (const [title, sub, kind] of dev_screen_news) {
            show_toast(title, sub, 3.5, kind);
        }
        return;
    }
    if (dev_screen === 'arcade-finale') {
        dev_arcade_start();
        dev_screen_modules_set();
        campaign.world = arcade_worlds - 1;
        arcade.route = [0, 2, 1, 3, 4, 6, 5, 7];
        score = 556825;
        kills = 700;
        run_time = 824;
        salvage = 455;
        finale.frozen = (dev_screen_time === null) ? null : Number(dev_screen_time);
        arcade_finish(true);
        return;
    }
    if (dev_screen === 'arcade-lost') {
        dev_screen_arcade_death(clamp(Math.round(Number(dev_screen_lives ?? 2)) || 1, 1, arcade_lives - 1));
        return;
    }
    if (dev_screen === 'arcade-over') {
        dev_screen_arcade_death(0);
        return;
    }
    if (dev_screen === 'arcade-cleared') {
        dev_arcade_start();
        dev_screen_modules_set();
        player.hp = hull_max()*0.32;
        salvage = 375;
        arcade_world_clear();
        dev_world_cleared_leave();
        return;
    }
    if (dev_screen === 'arcade-depot') {
        dev_screen_depot_open();
        return;
    }
    if (dev_screen === 'arcade-world-cleared') {
        dev_arcade_start();
        dev_screen_modules_set();
        // the eighth world ends in the finale instead
        campaign.world = Math.min(campaign.world, arcade_worlds - 2);
        arcade.route = arcade.route.slice(0, campaign.world + 1);
        arcade.world_start = {score: 18400, kills: 41, run_time: 512};
        score = 31960;
        kills = 77;
        run_time = 761;
        salvage = 375;
        // a Scroll world's rank (arcade_rank.js): a streak, grazes, hull lost and raiders let through; &long=1 at their
        // widest
        Object.assign(streak, dev_screen_long ? {best: 12345, grazes: 99999, hull_lost: hull_max()*99, missed: 9999} : {best: 42, grazes: 23, hull_lost: hull_max()*0.4, missed: 2});
        rank_rival.flagship_at = run_time - (dev_screen_long ? 9999 : 24);
        // Haven's task (arcade_train.js): some of its wagons wrecked, said on the cleared screen's line; &long=1 the line
        // at its longest, and the flagship away
        if (arcade_task()?.cleared) {
            Object.assign(train_run, dev_screen_long ? {total: 9999, best: 999} : {total: 41, best: 14});
            // Verdant's (arcade_swarm.js): its hives and thornlings burnt, the most in one fire
            Object.assign(swarm_run, dev_screen_long ? {total: 99999, fallen: 99, best: 9999} : {total: 1240, fallen: 7, best: 164});
            // Obsidian's (arcade_ball.js): how many were broken, the most in one blow, and with all the iron
            Object.assign(ball_run, dev_screen_long ? {total: 99999, best: 9999, storm: {n: 9999}} : {total: 604, best: 88, storm: {n: 83}});
            // Cryosphere's (arcade_frost.js): how many broke, and the most at one stop
            Object.assign(frost_run, dev_screen_long ? {total: 99999, best: 9999} : {total: 896, best: 69});
            // Eclipse's (arcade_sun.js): how many burnt, and the most in one light
            Object.assign(sun_run, dev_screen_long ? {total: 99999, best: 9999} : {total: 566, best: 78});
            // Dustfall's (arcade_worm.js): what the worm swallowed, and the most in one meal
            Object.assign(worm_run, dev_screen_long ? {total: 99999, best: 999, ride: {n: 9999}} : {total: 187, best: 21, ride: {n: 52}});
            // Nova Forge's (arcade_escape.js): some of its crews saved; &long=1 all, and the Furnace burnt at its gate
            for (const [i, v] of escape_run.pods.entries()) {
                v.state = (dev_screen_long || (i < 9)) ? 'aboard' : 'lost';
            }
            escape_count();
            // Ion Reach's (arcade_circuit.js): its raiders caught, the most in one loop; &long=1 at their widest
            Object.assign(circuit_run, dev_screen_long ? {total: 99999, best: 999} : {total: 104, best: 16});
            arcade.flagship_escaped = dev_screen_long;
        }
        // the two worlds offered next, which the line names, are not left to the run's dice; &long=1 the longest names
        arcade.seed = dev_screen_long ? dev_offers_longest() : 0;
        finale.frozen = (dev_screen_time === null) ? null : Number(dev_screen_time);
        // a Scroll run's (&kind=scroll) plays on the lane (arcade_lane_clear.js)
        lane_clear.frozen = finale.frozen;
        arcade_world_clear();
        return;
    }
    if (dev_screen.startsWith('races-turbo')) {
        dev_races_turbo_open(dev_screen);
        return;
    }
    if (dev_screen === 'race-results') {
        dev_race_results_open();
        return;
    }
    if (dev_screen.startsWith('race')) {
        dev_race_open(dev_screen);
        return;
    }
    if (dev_screen === 'rocks') {
        // a kilometre east of the first mining field, nose to it, still
        const field = mining_fields[0];
        player.x = field.x + 1000;
        player.y = field.y;
        player.angle = Math.PI;
        player.vx = player.vy = 0;
        update_camera(0, true);
        return;
    }
    if (dev_screen === 'combat') {
        dev_screen_raiders();
        return;
    }
    if (dev_screen.startsWith('station-')) {
        player.x = station.x;
        player.y = station.y + 120;
        dock_station();
        dev_screen_station_set();
        station_tab_open(dev_screen.slice('station-'.length));
        return;
    }
    if (dev_screen === 'map-plan') {
        dev_screen_station_set();
        open_mission_plan();
        return;
    }
    if (dev_screen === 'map-local') {
        open_local_world_map();
        return;
    }
    if (dev_screen === 'map-worlds') {
        open_map();
        return;
    }
    if (dev_screen === 'pause') {
        dev_screen_play_log_set();
        toggle_pause();
    }
    // the panel the HUD's gear opens, as in flight, at the station or paused: every switch, the volumes folded
    if (dev_screen === 'settings') {
        toggle_audio_settings();
    }
}

// A death on the last wave of the world at the run's longest numbers, `left` lives after it: Retry the world, a new run,
// the menu; with none left, the run over (its best a little above the score, unless &long=1). The best a death records
// is the dev page's to show: its storage is put back after.
function dev_screen_arcade_death(left)
{
    dev_arcade_start();
    dev_screen_modules_set();
    if (dev_screen_long) {
        worlds[campaign.world].name = 'Kharadjanovskaya-Severomorskaya Outer Frontier Reach';
    }
    arcade.world = campaign.world;
    arcade.world_start = {score, kills, run_time, snapshot: arcade_snapshot()};
    arcade.wave = arcade_flagship_wave();
    arcade.lives = left + 1;
    score = dev_screen_long ? 987654321 : 1556825;
    kills = 1700;
    run_time = 5824;
    salvage = 99455;
    if (!left && !dev_screen_long) {
        best = 3000000;
    }
    player.hp = 0;
    const kept = localStorage.getItem('pulse_drift_best');
    finish(false);
    if (kept === null) {
        localStorage.removeItem('pulse_drift_best');
    }
    else {
        localStorage.setItem('pulse_drift_best', kept);
    }
}

// &play_log=full fills the play log to its cap with sessions like the one being played, &play_log=empty clears it: the
// pause panel's longest line and its empty one (bin/layout-check)
function dev_screen_play_log_set()
{
    const kind = dev_screen_play_log;
    if (kind === 'empty') {
        play_log_clear();
        play_log_trash = null;
    }
    if (kind === 'full') {
        play_log_tally.s = 60;
        play_log_tally.flight_s = 60;
        const record = play_log_record_make(false);
        play_log_tally_reset();
        for (let i = 0; (i < 50) && !play_log_index.dropped; ++i) {
            const session = {...play_log_session, id: `dev-${i}`, run: `dev-${i}`, played_s: 400*60, records: Array(400).fill(record), ended: new Date().toISOString(), end_reason: 'made up by the dev page'};
            play_log_index.played_s += session.played_s;
            play_log_store(session);
        }
    }
}

// The menu as a player meets it: with a game to continue (the dev scene's own save, the Continue row open) or, with
// &save=none, a first launch with none (in memory only: the dev page's storage keeps the save); &slots=1 adds six
// saved slots, the longest names among them (the Load row, and its scene opened by &row=load); &row=arcade (campaign,
// continue, load, settings or controls) opens that row, as its click does. The slots are written for the menu's first
// look and taken back out after it, so the dev page's storage keeps what it had
function dev_screen_menu_open()
{
    const kept = localStorage.getItem('pulse_drift_saves_v1');
    if (dev_screen_slots === '1') {
        dev_screen_slots_write();
        sync_load_button();
    }
    if (dev_screen_save === 'none') {
        checkpoint = null;
        set_hidden(el.continue_row, true);
    }
    menu_open();
    // &kind=scroll: the Arcade row with Scroll picked
    if (dev_scenario.kind !== 'free') {
        arcade_kind_pick(dev_scenario.kind);
    }
    // &race_kind=turbo: the Races row with Turbo picked
    if (dev_race_params.get('race_kind')) {
        race_mode_kind_pick(dev_race_params.get('race_kind'));
    }
    const mode = document.querySelector(`#menu_modes .mode[data-scene="${dev_screen_row}"]`);
    if (mode && !mode.closest('.hidden')) {
        mode.focus();
        menu_scene(dev_screen_row);
    }
    if (dev_screen_slots === '1') {
        if (kept === null) {
            localStorage.removeItem('pulse_drift_saves_v1');
        }
        else {
            localStorage.setItem('pulse_drift_saves_v1', kept);
        }
    }
}

// Six slots made from the dev scene's save: the longest world and ship names, a salvage in the millions, an arcade run
function dev_screen_slots_write()
{
    save_checkpoint();
    const now = Date.now();
    const slots = [['Nova Forge', 'Viper Interceptor'], ['Cryosphere', 'Bastion Gunship'], ['Haven', 'Wisp Scout'], ['Obsidian', 'Mule Prospector'], ['Ion Reach', 'Kestrel Courier']].map(function ([world, ship], i) {
        return {saved_at: now - i*3600e3, world, story: `${12 - i}/${story.length}`, ship, salvage: 1234567 - i*1000, checkpoint: JSON.parse(JSON.stringify(checkpoint))};
    });
    slots.push({saved_at: now - 90e3, world: 'Eclipse', story: 'arcade', ship: 'Aurora Cruiser', salvage: 455, arcade: {world: 7, score: 556825}});
    localStorage.setItem('pulse_drift_saves_v1', JSON.stringify(slots));
}

// The station's crowded states, the mission plan's too. &contracts=full: three contracts taken (a story chapter
// followed, one with a very long title and paragraph, one finished), a goal followed, and the longest board offered:
// rank Ace (its bounty and expedition), a side mission with a very long title and paragraph among them. &cargo=all:
// every one of the eleven goods in the hold. &station=full: the header and the NEXT strip at their longest: a station
// name far longer than any world's, the hold full, salvage in the millions, and the guide's longest step (a ship to
// prepare for the next world with five purchases, sent to the station by its long name) with its button
function dev_screen_station_set()
{
    if (dev_screen_station === 'full') {
        worlds[campaign.world].station = 'Snowflake research dock and relief yard of the outer ring, berth seven';
        document.getElementById('station_title').textContent = worlds[campaign.world].station;
        salvage = 12345678;
        const dev_base_guide_context = guide_context;
        guide_context = function () {
            const name = worlds[campaign.world].station;
            return {
                ...dev_base_guide_context(),
                goal: {...station, label: name},
                kind: 'prepare',
                action: 'Open modules',
                instruction: `Prepare for Nova Forge: Hotter plasma Lv 3, Rapid resonance Lv 2, Prism cannon Lv 1, Phase armor Lv 3, Shield capacitor Lv 2. Dock at ${name} and use OUTFITTER.`,
            };
        };
    }
    if (dev_screen_contracts === 'full') {
        campaign.xp = Math.max(campaign.xp || 0, rank_thresholds[4]);
        const long = {
            title: 'Escort the relief convoy through the Dustfall storm corridor and back before the Marauders regroup',
            type: 'escort',
            world: campaign.world,
            target: 1,
            reward: 123456,
            description: 'A paragraph far longer than any the game writes, to see where it stops: the convoy waits at HAVEN-ANCHORAGE/BERTH-07/FLIGHT-RECORDER-ARCHIVE-UNBROKEN-PATH, its freighters loaded past their marks, their crews nervous, their escort gone; the Marauders know the route, the storm knows the rest, and the guild wants every crate home before the next front closes the lanes for a season or more. Escort the convoy → Hold the relay → Bring it home.',
            file: 'side-dev-long',
            stages: [stage('escort', campaign.world, 1, 'Escort the convoy'), stage('defend', campaign.world, 60, 'Hold the relay'), stage('courier', 0, 1, 'Bring it home')],
        };
        if (!side_missions.some(v => v.file === long.file)) {
            side_missions.push(long);
        }
        const chapter = contract_copy(story[campaign.story], true);
        const taken = contract_copy({...long, level: 1});
        taken.stage_index = 1;
        sync_stage(taken);
        const done = contract_copy({...(offered_jobs().find(v => v.type === 'mining') || offered_jobs()[0])});
        done.ready = true;
        campaign.contracts = [chapter, taken, done];
        campaign.tracked_id = chapter.id;
        // and a goal followed: the mission plan's fourth row
        campaign.goal = campaign.goal || {id: Object.keys(goal_kinds)[0], step: -1};
    }
    if (dev_screen_cargo === 'all') {
        for (const v of commodities) {
            campaign.cargo[v.key] = 1;
        }
    }
    if (dev_screen_station === 'full') {
        campaign.cargo[commodities[0].key] += Math.max(0, cargo_capacity() - cargo_count());
    }
}

// Three raiders 380 m ahead of you
function dev_screen_raiders()
{
    for (const [type, a] of [['shooter', -0.5], ['chaser', 0.3], ['chaser', 0.6]]) {
        const enemy = spawn_enemy(type);
        enemy.x = clamp(player.x + Math.cos(player.angle + a)*380, 30, world.w - 30);
        enemy.y = clamp(player.y + Math.sin(player.angle + a)*380, 30, world.h - 30);
    }
}

// &modules=evasive:3,speed:2 sets module levels for the screen (again after an arcade start, which resets them)
function dev_screen_modules_set()
{
    const pairs = dev_screen_modules.split(',').filter(Boolean).map(v => v.split(':')).filter(v => Object.hasOwn(upgrades, v[0]));
    for (const [key, level] of pairs) {
        upgrades[key] = Number(level) || 0;
    }
    // in the arcade the levels are owned, and go in in the URL's order while the reactor has the power for them
    // (arcade_power.js): the rest stay spare
    if (arcade.active && pairs.length) {
        const base = initial_upgrades();
        const fitted = pairs.flatMap(v => Array(Math.max(0, upgrades[v[0]] - base[v[0]])).fill(v[0]));
        const kept = [];
        let used = 0;
        for (const key of fitted) {
            if (used + module_power(key) <= arcade_power_capacity()) {
                kept.push(key);
                used += module_power(key);
            }
        }
        arcade_modules_start({owned: {...upgrades}, fitted: kept});
    }
}

// The arcade's depot after a world cleared, its card skipped (or &taken=one_life,no_repairs those taken for the world
// ahead) and the first next world taken, flying the &ship= with the modules of &modules=, and &swap= a ship taken there
function dev_screen_depot_open()
{
    dev_arcade_start();
    const fleet = ensure_career();
    fleet.ships = [...new Set([...fleet.ships, dev_scenario.ship])];
    fleet.ship_id = dev_scenario.ship;
    player.r = current_ship().radius;
    salvage = 375;
    // &long=1: the header at its widest: a seven-digit score, raiders and time in the thousands, salvage in five digits
    if (dev_screen_long) {
        arcade.world_start = {score: 0, kills: 0, run_time: 0};
        score = 9876543;
        kills = 1337;
        run_time = 3599;
        salvage = 12345;
    }
    arcade_world_clear();
    dev_screen_modules_set();
    dev_world_cleared_leave();
    player.hp = hull_max()*0.32;
    const taken = dev_break_params.get('taken') || '';
    arcade.cards.push(...taken.split(',').filter(Boolean).map(v => ({id: v, step: arcade_level() + 1})));
    arcade_break.step = 'route';
    arcade_break.chosen = 0;
    arcade_break_go();
    const ship = ship_catalog.find(v => v.id === dev_screen_swap);
    if (ship) {
        arcade_ship_take(ship);
        arcade_depot_fill();
    }
}

// A ring race straight from the URL (js/race.js): its contract taken in this world and you in your place on the start
// line, the count about to run (race), everyone along the course (race-mid), or you over the line (race-finish).
// &race_long=1 gives a rival a very long name, &race_left=1 leaves one rival in the race, &race_place=1, 2, 3 or last
// sets your place at the finish, &race_raiders=1 brings raiders to the start line
const dev_race_params = new URLSearchParams(location.search);

function dev_race_open(screen)
{
    const offer = race_offer(campaign.world, 1);
    if (!offer) {
        show_toast('NO RACE HERE', 'NO COURSE FITS THIS WORLD', 3);
        return;
    }
    if (dev_race_params.get('race_long') === '1') {
        offer.race.rivals[1].name = 'Maximiliana Wolkenkratzer-Abernathy of the Outer Rim Racing Guild';
    }
    const m = contract_copy({...offer, level: 1, reward: offer.race.top});
    campaign.contracts = [m];
    campaign.tracked_id = m.id;
    race_grid_set(m);
    const you = race_you();
    player.x = you.slot.x;
    player.y = you.slot.y;
    player.angle = m.race.start.angle;
    player.vx = 0;
    player.vy = 0;
    const rivals = race.racers.filter(v => !v.you);
    for (const v of rivals) {
        v.alpha = 1;
    }
    if (dev_race_params.get('race_left') === '1') {
        for (const v of rivals.slice(0, -1)) {
            v.out = true;
        }
    }
    if (dev_race_params.get('race_raiders') === '1') {
        for (const [type, a] of [['shooter', -0.4], ['chaser', 0], ['chaser', 0.4]]) {
            const enemy = spawn_enemy(type);
            enemy.x = player.x + Math.cos(m.race.start.angle + a)*800;
            enemy.y = player.y + Math.sin(m.race.start.angle + a)*800;
            // there before you came: they may hold the start (race.holders)
            race.holders.push(enemy);
        }
    }
    if (screen !== 'race') {
        race_go(m);
        dev_race_spread(m, screen === 'race-finish');
    }
    update_camera(0, true);
    update_hud();
}

// The Races mode's results (js/race_mode.js) in this world: &race_level=easy|normal|hard, &race_place=1|2|3|last
// over the line, or &race_end=wrecked (your hull gone mid-race) or forfeit; &race_crashes=n your crashes on rocks;
// &race_long=1 a rival with a very long name
function dev_race_results_open()
{
    race_mode.log_run = 'dev';
    race_mode.saved = {checkpoint, difficulty};
    race_mode.kind = (dev_race_params.get('race_kind') === 'turbo') ? 'turbo' : 'steer';
    race_mode_start(dev_race_params.get('race_level') || 'normal', campaign.world);
    const m = race_contract();
    const rivals = race.racers.filter(v => !v.you);
    for (const v of rivals) {
        v.alpha = 1;
    }
    if (dev_race_params.get('race_long') === '1') {
        rivals[1].name = 'Maximiliana Wolkenkratzer-Abernathy of the Outer Rim Racing Guild';
    }
    race_go(m);
    race.crashes = Number(dev_race_params.get('race_crashes')) || 0;
    race.rock_hull = race.crashes*13.4;
    const end = dev_race_params.get('race_end');
    if (end === 'wrecked') {
        dev_race_spread(m, false);
        player.hp = 0;
        finish(false);
    }
    else if (end === 'forfeit') {
        dev_race_spread(m, false);
        race_forfeit('You flew off the course');
    }
    else {
        dev_race_spread(m, true);
        race_mode_results_open();
    }
    update_camera(0, true);
}

// Everyone along the course: you on the way to ring 3, the best rival a ring ahead, the rest behind; or, at the
// finish, you over the line in the place the URL asks, the rivals before you over it already
function dev_race_spread(m, finish)
{
    const rings = m.race.rings;
    const you = race_you();
    const rivals = race.racers.filter(v => !v.you).sort((a, b) => b.skill - a.skill);
    function place(v, next, along) {
        const i = Math.min(next, rings.length - 1);
        const from = i ? rings[i - 1] : m.race.start;
        const to = rings[i];
        v.next = next;
        v.x = from.x + (to.x - from.x)*along;
        v.y = from.y + (to.y - from.y)*along;
        v.angle = Math.atan2(to.y - from.y, to.x - from.x);
        v.vx = Math.cos(v.angle)*(v.pace || 300);
        v.vy = Math.sin(v.angle)*(v.pace || 300);
        return v;
    }
    race.clock = m.race.par*(finish ? 1.04 : 0.45);
    if (!finish) {
        place(you, 2, 0.62);
        player.x = you.x;
        player.y = you.y;
        player.angle = you.angle;
        player.vx = you.vx;
        player.vy = you.vy;
        m.progress = 2;
        const spots = [[3, 0.3], [2, 0.88], [2, 0.3], [1, 0.7]];
        for (let i = 0; i < rivals.length; ++i) {
            place(rivals[i], ...spots[i]);
            rivals[i].delay = 0;
        }
        return;
    }
    const wanted = dev_race_params.get('race_place') || '2';
    const ahead = (wanted === 'last') ? rivals.length : clamp(Number(wanted) - 1, 0, rivals.length);
    for (let i = 0; i < rivals.length; ++i) {
        if (i < ahead) {
            place(rivals[i], rings.length, 1);
            rivals[i].x += Math.cos(rivals[i].angle)*(220 + 160*i);
            rivals[i].y += Math.sin(rivals[i].angle)*(220 + 160*i);
            rivals[i].time = race.clock - 3.1 + i*0.7;
        }
        else {
            place(rivals[i], rings.length - 1, 0.55 - 0.18*(i - ahead));
            rivals[i].delay = 0;
        }
    }
    place(you, rings.length - 1, 1);
    you.next = rings.length;
    you.time = race.clock;
    player.x = you.x + Math.cos(you.angle)*80;
    player.y = you.y + Math.sin(you.angle)*80;
    player.angle = you.angle;
    player.vx = you.vx*0.6;
    player.vy = you.vy*0.6;
    race_you_finish(m);
}

// The Races mode's Turbo race from the URL (js/race_rail.js): you on the start line, the count about to run
// (races-turbo), or on the turbo two seconds before the course's tightest bend, its kerbs lit ahead of you, the rivals
// along the track round you (races-turbo-mid); &race_level=easy|normal|hard
function dev_races_turbo_open(screen)
{
    race_mode.log_run = 'dev';
    race_mode.saved = {checkpoint, difficulty};
    race_mode.kind = 'turbo';
    race_mode_start(dev_race_params.get('race_level') || 'normal', campaign.world);
    const m = race_contract();
    for (const v of race.racers) {
        v.alpha = 1;
    }
    if (screen === 'races-turbo') {
        update_camera(0, true);
        return;
    }
    race_go(m);
    const track = race_rail.track;
    const rings = track.rings;
    let tight = Math.round(rings[1]/race_rail_step);
    for (let i = tight; i < Math.round(rings[rings.length - 2]/race_rail_step); ++i) {
        if (Math.abs(track.ks[i]) > Math.abs(track.ks[tight])) {
            tight = i;
        }
    }
    const r = race_rail.you;
    r.v = r.top*0.85;
    r.s = Math.max(track.start, tight*race_rail_step - r.v*2);
    race_rail.held = true;
    dash();
    race.clock = m.race.par*0.45;
    const gaps = [520, -260, -640, 180];
    let k = 0;
    for (const racer of race.racers) {
        const ride = racer.you ? r : racer.ride;
        if (!racer.you) {
            ride.s = clamp(r.s + gaps[k++ % gaps.length], track.start, rings[rings.length - 1] - 10);
            ride.v = ride.base*1.4;
            ride.d = ride.lane;
        }
        racer.next = rings.filter(v => v <= ride.s).length;
        racer.splits = rings.slice(0, racer.next).map((v, i) => Math.round(race.clock*((i + 1)/(racer.next + 1))*10)/10);
        race_rail_place(ride, racer.you ? player : racer);
    }
    m.progress = race_you().next;
    update_camera(0, true);
}

// &wave=2 (or 3): the arcade's world from that wave on, as its first frame would
function dev_screen_arcade_wave()
{
    if (dev_screen_wave === 1) {
        return;
    }
    arcade.world = campaign.world;
    arcade.world_start = {score, kills, run_time};
    // a Scroll run (&kind=scroll): its lane, the screen where the wave before ended
    arcade_scroll_world_start();
    const wave = (dev_screen_wave_given === 'flagship') ? arcade_flagship_wave() : Math.min(dev_screen_wave, arcade_wave_count());
    if (arcade_scroll_on()) {
        arcade_scroll.s = arcade_scroll_end(wave - 1);
        update_camera(0, true);
    }
    arcade_wave_start(wave);
}

// On from a world's cleared screen to what follows it: a Scroll run's depot (arcade_lane_clear.js), or the break
function dev_world_cleared_leave()
{
    if (lane_clear.open) {
        lane_clear_leave();
    }
    else {
        finale_leave('depot');
    }
}
