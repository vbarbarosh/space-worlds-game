// The agent's hook: bin/captain reads the game state and the news through window.captain; it acts through the page's own buttons and keys.
const captain_news = [];
const captain_base_show_toast = show_toast;
const captain_pilot = {on: true, idle: 0, keys: [], dock: false};
// The game waits for the agent on these screens; the window says so, so a pause never looks like a freeze.
const captain_waiting_states = ['upgrade', 'finale', 'arcade_break', 'arcade_depot', 'dead', 'won', 'menu'];
let captain_last_command = Date.now();
const captain_tick_ms = 250;
pause_on_blur = false;

show_toast = function (title, sub, duration, kind) {
    captain_news.push({n: captain_news.length + 1, time: Math.round(run_time), title, sub});
    if (captain_news.length > 500) {
        captain_news.shift();
    }
    captain_base_show_toast(title, sub, duration, kind);
};
window.captain = {status: captain_status, news: captain_news_since, autopilot: captain_autopilot_set, touch: captain_touch, dock: captain_dock};
setInterval(captain_pilot_tick, captain_tick_ms);

function captain_status()
{
    const out = {mode: arcade.active ? 'arcade' : 'campaign', state};
    if (!player || (state === 'menu')) {
        return out;
    }
    const fleet = ensure_career();
    const ship = current_ship();
    const context = guide_context();
    out.world = worlds[campaign.world].name;
    out.world_rules = current_world_rules().name;
    out.docked = state === 'upgrade';
    out.near_station = distance(player, station) < station_reach;
    out.salvage = salvage;
    out.score = score;
    out.hull = `${Math.ceil(player.hp)} / ${hull_max()}`;
    out.shield = `${Math.ceil(player.shield)} / ${shield_max()}`;
    out.energy = Math.round(player.energy);
    out.heat = Math.round(player.heat || 0);
    out.radiation_dose = Math.round(player.radiation_dose || 0);
    out.ship = ship.name;
    out.ships_owned = fleet.ships;
    out.weapon = `${current_weapon().name} T${weapon_level()}`;
    out.rank = rank_names[pilot_rank()];
    out.xp = campaign.xp;
    out.reputation = reputation_of();
    out.reputation_tier = reputation_tier().name;
    out.signed = (campaign.signed || []).map(v => worlds[v].name);
    out.careers = {...campaign.careers};
    out.cargo = {...campaign.cargo, capacity: cargo_capacity()};
    out.supplies = {...supplies};
    out.contracts = [];
    for (const contract of campaign.contracts) {
        out.contracts.push({
            id: contract.id,
            title: contract.title,
            type: contract.type,
            world: worlds[contract.world].name,
            stage: contract.stages ? contract.stages[contract.stage_index].title : null,
            progress: `${Math.floor(contract.progress)} / ${contract.target}`,
            ready: !!contract.ready,
            reward: contract.reward,
        });
    }
    out.objective = context.goal ? {title: context.title, kind: context.kind, distance: Math.round(distance(player, context.goal))} : null;
    out.autopilot = captain_pilot.on ? (guide_flying ? 'flying' : 'on') : 'off';
    if (arcade.active) {
        // the step of the run (the worlds come in the order chosen at each break), the route flown, and the cards in
        // force (src/js/arcade_route.js, src/js/arcade_cards.js)
        out.arcade = {world: `${arcade_level() + 1} / ${arcade_worlds}`, wave: `${arcade.wave} / ${arcade_wave_count()}`, route: arcade.route.map(v => worlds[v].name), cards: arcade_cards_chips().map(v => v.text)};
        // the flagship's duel: how it is won now (src/js/boss_duels.js)
        const duel = boss_duel_card();
        if (duel) {
            out.arcade.flagship = {title: duel.title, how: duel.line, state: duel.eta, distance: Math.round(distance(player, duel.target))};
        }
        // the way out of Nova Forge (src/js/arcade_escape.js): the leg, the crews aboard, how far behind the fire is, m
        if (escape_on()) {
            out.arcade.star = {leg: escape_leg_names[escape_run.leg], crews: `${escape_run.saved} / ${escape_run.pods.length}`, fire_behind: Math.round(player.x - escape_run.front)};
        }
        // Ion Reach's live wire (src/js/arcade_circuit.js): the stage, what it has caught, the pylons tied, how much of
        // the wire's length is out, how many the loop would take if you closed it now
        if (circuit_on()) {
            const {stage, caught, chain, strain} = circuit_run;
            out.arcade.wire = {stage: circuit_stage_names[stage], caught: circuit_quota() ? `${caught} / ${circuit_quota()}` : caught, tied: chain.length, stretched: `${Math.round(strain*100)}%`, inside: circuit_catch().length};
        }
        // Haven's great train (src/js/arcade_train.js): the stage, the wagons wrecked and got away, how many each train
        // still pulls, how many stand loose and in how many seconds a train runs into them, and what to do next
        if (train_on() && train_run.stage) {
            const {stage, wagons, wrecked, lost, trains, rakes} = train_run;
            const due = Math.min(...rakes.map(v => v.due));
            out.arcade.train = {stage: train_stage_names[stage], wrecked: `${wrecked} / ${wagons}`, got_away: lost, pulled: trains.map(v => v.cars.length), loose: rakes.reduce((sum, v) => sum + v.cars.length, 0), crash_in: Number.isFinite(due) ? Math.round(due) : null, next: train_card().title};
        }
        // Verdant's swarm (src/js/arcade_swarm.js): the stage, the hives burnt, how many thornlings fly, how many of them
        // glow gold (one spark takes those), how much of its hive a fire through them would take now, and what to do next
        if (swarm_on() && swarm_run.stage) {
            const {stage, hives, fallen, bugs, groups} = swarm_run;
            const gold = groups.filter(v => v.gold).sort((v, vv) => vv.over - v.over || vv.n - v.n);
            out.arcade.swarm = {stage: swarm_stage_names[stage], hives_standing: `${swarm_hives_up().length} / ${hives.length}`, hives_burnt: fallen, flying: bugs.length, golden: gold.reduce((sum, v) => sum + v.n, 0), would_take: gold[0]?.hive ? swarm_hive_percent(gold[0]) : null, next: swarm_card().title};
        }
        // Dustfall's worm (src/js/arcade_worm.js): the stage, what it has swallowed there, how long it is, how many it would
        // take as you fly now, how many lines hold it, and what to do next
        if (worm_on() && worm_run.stage) {
            const {stage, fed, worm, due} = worm_run;
            out.arcade.worm = {stage: worm_stage_names[stage], swallowed: worm_quota() ? `${fed} / ${worm_quota()}` : fed, rings: Math.floor(worm.rings), would_take: due, tied_by: worm_cables().length, next: worm_card().title};
        }
        // Obsidian's wrecking ball (src/js/arcade_ball.js): the stage, what was broken or felled in it, whether the
        // ball is fast enough to break what it meets, what it does (tied, whirl, out, back), how full the whirl's bar
        // is, how many blocks of the army stand, and what to do next
        if (ball_on() && ball_run.stage) {
            const {stage, fed, felled, rings, row_from, ball, blocks} = ball_run;
            const quota = ball_quota_now();
            const row = (rings > 2) ? row_from : 0;
            out.arcade.ball = {stage: ball_stage_names[stage], broken: (stage === 1) ? `${fed} / ${quota}` : fed, stones: (stage === 2) ? `${felled - row} / ${quota - row}` : null, fast: ball_breaks(), does: ball.mode, whirl: `${Math.round(player.energy)}%`, blocks: blocks.length, next: ball_card().title};
        }
        // Cryosphere's stopped clock (src/js/arcade_frost.js): the stage, how many have broken in it, how much of it is
        // done, whether time stands now, how many are loaded, how many of their lines would hit their own if you stopped
        // here, and what to do next
        if (frost_on() && frost_run.stage) {
            const {stage, fed, stands, ready, would} = frost_run;
            out.arcade.clock = {stage: frost_stage_names[stage], broken: fed, done: `${Math.round(frost_share()*100)}%`, time_stands: stands, lines: ready, would_hit_their_own: would, next: frost_card()?.title};
        }
        // Eclipse's stolen sun (src/js/arcade_sun.js): the stage, the pieces of the sun you carry, how many have burnt
        // in it, how many shades are about you and how many of them a flare would light now, whether one is ready,
        // whether its lamps or its Eye have you in their light, and what to do next
        if (sun_on() && sun_run.stage) {
            const {stage, pieces, fed, about, would, dark, lamps} = sun_run;
            out.arcade.sun = {stage: sun_stage_names[stage], pieces: `${pieces} / ${sun_piece_most}`, burnt: fed, near: about, flare_would_light: would, flare_ready: player.energy >= sun_flare.costs, seen: (dark > 0.35) || lamps.some(v => v.holds), next: sun_card()?.title};
        }
    }
    out.enemies_near = enemies.filter(v => (v.hp > 0) && (distance(v, player) < 900)).length;
    out.run_time = format_time(run_time);
    return out;
}

