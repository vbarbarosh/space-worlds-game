// pattern: a shot of a flagship's ring, which stays slow enough to weave through
function enemy_fire(enemy, angle, speed = 210, pattern = false)
{
    // on an arcade lane a raider out of sight holds its fire (arcade_scroll.js)
    if (arcade_scroll_unseen(enemy)) {
        return;
    }
    // a Scroll raider fires only with you inside its range (arcade_base.js)
    if (enemy.fire_range && (distance(enemy, player) > enemy.fire_range)) {
        return;
    }
    world_audio_base_enemy_fire(enemy, angle, speed, pattern);
    if (!sound.ctx || (state !== 'playing') || (distance(enemy, player) > 900) || (sound.ctx.currentTime < (sound.enemy_next || 0))) {
        return;
    }
    sfx(`enemy_${enemy.weapon}`, 0.65, enemy, undefined, sound_size_pitch(enemy.r, 20));
    sound.enemy_next = sound.ctx.currentTime + 0.16;
}

function update_environment_audio()
{
    if (
        !sound.ctx ||
        (state !== 'playing') ||
        muted ||
        document.hidden ||
        (sound.ctx.currentTime < (sound.environment_next || 0)) ||
        (distance(player, station) < station_shelter)
    ) {
        return;
    }
    const z = world_zones.find(v => (distance(player, v) < v.r) && zone_state(v).active);
    if (z) {
        sfx(z.type);
        sound.environment_next = sound.ctx.currentTime + 2.5;
    }
}

function midi_frequency(note)
{
    return 440*Math.pow(2, (note - 69)/12);
}

function select_world_music()
{
    const id = campaign.world;
    const now = sound.ctx.currentTime;
    if ((sound.music_world === id) && sound.music_bus) {
        return;
    }
    music_bus_swap(now, 0.7);
    sound.music_world = id;
    sound.enemy_next = 0;
    sound.environment_next = 0;
    sound.next = now + 0.035;
    sound.step = 0;
}

// The music goes on a new bus from now: the old one fades out over `fade` (s) and is let go once silent, so the notes it
// already holds (a calm theme's chord rings 9 s) do not play on under the new music
function music_bus_swap(now, fade)
{
    if (sound.music_bus) {
        sound.music_bus.gain.cancelScheduledValues(now);
        sound.music_bus.gain.setTargetAtTime(0, now, fade);
        sound.retired_buses.push({bus: sound.music_bus, until: now + 9});
    }
    sound.music_bus = sound.ctx.createGain();
    sound.music_bus.gain.value = 0;
    sound.music_bus.connect(sound.music_trim);
    sound.music_bus.connect(sound.room);
    sound.music_level = null;
}

function schedule_music()
{
    if (!sound.ctx || (sound.ctx.state !== 'running')) {
        return;
    }
    const now = sound.ctx.currentTime;
    update_audio_scene();
    sound_moments_watch();
    sound_ambience_watch();
    select_world_music();
    sound.retired_buses = sound.retired_buses.filter(function (v) {
        if (now < v.until) {
            return true;
        }
        v.bus.disconnect();
        return false;
    });
    // no voices for music nobody hears: a hidden tab, all sound off, the music or the master at zero; heard again, it
    // picks up at the start of its chord and fades in
    const audible = !muted && (volume_settings.music > 0) && (volume_settings.master > 0);
    // the arcade and a flagship fight play the driving music (music_drive.js); the change lands on the next step, a
    // boss fight's with a hit
    const flight_level = music_drive_level();
    const own = ((state === 'playing') && arcade_task()?.music?.(flight_level)) || null;
    const drive = own?.level ?? flight_level;
    music_shares = own?.shares || {};
    const active = (settings_open || ['menu', 'playing', 'upgrade', 'transit', 'victory', 'finale', 'lane_clear'].includes(state)) && !document.hidden && audible;
    const level = active
        ? (state === 'menu')
            ? 0.42
            : (state === 'upgrade')
                ? 0.54
                : (state === 'transit')
                    ? 0.42
                    : (sound.combat && !drive)
                        ? 0.65
                        : 0.8
        : 0;
    if (sound.music_level !== level) {
        sound.music_bus.gain.setTargetAtTime(level, now, active ? 0.45 : 0.09);
        sound.music_level = level;
    }
    sound.music_trim.gain.setTargetAtTime(active ? volume_settings.music : 0, now, 0.09);
    if (active && !sound.was_active) {
        sound.step = Math.floor(sound.step/16)*16;
        sound.next = now + 0.035;
    }
    sound.was_active = active;
    if (!active) {
        sound.next = now + 0.04;
        return;
    }
    const p = own?.theme || world_audio[campaign.world];
    // the music changes at once: the old one's notes fade out on its own bus (the author heard both at a flagship's
    // arrival), the new one starts at its level
    if (sound.drive !== drive) {
        music_bus_swap(now, 0.08);
        sound.music_bus.gain.setValueAtTime(level, now);
        sound.music_level = level;
        sound.step = 0;
        sound.next = now + 0.03;
        if (drive === 2) {
            music_drive_hit(p, sound.next);
        }
        sound.drive = drive;
    }
    const eighth = 60/(drive ? music_drive_bpm(p, drive) : p.bpm)/2;
    if (sound.next < now - 0.2) {
        sound.next = now + 0.035;
    }
    // where time moves only as you do, the music waits at its step while time stands (arcade_tasks): the beat stops, what
    // sounds rings out, and it goes on as you go
    if ((state === 'playing') && arcade_task()?.hushed?.()) {
        sound.next = now + 0.05;
        return;
    }
    while (sound.next < now + 0.18) {
        if (drive) {
            music_drive_step(p, sound.step, sound.next, eighth, drive);
        }
        else {
            music_step(p, sound.step, sound.next, sound.combat && (state === 'playing'));
        }
        sound.next += eighth;
        sound.step++;
    }
}

