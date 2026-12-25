// What a flagship's hull shows of its fight (js/bosses.js). The parts of its drawing move with its attacks: the drawing
// says what each part does (docs/designer/hulls.md), here is how far the flagship is in each state of its fight, its
// pose. And at each point its aimed shots leave from stands the gun that fires them (js/turrets.js): it turns to its
// aim, its lights fill as the attack winds up, its barrels kick, and the shot is seen from their end on. All of it is
// only seen: when an attack comes, where its shots start and what they hit stay as boss_designs has them.
// An attack is a state by its name without the ending (`saw` is `saw_twice` too): it goes from 0 to 1 as the attack
// winds up, stays while it runs, and goes back after it. `open` is a hull that stands exposed, `half` a flagship in
// its second half; the rest are a flight's (js/hull_pose.js), a charge flown as a turbo.

// How fast an attack's state goes back once it is over, in parts of what is left a second; the same for the hull as it
// opens and shuts, which begins to shut so many seconds before it can be hurt less again; and for the second half
const boss_look_back = 5;
const boss_look_open = {in: 10, out: 9, early: 0.3};
const boss_look_half = 2;
// A state's shake (`sawBeat` in a pose, data-saw-beat in a drawing), for parts that saw or rattle, times a second
const boss_look_beat = 6;
// What is alive breathes all the time (`breath`, 0 to 1 and back), so many times a second
const boss_look_breath = 0.4;
// How fast what turns with its beams (`wheel` in a pose) gets in line with them, and back (boss_look_turn)
const boss_look_turn_rate = 7;
// A flagship's gun across, in radii of its hull, unless its design has a `gun_box`, and the one in its middle; how fast
// one turns to its aim, in radians a second, how long it points along its shot before it turns on, in seconds, and how
// fast its lights go out after an attack
const boss_gun_box = 1;
const boss_gun_own_box = 0.85;
const boss_gun_turn = 7;
const boss_gun_hold = 0.1;
const boss_gun_dark = 3;

function boss_look_new(enemy, design)
{
    // the one picture its wreck is cut from (hull_break_whole): it is drawn in its parts, so nothing else asks for it
    const art = enemy_sprite(enemy);
    sprite_ready(art.name, enemy.color || pink, art.length);
    return {pose: {...hull_pose_new(), open: 0, half: 0, wheel: 0, breath: 0}, turn: 0, states: [], guns: boss_guns_new(enemy, design)};
}

// A frame of it, after the frame of the fight (boss_update)
function boss_look_update(v, s, dt)
{
    const {look, attack} = s;
    const {pose} = look;
    const wound = attack ? boss_attack_wound(attack) : 0;
    boss_look_attack(look, attack ? attack.name.split('_')[0] : null, wound, dt);
    boss_look_opens(pose, s.exposed > boss_look_open.early, dt);
    pose.half += (((s.phase === 2) ? 1 : 0) - pose.half)*(1 - Math.exp(-dt*boss_look_half));
    pose.breath = 0.5 - 0.5*Math.cos(clock*boss_look_breath*Math.PI*2);
    pose.pods = s.pods.length ? 1 : pose.pods || 0;
    look.turn += (boss_look_turn(v, s) - look.turn)*(1 - Math.exp(-dt*boss_look_turn_rate));
    pose.wheel = s.spin + look.turn;
    const rams = (s.mv.lunge > 0) || (attack?.phase === 'run');
    const thrust = rams ? 1 : clamp(Math.hypot(s.mv.vx, s.mv.vy)/200, 0.3, 1);
    hull_pose_follow(pose, {angle: v.angle, turbo: rams ? 1 : 0, brake: 0, thrust}, dt);
    for (const gun of look.guns) {
        const uses = !!attack?.p.emitters?.some(vv => gun.emitters.includes(vv));
        if (gun.own) {
            gun.loaded = turret_state_loaded(gun.state, s.gun_cd, time);
        }
        else {
            gun.loaded = uses ? Math.max(wound, gun.loaded) : Math.max(0, gun.loaded - boss_gun_dark*dt);
        }
        gun.hold = Math.max(0, gun.hold - dt);
        if (!gun.hold) {
            gun.a = turn_toward(gun.a, boss_gun_aim(v, s, gun), boss_gun_turn*dt*stasis_scale(v));
        }
    }
}

