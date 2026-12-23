const upgrade_options = [
    {
        key: 'magnet',
        icon: '⌁',
        title: 'Artifact magnet',
        description: 'Always active. +110 px attraction range and stronger pull per level. Seven levels: 155 → 815 px.',
        cap: 7,
        cost: 32,
        group: 'utility',
        shelf: 'helpers',
        line: 'Pulls in salvage from further away.',
        tags: 'magnet pickup collect loot range магнит',
        part: 'magnet',
    },
    {key: 'drone', icon: '✧', title: 'Orbit drones', description: 'Add an orbiting companion that targets nearby enemies.', cap: 3, cost: 65, group: 'weapon', shelf: 'helpers', line: 'A drone circles you and shoots.', tags: 'drone companion pet helper orbit дрон', part: 'drone'},
    {
        key: 'shield',
        icon: '⬡',
        title: 'Shield capacitor',
        description: 'Add 25 shield. The generator refills it 2 s after a hit.',
        cap: 3,
        cost: 44,
        // where each level opens (src/js/tech.js): a step ahead of the share of the worlds, as the gates' defence asks for
        // two levels to Ion Reach (from Verdant) and three to Cryosphere and Nova Forge (from Obsidian)
        opens: [0, 1, 4],
        group: 'defense',
        shelf: 'defence',
        line: 'A shield bubble soaks up hits.',
        tags: 'shield bubble protect barrier щит',
        part: 'shield',
    },
    {
        key: 'nanites',
        icon: '✚',
        title: 'Repair nanites',
        description: 'Regenerate 0.35 hull / second per level after 5 safe seconds.',
        cap: 3,
        cost: 60,
        group: 'defense',
        shelf: 'defence',
        line: 'The hull slowly repairs itself.',
        tags: 'repair heal regen hull ремонт лечение',
    },
    {
        key: 'homing',
        icon: '⤴',
        title: 'Guided plasma',
        description: 'Your bolts curve toward targets. More levels improve tracking.',
        cap: 2,
        cost: 55,
        group: 'weapon',
        shelf: 'shots',
        line: 'Your shots curve toward the nearest enemy.',
        tags: 'homing aim auto-aim seek guided tracking наведение самонаведение прицел',
    },
    {
        key: 'reactor',
        icon: 'ϟ',
        title: 'Generator',
        description: 'Each level: +5 energy a second, so the shield, turbo and pulse refill faster.',
        cap: 3,
        cost: 42,
        group: 'utility',
        shelf: 'shots',
        line: 'Pulse recharges faster.',
        tags: 'pulse recharge energy reactor энергия',
        part: 'reactor',
    },
    {key: 'salvager', icon: '◆', title: 'Relic processor', description: 'Artifacts yield 25% more salvage per level.', cap: 3, cost: 35, group: 'utility', shelf: 'helpers', line: 'More salvage from every wreck.', tags: 'salvage money loot coins income деньги'},
    {
        key: 'dash',
        icon: '»',
        title: 'Turbo drive',
        description:
            '+20% turbo thrust and −0.9s full reservoir recharge per level. Hold Shift for thrust; release to stop. Faster reservoir recharge per level.',
        cap: 3,
        cost: 70,
        group: 'utility',
        shelf: 'flight',
        line: 'Stronger turbo (Shift).',
        tags: 'turbo boost speed engine ускорение турбо',
        part: 'booster',
    },
    {
        key: 'turbo_tank',
        icon: '▰',
        title: 'Booster reservoir',
        description: '+3 seconds of continuous turbo flight per level. Recharges from the remaining level when thrust stops; docking refills it.',
        cap: 4,
        cost: 65,
        group: 'utility',
        shelf: 'flight',
        line: 'Turbo lasts longer.',
        tags: 'turbo fuel duration boost топливо',
    },
    {
        key: 'radshield',
        icon: '☢',
        title: 'Radiation lining',
        description: '+20 percentage points of radiation protection per level, up to 98% with hull protection. Ordinary shields do not block radiation.',
        cap: 4,
        cost: 90,
        group: 'defense',
        shelf: 'defence',
        line: 'No damage in radiation zones.',
        tags: 'radiation zone filter hazard радиация',
    },
    {
        key: 'stabilizer',
        icon: '⊞',
        title: 'Vector stabilizers',
        description: '+30% steering response and +40% braking per level. Counter currents and frozen inertia.',
        cap: 3,
        cost: 60,
        group: 'utility',
        shelf: 'flight',
        line: 'Tighter turns, less drift.',
        tags: 'turn drift handling control управление занос',
    },
    {
        key: 'evasive',
        icon: '⤳',
        title: 'Evasive thrusters',
        description: 'Looks ahead along your course and steers you round asteroids, debris and ships before you hit them. Each level sees farther (250, 400, 550 m) and turns harder.',
        cap: 3,
        cost: 70,
        group: 'utility',
        shelf: 'flight',
        line: 'Steers you round rocks and ships before you hit them.',
        tags: 'dodge evade strafe side уклонение',
        part: 'rcs',
    },
    {
        key: 'radar',
        icon: '◎',
        title: 'Radar',
        description: 'Every weapon reaches 20% farther a level, and it finds raiders 2.5, 4 or 6 km away. One off the window gets a bright marker on its edge with the distance, the nearest a line from your ship; missiles coming at you are marked too. Guns fire farther, drones take raiders farther off, and Seeker missiles burn longer, lock from farther, hold the lock and turn harder.',
        cap: 3,
        cost: 40,
        group: 'utility',
        shelf: 'helpers',
        line: 'Shows raiders far off, and every weapon reaches 20% farther a level.',
        tags: 'radar scanner sensor detect warning enemies радар сканер',
    },
    {
        key: 'cooling',
        icon: '❄',
        title: 'Reactor cooling',
        description: '+5 heat cooling per second per level; reduces turbo heat and improves cold-world shield recharge.',
        cap: 3,
        cost: 75,
        group: 'defense',
        shelf: 'shots',
        line: 'Fire longer before the gun overheats.',
        tags: 'heat overheat cooling radiator перегрев',
        part: 'radiator',
    },
    {key: 'spread', icon: '⋔', title: 'Prism cannon', description: 'More per shot, each level: two more bolts or pellets, a missile more in a salvo, a lance more to the beam, a railgun slug that goes through one more raider.', cap: 2, cost: 75, group: 'weapon', shelf: 'shots', line: 'Every gun fires more with each shot.', tags: 'beam laser crystal extra gun луч', part: 'prism'},
    {key: 'damage', icon: '↗', title: 'Hotter plasma', description: '+36% of your gun\'s damage on every shot, each level. Break heavy hulls faster.', cap: 5, cost: 38, group: 'weapon', shelf: 'shots', line: 'Every shot hits harder.', tags: 'damage dmg power hot урон'},
    {key: 'rate', icon: '≋', title: 'Rapid resonance', description: '15% faster firing per level. Keep the pressure on.', cap: 3, cost: 45, group: 'weapon', shelf: 'shots', line: 'Your gun fires faster.', tags: 'fire rate speed faster скорострельность'},
    {key: 'speed', icon: '➤', title: 'Slipstream', description: '15% more movement speed per level.', cap: 3, cost: 30, group: 'utility', shelf: 'flight', line: 'Faster cruising speed.', tags: 'speed fast cruise скорость'},
    {
        key: 'armor',
        icon: '◇',
        title: 'Phase armor',
        description: '12% less incoming damage per level.',
        cap: 3,
        cost: 46,
        // as the Shield capacitor's, for the gates' defence
        opens: [0, 1, 4],
        group: 'defense',
        shelf: 'defence',
        line: 'Hull plates: every hit does less damage.',
        tags: 'armor armour plates hull tank defence броня',
        part: 'plate',
    },
    {
        key: 'seeker',
        icon: '⌖',
        title: 'Seeker head',
        description: 'Seeker launcher: missiles turn 3.5 → 5.6 rad/s and lock from 900 → 1350 m, farther with the radar.',
        cap: 3,
        cost: 55,
        group: 'weapon',
        shelf: 'shots',
        needs: 'missile',
        line: 'Seeker launcher: missiles turn harder and lock from farther.',
        tags: 'missile rocket seeker lock turn homing ракета наведение',
    },
    {
        key: 'motor',
        icon: '⇶',
        title: 'Rocket motor',
        description: 'Seeker launcher: top speed 760 → 1180, a longer burn and a hotter exhaust each level. Faster missiles turn wider.',
        cap: 3,
        cost: 50,
        group: 'weapon',
        shelf: 'shots',
        needs: 'missile',
        line: 'Seeker launcher: faster missiles with a new exhaust; they turn wider.',
        tags: 'missile rocket motor engine exhaust ракета двигатель',
    },
    {
        key: 'warhead',
        icon: '✹',
        title: 'Shaped warhead',
        description: 'Seeker launcher: blast 100 → 175 m; raiders in it take 60% → 90% of the hit.',
        cap: 3,
        cost: 60,
        group: 'weapon',
        shelf: 'shots',
        needs: 'missile',
        line: 'Seeker launcher: missiles blast wider and harder.',
        tags: 'missile rocket warhead blast splash ракета взрыв',
    },
    {
        key: 'pulse',
        icon: '◎',
        title: 'Pulse amplifier',
        description: 'Expand your pulse and its damage.',
        cap: 3,
        cost: 42,
        group: 'weapon',
        shelf: 'shots',
        line: 'Your pulse (Space) blasts wider.',
        tags: 'pulse space blast area aoe импульс',
    },
];
const supply_options = [
    {key: 'medkit', icon: '✚', title: 'Repair kit', description: 'Q / restore 40 hull. Use only when damaged.', cost: 20, cap: 8, group: 'defense', shelf: 'defence'},
    {key: 'emp', icon: '⊛', title: 'EMP charge', description: 'E / a wave that clears enemy bullets and blasts enemies within 650 m.', cost: 26, cap: 8, group: 'weapon', shelf: 'shots'},
    {key: 'stasis', icon: '◷', title: 'Stasis cell', description: 'F / slow enemies and their bullets for 8 seconds.', cost: 24, cap: 8, group: 'utility', shelf: 'helpers'},
];
// The shelves the depots sort modules on (each option's shelf), with what is on each
const module_shelves = [
    {value: 'shots', label: 'Shots', note: 'damage, fire rate, aiming'},
    {value: 'defence', label: 'Defence', note: 'take less damage'},
    {value: 'flight', label: 'Flight', note: 'speed, turbo, dodging'},
    {value: 'helpers', label: 'Helpers', note: 'salvage and companions'},
];

