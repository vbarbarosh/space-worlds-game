// Haven's great train (js/arcade_train.js) flown by the keys: by the autopilot of an agent (captain.js) and by the bot of
// bin/playtest, which reads this file itself. It flies beside the first wagon that is not plated until that breaks, keeps
// the tugs off what came loose and stands clear as the train comes round, and throws the switches where two trains run;
// on the way it looks a second ahead along each of the eight ways the keys can thrust, and with none held, and takes the
// best.
const train_pilot = {turbo: false};
const train_pilot_ways = [[0, 0], [1, 0], [0.7, 0.7], [0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7]];
// How far beside its wagon it flies, under a dome, off wagons that stand and off the open flagship (m)
const train_pilot_off = {wagon: 185, dome: 115, rake: 330, boss: 290, tug: 170};
// It keeps this far from standing wagons once their train is this near (m, s): their blasts
const train_pilot_clear = [275, 3];

// The keys to hold now; the pulse and the push wave at a crowd close by it fires itself
function train_pilot_keys()
{
    train_pilot_waves();
    const goal = train_pilot_goal();
    const met = {
        parts: train_pilot_parts(),
        // (the flagship keeps to its rails: it is a part of its train)
        hulls: enemies.filter(v => (v.hp > 0) && (v.type !== 'boss') && !v.task?.quiet && (distance(v, player) < 460)),
        shots: hostile.filter(v => distance(v, player) < 380),
        rocks: ore_nodes.filter(v => (v.hp > 0) && (distance(v, player) < 420 + v.r)),
        blasts: train_run.rakes.filter(v => v.due < train_pilot_clear[1]).flatMap(v => v.cars).filter(v => distance(v, player) < 700),
    };
    let best = {x: 0, y: 0, worth: -Infinity};
    for (const [x, y] of train_pilot_ways) {
        const worth = train_pilot_worth(x, y, goal, met);
        best = (worth > best.worth) ? {x, y, worth} : best;
    }
    const far = Math.abs(distance(goal, player) - goal.hold);
    train_pilot.turbo = train_pilot.turbo ? (turbo_fuel() > 0.2) && (far > 160) : (turbo_fuel() > turbo_duration()*0.5) && (far > (goal.soon ? 240 : 420));
    const out = [];
    if (best.x) {
        out.push((best.x > 0) ? 'KeyD' : 'KeyA');
    }
    if (best.y) {
        out.push((best.y > 0) ? 'KeyS' : 'KeyW');
    }
    if (train_pilot.turbo) {
        out.push('ShiftLeft');
    }
    return out;
}

function train_pilot_waves()
{
    const close = enemies.filter(v => (v.hp > 0) && !v.task?.quiet && (distance(v, player) < 170)).length;
    if ((close >= 2) && (player.energy >= 100)) {
        pulse();
        return;
    }
    if ((close >= 4) && (push_ring.charges > 0)) {
        push_ring_fire();
    }
}

// Every part of the trains that is in the world, with how fast it moves
function train_pilot_parts()
{
    return train_run.trains.flatMap(v => [v.engine, ...v.cars].filter(vv => vv.came && !vv.gone && (distance(vv, player) < 620)).map(vv => ({x: vv.x, y: vv.y, r: train_kinds[vv.kind].r, vx: Math.cos(vv.a)*v.speed, vy: Math.sin(vv.a)*v.speed})));
}