// One eighth of the calm theme of world music `p`, step `step` of its cycle of 256, played at t on the world's
// instruments (music_voices.js): the pad holds each chord, the bass its root, the lead the tune
function music_step(p, step, t, combat = 0)
{
    const v = p.voices;
    const s = step % 256;
    const beat = 60/p.bpm;
    const chord = p.chords[Math.floor(s/16) % 4];
    const section = Math.floor(s/64);
    const lead = music_leads[v.lead];
    music_voices_level = v.calm.pad;
    if (s % 16 === 0) {
        for (let i = 0, end = chord.length; i < end; ++i) {
            const pan = ((i % 2) ? 1 : -1)*(0.3 + i*0.12);
            music_pads[v.pad]({f: midi_frequency(p.root + chord[i] + 12), t: t + i*0.045, d: beat*8 + 1.2, a: 0.022, pan, i, beat});
        }
    }
    music_voices_level = v.calm.bass;
    if (s % 8 === 0) {
        music_basses[v.bass]({f: midi_frequency(p.root + chord[0]), t, d: beat*3.8, a: 0.055});
    }
    // the tune's phrases have breathing room and change register every sixteen bars
    music_voices_level = v.calm.lead;
    let tune = false;
    if (s % 4 === 2) {
        const i = Math.floor(s/4) % p.motif.length;
        const degree = p.motif[(i + ((section === 3) ? 2 : 0)) % p.motif.length];
        if ((degree !== null) && ((section !== 1) || (i % 2 === 0))) {
            const note = p.root + 24 + p.scale[degree % p.scale.length] + (((section === 2) && (i === 4)) ? 12 : 0);
            const pan = (i % 2) ? 0.32 : -0.32;
            tune = true;
            lead({f: midi_frequency(note), t, d: beat*((p.rhythm === 5) ? 3.2 : 1.7), a: 0.039*p.air, pan, beat, tune: true});
            if ((p.rhythm === 5) || (p.rhythm === 1)) {
                lead({f: midi_frequency(note + 12), t: t + 0.08, d: beat*2.4, a: 0.008, pan: -pan, beat});
            }
        }
    }
    // a world of arpeggios: the chord's notes one by one on the eighths the tune leaves free
    if (v.arp && !tune) {
        const i = p.drive.arp[s % p.drive.arp.length] % chord.length;
        lead({f: midi_frequency(p.root + 24 + chord[i]), t, d: beat*0.5, a: 0.013, pan: (s % 2) ? 0.4 : -0.4, beat});
    }
    music_percussion(p, s, t, combat);
}