// A module's icon (sprites/modules, named after its title) as an image URL; its glyph on a tile until it is drawn
function module_icon(option)
{
    const text = sprite_svgs.modules?.[option.title.toLowerCase().replace(/\s+/g, '-')];
    return menu_sprite_url(text || `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="6" y="6" width="52" height="52" rx="12" fill="#1b2633" stroke="#070b14" stroke-width="4"/><text x="32" y="45" text-anchor="middle" font-family="sans-serif" font-size="34" fill="#ff9a68">${option.icon}</text></svg>`);
}

// A module for a gun you do not own (the Seeker launcher's three) waits until you buy the gun
function module_needs_gun(option)
{
    return !!option.needs && !ensure_career().weapons.includes(option.needs);
}

// (a card may have a world without repairs: arcade_cards.js)
function drop_pickup(x, y, type, value = 0)
{
    if (!arcade_card_k.kits && pickup_mends(type)) {
        return;
    }
    pickups.push({x: clamp(x, 25, world.w - 25), y: clamp(y, 25, world.h - 25), type, value, life: (type === 'artifact') ? 36 : 28, phase: rand(0, 6.28)});
}

// A pickup that mends the hull: at once, or from the hold
function pickup_mends(type)
{
    return (type === 'health') || (type === 'medkit');
}

