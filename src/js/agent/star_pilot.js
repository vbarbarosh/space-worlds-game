// The way out of Nova Forge's bursting star (js/arcade_escape.js) flown by the keys: by the autopilot of an agent
// (captain.js) and by the bot of bin/playtest, which reads this file itself. It looks a second ahead along each of the
// eight ways the keys can thrust, and with none held, and takes the best.
const star_pilot = {turbo: false};
const star_pilot_ways = [[0, 0], [1, 0], [0.7, 0.7], [0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7]];

// The keys to hold now; a dash past a missile and the pulse for a relay it fires itself
function star_pilot_keys()
{
    const goal = star_pilot_goal();
    const way = star_pilot_ford(goal);
    const far = Math.hypot(way.x - player.x, way.y - player.y);
    const met = {
        rocks: ore_nodes.filter(v => (v.hp > 0) && (distance(v, player) < 520 + v.r)),
        shots: hostile.filter(v => distance(v, player) < 420),
        hulls: [...enemies.filter(v => v.hp > 0), ...drifting_debris].filter(v => distance(v, player) < 420),
    };
    let best = {x: 0, y: 0, worth: -Infinity};
    for (const [x, y] of star_pilot_ways) {
        const worth = star_pilot_worth(x, y, goal, way, met);
        best = (worth > best.worth) ? {x, y, worth} : best;
    }
    if (hostile.some(v => v.missile && (distance(v, player) < 220))) {
        dash();
    }
    star_pilot_pulse(goal);
    star_pilot.turbo = star_pilot_turbo(goal, best, far, met.rocks);
    const out = [];
    if (best.x) {
        out.push((best.x > 0) ? 'KeyD' : 'KeyA');
    }
    if (best.y) {
        out.push((best.y > 0) ? 'KeyS' : 'KeyW');
    }
    if (star_pilot.turbo) {
        out.push('ShiftLeft');
    }
    return out;
}

// The place to be next: behind a rock while the star is about to flash; the crews of the leg while the fire is far
// enough behind, the relays, then the door's opening, with the crews there is time for while it unlocks; on the run out
// the openings in the bulkheads
function star_pilot_goal()
{
    const s = escape_run;
    const door = escape_door_ahead();
    const lead = player.x - s.front;
    if (escape_flash_told()) {
        const hidden = star_pilot_cover();
        if (hidden) {
            return hidden;
        }
    }
    if (escape_running()) {
        const wall = s.walls.find(v => v.x + 40 > player.x);
        return wall ? star_pilot_through(wall, 170, 260, 60) : {x: player.x + 700, y: player.y};
    }
    if (!door) {
        return {x: player.x + 500, y: player.y};
    }
    const crews = s.pods.filter(v => (v.state === 'adrift') && (v.leg === s.leg) && (v.x > s.front + 250));
    if (door.state === 'opens') {
        const crew = crews.filter(v => (door.wait > 2) && (v.x > s.front + 350) && (distance(v, player)/280 < door.wait)).sort(star_pilot_nearer)[0];
        return crew || star_pilot_through(door, 190, 420, 90);
    }
    const crew = crews.filter(v => (v.x > player.x - 100) || (lead > 700 + (player.x - v.x)*1.6)).sort((a, b) => a.x - b.x)[0];
    if (crew && ((lead > 700) || (crew.x > player.x))) {
        return crew;
    }
    const relay = door.relays.filter(v => !v.lit).sort(star_pilot_nearer)[0];
    return relay ? {x: relay.x - 120, y: relay.y, relay} : star_pilot_through(door, 190, 420, 90);
}

function star_pilot_nearer(a, b)
{
    return distance(a, player) - distance(b, player);
}

// Before an opening at its height first, then through it
function star_pilot_through(door, before, past, off)
{
    const aside = (player.x < door.x - before + 20) && (Math.abs(player.y - door.gap) > off);
    return aside ? {x: door.x - before, y: door.gap} : {x: door.x + past, y: door.gap};
}

// Where a rock hides the ship from the flash about to strike, or null: where it is, when it is hidden
function star_pilot_cover()
{
    const shade = escape_shade(player, player.r + 6);
    if (shade) {
        return {x: Math.min(player.x, shade.x + shade.r + 70), y: shade.y, stay: true, rock: shade};
    }
    const cover = escape_cover_near(player);
    if (!cover) {
        return null;
    }
    // from the rock's lit side round it, not into it
    const rock = cover.rock;
    const lit = (player.x < rock.x + rock.r*0.6) && (Math.abs(player.y - rock.y) < rock.r + player.r + 30);
    return lit ? {x: rock.x + 20, y: rock.y + ((player.y < rock.y) ? -1 : 1)*(rock.r + player.r + 60), rock} : {x: cover.x, y: cover.y, rock};
}