// The attacks' states, a frame on: the one under way, by its name, as far as it has wound up, the others back to rest
function boss_look_attack(look, name, wound, dt)
{
    const {pose, states} = look;
    if (name && !states.includes(name)) {
        states.push(name);
        pose[name] = 0;
    }
    for (const state of states) {
        const left = pose[state]*Math.exp(-boss_look_back*dt);
        pose[state] = (state === name) ? Math.max(left, wound) : left;
        pose[`${state}Beat`] = pose[state]*Math.sin(clock*boss_look_beat*Math.PI*2);
    }
}

// The hull on its way open, or shut again
function boss_look_opens(pose, open, dt)
{
    pose.open += ((open ? 1 : 0) - pose.open)*(1 - Math.exp(-dt*(open ? boss_look_open.in : boss_look_open.out)));
}

// A frame of a flagship that goes down (hull_dying): its attack lets go, its doors are thrown open, its engines die,
// and its guns hang where they pointed
function boss_look_down(body, dt)
{
    const look = boss_states.get(body)?.look;
    if (!look) {
        return;
    }
    boss_look_attack(look, null, 0, dt);
    boss_look_opens(look.pose, true, dt);
    hull_pose_follow(look.pose, {angle: body.angle, turbo: 0, brake: 0, thrust: 0}, dt);
}

// What a flagship shows of its fight, for a stand-in of it that is drawn after it is dead
function boss_look_copy(enemy, body)
{
    const s = boss_states.get(enemy);
    if (s?.look) {
        const {look} = s;
        boss_states.set(body, {...s, look: {...look, pose: {...look.pose}, states: [...look.states], guns: look.guns.map(v => ({...v}))}});
    }
}

// Where what turns with its beams has to be, from its bow, ahead of its spin: along the beam, and while there is none a
// wheel that spins goes on with its spin, a burner or an eye points at you. By the shortest way: a quarter of a turn
// looks the same on a wheel.
function boss_look_turn(v, {attack, spin, look, design})
{
    const beam = attack?.p.kind === 'beam';
    if (design.move.spin && !beam) {
        return 0;
    }
    const same = design.move.spin ? Math.PI/2 : Math.PI*2;
    const off = (beam ? attack.angle : boss_aim(v)) - v.angle - spin - look.turn;
    return look.turn + off - same*Math.round(off/same);
}

// A beam that leaves a burner or an eye on its back, not the ends of a wheel's arms, is drawn over the hull while that
// is in view (render_enemies), and else with all the others (boss_render)
function boss_beam_over(enemy, {attack, design})
{
    return (attack?.p.kind === 'beam') && !!design && !design.move.spin && enemy_in_view(enemy);
}

function boss_beam_draw(enemy)
{
    const s = boss_states.get(enemy);
    if (s && boss_beam_over(enemy, s)) {
        ctx.save();
        boss_attack_kinds.beam.draw(enemy, s, s.attack);
        ctx.restore();
    }
}

// How far an attack has wound up: 0 as it begins, 1 as it fires and while it runs
function boss_attack_wound({p, t, i, phase})
{
    if (phase !== 'tell') {
        return 1;
    }
    // the sights track you, then lock; a second charge winds up faster
    if (p.mode === 'track') {
        return clamp(t/(p.track + p.lock), 0, 1);
    }
    return clamp(t/((i > 0) ? 0.7 : p.tell), 0, 1);
}

// The guns of a flagship: one at each point that the fans and the rail sights of its two halves start from, of the
// weapon they fire, and in the middle the one it aims at you between attacks (boss_gun). The hatches its missiles leave
// are lids of its drawing.
function boss_guns_new(enemy, design)
{
    const out = [];
    if (design.gun) {
        const own = boss_gun_new(enemy, design.gun, boss_gun_own_box, [0, 0], null);
        out.push({...own, emitters: [design.gun], halves: [true, true], own: true});
    }
    const box = design.gun_box || boss_gun_box;
    for (const [half, cycle] of design.cycles.entries()) {
        for (const name of new Set(cycle)) {
            // a duel that attacks in ways of its own names an attack it never comes to
            const p = design.attacks[name];
            if (!p?.emitters || (p.kind === 'missiles')) {
                continue;
            }
            for (const emitter of p.emitters) {
                let gun = out.find(v => (v.ahead === emitter[0]) && (v.right === emitter[1]));
                if (!gun) {
                    gun = boss_gun_new(enemy, p, box, emitter, {[name.split('_')[0]]: 1, half});
                    out.push(gun);
                }
                gun.emitters.push(emitter);
                gun.halves[half] = true;
            }
        }
    }
    return out;
}