function collect_pickup(v, quiet = false)
{
    explode_collect(pickup_color(v));
    if (v.type === 'cargo') {
        cargo_collect(v, quiet);
    }
    else if (v.type === 'artifact') {
        const amount = Math.ceil(v.value*(1 + upgrades.salvager*0.25));
        salvage += amount;
        play_log_earn('pickups', amount);
        artifacts_count++;
        score += 25;
        if (!quiet) {
            label(v.x, v.y, `◆ +${amount}`, gold);
        }
    }
    else if (v.type === 'health') {
        player.hp = Math.min(hull_max(), player.hp + 18);
        if (!quiet) {
            label(v.x, v.y, '+18 HULL');
        }
    }
    else if (v.type === 'energy') {
        // an energy cell pours into the generator's supply (generator.js)
        generator_pour(generator_cell);
        if (!quiet) {
            label(v.x, v.y, '+ENERGY', pink);
        }
    }
    else if (supplies[v.type] !== undefined) {
        supplies[v.type] = Math.min(supply_cap(v.type), supplies[v.type] + 1);
        if (!quiet) {
            label(v.x, v.y, `+${v.type.toUpperCase()}`, blue);
        }
    }
    v.life = 0;
    if (!quiet) {
        // scrap comes in by the dozen, a supply seldom: each has its own sound
        sfx((v.type === 'artifact') ? 'salvage' : 'pickup');
    }
}