function captain_news_since(n)
{
    return captain_news.filter(v => v.n > n);
}

// In the arcade: fly to the station and open the depot as soon as no raider is close; not where the depot opens between
// worlds only (arcade_depot_closed)
function captain_dock()
{
    captain_pilot.dock = arcade.active && !arcade_depot_closed();
    return captain_pilot.dock;
}

function captain_touch()
{
    captain_last_command = Date.now();
}

function captain_thinking_refresh()
{
    const banner = document.getElementById('agent_thinking');
    const seconds = Math.floor((Date.now() - captain_last_command)/1000);
    const waiting = captain_waiting_states.includes(state) && (seconds >= 2);
    set_hidden(banner, !waiting);
    if (waiting) {
        banner.textContent = `THE AGENT IS THINKING · ${seconds} s`;
    }
}

function captain_autopilot_set(on)
{
    captain_pilot.on = on;
    captain_pilot_keys_set([]);
    if (!on) {
        guide_flying = false;
    }
    return on;
}

// Standing orders while the agent thinks: in the campaign the guided flight goes on from stage to stage, home to
// dock and through the gates; in the arcade the pilot keeps the ship alive. Decisions stay with the agent.
function captain_pilot_tick()
{
    captain_thinking_refresh();
    if (!captain_pilot.on || !player || (state !== 'playing') || jump) {
        captain_pilot_keys_set([]);
        return;
    }
    if (arcade.active && captain_pilot.dock) {
        captain_arcade_dock();
        return;
    }
    if (arcade.active) {
        captain_arcade_pilot();
        return;
    }
    if (guide_flying) {
        captain_pilot.idle = 0;
        captain_pilot_keys_set([]);
        return;
    }
    // a ring race is flown by hand, not by the guide: the pilot steers for the next ring (js/race.js)
    if (race_running()) {
        captain_race_pilot();
        return;
    }
    // Between moves the ship keeps station: B brakes and holds it against currents, drift and planetary pull.
    captain_pilot_keys_set(['KeyB']);
    captain_pilot.idle += captain_tick_ms;
    if ((captain_pilot.idle < 1500) || !guide_context().goal) {
        return;
    }
    captain_pilot.idle = 0;
    guide_action();
}

