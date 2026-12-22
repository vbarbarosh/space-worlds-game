// &star=flash|door|fire with Nova Forge's Free world (&world=nova-forge, &screen=arcade, &wave=n its leg): a moment of
// the way out of its bursting star (js/arcade_escape.js), for trying it and its screenshots: flash, the star about to
// flash (the legs it flashes on, the third and the fourth); door, this leg's relays lit and its door unlocking; fire,
// the front 260 m behind you. The crews of the legs before are aboard. &speed=0.1 makes the moment last.
const dev_star = new URLSearchParams(location.search).get('star');

function dev_star_open()
{
    if (!dev_star || !player || !escape_on()) {
        return;
    }
    const s = escape_run;
    // the world's first leg would begin at its first frame
    if (arcade.world !== campaign.world) {
        arcade.world = campaign.world;
        arcade.world_start = {score, kills, run_time};
        arcade_wave_start(1);
    }
    for (const v of s.pods) {
        v.state = (v.leg < s.leg) ? 'aboard' : v.state;
    }
    escape_count();
    if (dev_star === 'fire') {
        s.lit = true;
        s.front = player.x - 260;
    }
    if (dev_star === 'flash') {
        s.flash.left = escape_flash_tell - 0.3;
    }
    if (dev_star === 'door') {
        for (const v of escape_door_ahead()?.relays || []) {
            v.lit = true;
        }
    }
}

// What is wrong with Nova Forge's way as the dice lay it, over count runs begun there (bin/map-check): a rock over a
// door's opening, a relay or a crew, a crew in the slag or by a door, an opening of the run out off the map or too far
// aside of the one before; a line each
window.dev_star_ways = function (count) {
    const out = [];
    for (let i = 0; i < count; ++i) {
        arcade_start(escape_world, null, [escape_world]);
        const s = escape_run;
        function room(v, r) {
            return Math.min(...ore_nodes.map(vv => distance(v, vv) - vv.r)) - r;
        }
        for (const [n, door] of s.doors.entries()) {
            const across = Math.min(...ore_nodes.map(v => Math.hypot(Math.max(0, Math.abs(v.x - door.x) - escape_door_half), Math.max(0, Math.abs(v.y - door.gap) - door.half)) - v.r));
            if (across < 50) {
                out.push(`door ${n + 1}: ${Math.round(across)} m between its opening and a rock, need 50 (dice ${arcade.seed})`);
            }
            for (const v of door.relays.filter(vv => room(vv, vv.r) < 50)) {
                out.push(`door ${n + 1}: a relay ${Math.round(room(v, v.r))} m from a rock, need 50 (dice ${arcade.seed})`);
            }
        }
        for (const v of s.pods) {
            const slag = Math.min(...s.rivers.map(vv => Math.abs(v.x - vv.x) - escape_river_wide/2));
            const door = Math.min(...s.doors.map(vv => Math.abs(v.x - vv.x) - escape_door_half));
            const edge = Math.min(v.y, world.h - v.y);
            if ((room(v, 0) < 40) || (slag < 40) || (door < 60) || (edge < 120)) {
                out.push(`a crew of leg ${v.leg} ${Math.round(room(v, 0))} m from a rock (need 40), ${Math.round(slag)} m from the slag (40), ${Math.round(door)} m from a door (60), ${Math.round(edge)} m from the map's edge (120) (dice ${arcade.seed})`);
            }
        }
        let gap = s.doors[escape_gate_leg - 1].gap;
        for (const [n, v] of s.walls.entries()) {
            if ((v.gap - v.half < 60) || (v.gap + v.half > world.h - 60) || (Math.abs(v.gap - gap) > escape_walls_plan.aside[1])) {
                out.push(`bulkhead ${n + 1}: its opening at ${Math.round(v.gap)} of ${world.h} m, ${Math.round(Math.abs(v.gap - gap))} m aside of the one before (dice ${arcade.seed})`);
            }
            gap = v.gap;
        }
    }
    return out;
};