// A module level bought or given: installed at once; in the arcade owned, and installed if the reactor has the power
// for it (src/js/arcade_power.js)
function grant_upgrade(v)
{
    if (arcade.active) {
        arcade_module_own(v.key);
    }
    else {
        upgrades[v.key]++;
    }
    if (v.key === 'shield') {
        player.shield = shield_max();
    }
    if (v.key === 'turbo_tank') {
        player.turbo_fuel = turbo_duration();
    }
    sfx('upgrade');
    update_hud();
}

// The next level's price, by the levels owned (in the arcade, installed or not)
function module_cost(v)
{
    return Math.round(v.cost*(1 + module_owned(v.key)*0.48));
}

function render_draft()
{
    el.choices.replaceChildren();
    if (dock_free_chosen) {
        const note = document.createElement('p');
        note.className = 'fine';
        note.textContent = 'Free module already installed at this checkpoint.';
        el.choices.append(note);
        return;
    }
    const options = dock_free_keys.map(v => upgrade_options.find(vv => vv.key === v)).filter(Boolean);
    for (const option of options) {
        const b = document.createElement('button');
        b.className = 'choice';
        b.disabled = dock_free_chosen;
        b.innerHTML =
            `<span class="icon">${option.icon}</span><b>${option.title} <small>Lv ${upgrades[option.key] + 1}</small></b><span>${option.description}</span>`;
        b.addEventListener('click', function () {
            if ((state !== 'upgrade') || dock_free_chosen) {
                return;
            }
            grant_upgrade(option);
            dock_free_chosen = true;
            b.classList.add('selected');
            for (const c of Array.from(el.choices.children)) {
                c.disabled = true;
            }
            dock_message = `${option.title} installed. Spend salvage or launch when ready.`;
            render_shop();
            save_checkpoint('dock');
        });
        el.choices.append(b);
    }
}

// Buys one level of a module or one supply for salvage at the station's depot; false when it cannot
function shop_buy(v)
{
    const is_supply = supplies[v.key] !== undefined;
    const level = is_supply ? supplies[v.key] : upgrades[v.key];
    const price = is_supply ? v.cost : module_cost(v);
    if ((state !== 'upgrade') || !dock_free_chosen || (salvage < price) || (level >= v.cap) || module_needs_gun(v) || (!is_supply && (module_next_locked(v) !== null))) {
        return false;
    }
    salvage -= price;
    play_log_spend(is_supply ? 'supply' : 'module', v.key, price);
    if (is_supply) {
        supplies[v.key]++;
        sfx('pickup');
    }
    else {
        grant_upgrade(v);
    }
    dock_message = `${v.title}${is_supply ? ' added to cargo.' : ' installed.'}`;
    render_shop();
    save_checkpoint('dock');
    update_hud();
    return true;
}

function base_render_shop()
{
    el.shop_wallet.textContent = ui_number(salvage);
    el.shop_grid.replaceChildren();
    // What the guide says the next world needs stands out
    const wanted = new Set((guide_context().purchases || []).map(v => v.key));
    for (const v of upgrade_options.concat(supply_options).filter(vv => (shop_filter === 'all') || (vv.shelf === shop_filter))) {
        const is_supply = supplies[v.key] !== undefined;
        const level = is_supply ? supplies[v.key] : upgrades[v.key];
        const price = is_supply ? v.cost : module_cost(v);
        const capped = level >= v.cap;
        const card = document.createElement('div');
        card.className = wanted.has(v.key) ? 'shop-item wanted' : 'shop-item';
        card.dataset.key = v.key;
        // the kit card (ui_shop_item) shows the module's icon, and says when you will see it on the ship
        card.dataset.icon = is_supply ? '' : module_icon(v);
        card.dataset.part = v.part ? '1' : '';
        card.innerHTML =
            `<b>${v.icon} &nbsp;${v.title}</b><span class="item-level">${is_supply ? `IN CARGO ${level} / ${v.cap}` : `LEVEL ${level} / ${v.cap}`}</span><p>${v.description}</p>`;
        const b = document.createElement('button');
        const needs = module_needs_gun(v);
        // a level a later world opens says where (ui_shop_item makes it the kit's lock badge)
        const closed = is_supply ? null : module_next_locked(v);
        b.disabled = !dock_free_chosen || capped || (salvage < price) || needs || (closed !== null);
        b.textContent = capped ? 'FULLY STOCKED' : needs ? `NEEDS ${weapon_by_id(v.needs).name}` : (closed !== null) ? tech_lock_text(closed) : `${is_supply ? 'BUY' : 'INSTALL'} · ◆ ${price}`;
        if (closed !== null) {
            b.dataset.opens = tech_world_name(closed);
        }
        b.addEventListener('click', () => shop_buy(v));
        card.append(b);
        el.shop_grid.append(card);
    }
    el.dock_status.textContent = dock_message;
    el.next_sector.disabled = !dock_free_chosen;
    el.next_sector.innerHTML = `<span>Launch sector ${String(wave + 1).padStart(2, '0')}</span>`;
    update_hud();
}