// Keep raiders at gun range (the guns aim on their own), sidestep their fire, collect pickups when the sky is clear,
// keep off gravity wells, arc pylons and magnetic spires, or outrun Nova Forge's star, or tie Ion Reach's pylons round
// them, or wreck Haven's great train, or burn Verdant's swarm over its hives, or lead Dustfall's worm through its
// columns, or swing Obsidian's wrecking ball through its ranks, or stop Cryosphere's clock in the midst of its
// Sentinels, or steal Eclipse's sun back; repair, EMP and pulse when survival needs them, since the agent thinks too
// slowly for that.
function captain_arcade_pilot()
{
    if ((player.hp < hull_max()*0.45) && supplies.medkit) {
        use_supply('medkit');
    }
    // out of Nova Forge ahead of its star (star_pilot.js)
    if (escape_on()) {
        captain_pilot_keys_set(star_pilot_keys());
        return;
    }
    // Ion Reach's pylons tied into loops round its raiders (circuit_pilot.js)
    if (circuit_on()) {
        captain_pilot_keys_set(circuit_pilot_keys());
        return;
    }
    // Haven's great train, wrecked with its own wagons (train_pilot.js)
    if (train_on()) {
        captain_pilot_keys_set(train_pilot_keys());
        return;
    }
    // Verdant's swarm, lit with the turbo as it glows (swarm_pilot.js)
    if (swarm_on()) {
        captain_pilot_keys_set(swarm_pilot_keys());
        return;
    }
    // Dustfall's worm, led over what crosses the dunes (worm_pilot.js)
    if (worm_on()) {
        captain_pilot_keys_set(worm_pilot_keys());
        return;
    }
    // Obsidian's wrecking ball, swung, whirled and let go (ball_pilot.js)
    if (ball_on()) {
        captain_pilot_keys_set(ball_pilot_keys());
        return;
    }
    // Cryosphere's clock, stopped where the Sentinels hit their own (frost_pilot.js)
    if (frost_on()) {
        captain_pilot_keys_set(frost_pilot_keys());
        return;
    }
    // Eclipse's sun, taken out of its lamps and let shine (sun_pilot.js)
    if (sun_on()) {
        captain_pilot_keys_set(sun_pilot_keys());
        return;
    }
    let x = 0;
    let y = 0;
    let nearest = null;
    let crowd = 0;
    for (const enemy of enemies) {
        // an anchored raider (a flagship's nest) is the duel's (boss_duel_pilot), not one to keep at gun range
        if ((enemy.hp <= 0) || enemy.anchor) {
            continue;
        }
        const d = Math.max(1, distance(enemy, player));
        if (!nearest || (d < distance(nearest, player))) {
            nearest = enemy;
        }
        if (d < 520) {
            x += ((player.x - enemy.x)/d)*(520 - d)/520;
            y += ((player.y - enemy.y)/d)*(520 - d)/520;
        }
        if (d < 300) {
            crowd++;
        }
    }
    if (nearest) {
        const d = Math.max(1, distance(nearest, player));
        const far = (nearest.type === 'boss') ? 880 : 650;
        const close = (nearest.type === 'boss') ? 620 : 420;
        const band = (d < close) ? -1 : (d > far) ? 1 : 0;
        const side = (Math.floor(time/3) % 2) ? 1 : -1;
        x += ((nearest.x - player.x)/d)*band - ((nearest.y - player.y)/d)*side*0.7;
        y += ((nearest.y - player.y)/d)*band + ((nearest.x - player.x)/d)*side*0.7;
    }
    else {
        // on a Scroll lane (src/js/arcade_scroll.js) only what is in the view is in reach, and the place to wait is the
        // view's back half, not the station
        const lane = arcade_scroll_on();
        const pickup = pickups.filter(v => (v.life > 0) && !(lane && arcade_scroll_unseen(v))).sort((a, b) => distance(a, player) - distance(b, player))[0];
        const view = lane ? arcade_scroll_view() : null;
        const target = pickup || (lane ? {x: view.x - arcade_scroll.way.x*view.h*0.4, y: view.y - arcade_scroll.way.y*view.h*0.4} : station);
        x += (target.x - player.x)/Math.max(1, distance(target, player));
        y += (target.y - player.y)/Math.max(1, distance(target, player));
    }
    // a flagship's duel (src/js/boss_duels.js): with no raider within 500 m, or a plan to keep to (firm), thrust toward
    // the velocity it asks for, coast once there, and fire the pulse where it says
    const plan = boss_duel_pilot();
    if (plan && ((!nearest || (distance(nearest, player) > 500)) || plan.firm)) {
        x = plan.vx - player.vx;
        y = plan.vy - player.vy;
        const error = Math.hypot(x, y);
        x = (error < 30) ? 0 : x/error;
        y = (error < 30) ? 0 : y/error;
        if (plan.pulse && (player.energy >= 100)) {
            pulse();
        }
    }
    let incoming = 0;
    for (const shot of hostile) {
        const d = distance(shot, player);
        const closing = ((player.x - shot.x)*shot.vx + (player.y - shot.y)*shot.vy) > 0;
        if ((d < 320) && closing) {
            incoming++;
            const speed = Math.max(1, Math.hypot(shot.vx, shot.vy));
            x += (-shot.vy/speed)*1.5;
            y += (shot.vx/speed)*1.5;
        }
    }
    // a plan that keeps to the rim (the Eclipse Eye's edge) leans out against the pull itself
    for (const hole of (plan && plan.firm) ? [] : black_holes) {
        const d = Math.max(1, distance(hole, player));
        if (d < gravity_reach(hole)*0.9) {
            x += ((player.x - hole.x)/d)*3;
            y += ((player.y - hole.y)/d)*3;
        }
    }
    // out of an arc pylon's ring (Ion Reach, js/ion_pylons.js), where it strikes
    for (const v of pylons) {
        const d = Math.max(1, distance(v, player));
        if (d < pylon_reach + 80) {
            x += ((player.x - v.x)/d)*3;
            y += ((player.y - v.y)/d)*3;
        }
    }
    // off a magnetic spire (Obsidian, js/obsidian_spires.js): it is solid, and its field draws the ship in and bends
    // the guns' fire into it
    for (const v of spires) {
        const d = Math.max(1, distance(v, player));
        if (d < spire_reach) {
            x += ((player.x - v.x)/d)*2;
            y += ((player.y - v.y)/d)*2;
        }
    }
    const hurt = player.hp < hull_max()*0.5;
    const repair = hurt ? pickups.find(v => (v.life > 0) && (v.type === 'health') && (distance(v, player) < 900)) : null;
    if (repair) {
        x += ((repair.x - player.x)/Math.max(1, distance(repair, player)))*2;
        y += ((repair.y - player.y)/Math.max(1, distance(repair, player)))*2;
    }
    // off the world's edges; on a Scroll lane, off the view's
    const lane_edges = arcade_scroll_on();
    const margin = lane_edges ? 160 : 400;
    const box = lane_edges ? {x: camera.x, y: camera.y, w: W/zoom, h: H/zoom} : {x: 0, y: 0, w: world.w, h: world.h};
    x += (player.x < box.x + margin) ? 1 : (player.x > box.x + box.w - margin) ? -1 : 0;
    y += (player.y < box.y + margin) ? 1 : (player.y > box.y + box.h - margin) ? -1 : 0;
    if ((incoming >= 4) && supplies.emp) {
        use_supply('emp');
    }
    if (hurt && supplies.stasis && (stasis_time <= 0) && enemies.some(v => (v.type === 'boss') && (v.hp > 0))) {
        use_supply('stasis');
    }
    if ((player.energy >= 100) && (crowd >= 3)) {
        pulse();
    }
    const length = Math.hypot(x, y) || 1;
    const held = [];
    if (x/length > 0.38) {
        held.push('KeyD');
    }
    if (x/length < -0.38) {
        held.push('KeyA');
    }
    if (y/length > 0.38) {
        held.push('KeyS');
    }
    if (y/length < -0.38) {
        held.push('KeyW');
    }
    if ((player.hp < hull_max()*0.3) && nearest && (distance(nearest, player) < 420)) {
        held.push('ShiftLeft');
    }
    captain_pilot_keys_set(held);
}

