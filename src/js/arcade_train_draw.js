// What Haven's great train looks like (arcade_train.js): the rails of light and the gates they run through, the engine and
// its wagons (src/sprites/worlds/haven/train-*.svg), the wagons that stand loose and how long until the train is there,
// what a shot would cut loose, the domes, the tugs' lines, a crash and its count.

// Half the rails' gauge, a tie every so far and half its length (m). A track is drawn in pieces of so many of its points,
// each left out while it is out of view
const train_rail = {gauge: 21, tie: 27, half: 30, piece: 12};
// a stage's rails run out from their gate this fast, both ways round (m/s)
const train_rail_pace = 2600;
// how wide the turret's drawing is on its wagon, and the gate's on the rails (m)
const train_turret_size = 78;
const train_gate_size = 250;
// a part fades in as it comes out of the gate, over so many m
const train_gate_fade = 60;
// painted once: a track's pieces, the dome and the engine's light
const train_paint = {pieces: new WeakMap(), dome: null, beam: null};
pictures_keep(function () {
    train_paint.dome = null;
    train_paint.beam = null;
});

// Under all that flies: the rails, the way the train comes, the gates and the switches
function train_render_ground()
{
    const s = train_run;
    if (!s.stage) {
        return;
    }
    const grown = (s.t - s.laid)*train_rail_pace;
    ctx.save();
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'round';
    for (const v of s.switches) {
        train_render_rails(v.link, v.thrown ? 0.9 : 0.24, grown - v.track.length/2, v.thrown ? train_colors.switch : train_colors.rail);
    }
    for (const track of s.tracks) {
        train_render_rails(track, 1, grown);
        train_render_heads(track, grown);
    }
    for (const train of s.trains) {
        train_render_ahead(train);
    }
    ctx.restore();
    for (const track of s.tracks) {
        train_render_gate(track);
    }
    for (const v of s.switches) {
        train_render_switch(v);
    }
}

// A track in its pieces: from: how far along the rails its nearer end is from the gate (m); x, y and r the circle round it
function train_pieces(track)
{
    let out = train_paint.pieces.get(track);
    if (out) {
        return out;
    }
    out = [];
    const {gauge, tie, half, piece} = train_rail;
    const count = Math.ceil(track.length/(track.step*piece));
    for (let i = 0; i < count; ++i) {
        const from = i*piece*track.step;
        const to = Math.min(track.length, from + piece*track.step);
        const middle = new Path2D();
        const rails = new Path2D();
        const ties = new Path2D();
        const steps = Math.max(2, Math.round((to - from)/track.step));
        for (const off of [0, gauge, -gauge]) {
            const path = off ? rails : middle;
            for (let k = 0; k <= steps; ++k) {
                // (a closed track's last point is its first)
                const p = rails_at(track, from + (to - from)*k/steps);
                path[k ? 'lineTo' : 'moveTo'](p.x - Math.sin(p.a)*off, p.y + Math.cos(p.a)*off);
            }
        }
        for (let at = Math.ceil(from/tie)*tie; at < to; at += tie) {
            const p = rails_at(track, at);
            ties.moveTo(p.x - Math.sin(p.a)*half, p.y + Math.cos(p.a)*half);
            ties.lineTo(p.x + Math.sin(p.a)*half, p.y - Math.cos(p.a)*half);
        }
        const at = rails_at(track, (from + to)/2);
        out.push({x: at.x, y: at.y, r: (to - from)/2 + 40, from: track.closed ? Math.min(from, track.length - to) : from, middle, rails, ties});
    }
    train_paint.pieces.set(track, out);
    return out;
}

function train_render_rails(track, alpha, grown, color = train_colors.rail)
{
    for (const v of train_pieces(track)) {
        if ((v.from > grown) || !in_view(v, v.r)) {
            continue;
        }
        for (const [path, stroke, width, light] of [[v.middle, color, 66, 0.07], [v.ties, train_colors.tie, 6, 0.5], [v.rails, color, 10, 0.26], [v.rails, color, 3.6, 0.95], [v.rails, train_colors.core, 1.3, 0.95]]) {
            ctx.strokeStyle = stroke;
            ctx.lineWidth = width;
            ctx.globalAlpha = alpha*light;
            ctx.stroke(path);
        }
    }
    ctx.globalAlpha = 1;
}