// The calm theme's drums: the world's figure (its `rhythm`), the kit's own over it, and a campaign fight's kick, snare
// and hats, all on the world's kit
function music_percussion(p, s, t, combat = 0)
{
    const kit = music_kits[p.voices.kit];
    const id = p.rhythm;
    if ((id === 5) && (s % 32 === 20)) {
        music_voices_level = p.voices.calm.lead;
        music_leads[p.voices.lead]({f: midi_frequency(p.root + 43), t, d: 60/p.bpm*3, a: 0.014, pan: -0.5, beat: 60/p.bpm});
    }
    music_voices_level = p.voices.calm.kit;
    if ([0, 1, 2, 3, 6].includes(id) && (s % 16 === 0)) {
        kit.low(t, 0.038);
    }
    if ([1, 2, 3, 6].includes(id) && (s % 8 === 6)) {
        kit.mid(t, (id === 3) ? 0.026 : 0.017, (s % 16 === 6) ? -0.25 : 0.25);
    }
    if ((id === 4) && (s % 32 === 0)) {
        kit.low(t, 0.05);
        kit.mid(t + 0.1, 0.012, 0.4);
    }
    if ((id === 7) && (s % 32 === 0)) {
        kit.low(t, 0.04);
    }
    if (kit.calm) {
        kit.calm(s, t);
    }
    if (combat) {
        music_voices_level = p.voices.calm.fight;
        if (s % 4 === 0) {
            kit.low(t, 0.065);
        }
        if (s % 8 === 4) {
            kit.mid(t, 0.038, 0.1);
        }
        if (s % 2 === 1) {
            kit.high(t, 0.013, (s % 4 === 1) ? -0.3 : 0.3);
        }
    }
}