// The place to be next and how far off it to hold: beside the flagship that stands open, a tug at its work, a switch to
// throw in time, wagons that wait for their train, else the wagon to break; after a stage its salvage
function train_pilot_goal()
{
    const s = train_run;
    if (s.over) {
        return {...(pickups.filter(v => distance(v, player) < 900).sort(train_pilot_nearer)[0] || train_middle), hold: 0};
    }
    const boss = enemies.find(v => (v.type === 'boss') && (v.hp > 0));
    if (boss && (boss_states.get(boss)?.exposed > 0)) {
        return {x: boss.x, y: boss.y, hold: train_pilot_off.boss, soon: true};
    }
    const [tug] = enemies.filter(v => (v.hp > 0) && (v.task?.part === 'tug')).sort(train_pilot_nearer);
    if (tug) {
        return {x: tug.x, y: tug.y, hold: train_pilot_off.tug, soon: tug.task.hold > 0};
    }
    // two trains about to meet, or a switch thrown for one on its way: off the rails, and watch
    const meeting = train_meeting();
    const points = train_points();
    if (meeting || points?.thrown) {
        const {x, y} = meeting || points;
        return {x, y, hold: train_pilot_off.rake};
    }
    if (points) {
        return {x: points.x, y: points.y, hold: 0, soon: true};
    }
    const [rake] = s.rakes.slice().sort((a, b) => a.due - b.due);
    if (rake && ((rake.due < 7) || !s.trains.some(v => v.cars.length))) {
        const car = rake.cars.slice().sort(train_pilot_nearer)[0];
        return {x: car.x, y: car.y, hold: train_pilot_off.rake};
    }
    const aim = train_pilot_wagon();
    if (!aim) {
        return {...(s.trains[0]?.gate || train_middle), hold: 320};
    }
    const {car, off, ahead} = aim;
    // beside it, on the side it is on already, and a little ahead
    const side = ((player.x - car.x)*-Math.sin(car.a) + (player.y - car.y)*Math.cos(car.a) < 0) ? -1 : 1;
    return {x: car.x - Math.sin(car.a)*side*off + Math.cos(car.a)*ahead, y: car.y + Math.cos(car.a)*side*off + Math.sin(car.a)*ahead, hold: 0};
}

// The wagon to fly beside: of the nearest train the first that is not plated; under a dome, the one that holds it up
function train_pilot_wagon()
{
    const trains = train_run.trains.filter(v => (v.out === Infinity) && v.cars.some(vv => vv.body));
    trains.sort((a, b) => distance(a.engine, player) - distance(b.engine, player));
    for (const train of trains) {
        const cars = train.cars.filter(v => v.body);
        const car = cars.find(v => !v.plated) || cars[0];
        if (car) {
            const dome = train_wagons('s').find(v => !v.off_line && (distance(v, car) < train_dome));
            return dome ? {car: dome, off: train_pilot_off.dome, ahead: train.speed*0.35} : {car, off: train_pilot_off.wagon, ahead: train.speed*0.55};
        }
    }
    return null;
}

function train_pilot_nearer(a, b)
{
    return distance(a, player) - distance(b, player);
}

// How good a second of thrust one way is: the way made to the place, less what the ship meets on it, the sooner the worse
function train_pilot_worth(ax, ay, goal, met)
{
    const speed = cruise_speed()*(player.turbo_active ? 1.7 : 1);
    const far = Math.abs(distance(goal, player) - goal.hold);
    let x = player.x;
    let y = player.y;
    let vx = player.vx + (player.push_vx || 0);
    let vy = player.vy + (player.push_vy || 0);
    let nearest = far;
    let harm = 0;
    for (let t = 0.1; t < 1.05; t += 0.1) {
        vx += (ax*speed - vx)*0.3;
        vy += (ay*speed - vy)*0.3;
        x += vx*0.1;
        y += vy*0.1;
        nearest = Math.min(nearest, Math.abs(Math.hypot(goal.x - x, goal.y - y) - goal.hold));
        const soon = 1.2 - t;
        for (const v of met.parts) {
            const gap = Math.hypot(x - v.x - v.vx*t, y - v.y - v.vy*t) - v.r - player.r;
            harm += (gap < 16) ? 300*soon : (gap < 60) ? (60 - gap)*2.4*soon : 0;
        }
        for (const v of met.hulls) {
            const dx = player.x - v.x;
            const dy = player.y - v.y;
            const d = Math.hypot(dx, dy) || 1;
            const step = Math.min(d, v.speed*t);
            const gap = Math.hypot(x - v.x - dx/d*step, y - v.y - dy/d*step) - v.r - player.r;
            harm += (gap < 12) ? 220*soon : (gap < 50) ? (50 - gap)*1.4*soon : 0;
        }
        for (const v of met.shots) {
            const gap = Math.hypot(x - v.x - v.vx*t, y - v.y - v.vy*t) - player.r;
            harm += (gap < 26) ? 80*soon : 0;
        }
        for (const v of met.rocks) {
            const gap = Math.hypot(x - v.x, y - v.y) - v.r - player.r;
            harm += (gap < 14) ? 200*soon : 0;
        }
        for (const v of met.blasts) {
            const gap = Math.hypot(x - v.x, y - v.y);
            harm += (gap < train_pilot_clear[0]) ? (train_pilot_clear[0] - gap)*0.5*soon : 0;
        }
    }
    const end = Math.abs(Math.hypot(goal.x - x, goal.y - y) - goal.hold);
    return (far - nearest)*1.4 + (far - end)*0.8 - harm;
}