// The way to a place: over a slag river by a ford
function star_pilot_ford(goal)
{
    for (const v of escape_run.rivers) {
        const west = v.x - escape_river_wide/2 - 60;
        const east = v.x + escape_river_wide/2 + 60;
        if ((player.x < east) && (goal.x > west) && (player.x > v.x - 1500)) {
            let ford = v.fords[0];
            for (const y of v.fords) {
                ford = (star_pilot_ford_way(y, goal) < star_pilot_ford_way(ford, goal)) ? y : ford;
            }
            return {x: (Math.abs(player.y - ford) > 110) ? west - 60 : east + 60, y: ford};
        }
    }
    return goal;
}

function star_pilot_ford_way(y, goal)
{
    return Math.abs(y - player.y) + Math.abs(y - goal.y)*0.6;
}

// How good a second of thrust one way is: the way made to the place, less what the ship meets on it, the sooner the
// worse
function star_pilot_worth(ax, ay, goal, way, met)
{
    const speed = cruise_speed()*(player.turbo_active ? 1.7 : 1);
    const far = Math.hypot(way.x - player.x, way.y - player.y);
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
        nearest = Math.min(nearest, Math.hypot(way.x - x, way.y - y) + t*6);
        harm += star_pilot_harm(x, y, t, goal, met)*(1.25 - t);
    }
    const last = Math.hypot(way.x - x, way.y - y);
    return (goal.stay ? -last/40 : (far - ((far < 330) ? nearest : last))/speed*3) - harm;
}

// What is met at a place t seconds from now: rocks (the one it hides behind may be close), shots, hulls, the fire and
// its tongues, slag, a bulkhead, the map's edge
function star_pilot_harm(x, y, t, goal, met)
{
    let harm = 0;
    for (const v of met.rocks) {
        const gap = Math.hypot(x - v.x, y - v.y) - v.r - player.r;
        harm += (gap < 8) ? 6 : ((gap < 44) && (v !== goal.rock)) ? 1.4*(1 - gap/44) : 0;
    }
    for (const v of met.shots) {
        const gap = Math.hypot(x - v.x - (v.vx || 0)*t, y - v.y - (v.vy || 0)*t);
        harm += v.missile ? ((gap < 80) ? 3 : 0) : (gap < 26) ? 4 : (gap < 52) ? 1 : 0;
    }
    for (const v of met.hulls) {
        harm += (Math.hypot(x - v.x, y - v.y) - v.r - player.r < 16) ? 4 : 0;
    }
    const heat = x - escape_edge(y);
    harm += (heat < 30) ? 9 : (heat < 150) ? 2.5 : 0;
    harm += escape_in_slag(x, y) ? 5 : 0;
    harm += escape_run.tongues.some(v => (v.t < escape_tongue_tell + 0.35) && (Math.abs(y - v.y) < 130) && (x - escape_run.front < 640)) ? 3 : 0;
    harm += (escape_running() && escape_run.walls.some(v => (Math.abs(x - v.x) < 34 + player.r) && !escape_door_lets(v, y, player.r))) ? 6 : 0;
    harm += ((y < 60) || (y > world.h - 60)) ? 1 : 0;
    return harm;
}

// The turbo on a long clear way, let go of to refuel; on the run out all the way, once at the opening's height
function star_pilot_turbo(goal, heading, far, rocks)
{
    if (escape_running()) {
        const wall = escape_run.walls.find(v => v.x + 40 > player.x);
        return !wall || (Math.abs(player.y - wall.gap) < 70);
    }
    const blocked = rocks.some(function (v) {
        const along = (v.x - player.x)*heading.x + (v.y - player.y)*heading.y;
        return (along > 0) && (along < 520) && (Math.abs((v.x - player.x)*heading.y - (v.y - player.y)*heading.x) < v.r + 40);
    });
    if (goal.stay || blocked || (far < 260) || (turbo_fuel() < 0.15)) {
        return false;
    }
    return star_pilot.turbo || ((far > 650) && (turbo_fuel() > turbo_duration()*0.45));
}

// The pulse for a relay in its reach, or at three raiders with no relay to light soon
function star_pilot_pulse(goal)
{
    if (player.energy < 100) {
        return;
    }
    const door = escape_door_ahead();
    const soon = !!door && door.relays.some(v => !v.lit && (distance(v, player) < 1500));
    const crowd = enemies.filter(v => (v.hp > 0) && (distance(v, player) < 380)).length;
    if ((goal.relay && (distance(goal.relay, player) < 430)) || (!soon && (crowd >= 3))) {
        pulse();
    }
}
