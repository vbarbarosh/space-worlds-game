// &circuit=loop|gold|cutter|snap|web with Ion Reach's Free world (&world=ion-reach, &screen=arcade, &wave=n its
// stage): a moment of its live wire (js/arcade_circuit.js), for trying it and its screenshots: loop, three pylons tied
// round the crowd and you on the way back to the first; gold, one pylon gold and the storm about to strike the next;
// cutter, one showing its way over a tied link; snap, the wire at its longest; web, the stage's last discharge.
// &speed=0.1 makes the moment last.
const dev_circuit = new URLSearchParams(location.search).get('circuit');

function dev_circuit_open()
{
    if (!dev_circuit || !player || !circuit_on()) {
        return;
    }
    const s = circuit_run;
    // the world's first stage would begin at its first frame
    if (arcade.world !== campaign.world) {
        arcade.world = campaign.world;
        arcade.world_start = {score, kills, run_time};
        arcade_wave_start(1);
    }
    // the triangle in the middle of the web
    const cell = s.cells.reduce((best, v) => (distance(v, circuit_middle) < distance(best, circuit_middle)) ? v : best);
    const [a, b, c] = cell.pylons;
    function place(x, y) {
        Object.assign(player, {x, y, vx: 0, vy: 0});
        update_camera(0, true);
    }
    // the crowd, inside the triangle and about it
    for (let i = 0; i < 9; ++i) {
        const far = (i < 6) ? 30 + 16*i : 330 + 20*i;
        arcade_squad_warp('chaser', cell.x + Math.cos(i*2.4)*far, cell.y + Math.sin(i*2.4)*far, i);
    }
    if (dev_circuit === 'gold') {
        a.gold = circuit_gold_time;
        s.bolt = {pylon: b, t: 0.4};
        place(cell.x, cell.y + 60);
        return;
    }
    if (dev_circuit === 'web') {
        s.lesson = 9;
        place(cell.x, cell.y);
        s.caught = circuit_quota();
        return;
    }
    s.lesson = 9;
    // the web's first pylon alone, and you far west of it, where no other is in the way
    for (const v of (dev_circuit === 'snap') ? [s.pylons[0]] : [a, b, c]) {
        v.state = 'tied';
        s.chain.push(v);
    }
    if (dev_circuit === 'snap') {
        place(s.pylons[0].x - circuit_wire_most*0.95, s.pylons[0].y);
        return;
    }
    place(c.x + (a.x - c.x)*0.4, c.y + (a.y - c.y)*0.4);
    if (dev_circuit === 'cutter') {
        const at = circuit_cutter_place(player, [a, b]);
        const v = arcade_squad_warp('lancer', at.x, at.y, 0);
        const middle = {x: (a.x + b.x)/2, y: (a.y + b.y)/2};
        Object.assign(v.storm, {phase: 'tell', t: circuit_cutter_tell, way: Math.atan2(middle.y - at.y, middle.x - at.x), move: 0});
    }
}

// What is wrong with Ion Reach's web as the dice lay it, over count runs begun there (bin/map-check): not its thirteen
// pylons and fourteen triangles, two pylons too close to fly between or too far for the wire, a pylon near the map's
// edge, a rock or the station on the board or where you are set down; a line each
window.dev_circuit_webs = function (count) {
    const out = [];
    for (let i = 0; i < count; ++i) {
        arcade_start(circuit_world, null, [circuit_world]);
        const s = circuit_run;
        const dice = `(dice ${arcade.seed})`;
        if ((s.pylons.length !== 13) || (s.cells.length !== 14)) {
            out.push(`${s.pylons.length} pylons and ${s.cells.length} triangles, not 13 and 14 ${dice}`);
        }
        for (const [a, b] of s.links) {
            const far = distance(a, b);
            if ((far < circuit_touch*2 + 200) || (far > circuit_wire_most - 300)) {
                out.push(`two pylons ${Math.round(far)} m apart, need ${circuit_touch*2 + 200} to ${circuit_wire_most - 300} ${dice}`);
            }
        }
        for (const v of s.pylons) {
            const edge = Math.min(v.x, world.w - v.x, v.y, world.h - v.y);
            const rock = Math.min(...ore_nodes.map(vv => distance(v, vv) - vv.r));
            if ((edge < 300) || (rock < 200) || (distance(v, station) < station_size/2 + 300)) {
                out.push(`a pylon ${Math.round(edge)} m from the map's edge (need 300), ${Math.round(rock)} m from a rock (200), ${Math.round(distance(v, station))} m from the station (${station_size/2 + 300}) ${dice}`);
            }
        }
        const start = Math.min(...ore_nodes.map(v => distance(circuit_start, v) - v.r), distance(circuit_start, station) - station_size/2);
        if (start < 200) {
            out.push(`you are set down ${Math.round(start)} m from a rock or the station, need 200 ${dice}`);
        }
    }
    return out;
};