// One gun of an attack `p`, `radii` across, at a point of the hull; `pose`: the hull's as it fires, that brings an arm
// there
function boss_gun_new(enemy, p, radii, [ahead, right], pose)
{
    const color = enemy.color || pink;
    const weapon = {id: p.weapon, color, flash_color: hostile_shot_color(color)};
    const box = radii*enemy.r;
    return {
        emitters: [],
        halves: [false, false],
        ahead,
        right,
        spins: !!p.spin,
        mark: pose ? boss_gun_mark(enemy, ahead, right, pose) : null,
        weapon,
        box,
        // how far its barrels reach from its pivot
        reach: Math.max(...gun_muzzles(weapon, box).map(v => v.x)),
        state: turret_state(weapon.id),
        fired: 0,
        loaded: 0,
        hold: 0,
        a: enemy.angle,
    };
}

// The mark `turret-N` of the drawing that is at this point of the hull in that pose (a gun on an arm that swings out);
// null where the gun stands on the point itself
function boss_gun_mark(enemy, ahead, right, pose)
{
    const art = enemy_sprite(enemy);
    const v = sprite(art.name);
    const size = (art.length*256)/sprite_span/enemy.r;
    for (const [id, mark] of Object.entries(v?.points || {})) {
        if (id.startsWith('turret-') && mark.on) {
            const at = sprite_mark_place(v, mark, pose);
            if (Math.hypot(at.x*size - ahead, at.y*size - right) < 0.05) {
                return mark;
            }
        }
    }
    return null;
}

// Where a gun of a flagship stands now
function boss_gun_place(v, s, gun)
{
    if (!gun.mark) {
        return boss_point(v, gun.ahead, gun.right, gun.spins ? s.look.pose.wheel : 0);
    }
    const art = enemy_sprite(v);
    const size = (art.length*256)/sprite_span/v.r;
    const at = sprite_mark_place(sprite(art.name), gun.mark, s.look.pose);
    return boss_point(v, at.x*size, at.y*size);
}

// Where a gun of a flagship points: along the sight it is about to fire, at you the rest of the time
function boss_gun_aim(v, s, gun)
{
    const sight = s.attack?.aims.find(vv => !vv.fired && gun.emitters.includes(vv.from));
    if (sight) {
        return sight.angle;
    }
    const at = boss_gun_place(v, s, gun);
    return Math.atan2(player.y - at.y, player.x - at.x);
}

// The gun at an emitter of an attack (or of design.gun, the one in the middle) fires `count` shots along `angle`; gives
// how far ahead of it they are seen from
function boss_gun_fire(s, emitter, angle, count)
{
    const gun = s.look?.guns.find(v => v.emitters.includes(emitter));
    if (!gun) {
        return 0;
    }
    gun.a = angle;
    gun.hold = boss_gun_hold;
    gun.loaded = 0;
    turret_state_fire(gun.state, gun.weapon, gun.fired, count, time);
    gun.fired += count;
    return gun.reach;
}

// The pose of a flagship's hull, null before its fight began
function boss_look_pose(enemy)
{
    return boss_states.get(enemy)?.look?.pose || null;
}

// How much of a gun is seen: one of one half of the fight comes and goes with it
function boss_gun_shown({halves: [first, second]}, {half})
{
    if (first && second) {
        return 1;
    }
    return first ? 1 - half : half;
}

// A flagship's guns that are seen now, those of the half of its fight it is in, and where each stands
function boss_guns_out(enemy)
{
    const out = [];
    const s = boss_states.get(enemy);
    for (const gun of s?.look?.guns || []) {
        const shown = boss_gun_shown(gun, s.look.pose);
        if (shown > 0.02) {
            out.push({gun, shown, ...boss_gun_place(enemy, s, gun)});
        }
    }
    return out;
}

// They stand over its hull
function boss_guns_draw(enemy)
{
    for (const {gun, shown, x, y} of boss_guns_out(enemy)) {
        ctx.save();
        ctx.globalAlpha = shown;
        ctx.translate(x, y);
        ctx.rotate(gun.a);
        turret_draw(ctx, gun.weapon, gun.box, gun.state, time, gun.loaded);
        ctx.restore();
    }
}