// While a stage's rails run out: a spark at each end of them
function train_render_heads(track, grown)
{
    if (grown > track.length/2) {
        return;
    }
    ctx.globalCompositeOperation = 'lighter';
    for (const s of [grown, -grown]) {
        const p = rails_at(track, s);
        arcade_glow(p.x, p.y, 120, train_colors.rail, 0.9);
        arcade_glow(p.x, p.y, 44, train_colors.core, 1);
    }
    ctx.globalCompositeOperation = 'source-over';
}

// The way before a running train: chevrons run ahead of it along its rails
function train_render_ahead(train)
{
    if ((train.speed < 20) || (train.out < Infinity)) {
        return;
    }
    ctx.strokeStyle = train_colors.hot;
    ctx.lineWidth = 6;
    for (let i = 0; i < 6; ++i) {
        const far = 50 + i*46 + (clock*90) % 46;
        const p = rails_at(train.track, train.s + train.way*far);
        if (!in_view(p, 30)) {
            continue;
        }
        const a = p.a + ((train.way > 0) ? 0 : Math.PI);
        const cos = Math.cos(a);
        const sin = Math.sin(a);
        ctx.globalAlpha = 0.8*(1 - far/340);
        ctx.beginPath();
        ctx.moveTo(p.x - cos*12 + sin*13, p.y - sin*12 - cos*13);
        ctx.lineTo(p.x, p.y);
        ctx.lineTo(p.x - cos*12 - sin*13, p.y - sin*12 + cos*13);
        ctx.stroke();
    }
    ctx.globalAlpha = 1;
}

// A track's gate, that its trains come out of and leave by: bright while one goes through
function train_render_gate(track)
{
    const p = rails_at(track, 0);
    if (!in_view(p, train_gate_size)) {
        return;
    }
    const busy = train_run.trains.some(v => (v.gate.x === p.x) && (v.gate.y === p.y) && (v.wait < Infinity) && ((v.d < train_length(v.full)) || (v.d > v.out) || v.opened));
    const beat = 0.5 + 0.5*Math.sin(clock*6);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    arcade_glow(p.x, p.y, train_gate_size*0.75, '#6cf8ec', busy ? 0.55 + beat*0.25 : 0.16);
    ctx.restore();
    sprite_draw_box(world_art('jump-gate') || 'worlds/haven/jump-gate', null, train_gate_size, p.x, p.y, p.a, 1, clock*(busy ? 1.6 : 0.3));
}