// Every sound the game plays, by its name: its file of src/js/sfx/, how its recordings are played (sound_track.js)
const sfx_by_kind = {
    shot: sfx_shot,
    enemy_plasma: sfx_enemy_plasma,
    enemy_scatter: sfx_enemy_scatter,
    enemy_missile: sfx_enemy_missile,
    missile: sfx_missile,
    enemy_ion: sfx_enemy_ion,
    enemy_railgun: sfx_enemy_railgun,
    enemy_beam: sfx_enemy_beam,
    kill: sfx_kill,
    wreck: sfx_wreck,
    hit: sfx_hit,
    dash: sfx_dash,
    boost: sfx_boost,
    pulse: sfx_pulse,
    portal: sfx_portal,
    mine: sfx_mine,
    pickup: sfx_pickup,
    salvage: sfx_salvage,
    gravity: sfx_gravity,
    storm: sfx_storm,
    flare: sfx_flare,
    upgrade: sfx_upgrade,
    win: sfx_win,
    countdown: sfx_countdown,
    go: sfx_go,
    ring: sfx_ring,
    blast: sfx_blast,
    blast_big: sfx_blast_big,
    blast_huge: sfx_blast_huge,
    impact: sfx_impact,
    // your own guns, told from the raiders'; a hit the shield took, told from one on the hull
    gun_scatter: sfx_gun_scatter,
    gun_ion: sfx_gun_ion,
    gun_rail: sfx_gun_rail,
    gun_beam: sfx_gun_beam,
    shield_hit: sfx_shield_hit,
    // moments, most of them told by sound_moments.js
    ui_click: sfx_ui_click,
    pause: sfx_pause,
    dock: sfx_dock,
    undock: sfx_undock,
    card_open: sfx_card_open,
    shield_down: sfx_shield_down,
    shield_up: sfx_shield_up,
    hull_low: sfx_hull_low,
    life_lost: sfx_life_lost,
    wave_start: sfx_wave_start,
    crest: sfx_crest,
    wave_clear: sfx_wave_clear,
    graze: sfx_graze,
    turbo_ready: sfx_turbo_ready,
    streak_lost: sfx_streak_lost,
    life_gained: sfx_life_gained,
    cargo_loose: sfx_cargo_loose,
    overheat: sfx_overheat,
    guns_ready: sfx_guns_ready,
    combo: sfx_combo,
    event_convoy: sfx_event_convoy,
    event_ace: sfx_event_ace,
    event_jammer: sfx_event_jammer,
    event_danger: sfx_event_danger,
    geiger: sfx_geiger,
    pulse_ready: sfx_pulse_ready,
    launch: sfx_launch,
    victory: sfx_victory,
    // Nova Forge's way out of its star (arcade_escape.js)
    star_burst: sfx_star_burst,
    star_flash: sfx_star_flash,
    star_tongue: sfx_star_tongue,
    door_open: sfx_door_open,
    door_shut: sfx_door_shut,
    door_burst: sfx_door_burst,
    relay_lit: sfx_relay_lit,
    crew_aboard: sfx_crew_aboard,
    // Ion Reach's live wire (arcade_circuit.js)
    wire_tie: sfx_wire_tie,
    wire_snap: sfx_wire_snap,
    loop_close: sfx_loop_close,
    web_burst: sfx_web_burst,
    storm_gather: sfx_storm_gather,
    cutter_dash: sfx_cutter_dash,
    wheel_winds: sfx_wheel_winds,
    // Haven's great train (arcade_train.js)
    train_rails: sfx_train_rails,
    train_horn: sfx_train_horn,
    train_gate: sfx_train_gate,
    train_couple: sfx_train_couple,
    train_cut: sfx_train_cut,
    train_brakes: sfx_train_brakes,
    train_bell: sfx_train_bell,
    train_crash: sfx_train_crash,
    train_blow: sfx_train_blow,
    train_note: sfx_train_note,
    train_tug: sfx_train_tug,
    train_switch: sfx_train_switch,
    // Verdant's swarm (arcade_swarm.js)
    swarm_hatch: sfx_swarm_hatch,
    swarm_screech: sfx_swarm_screech,
    swarm_dive: sfx_swarm_dive,
    swarm_step: sfx_swarm_step,
    swarm_light: sfx_swarm_light,
    swarm_pop: sfx_swarm_pop,
    swarm_note: sfx_swarm_note,
    swarm_boom: sfx_swarm_boom,
    swarm_bloom: sfx_swarm_bloom,
    swarm_sting: sfx_swarm_sting,
    swarm_hive: sfx_swarm_hive,
    swarm_thorns: sfx_swarm_thorns,
    swarm_feed: sfx_swarm_feed,
    swarm_wing: sfx_swarm_wing,
    // Dustfall's worm (arcade_worm.js)
    worm_roar: sfx_worm_roar,
    worm_lunge: sfx_worm_lunge,
    worm_sink: sfx_worm_sink,
    worm_rise: sfx_worm_rise,
    worm_snap: sfx_worm_snap,
    worm_gulp: sfx_worm_gulp,
    worm_note: sfx_worm_note,
    worm_spit: sfx_worm_spit,
    worm_scrape: sfx_worm_scrape,
    worm_harpoon_shot: sfx_worm_harpoon_shot,
    worm_harpoon: sfx_worm_harpoon,
    worm_fuel: sfx_worm_fuel,
    worm_track: sfx_worm_track,
    worm_whole: sfx_worm_whole,
    worm_comes: sfx_worm_comes,
    worm_ride: sfx_worm_ride,
    worm_leap: sfx_worm_leap,
    ball_stamp: sfx_ball_stamp,
    ball_aim: sfx_ball_aim,
    ball_volley: sfx_ball_volley,
    ball_hit: sfx_ball_hit,
    ball_lands: sfx_ball_lands,
    ball_powder: sfx_ball_powder,
    ball_note: sfx_ball_note,
    ball_siren: sfx_ball_siren,
    ball_horn: sfx_ball_horn,
    ball_rises: sfx_ball_rises,
    ball_stone: sfx_ball_stone,
    ball_crash: sfx_ball_crash,
    ball_eye: sfx_ball_eye,
    ball_clash: sfx_ball_clash,
    ball_plate: sfx_ball_plate,
    ball_giant_falls: sfx_ball_giant_falls,
    ball_step: sfx_ball_step,
    ball_chain: sfx_ball_chain,
    ball_wind: sfx_ball_wind,
    ball_throw: sfx_ball_throw,
    ball_call: sfx_ball_call,
    ball_clunk: sfx_ball_clunk,
    ball_shove: sfx_ball_shove,
    ball_ting: sfx_ball_ting,
    ball_wall: sfx_ball_wall,
    ball_storm: sfx_ball_storm,
    ball_heap: sfx_ball_heap,
    ball_riders: sfx_ball_riders,
    frost_tick: sfx_frost_tick,
    frost_stop: sfx_frost_stop,
    frost_go: sfx_frost_go,
    frost_aim: sfx_frost_aim,
    frost_shot: sfx_frost_shot,
    frost_break: sfx_frost_break,
    frost_note: sfx_frost_note,
    frost_burst: sfx_frost_burst,
    frost_rise: sfx_frost_rise,
    frost_hour: sfx_frost_hour,
    frost_chip: sfx_frost_chip,
    frost_falls: sfx_frost_falls,
    frost_clock_ends: sfx_frost_clock_ends,
    frost_cut: sfx_frost_cut,
    frost_back: sfx_frost_back,
    frost_bite: sfx_frost_bite,
    frost_mirror: sfx_frost_mirror,
    frost_mirror_breaks: sfx_frost_mirror_breaks,
    frost_crystal_rises: sfx_frost_crystal_rises,
    frost_wreath: sfx_frost_wreath,
    frost_crystal_hit: sfx_frost_crystal_hit,
    frost_army: sfx_frost_army,
    frost_frozen: sfx_frost_frozen,
    frost_on: sfx_frost_on,
    frost_avalanche: sfx_frost_avalanche,
    frost_ends: sfx_frost_ends,
    frost_hand_hit: sfx_frost_hand_hit,
    sun_flare: sfx_sun_flare,
    sun_eyes: sfx_sun_eyes,
    sun_growl: sfx_sun_growl,
    sun_leap: sfx_sun_leap,
    sun_bite: sfx_sun_bite,
    sun_burn: sfx_sun_burn,
    sun_note: sfx_sun_note,
    sun_ember: sfx_sun_ember,
    sun_piece: sfx_sun_piece,
    sun_lamp_out: sfx_sun_lamp_out,
    sun_seen: sfx_sun_seen,
    sun_rail_loads: sfx_sun_rail_loads,
    sun_rail: sfx_sun_rail,
    sun_shroud: sfx_sun_shroud,
    sun_shroud_falls: sfx_sun_shroud_falls,
    sun_crowd: sfx_sun_crowd,
    sun_column: sfx_sun_column,
    sun_glass: sfx_sun_glass,
    sun_night_calls: sfx_sun_night_calls,
    sun_night_bursts: sfx_sun_night_bursts,
    sun_eye_rises: sfx_sun_eye_rises,
    sun_hurt: sfx_sun_hurt,
    sun_eclipse: sfx_sun_eclipse,
    sun_heart: sfx_sun_heart,
    sun_risen: sfx_sun_risen,
    sun_ends: sfx_sun_ends,
    sun_dawn: sfx_sun_dawn,
};
// The sound that plays for `kind`: a gun with none of its own fires with the raiders'
function sfx_kind(kind)
{
    if (kind === 'enemy_rail') {
        return 'enemy_railgun';
    }
    return (kind.startsWith('gun_') && !sfx_by_kind[kind]) ? sfx_kind(`enemy_${kind.slice(4)}`) : kind;
}