function choose_upgrade(restored = false)
{
    state = 'upgrade';
    stop_turbo();
    touch_boost_hold = false;
    keys.clear();
    joystick.active = false;
    mouse_drive_suspend();
    hostile = [];
    bullets = [];
    hazards = [];
    combo_timer = 0;
    combo = 1;
    streak.count = 0;
    set_hidden(el.bossbar, true);
    toasts_clear();
    if (!restored) {
        for (const v of pickups.filter(vv => (vv.life > 0) && !vv.cache)) {
            collect_pickup(v, true);
        }
        pickups = [];
        player.hp = Math.min(hull_max(), player.hp + 30);
        player.shield = shield_max();
        const reward = 30 + wave*5;
        salvage += reward;
        dock_free_chosen = false;
        dock_message = `Choose your free module above. Sector bonus: ◆ ${reward}.`;
        const options = upgrade_options.filter(v => (upgrades[v.key] < v.cap) && !module_needs_gun(v) && (module_next_locked(v) === null));
        for (let i = options.length - 1; i > 0; --i) {
            const j = Math.floor(Math.random()*(i + 1));
            [options[i], options[j]] = [options[j], options[i]];
        }
        if ((wave === 1) && (upgrades.magnet < 3)) {
            const index = options.findIndex(v => v.key === 'magnet');
            if (index >= 0) {
                [options[0], options[index]] = [options[index], options[0]];
            }
        }
        dock_free_keys = options.slice(0, 3).map(v => v.key);
        if (!dock_free_keys.length) {
            dock_free_chosen = true;
            salvage += 50;
            dock_message = 'All modules installed. Bonus salvage: ◆ 50.';
        }
    }
    shop_filter = 'all';
    for (const v of document.querySelectorAll('[data-filter]')) {
        v.classList.toggle('is-active', v.dataset.filter === 'all');
    }
    el.dock_summary.textContent =
        `Sector ${String(wave).padStart(2, '0')} cleared · +30 hull · ${format_time(run_time)} elapsed. Select one free module, then shop.`;
    render_draft();
    render_shop();
    set_hidden(el.upgrade_overlay, false);
    save_checkpoint('dock');
    sfx('upgrade');
    if (el.choices.firstElementChild && !dock_free_chosen) {
        el.choices.firstElementChild.focus();
    }
    else {
        el.next_sector.focus();
    }
}
el.next_sector.addEventListener('click', undock);
for (const v of document.querySelectorAll('[data-filter]')) {
    v.addEventListener('click', function () {
        shop_filter = v.dataset.filter;
        for (const b of document.querySelectorAll('[data-filter]')) {
            b.classList.toggle('is-active', b === v);
        }
        render_shop();
    });
}
// How many of a supply you can carry: its cap, and in the arcade 3 EMPs (the author's play log, 2026-11-01: 8 carried
// and one fired every 10 s; the EMP is a rescue, not a habit)
function supply_cap(key)
{
    return (arcade.active && (key === 'emp')) ? 3 : supply_options.find(v => v.key === key).cap;
}

function use_supply(key)
{
    if ((state !== 'playing') || !supplies[key]) {
        return;
    }
    if (key === 'medkit') {
        if (player.hp >= hull_max()) {
            return;
        }
        supplies.medkit--;
        player.hp = Math.min(hull_max(), player.hp + 40);
        burst(player.x, player.y, cyan, 25, 140);
        label(player.x, player.y - 25, '+40 HULL');
        sfx('pickup');
    }
    if (key === 'emp') {
        supplies.emp--;
        // nothing is hit here: the ring travels and hits each raider and shot as its front reaches it (src/js/pulse.js)
        emp_fire(player.x, player.y);
        player.invincible = Math.max(player.invincible, 0.6);
        sfx('pulse');
    }
    if (key === 'stasis') {
        if (stasis_time > 0) {
            return;
        }
        supplies.stasis--;
        stasis_time = 8;
        stasis_fire(player.x, player.y);
        sfx('dash');
        show_toast('TIME DILATED', 'STASIS FIELD / 8 SECONDS', 1.8);
    }
    play_log_supply(key);
    update_hud();
}