// A switch: its ring to fly through, its lamp and its lever; the seconds it holds once it is thrown
function train_render_switch(v)
{
    if (!in_view(v, 160)) {
        return;
    }
    const due = train_switch_due(v);
    const useful = due < Infinity;
    const color = v.thrown ? train_colors.switch : useful ? '#dff7ff' : '#7d8794';
    const beat = 0.5 + 0.5*Math.sin(clock*5);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    arcade_glow(v.x, v.y, 120, v.thrown ? train_colors.switch : '#7fb8d8', v.thrown ? 0.65 : useful ? 0.2 + beat*0.12 : 0.06);
    ctx.restore();
    ctx.strokeStyle = color;
    ctx.lineWidth = v.thrown ? 4 : 3;
    ctx.globalAlpha = v.thrown ? 0.9 : useful ? 0.55 + beat*0.35 : 0.3;
    ctx.setLineDash(v.thrown ? [] : [16, 12]);
    ctx.lineDashOffset = -clock*24;
    ctx.beginPath();
    ctx.arc(v.x, v.y, train_switch_reach - 8, 0, Math.PI*2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;
    ctx.globalAlpha = 1;
    // the lever lies along the way a train takes from here
    const on = rails_at(v.link, v.thrown ? 90 : 0);
    const a = v.thrown ? Math.atan2(on.y - v.y, on.x - v.x) : v.a;
    ctx.save();
    ctx.translate(v.x, v.y);
    ctx.rotate(a);
    ctx.fillStyle = '#10151c';
    ctx.fillRect(-20, -9, 70, 18);
    ctx.fillStyle = color;
    ctx.fillRect(-16, -5, 50, 10);
    ctx.beginPath();
    ctx.moveTo(32, -14);
    ctx.lineTo(56, 0);
    ctx.lineTo(32, 14);
    ctx.fill();
    ctx.restore();
    if (v.thrown) {
        boss_duel_text(`${Math.ceil(v.thrown)} S`, v.x, v.y - train_switch_reach - 8/zoom, train_colors.switch, 1, 14);
    }
    else if (useful) {
        boss_duel_text('SWITCH', v.x, v.y - train_switch_reach - 8/zoom, '#dff7ff', 0.85, 12);
    }
}

// Under the raiders: the trains on their rails, the wagons that stand loose, and the wrecks about to blow up
function train_render_under()
{
    const s = train_run;
    if (!s.stage) {
        return;
    }
    for (const rake of s.rakes) {
        train_render_couplings(rake.cars);
        for (const car of rake.cars) {
            train_render_car(car, clamp((rake.d - car.off)/train_gate_fade, 0, 1));
        }
        train_render_loose(rake);
    }
    for (const train of s.trains) {
        const all = [train.engine, ...train.cars].filter(v => v.came && !v.gone);
        train_render_couplings(all);
        for (let i = all.length - 1; i >= 0; --i) {
            const place = train.d - all[i].off;
            const alpha = clamp(Math.min(place, train.out - place)/train_gate_fade, 0, 1);
            if (all[i].kind !== 'e') {
                train_render_car(all[i], alpha);
            }
            else if (!train.boss) {
                train_render_engine(train, alpha);
            }
        }
    }
    for (const {car, at} of s.wrecks) {
        train_render_car(car, 1);
        const k = 1 - clamp((at - s.t)/0.7, 0, 1);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        arcade_glow(car.x, car.y, 50 + k*50, train_colors.hot, 0.25 + k*0.6);
        ctx.restore();
    }
}

// What holds the wagons together: a bar from each to the next, seen between them
function train_render_couplings(cars)
{
    ctx.strokeStyle = '#1b222b';
    ctx.lineWidth = 9;
    ctx.beginPath();
    for (let i = 1; i < cars.length; ++i) {
        const [a, b] = [cars[i - 1], cars[i]];
        // (one broken out of the middle leaves its gap open)
        if (b.came && (distance(a, b) < train_offs[1] - train_offs[0] + 10)) {
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
        }
    }
    ctx.stroke();
}

// One wagon, white for the moment it is hit; a gun wagon with its gun, turned to its aim
function train_render_car(car, alpha)
{
    if (!alpha || !in_view(car, 70)) {
        return;
    }
    const {art, size} = train_kinds[car.kind];
    const hit = !!car.body && (car.body.flash > 0);
    const color = hit ? '#ffffff' : car.color;
    if (!sprite_draw_box(world_art(art) || art, color, size, car.x, car.y, car.a, alpha)) {
        ctx.save();
        ctx.translate(car.x, car.y);
        ctx.rotate(car.a);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        ctx.fillRect(-size*0.42, -size*0.28, size*0.84, size*0.56);
        ctx.restore();
    }
    if (car.plated) {
        sprite_draw_box(world_art('train-plates') || 'train-plates', hit ? '#ffffff' : null, size, car.x, car.y, car.a, alpha);
    }
    if (car.gun) {
        const kick = (car.gun.shots && (car.gun.left > train_gun_every*0.5)) ? 5 : 0;
        const a = car.body ? car.gun.a : car.a + 0.9;
        sprite_draw_box(world_art('train-turret') || 'train-turret', color, train_turret_size, car.x - Math.cos(a)*kick, car.y - Math.sin(a)*kick, a, alpha);
        if (car.off_line && car.body) {
            boss_duel_text('OFF', car.x, car.y - 34, '#9fe8ff', 0.8, 10);
        }
    }
}

// The engine: its two drives' fire behind it, its light on the rails before it
function train_render_engine(train, alpha)
{
    const {engine} = train;
    if (!alpha || !in_view(engine, 420)) {
        return;
    }
    const run = clamp(train.speed/train.pace, 0, 1.4);
    ctx.save();
    ctx.translate(engine.x, engine.y);
    ctx.rotate(engine.a);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha*(0.32 + Math.sin(clock*30)*0.03);
    ctx.drawImage(train_beam(), 62, -150, 420, 300);
    for (const side of [-1, 1]) {
        const long = (26 + 52*run)*(0.85 + 0.3*Math.sin(clock*47 + side*2)*Math.sin(clock*31));
        for (const [half, reach, color, light] of [[15, 1, train_colors.hot, 0.55], [8, 0.62, '#fff0b0', 0.95]]) {
            ctx.globalAlpha = alpha*light*(0.35 + 0.65*Math.min(1, run));
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.moveTo(-70, side*54 - half);
            ctx.lineTo(-70 - long*reach, side*54);
            ctx.lineTo(-70, side*54 + half);
            ctx.fill();
        }
        arcade_glow(-78, side*54, 40, train_colors.hot, alpha*0.7*Math.min(1, run));
    }
    ctx.restore();
    train_render_car(engine, alpha);
    if (train.stall) {
        // it stands after a crash: sparks at its prow
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        arcade_glow(train.nose.x, train.nose.y, 60, train_colors.hot, 0.4 + 0.3*Math.sin(clock*37));
        ctx.restore();
    }
}

// The wagons that stand loose: a yellow line round each, quicker and redder as the train comes to them
function train_render_loose(rake)
{
    const near = clamp(1 - rake.due/6, 0, 1);
    const beat = 0.5 + 0.5*Math.sin(clock*(6 + near*14));
    ctx.strokeStyle = (near > 0.5) ? train_colors.hot : train_colors.loose;
    ctx.lineWidth = 3 + near*2;
    for (const car of rake.cars) {
        if (car.came && in_view(car, 70)) {
            ctx.globalAlpha = 0.35 + beat*0.55;
            train_outline(car, 50, 34);
        }
    }
    ctx.globalAlpha = 1;
}

// The four corners of a box round a wagon
function train_outline(car, half, high)
{
    ctx.save();
    ctx.translate(car.x, car.y);
    ctx.rotate(car.a);
    ctx.beginPath();
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        ctx.moveTo(x*half, y*(high - 14));
        ctx.lineTo(x*half, y*high);
        ctx.lineTo(x*(half - 14), y*high);
    }
    ctx.stroke();
    ctx.restore();
}