// Sound `kind`, from `position` when it has one, at `when` (now unless given); pitch: how a bigger or a smaller thing of
// its kind is told apart
function sfx(kind, volume = 1, position = null, when, pitch = 1)
{
    kind = sfx_kind(kind);
    const effect = sfx_by_kind[kind];
    if (!sound.ctx || muted || document.hidden || !effect) {
        return;
    }
    let t = (when === undefined) ? sound.ctx.currentTime : when;
    const free = sound.cues[kind] || 0;
    if (t < free) {
        // within its cooldown a sound is dropped; a blast waits its turn instead (`queue` of them at most), so a chain
        // is heard blast by blast
        if (!effect.queue || (free - t > effect.queue*effect.limit)) {
            return;
        }
        t = free;
    }
    sound.cues[kind] = t + effect.limit;
    let pan = 0;
    let far = 0;
    if (position && player) {
        const dx = position.x - player.x;
        pan = clamp(dx/750, -0.85, 0.85);
        far = clamp(distance(player, position)/1500, 0, 1);
        volume *= clamp(1 - far, 0.12, 1);
    }
    // `play`: a sound of the dev page's sound maker plays its own way (dev/sound_maker.js)
    const play = effect.play || sound_track_play;
    play(kind, effect, {t, volume: clamp(volume, 0, 1.5), pan, far, pitch});
}

function expedition_base_update_hud()
{
    physics_audio_base_update_hud();
    if (!player) {
        return;
    }
    const v = nearest_gravity();
    const warning = document.getElementById('gravity_warning');
    warning.classList.toggle('hidden', !v);
    if (v) {
        hud_text(warning, `${(v.d < v.h.radius) ? 'STRONG GRAVITY' : 'OUTER GRAVITY FIELD'} · ${Math.ceil(v.pull)} m/s PULL · ${arcade_gravity_advice()}`);
    }
}
