// &train=cut|tug|crash|dome|head|open with Haven's Free world (&world=haven, &screen=arcade, &wave=n its stage): a moment
// of its great train (js/arcade_train.js), for trying it and its screenshots: cut, a wagon half way down it breaks beside
// you; tug, a tug has hold of the wagons that stand loose; crash, the train runs into them; dome, you outside a dome
// (&wave=2); head, two trains on one ring about to meet (&wave=3); open, the Crescent stands open in the wreck of its own
// wagons (&wave=flagship). &speed=0.1 makes the moment last.
const dev_train = new URLSearchParams(location.search).get('train');

function dev_train_open()
{
    if (!dev_train || !player || !train_on()) {
        return;
    }
    const s = train_run;
    // the world's first stage would begin at its first frame
    if (arcade.world !== campaign.world) {
        arcade.world = campaign.world;
        arcade.world_start = {score, kills, run_time};
        arcade_wave_start(1);
    }
    // so far from p, on the side the rails bend round
    function place(p, far) {
        const a = Math.atan2(train_middle.y - p.y, train_middle.x - p.x);
        Object.assign(player, {x: p.x + Math.cos(a)*far, y: p.y + Math.sin(a)*far, vx: 0, vy: 0});
        update_camera(0, true);
    }
    if (dev_train === 'head') {
        // by one switch or the other: which of them brings the trains nose to nose is the dice's
        for (let i = 0; i < 2; ++i) {
            train_wave_start(3);
            dev_train_run(function () {
                s.switches[i].thrown = train_switch_time;
                return s.crashes.length || (train_meeting()?.t < 0.7);
            });
            if (train_meeting()) {
                break;
            }
        }
        place(train_meeting() || train_middle, 300);
        return;
    }
    const [train] = s.trains;
    dev_train_run(() => train.cars.every(v => v.came) && (train.d > train_length(train.cars.length) + 500));
    if (dev_train === 'dome') {
        place(train.cars.find(v => v.kind === 's') || train.cars[0], train_dome + 40);
        return;
    }
    const car = train.cars[Math.ceil(train.cars.length/2)];
    if (dev_train === 'cut') {
        place(car, 220);
        car.body.hp = 0;
        return;
    }
    car.body.hp = 0;
    const [rake] = dev_train_run(() => s.rakes[0]?.marks && s.rakes);
    if (dev_train === 'tug') {
        const last = rake.cars[rake.cars.length - 1];
        train_tug_come(last);
        const tug = enemies[enemies.length - 1];
        Object.assign(tug, {x: last.x - Math.sin(last.a)*66, y: last.y + Math.cos(last.a)*66});
        Object.assign(tug.task, {car: last, hold: 1});
        place(last, 260);
        return;
    }
    const at = {x: rake.cars[0].x, y: rake.cars[0].y};
    if (dev_train === 'open') {
        boss_states.get(train.boss) || boss_state_new(train.boss);
        dev_train_run(() => s.crashes.length);
    }
    else {
        dev_train_run(() => rake.due < 0.3);
    }
    place(at, 330);
}

// The trains run on by themselves, no fighter and no shot among them, until `there` gives something, which it hands back;
// not past a minute
function dev_train_run(there)
{
    const {fighter_left} = train_run;
    train_run.fighter_left = Infinity;
    let out = there();
    for (let i = 0; (i < 1800) && !out; ++i) {
        train_update(1/30);
        out = there();
    }
    train_run.fighter_left = fighter_left;
    hostile = [];
    return out;
}

// What is wrong with Haven's rails as the dice lay them, over count runs begun there, each stage's, at the steps of a run
// Haven comes at (bin/map-check): rails near the map's edge, by a rock or the station, over the place you are set down or
// bent too sharply for a wagon, a train longer than its ring, one that comes out of its gate over another, two switches
// too near to tell apart; a line each
window.dev_train_lines = function (count) {
    const out = [];
    for (let i = 0; i < count; ++i) {
        arcade_start(train_world, null, [...[1, 2].slice(0, i % 3), train_world]);
        const s = train_run;
        for (let n = 1; n <= train_stages; ++n) {
            train_lay(n);
            const where = `${train_stage_names[n]}, step ${arcade_level() + 1} (dice ${arcade.seed})`;
            for (const track of [...s.tracks, ...s.switches.map(v => v.link)]) {
                const edge = Math.min(...track.x.map((x, k) => Math.min(x, world.w - x, track.y[k], world.h - track.y[k])));
                const rock = Math.min(...ore_nodes.map(v => rails_nearest(track, v).far - v.r));
                const home = rails_nearest(track, station).far - station_size/2;
                if ((edge < 200) || (rock < 120) || (home < 200)) {
                    out.push(`rails ${Math.round(edge)} m from the map's edge (need 200), ${Math.round(rock)} m from a rock (120), ${Math.round(home)} m from the station (200): ${where}`);
                }
                const start = rails_nearest(track, train_starts[n]).far;
                if (start < 150) {
                    out.push(`you are set down ${Math.round(start)} m from the rails, need 150: ${where}`);
                }
                const bend = dev_train_bend(track);
                if (bend < 110) {
                    out.push(`rails bent round ${Math.round(bend)} m, need 110: ${where}`);
                }
            }
            for (const v of s.trains) {
                const others = s.trains.filter(vv => (vv.track === v.track) && ((vv.wait === Infinity) === (v.wait === Infinity)));
                const long = others.reduce((sum, vv) => sum + train_length(vv.cars.length) + train_second.clear, 0);
                if (long > v.track.length) {
                    out.push(`${others.length} trains take ${Math.round(long)} m of a ring of ${Math.round(v.track.length)} m: ${where}`);
                }
            }
            const [a, b] = s.switches;
            if (a && (distance(a, b) < train_switch_reach*2 + 100)) {
                out.push(`two switches ${Math.round(distance(a, b))} m apart, need ${train_switch_reach*2 + 100}: ${where}`);
            }
        }
    }
    return out;
};

// The sharpest a track bends, over the length of a wagon: the radius of the circle it runs on there (m)
function dev_train_bend(track)
{
    let out = Infinity;
    for (let s = 0; s < track.length - 100; s += 20) {
        const a = rails_at(track, s).a;
        const turn = Math.abs(Math.atan2(Math.sin(rails_at(track, s + 100).a - a), Math.cos(rails_at(track, s + 100).a - a)));
        out = Math.min(out, 100/Math.max(turn, 1e-6));
    }
    return out;
}