// Over the raiders: what the shot you aim would cut loose, the guns about to fire, the domes, the tugs, and the counts
function train_render_over()
{
    const s = train_run;
    if (!s.stage) {
        return;
    }
    train_render_cut();
    for (const car of train_wagons('g')) {
        if (car.gun.told && !car.gun.shots) {
            const a = car.gun.a;
            boss_dash(car.x + Math.cos(a)*40, car.y + Math.sin(a)*40, car.x + Math.cos(a)*train_gun_reach, car.y + Math.sin(a)*train_gun_reach, '#ff5b6e', 0.3 + 0.5*(1 - car.gun.left/train_gun_tell), 2/zoom);
            ctx.globalAlpha = 1;
        }
    }
    for (const car of train_wagons('s')) {
        train_render_dome(car);
    }
    for (const v of enemies) {
        if ((v.hp <= 0) || !v.task || (v.task.part === 'engine')) {
            continue;
        }
        if (v.task.part === 'tug') {
            train_render_tug(v);
        }
        if (in_view(v, 60)) {
            raider_bar(v, v.color);
        }
    }
    for (const rake of s.rakes) {
        train_render_due(rake);
    }
    train_render_meeting();
    for (const crash of s.crashes) {
        train_render_glow(crash);
    }
    ctx.globalAlpha = 1;
}