function captain_arcade_dock()
{
    const d = distance(player, station);
    if (d < station_reach - 30) {
        captain_pilot_keys_set(['KeyB']);
        if (!depot_shield_up()) {
            captain_pilot.dock = false;
            captain_pilot_keys_set([]);
            arcade_interact();
        }
        return;
    }
    const x = (station.x - player.x)/d;
    const y = (station.y - player.y)/d;
    const held = [];
    if (x > 0.38) {
        held.push('KeyD');
    }
    if (x < -0.38) {
        held.push('KeyA');
    }
    if (y > 0.38) {
        held.push('KeyS');
    }
    if (y < -0.38) {
        held.push('KeyW');
    }
    captain_pilot_keys_set(held);
}

// The pilot holds keys like a player would; it lets go of the ones it no longer needs.
// In a ring race: still on the line during the count, then the keys toward the next ring's middle
function captain_race_pilot()
{
    const you = race_you();
    if ((race.phase !== 'racing') || !you || (you.next >= race.course.rings.length)) {
        captain_pilot_keys_set([]);
        return;
    }
    const ring = race.course.rings[you.next];
    const a = Math.atan2(ring.y - player.y, ring.x - player.x);
    const held = [];
    if (Math.cos(a) > 0.38) {
        held.push('KeyD');
    }
    if (Math.cos(a) < -0.38) {
        held.push('KeyA');
    }
    if (Math.sin(a) > 0.38) {
        held.push('KeyS');
    }
    if (Math.sin(a) < -0.38) {
        held.push('KeyW');
    }
    captain_pilot_keys_set(held);
}

function captain_pilot_keys_set(held)
{
    for (const code of captain_pilot.keys) {
        if (!held.includes(code)) {
            keys.delete(code);
        }
    }
    for (const code of held) {
        keys.add(code);
    }
    captain_pilot.keys = held;
}