// How long until a train is at these wagons, said beside them, on the outer side of their rails: clear of the wagons
// however they stand
function train_render_due(rake)
{
    const car = rake.cars[Math.floor(rake.cars.length/2)];
    if (!rake.marks || !in_view(car, 60)) {
        return;
    }
    const soon = rake.due < 5;
    const text = (rake.due < Infinity) ? `TRAIN IN ${Math.ceil(rake.due)}` : 'LOOSE';
    const size = soon ? 19 : 14;
    const side = ((car.x - train_middle.x)*Math.sin(car.a) - (car.y - train_middle.y)*Math.cos(car.a) < 0) ? -1 : 1;
    const x = Math.sin(car.a)*side;
    const y = -Math.cos(car.a)*side;
    // half a wagon's width, then as far as the text reaches that way (it is as large on the screen at any zoom)
    const high = size/zoom;
    const far = 46 + text.length*high*0.31*Math.abs(x) + high*0.6*Math.abs(y);
    boss_duel_text(text, car.x + x*far, car.y + y*far + high*0.35, soon ? train_colors.hot : train_colors.loose, 1, size);
}

// Over the blasts too: the crashes' counts, or the flash of the last wagons would hide them
function train_render_top()
{
    for (const crash of train_run.crashes) {
        train_render_count(crash);
    }
}

// Where two trains will meet head on: a ring that closes on the place, and the seconds left
function train_render_meeting()
{
    const p = train_meeting();
    if (!p || !in_view(p, 200)) {
        return;
    }
    const beat = 0.5 + 0.5*Math.sin(clock*(8 + 10*clamp(1 - p.t/6, 0, 1)));
    ctx.strokeStyle = train_colors.hot;
    ctx.lineWidth = 4;
    ctx.globalAlpha = 0.45 + beat*0.5;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 60 + 26*Math.min(7, p.t), 0, Math.PI*2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    boss_duel_text(`HEAD ON IN ${Math.ceil(p.t)}`, p.x, p.y - 70, train_colors.hot, 1, 19);
}

// The wagons behind the one you aim at, lit: what comes loose with it
function train_render_cut()
{
    const v = train_run.aim;
    if (!v || (v.hp <= 0) || (v.task?.part !== 'wagon')) {
        return;
    }
    const {cars} = v.task.train;
    const from = cars.length - train_behind(v);
    ctx.strokeStyle = train_colors.loose;
    ctx.lineWidth = 2.5;
    for (let i = from; i < cars.length; ++i) {
        if (cars[i].came && in_view(cars[i], 70)) {
            // the light runs back from the cut
            ctx.globalAlpha = 0.25 + 0.6*Math.max(0, Math.sin(clock*7 - (i - from)*0.8));
            train_outline(cars[i], 48, 32);
        }
    }
    ctx.globalAlpha = 1;
}

function train_render_dome(car)
{
    if (car.off_line || !in_view(car, train_dome + 20)) {
        return;
    }
    const r = train_dome*(1 + 0.008*Math.sin(clock*3 + car.seed*9));
    ctx.globalAlpha = 0.8 + (car.struck/0.3)*0.2;
    ctx.drawImage(train_dome_art(), car.x - r, car.y - r, r*2, r*2);
    if (car.struck) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 5*(car.struck/0.3);
        ctx.beginPath();
        ctx.arc(car.x, car.y, r - 3, 0, Math.PI*2);
        ctx.stroke();
    }
    ctx.globalAlpha = 1;
}

// A tug, its line to the wagon it has hold of and how long until it jumps away with it
function train_render_tug(v)
{
    const {car, hold} = v.task;
    if (!in_view(v, 200)) {
        return;
    }
    const share = clamp(hold/arcade_mode_pick(train_tug_times), 0, 1);
    if (car && hold) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = train_colors.tug;
        for (const [width, light] of [[14, 0.25], [4, 0.9]]) {
            ctx.lineWidth = width;
            ctx.globalAlpha = light*(0.75 + 0.25*Math.sin(clock*24));
            ctx.beginPath();
            ctx.moveTo(v.x, v.y);
            ctx.lineTo(car.x, car.y);
            ctx.stroke();
        }
        arcade_glow(car.x, car.y, 60 + share*60, train_colors.tug, 0.3 + share*0.5);
        ctx.restore();
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    arcade_glow(v.x - Math.cos(v.angle)*30, v.y - Math.sin(v.angle)*30, 34, train_colors.mark, 0.7);
    ctx.restore();
    const {art, size} = train_tug_art;
    sprite_draw_box(world_art(art) || art, (v.flash > 0) ? '#ffffff' : v.color, size, v.x, v.y, v.angle);
    if (hold) {
        ctx.strokeStyle = '#10151ccc';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(v.x, v.y, 46, 0, Math.PI*2);
        ctx.stroke();
        ctx.strokeStyle = train_colors.tug;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(v.x, v.y, 46, -Math.PI/2, -Math.PI/2 + Math.PI*2*share);
        ctx.stroke();
    }
}

// The light over the place of a crash, for as long as it runs and a moment after
function train_render_glow(crash)
{
    if (in_view(crash, 500)) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const light = (crash.over < Infinity) ? Math.max(0, 1 - (train_run.t - crash.over)/1.6) : 1;
        arcade_glow(crash.x, crash.y, 340, train_colors.hot, 0.4*light);
        ctx.restore();
    }
}

// How many wagons a crash has taken so far, then what it paid
function train_render_count(crash)
{
    if (crash.done < 2) {
        return;
    }
    const age = train_run.t - crash.over;
    const over = crash.over < Infinity;
    const n = Math.min(crash.wagons, crash.done);
    const paid = [crash.points && `+${ui_number(crash.points)}`, crash.pay && `◆ +${crash.pay}`].filter(Boolean).join('  ');
    arcade_count_draw(crash.text, `${n} WAGONS`, over ? paid : '', {
        size: 26 + Math.min(20, n)*1.7,
        pop: over ? age : 0.12,
        rise: over ? age : 0,
        alpha: over ? clamp((2 - age)/0.5, 0, 1) : 1,
        color: (n >= 12) ? '#ffe38a' : train_colors.core,
        dark: '#1c0d04d0',
    });
}

// On the screen's edge, for what is out of view: a tug at work, the wagons that stand loose, a switch to throw in time,
// the trains
function train_render_marks()
{
    const s = train_run;
    if (!s.stage || s.over || (state !== 'playing')) {
        return;
    }
    for (const v of enemies) {
        if ((v.hp > 0) && (v.task?.part === 'tug') && v.task.hold) {
            train_mark(v, 'TUG', train_colors.tug);
        }
    }
    for (const rake of s.rakes) {
        train_mark(rake.cars[Math.floor(rake.cars.length/2)], (rake.due < Infinity) ? `LOOSE · TRAIN IN ${Math.ceil(rake.due)} S` : 'LOOSE', train_colors.loose);
    }
    const thrown = s.switches.some(v => v.thrown);
    for (const v of s.switches) {
        if (v.thrown || (!thrown && (train_switch_due(v) < train_switch_time))) {
            train_mark(v, v.thrown ? 'THROWN' : 'SWITCH', train_colors.switch);
        }
    }
    for (const train of s.trains) {
        if (train.engine.came && !train.boss) {
            train_mark(train.engine, 'TRAIN', train_colors.mark);
        }
    }
}

function train_mark(p, text, color)
{
    if (in_view(p, 0)) {
        return;
    }
    const m = hud_edge_marker(radar_screen(p), 40);
    if (m.offscreen) {
        draw_edge_marker(m, `${text} · ${radar_distance_text(distance(p, player))}`, color);
    }
}

// On the minimap and the map (charting.js), under their icons, `sx` and `sy` their scale: the rails, the trains, the
// loose wagons, the switches and the tugs
function train_render_map(draw, sx, sy, w, h, left = 0, top = 0)
{
    const s = train_run;
    if (!s.stage) {
        return;
    }
    function dot(p, r, color) {
        draw.fillStyle = color;
        draw.beginPath();
        draw.arc(p.x*sx, p.y*sy, r, 0, Math.PI*2);
        draw.fill();
    }
    draw.save();
    draw.translate(-left*sx, -top*sy);
    draw.lineJoin = 'round';
    draw.strokeStyle = '#ffcf7a88';
    draw.lineWidth = 1.5;
    for (const {x, y} of s.tracks) {
        draw.beginPath();
        for (let i = 0; i < x.length; i += 4) {
            draw.lineTo(x[i]*sx, y[i]*sy);
        }
        draw.closePath();
        draw.stroke();
    }
    draw.strokeStyle = train_colors.hot;
    draw.lineWidth = 3;
    for (const train of s.trains) {
        const all = [train.engine, ...train.cars].filter(v => v.came && !v.gone);
        draw.beginPath();
        for (const v of all) {
            draw.lineTo(v.x*sx, v.y*sy);
        }
        draw.stroke();
        if (all.length) {
            dot(all[0], 3.6, '#fff1cf');
        }
    }
    for (const v of s.switches) {
        dot(v, 3, v.thrown ? train_colors.switch : '#bfe6ff');
    }
    for (const rake of s.rakes) {
        for (const car of rake.cars) {
            dot(car, 2.4, train_colors.loose);
        }
    }
    draw.restore();
}

// The Crescent as the engine of the last train: its fire behind it and its light before it, under its hull
function train_boss_draw(v, s, d)
{
    if (!d.train) {
        return;
    }
    const {speed, pace} = d.train;
    ctx.save();
    ctx.translate(v.x, v.y);
    ctx.rotate(v.angle);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.34;
    ctx.drawImage(train_beam(), 60, -210, 560, 420);
    arcade_glow(-90, 0, 90 + 50*clamp(speed/pace, 0, 1.4), train_colors.hot, 0.75);
    ctx.restore();
}

// Over its hull: a shell of light no gun breaks, or its core lit while it stands open
function train_boss_over(v, s)
{
    if (s.exposed > 0) {
        boss_glow(v.x, v.y, v.r*(0.5 + Math.sin(clock*8)*0.04), '#9df6ff', 0.95);
        return;
    }
    const r = v.r + 30;
    ctx.globalAlpha = 0.85;
    ctx.drawImage(train_dome_art(), v.x - r, v.y - r, r*2, r*2);
    ctx.globalAlpha = 1;
}

// The dome: a skin of light over a pattern of cells, brighter to its rim
function train_dome_art()
{
    train_paint.dome = train_paint.dome || arcade_canvas(512, function (draw) {
        const g = draw.createRadialGradient(220, 200, 40, 256, 256, 252);
        g.addColorStop(0, '#6fd8ff12');
        g.addColorStop(0.72, '#6fd8ff24');
        g.addColorStop(0.95, '#8fe4ff6a');
        g.addColorStop(1, '#d6f7ffb0');
        draw.beginPath();
        draw.arc(256, 256, 250, 0, Math.PI*2);
        draw.fillStyle = g;
        draw.fill();
        draw.save();
        draw.clip();
        draw.strokeStyle = '#bdf0ff26';
        draw.lineWidth = 2;
        const r = 27;
        for (let row = 0; row*r*1.5 < 560; ++row) {
            for (let col = 0; col*r*Math.sqrt(3) < 560; ++col) {
                const x = (col + (row % 2)/2)*r*Math.sqrt(3);
                const y = row*r*1.5;
                draw.beginPath();
                for (let i = 0; i < 6; ++i) {
                    draw.lineTo(x + Math.sin(i*Math.PI/3)*r, y + Math.cos(i*Math.PI/3)*r);
                }
                draw.closePath();
                draw.stroke();
            }
        }
        draw.restore();
        draw.strokeStyle = '#d6f7ff';
        draw.lineWidth = 4;
        draw.beginPath();
        draw.arc(256, 256, 250, 0, Math.PI*2);
        draw.stroke();
    });
    return train_paint.dome;
}

// The engine's light: a cone, brightest where it leaves the lamp and along its middle, with no edge to it
function train_beam()
{
    train_paint.beam = train_paint.beam || arcade_canvas(256, function (draw) {
        const g = draw.createRadialGradient(0, 128, 0, 0, 128, 256);
        g.addColorStop(0, '#fff2c820');
        g.addColorStop(0.35, '#ffe9a812');
        g.addColorStop(1, '#ffe9a800');
        draw.fillStyle = g;
        draw.globalCompositeOperation = 'lighter';
        for (let i = 1; i <= 16; ++i) {
            const half = 116*i/16;
            draw.beginPath();
            draw.moveTo(0, 128 - 3 - i*0.6);
            draw.lineTo(256, 128 - half);
            draw.lineTo(256, 128 + half);
            draw.lineTo(0, 128 + 3 + i*0.6);
            draw.fill();
        }
    });
    return train_paint.beam;
}
