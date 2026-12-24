// How Dustfall's desert looks (its rules: arcade_worm.js): the sand at dusk with the light from the top left, your line
// in it, the worm (rings along the way its head has gone, rising out of the sand and sinking into it), the crawlers and
// the runners, and what is said over them.

// the sand's tile: so many px, each so many m; and a second one, far larger, that keeps the first from repeating; the
// desert is painted with both once, `edge` m past the map each way, and each frame shows its part of that
const worm_sand_tile = {px: 512, m: 2, shade_px: 128, shade_m: 23, edge: 60};
// its colours by how a slope lies to the light: in the dunes' shadow, on the flat, on their crests
const worm_sand_ramp = [[0, 52, 27, 34], [0.4, 112, 68, 44], [0.62, 158, 101, 60], [1, 226, 164, 100]];
let worm_desert = null;
let worm_puff_art = null;
let worm_puffs = [];
pictures_keep(function () {
    worm_desert = null;
    worm_puff_art = null;
});
// when the last picture was drawn, and the time since then (s), by which dust is thrown up
const worm_frame = {at: 0, dt: 0};
// The ridge over the worm where it is under the sand, a layer after the other: colour, how far off its middle (m, at its
// size 1), half its width, how strong; each laid so many times, narrower each time, so that its edge is soft
const worm_ridge_layers = [['#23101a', 15, 17, 62, 0.15, 5], ['#94603a', 1, 1, 56, 0.24, 5], ['#c68d58', -8, -9, 36, 0.2, 5], ['#efc78f', -13, -15, 15, 0.2, 3]];

// The desert, all of it. Its dunes: a long rise and a short drop, bent, with ripples across them, lit by their slope
function worm_desert_get()
{
    if (worm_desert) {
        return worm_desert;
    }
    const {px, m, shade_px, shade_m, edge} = worm_sand_tile;
    const random = visual_random_from_seed(4711);
    const tile = arcade_canvas(px, function (draw) {
        const image = draw.createImageData(px, px);
        const high = new Float32Array(px*px);
        const k = Math.PI*2/px;
        for (let y = 0; y < px; ++y) {
            for (let x = 0; x < px; ++x) {
                const wx = x + 23*Math.sin(k*y*2 + 1.3) + 11*Math.sin(k*(x + y*3));
                const wy = y + 20*Math.sin(k*x*2 + 0.4) + 9*Math.sin(k*(y*2 - x*3) + 2);
                let a = ((wx*2 + wy*3)/px) % 1;
                a = (a < 0) ? a + 1 : a;
                const rise = (a < 0.72) ? a/0.72 : (1 - a)/0.28;
                const swell = 0.5 + 0.5*Math.sin(k*(wx*5 - wy*2) + 2*Math.sin(k*wy*3));
                const ripple = Math.sin(k*(wx*20 + wy*31) + 3*Math.sin(k*wx*4));
                high[y*px + x] = rise*rise*(3 - 2*rise)*29 + swell*8 + ripple*0.55*(0.35 + 0.65*swell);
            }
        }
        for (let y = 0; y < px; ++y) {
            for (let x = 0; x < px; ++x) {
                const here = high[y*px + x];
                const slope = (high[y*px + ((x + 1) % px)] - here)*0.8 + (high[((y + 1) % px)*px + x] - here)*0.62;
                const light = clamp(0.44 + slope*0.5, 0, 0.999);
                const next = worm_sand_ramp.findIndex(v => v[0] > light);
                const from = worm_sand_ramp[next - 1];
                const to = worm_sand_ramp[next];
                const k = (light - from[0])/(to[0] - from[0]);
                const tall = 0.84 + here/38*0.26;
                const grain = (random() - 0.5)*9;
                const i = (y*px + x)*4;
                for (let c = 0; c < 3; ++c) {
                    image.data[i + c] = (from[c + 1] + (to[c + 1] - from[c + 1])*k)*tall + grain;
                }
                image.data[i + 3] = 255;
            }
        }
        draw.putImageData(image, 0, 0);
    });
    const shade = arcade_canvas(shade_px, function (draw) {
        for (let i = 0; i < 26; ++i) {
            const x = random()*shade_px;
            const y = random()*shade_px;
            const r = 12 + random()*26;
            const dark = random() < 0.6;
            for (const [ox, oy] of [[0, 0], [shade_px, 0], [-shade_px, 0], [0, shade_px], [0, -shade_px]]) {
                const g = draw.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
                g.addColorStop(0, dark ? '#2a101c44' : '#ffc88a26');
                g.addColorStop(1, dark ? '#2a101c00' : '#ffc88a00');
                draw.fillStyle = g;
                draw.fillRect(0, 0, shade_px, shade_px);
            }
        }
    });
    const [wide, high] = worm_ground.extent;
    worm_desert = picture_canvas((wide + edge*2)/m, (high + edge*2)/m);
    const draw = worm_desert.getContext('2d', {alpha: false});
    for (const [art, k] of [[tile, 1], [shade, shade_m/m]]) {
        const pattern = draw.createPattern(art, 'repeat');
        pattern.setTransform(new DOMMatrix([k, 0, 0, k, edge/m, edge/m]));
        draw.fillStyle = pattern;
        draw.fillRect(0, 0, worm_desert.width, worm_desert.height);
    }
    return worm_desert;
}

// Its drawings (src/sprites/worlds/dustfall/): how wide each is drawn (m), and where the middle of one lies whose own
// middle is not its place (the jaw's is its root, the harvester's its hull's)
const worm_sizes = {'worm-ring': 170, 'worm-ring-thorn': 170, 'worm-ring-lamp': 170, 'worm-tail': 170, 'worm-crown': 170, 'worm-jaw': 176, 'worm-maw': 120, 'crawler': 86, 'tanker': 86, 'crawler-gun': 64, 'hauler': 156, 'harpooner': 98, 'runner': 74, 'harvester': 404, 'saw-blade': 136};
const worm_offsets = {'worm-jaw': [46, 20], 'harvester': [14, 0]};

// One of them at a place, turned to `angle`, `k` times its size
function worm_sprite_draw(name, x, y, angle, k = 1, alpha = 1, pose = null)
{
    const [ox, oy] = worm_offsets[name] || [0, 0];
    const px = x + (Math.cos(angle)*ox - Math.sin(angle)*oy)*k;
    const py = y + (Math.sin(angle)*ox + Math.cos(angle)*oy)*k;
    sprite_draw_box(world_art(name) || name, null, worm_sizes[name]*k, px, py, angle, alpha, 0, ctx, pose);
}

// A vehicle's gun, `k` times its drawing's size, its barrel back from the shot it fired at `fired`
function worm_gun_draw(x, y, angle, k, alpha, fired)
{
    const back = turret_kick(time - (fired ?? -Infinity), 0.14);
    worm_sprite_draw('crawler-gun', x, y, angle, k, alpha, back ? {guns: [7*k*back]} : null);
}

// Where the pieces bitten out of the standing harvester were
const worm_hull_holes = [[84, -46], [-92, 44], [-20, -62], [30, 60]];

// One of its tracks, whole or with bites out of it; `turn` m gone
function worm_track_draw(v, turn)
{
    const k = v.left/v.bites;
    ctx.fillStyle = '#231a1e';
    ctx.strokeStyle = '#0d0708';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-58*k - 4, -23, 116*k + 8, 46, 10);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#6a5650';
    ctx.lineWidth = 3;
    for (let x = -52 + ((turn % 13) + 13) % 13; x < 54; x += 13) {
        if (Math.abs(x) < 56*k) {
            ctx.beginPath();
            ctx.moveTo(x, -18);
            ctx.lineTo(x, 18);
            ctx.stroke();
        }
    }
    if (k < 1) {
        ctx.fillStyle = '#ff7a2a';
        ctx.beginPath();
        ctx.arc(58*k, 0, 7, 0, Math.PI*2);
        ctx.fill();
    }
}

// ---- the layers

function worm_render_ground()
{
    const s = worm_run;
    if (!s.stage) {
        return;
    }
    worm_frame.dt = clamp(clock - worm_frame.at, 0, 0.05);
    worm_frame.at = clock;
    arcade_ground_draw(worm_desert_get(), worm_sand_tile.m, -worm_sand_tile.edge, -worm_sand_tile.edge);
    // the shadows of what stands and flies
    ctx.fillStyle = '#0a040866';
    for (const v of ore_nodes) {
        if ((v.hp > 0) && in_view(v, v.r*2)) {
            worm_rock_shadow(v);
        }
    }
    worm_render_line();
    for (const v of [...enemies.filter(vv => vv.hp > 0), player]) {
        if (v && in_view(v, 80) && !(v.swallowed > 0)) {
            ctx.beginPath();
            ctx.ellipse(v.x + 24, v.y + 28, v.r*1.05, v.r*0.8, v.angle || 0, 0, Math.PI*2);
            ctx.fill();
        }
    }
    worm_render_spot();
    for (const v of s.herd) {
        worm_render_crawler(v);
    }
    worm_render_harvester();
}

// A rock's shadow, of its own outline (render_world_ore draws the rock); a round one while its drawing loads
function worm_rock_shadow(v)
{
    const x = v.x + v.r*0.4;
    const y = v.y + v.r*0.46;
    const raster = sprite_raster(ore_art(v), v.resource ? ore_color(v) : null, 128);
    if (!raster) {
        ctx.beginPath();
        ctx.arc(x, y, v.r, 0, Math.PI*2);
        ctx.fill();
        return;
    }
    const size = v.r*2.6;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(v.angle);
    ctx.globalAlpha = 0.4;
    ctx.drawImage(sprite_tint(raster, '#0a0408', 1), -size/2, -size/2, size, size);
    ctx.restore();
}

function worm_render_harvester()
{
    const {harvester: v} = worm_run;
    if (!v || v.gone || !in_view(v, 240)) {
        return;
    }
    const come = clamp(v.came/2, 0, 1);
    ctx.save();
    ctx.globalAlpha = come;
    ctx.translate(v.x, v.y);
    ctx.fillStyle = '#0a040888';
    ctx.save();
    ctx.translate(26, 32);
    ctx.rotate(v.a);
    ctx.fillRect(-172, -108, 350, 216);
    ctx.restore();
    ctx.rotate(v.a);
    for (const track of v.tracks) {
        if (track.left > 0) {
            ctx.save();
            ctx.translate(track.x, track.y);
            worm_track_draw(track, track.turn);
            ctx.restore();
        }
    }
    worm_sprite_draw('harvester', 0, 0, 0, 1, come);
    // the pieces bitten out of its hull
    for (let i = v.left; i < arcade_mode_pick(worm_harvester.hull); ++i) {
        const [x, y] = worm_hull_holes[i % worm_hull_holes.length];
        ctx.fillStyle = '#1a0a07';
        ctx.strokeStyle = worm_colors.hot;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(x, y, 34, 0, Math.PI*2);
        ctx.fill();
        ctx.stroke();
    }
    for (const gun of v.guns) {
        worm_gun_draw(gun.x, gun.y, gun.aim - v.a, worm_guns.harvester.k, come, gun.fired);
    }
    ctx.restore();
    if (worm_dusts(22)) {
        const at = worm_track_at(v, {x: 16, y: (Math.random() < 0.5) ? -35 : 35});
        worm_puff(at.x, at.y, 20, 1.6, 26, -40);
    }
    for (const track of v.tracks) {
        if (track.gold > 0.05) {
            worm_render_due(worm_track_at(v, track), 66, track.gold);
        }
    }
    if (v.gold > 0.05) {
        worm_render_due(v, 190, v.gold);
    }
}

// Your line: a furrow, bright where it is fresh; and the end of the last one, where the worm still runs to its spot
function worm_render_line()
{
    const {line, worm: w, silent} = worm_run;
    if (w?.mode === 'under') {
        worm_furrow_draw(w.trail, false);
    }
    if (w && (line.length > 1)) {
        const loud = silent < worm_silent_after;
        worm_furrow_draw(loud ? [...line, player] : line, loud);
    }
}

function worm_furrow_draw(all, loud)
{
    if (all.length < 2) {
        return;
    }
    ctx.save();
    ctx.lineCap = ctx.lineJoin = 'round';
    arcade_path(all.map(v => ({x: v.x + 3, y: v.y + 4})));
    ctx.strokeStyle = '#1c0d0b99';
    ctx.lineWidth = 15;
    ctx.stroke();
    arcade_path(all);
    ctx.strokeStyle = `${worm_colors.line}55`;
    ctx.lineWidth = 9;
    ctx.stroke();
    ctx.strokeStyle = worm_colors.line;
    ctx.globalAlpha = loud ? 0.9 : 0.5;
    ctx.lineWidth = 3.4;
    ctx.stroke();
    ctx.restore();
}

// Where it will come up: a ring in the sand, that sinks as it is there
function worm_render_spot()
{
    const s = worm_run;
    const {worm: w, spot} = s;
    if (!spot || !w) {
        return;
    }
    const reach = worm_rise.reach*worm_size(w)*(spot.wide || 1);
    const soon = (w.mode === 'rise') ? 1 - clamp(w.left/worm_rise.warns, 0, 1) : 0;
    const up = w.mode === 'maw';
    ctx.save();
    ctx.fillStyle = '#12070a';
    ctx.globalAlpha = up ? 0.75 : 0.18 + soon*0.4;
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, reach*(up ? 1 : 0.98), 0, Math.PI*2);
    ctx.fill();
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = worm_colors.gold;
    ctx.lineWidth = 3/zoom;
    ctx.setLineDash([16, 12]);
    ctx.lineDashOffset = -clock*30;
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, reach, 0, Math.PI*2);
    ctx.stroke();
    ctx.restore();
}

function worm_render_crawler(v)
{
    if (!in_view(v, 70)) {
        return;
    }
    const come = clamp(v.came/1.1, 0, 1);
    ctx.save();
    ctx.globalAlpha = come;
    ctx.translate(v.x, v.y);
    ctx.fillStyle = '#0a040877';
    ctx.beginPath();
    ctx.ellipse(9, 11, 38, 24, v.a, 0, Math.PI*2);
    ctx.fill();
    ctx.rotate(v.a);
    worm_sprite_draw(v.kind, 0, 0, 0, 1, come);
    // the bites out of it
    ctx.fillStyle = '#ff7a2a';
    for (let i = v.bites; i < worm_prey[v.kind].bites; ++i) {
        ctx.beginPath();
        ctx.arc(-30 + i*22, (i % 2) ? 14 : -14, 11, 0, Math.PI*2);
        ctx.fill();
    }
    if (v.armed) {
        worm_gun_draw(worm_guns[v.kind].x, 0, v.aim - v.a, worm_guns[v.kind].k, come, v.fired);
    }
    ctx.restore();
    if (v.heat > 0.05) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        arcade_glow(v.x, v.y, v.r*2, worm_colors.hot, 0.7*Math.min(1, v.heat));
        ctx.restore();
    }
    if ((come < 1) && worm_dusts(40)) {
        worm_puff(v.x + rand(-30, 30), v.y + rand(-20, 20), 44, 0.4);
    }
    if (v.gold > 0.05) {
        // (on its back all of them are yours: fainter, or the sand is full of rings)
        worm_render_due(v, v.r*1.65, v.gold*(worm_rides() ? 0.45 : 1));
    }
}

// The mark on one it would take now
function worm_render_due(v, r, k)
{
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    arcade_glow(v.x, v.y, r*2.1, worm_colors.gold, 0.38*k);
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = k;
    ctx.strokeStyle = worm_colors.gold;
    ctx.lineWidth = 2.6/zoom;
    ctx.beginPath();
    ctx.arc(v.x, v.y, r, 0, Math.PI*2);
    ctx.stroke();
    ctx.restore();
}

// Whether dust is thrown up in this picture somewhere, so many times a second
function worm_dusts(rate)
{
    return Math.random() < rate*worm_frame.dt;
}

// A puff of dust that spreads and thins
function worm_puff(x, y, r, life, vx = 0, vy = 0)
{
    if (worm_puffs.length < 420) {
        worm_puffs.push({x, y, r, life, vx, vy, at: clock});
    }
}

function worm_render_puffs()
{
    worm_puff_art = worm_puff_art || arcade_canvas(64, function (draw) {
        const g = draw.createRadialGradient(32, 32, 0, 32, 32, 32);
        g.addColorStop(0, '#e9bd86cc');
        g.addColorStop(0.45, '#b97f4e66');
        g.addColorStop(1, '#8a563600');
        draw.fillStyle = g;
        draw.fillRect(0, 0, 64, 64);
    });
    worm_puffs = worm_puffs.filter(v => (clock - v.at < v.life) && (clock >= v.at));
    for (const v of worm_puffs) {
        const t = clock - v.at;
        const k = t/v.life;
        const r = v.r*(1 + k*1.3);
        const at = {x: v.x + v.vx*t, y: v.y + v.vy*t};
        if (in_view(at, r)) {
            ctx.globalAlpha = (1 - k)*0.55;
            ctx.drawImage(worm_puff_art, at.x - r, at.y - r, r*2, r*2);
        }
    }
    ctx.globalAlpha = 1;
}

// Under the raiders: the worm where it is low
function worm_render_under()
{
    const s = worm_run;
    if (!s.stage || !s.worm || ((s.worm.mode === 'sleep') && !s.worm.comes)) {
        return;
    }
    worm_render_body(s.worm);
}

// Where it goes under the sand: a ridge along each run of rings that are not out of it, dark on the side away from the
// light, lit on the other, with a crest
function worm_render_ridge(places, size)
{
    const runs = [];
    let run = null;
    for (const p of places) {
        if (p.z > 0.24) {
            run = null;
            continue;
        }
        if (!run || (run[run.length - 1].i - p.i > 1)) {
            run = [];
            runs.push(run);
        }
        run.push(p);
    }
    for (const all of runs) {
        if (all.length < 2) {
            continue;
        }
        // (the deeper, the lower and narrower)
        const deep = clamp(1 + all.reduce((sum, v) => sum + Math.min(0, v.z), 0)/all.length*0.55, 0.3, 1);
        for (const [color, ox, oy, half, alpha, times] of worm_ridge_layers) {
            ctx.fillStyle = color;
            ctx.globalAlpha = alpha*deep;
            for (let i = 0; i < times; ++i) {
                worm_ridge_path(all, ox*size*deep, oy*size*deep, half*size*(0.7 + 0.3*deep)*(1 - i*0.16));
                ctx.fill();
            }
        }
        worm_ridge_creases(all, size, deep);
    }
    ctx.globalAlpha = 1;
}

// The sand sinks a little between its rings: a bowed crease across the ridge at each
function worm_ridge_creases(all, size, deep)
{
    ctx.beginPath();
    for (let i = 1; i < all.length - 1; ++i) {
        const {x, y, a, k} = all[i];
        const end = Math.min(1, Math.min(i, all.length - 1 - i)/3);
        const half = 30*size*k*end*(0.7 + 0.3*deep);
        const ux = Math.cos(a);
        const uy = Math.sin(a);
        ctx.moveTo(x - uy*half - 6, y + ux*half - 7);
        ctx.quadraticCurveTo(x + ux*17*size - 6, y + uy*17*size - 7, x + uy*half - 6, y - ux*half - 7);
    }
    ctx.strokeStyle = '#57301f';
    ctx.lineWidth = 4*size;
    ctx.globalAlpha = 0.34*deep;
    ctx.stroke();
}

// The outline of a run of rings `half` m to each side, narrowing at both its ends and toward the tail
function worm_ridge_path(all, ox, oy, half)
{
    const last = all.length - 1;
    const edge = [];
    for (const side of [1, -1]) {
        for (let k = 0; k <= last; ++k) {
            const i = (side > 0) ? k : last - k;
            const p = all[i];
            const end = Math.min(1, (Math.min(i, last - i) + 0.2)/2.2);
            const wide = half*p.k*Math.sqrt(end)*side;
            edge.push({x: p.x + ox - Math.sin(p.a)*wide, y: p.y + oy + Math.cos(p.a)*wide});
        }
    }
    // (round the corners: from the middle of one side of it to the middle of the next)
    ctx.beginPath();
    for (const [i, v] of edge.entries()) {
        const next = edge[(i + 1) % edge.length];
        const x = (v.x + next.x)/2;
        const y = (v.y + next.y)/2;
        if (i === 0) {
            const before = edge[edge.length - 1];
            ctx.moveTo((v.x + before.x)/2, (v.y + before.y)/2);
        }
        ctx.quadraticCurveTo(v.x, v.y, x, y);
    }
    ctx.closePath();
}

// How much larger a part of it looks at a height: a little more out of the sand, and much more in a leap
function worm_near(z)
{
    return 0.88 + 0.16*clamp(z, 0, 1) + 0.15*Math.max(0, z - 1);
}

// Its body: a ridge where it is under, its shadow and its rings where it is out, from the tail to the neck
function worm_render_body(w)
{
    const size = worm_size(w);
    const n = Math.floor(w.grown);
    const places = [];
    for (let i = n; i >= 1; --i) {
        const p = worm_ring_at(w, i, {x: 0, y: 0, a: 0, z: 0});
        p.i = i;
        p.k = worm_taper(i, n + 1);
        if (in_view(p, 130)) {
            places.push(p);
        }
    }
    ctx.save();
    worm_render_ridge(places, size);
    ctx.fillStyle = '#0a0408';
    for (const p of places) {
        if (p.z > 0) {
            const off = 10 + p.z*34 + Math.max(0, p.z - 1)*46;
            ctx.globalAlpha = 0.32*Math.min(1, p.z*2.5)/(1 + Math.max(0, p.z - 1)*0.5);
            ctx.beginPath();
            ctx.ellipse(p.x + off, p.y + off*1.05, 40*size, 50*size*p.k, p.a, 0, Math.PI*2);
            ctx.fill();
        }
    }
    let before = null;
    for (const p of places) {
        // it throws up dust where it goes into the sand and comes out of it
        if (before && ((before.z > 0) !== (p.z > 0)) && worm_dusts(17)) {
            const side = (Math.random() < 0.5) ? 1 : -1;
            worm_puff(p.x - Math.sin(p.a)*side*48*size, p.y + Math.cos(p.a)*side*48*size, 30*size, 0.8, -Math.sin(p.a)*side*50, Math.cos(p.a)*side*50);
        }
        before = p;
        if (p.z <= 0) {
            continue;
        }
        const bulge = w.gulps.reduce((sum, v) => sum + (v.you ? 0.3 : 0.24)*Math.exp(-(p.i - v.at)*(p.i - v.at)/1.7), 0);
        const k = p.k*size*worm_near(p.z)*(1 + bulge);
        const name = (p.i === n) ? 'worm-tail' : (p.i % 4 === 2) ? 'worm-ring-thorn' : (p.i % 4) ? 'worm-ring' : 'worm-ring-lamp';
        worm_sprite_draw(name, p.x, p.y, p.a, k, clamp(p.z*5, 0, 1));
    }
    ctx.restore();
    // (what it holds is in its jaws: its head is drawn over that, worm_render_over)
    if (w.mode !== 'holds') {
        worm_render_head(w, size);
    }
}

function worm_render_head(w, size)
{
    if ((w.mode === 'maw') && w.spot) {
        worm_render_maw(w, size);
        return;
    }
    if (w.z <= -0.2) {
        // the sand it throws up; more when it comes fast, before it wakes and when it comes for you
        const fast = ['sleep', 'mount'].includes(w.mode);
        for (let i = 0; i < (fast ? 4 : 1); ++i) {
            if (worm_dusts(24)) {
                const back = fast ? rand(0, 150) : 0;
                const side = rand(-24, 24)*(fast ? 2 : 1);
                worm_puff(w.x - Math.cos(w.a)*back - Math.sin(w.a)*side, w.y - Math.sin(w.a)*back + Math.cos(w.a)*side, (fast ? 38 : 28)*size, fast ? 1 : 0.7, -Math.sin(w.a)*side*1.6, Math.cos(w.a)*side*1.6);
            }
        }
        return;
    }
    const open = w.jaws;
    const show = clamp((w.z + 0.2)*4, 0, 1);
    ctx.save();
    ctx.globalAlpha = 0.34*show;
    ctx.fillStyle = '#0a0408';
    ctx.beginPath();
    const high = 20 + w.z*24 + Math.max(0, w.z - 1)*56;
    ctx.ellipse(w.x + Math.cos(w.a)*30 + high, w.y + Math.sin(w.a)*30 + high + 2, 84*size, (50 + open*30)*size, w.a, 0, Math.PI*2);
    ctx.fill();
    ctx.globalAlpha = show;
    ctx.translate(w.x, w.y);
    ctx.rotate(w.a);
    ctx.scale(1.08*size*worm_near(w.z), 1.08*size*worm_near(w.z));
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    arcade_glow(74, 0, 92, (w.burns > 0) ? worm_colors.gold : worm_colors.maw, (0.25 + open*0.5)*show);
    ctx.restore();
    ctx.globalAlpha = show;
    ctx.save();
    ctx.translate(34, 0);
    ctx.scale(0.5 + open*0.62, 0.52 + open*0.5);
    worm_sprite_draw('worm-maw', 0, 0, 0, 1, show);
    ctx.restore();
    for (const k of [-1, 1]) {
        ctx.save();
        ctx.scale(1, k);
        worm_sprite_draw('worm-jaw', 14, 6 + open*12, 0.02 + open*0.62, 1, show);
        ctx.restore();
    }
    worm_sprite_draw('worm-crown', 0, 0, 0, 1, show);
    ctx.restore();
    if (worm_dusts(24)) {
        const side = (Math.random() < 0.5) ? 1 : -1;
        worm_puff(w.x - Math.sin(w.a)*side*50*size, w.y + Math.cos(w.a)*side*50*size, 26*size, 0.9, -Math.sin(w.a)*side*60, Math.cos(w.a)*side*60);
    }
}

// Its mouth from above as it comes up: a ring of jaws round a throat, closing
function worm_render_maw(w, size)
{
    const {spot, jaws} = w;
    const reach = worm_rise.reach*size*(spot.wide || 1);
    const up = 1 - clamp((w.left - worm_rise.stays*0.8)/(worm_rise.stays*0.2), 0, 1);
    ctx.save();
    ctx.translate(spot.x, spot.y);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    arcade_glow(0, 0, reach*1.5, worm_colors.maw, 0.5*jaws);
    ctx.restore();
    ctx.save();
    ctx.scale(reach/58*(0.35 + 0.65*jaws)*up, reach/58*(0.35 + 0.65*jaws)*up);
    worm_sprite_draw('worm-maw', 0, 0, 0);
    ctx.restore();
    const n = 6;
    for (let i = 0; i < n; ++i) {
        ctx.save();
        ctx.rotate(i/n*Math.PI*2 + 0.3);
        ctx.translate(reach*(0.9 - (1 - jaws)*0.52)*up, 0);
        ctx.rotate(Math.PI - 0.12);
        ctx.scale(reach/150*(1.1 - jaws*0.45), reach/150*1.15);
        worm_sprite_draw('worm-jaw', -10, -20, 0);
        ctx.restore();
    }
    ctx.restore();
}

function worm_render_over()
{
    const s = worm_run;
    if (!s.stage) {
        return;
    }
    for (const v of enemies) {
        if ((v.hp > 0) && (v.task?.part === 'runner') && in_view(v, 60)) {
            worm_sprite_draw('runner', v.x, v.y, v.angle, 1.1);
            if (v.task.gold > 0.05) {
                worm_render_due(v, 32, v.task.gold);
            }
        }
        if ((v.hp > 0) && (v.task?.part === 'harpooner')) {
            worm_render_harpooner(v);
        }
    }
    if (s.worm.mode === 'holds') {
        worm_render_head(s.worm, worm_size(s.worm));
    }
    worm_render_breath();
    worm_render_aim();
    worm_render_puffs();
}

// A harpooner and its line, slack in the air or fast in the worm
function worm_render_harpooner(v)
{
    const {worm: w} = worm_run;
    const {task} = v;
    const line = task.cable || task.shot;
    if (line && w) {
        const p = worm_ring_at(w, line.ring, {x: 0, y: 0, a: 0, z: 0});
        const k = task.shot ? clamp(task.shot.t/0.24, 0, 1) : 1;
        const x = v.x + (p.x - v.x)*k;
        const y = v.y + (p.y - v.y)*k;
        ctx.save();
        ctx.lineCap = 'round';
        for (const [color, wide] of [['#120a0c', 6], [worm_colors.cable, 2.6]]) {
            ctx.strokeStyle = color;
            ctx.lineWidth = wide;
            ctx.beginPath();
            ctx.moveTo(v.x, v.y);
            const shake_y = task.cable ? Math.sin(clock*40 + v.x)*3 : 0;
            ctx.quadraticCurveTo((v.x + x)/2, (v.y + y)/2 + shake_y, x, y);
            ctx.stroke();
        }
        ctx.fillStyle = '#ff8a5e';
        ctx.beginPath();
        ctx.arc(x, y, 7, 0, Math.PI*2);
        ctx.fill();
        ctx.restore();
    }
    if (!in_view(v, 60)) {
        return;
    }
    worm_sprite_draw('harpooner', v.x, v.y, v.angle, 1.1);
    if (task.gold > 0.05) {
        worm_render_due(v, 40, task.gold);
    }
}

// The Sawtooth's saw, under its bow: it turns, faster in a charge; stuck it stands, half of it in the sand. A gold ring
// round the whole of it while the worm's way goes over it
function worm_saw_draw(v, s, d)
{
    const stuck = s.exposed > 0;
    const runs = s.attack?.phase === 'run';
    d.turn = (d.turn || 0) + (stuck ? 0 : runs ? 0.5 : 0.17);
    const far = v.r*(stuck ? 1.72 : 1.6);
    const x = v.x + Math.cos(v.angle)*far;
    const y = v.y + Math.sin(v.angle)*far;
    const wide = v.r*2.5;
    const k = wide/worm_sizes['saw-blade'];
    ctx.save();
    if (stuck) {
        // (what is in the sand is not seen: a dark cut in it, and the blade as far as that)
        ctx.fillStyle = '#2a121acc';
        ctx.beginPath();
        ctx.ellipse(x + Math.cos(v.angle)*wide*0.2, y + Math.sin(v.angle)*wide*0.2, wide*0.13, wide*0.52, v.angle, 0, Math.PI*2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x - Math.cos(v.angle)*wide*0.8, y - Math.sin(v.angle)*wide*0.8, wide, 0, Math.PI*2);
        ctx.clip();
    }
    else {
        ctx.fillStyle = '#2a121a88';
        ctx.beginPath();
        ctx.ellipse(x + 18, y + 22, wide*0.48, wide*0.46, 0, 0, Math.PI*2);
        ctx.fill();
    }
    if (runs) {
        worm_sprite_draw('saw-blade', x, y, d.turn - 0.16, k, 0.4);
    }
    worm_sprite_draw('saw-blade', x, y, d.turn, k);
    ctx.restore();
    if (d.due) {
        worm_render_due(v, v.r*1.45, 1);
    }
}

// Sand thrown up round the saw, while it charges and while it is stuck
function worm_saw_over(v, s)
{
    const stuck = s.exposed > 0;
    if ((stuck || (s.attack?.phase === 'run')) && worm_dusts(stuck ? 15 : 40)) {
        const across = rand(-70, 70);
        worm_puff(v.x + Math.cos(v.angle)*v.r*2.2 - Math.sin(v.angle)*across, v.y + Math.sin(v.angle)*v.r*2.2 + Math.cos(v.angle)*across, 34, 0.8);
    }
}

// The way of its lunge, shown while it rears
function worm_render_aim()
{
    const {worm: w} = worm_run;
    if (!w || (w.mode !== 'rear') || !w.aim) {
        return;
    }
    const fixed = w.left < worm_lunge.fixed;
    const wide = worm_mouth.bite*worm_size(w)*1.2;
    ctx.save();
    ctx.translate(w.x, w.y);
    ctx.rotate(w.aim.a);
    const g = ctx.createLinearGradient(60, 0, w.aim.long, 0);
    g.addColorStop(0, fixed ? '#ff5a2aaa' : '#ff8a2e66');
    g.addColorStop(1, '#ff5a2a00');
    ctx.fillStyle = g;
    ctx.fillRect(60, -wide, w.aim.long - 60, wide*2);
    ctx.strokeStyle = fixed ? '#fff0c0' : worm_colors.hot;
    ctx.globalAlpha = 0.8;
    ctx.lineWidth = 2.4/zoom;
    ctx.setLineDash([18, 12]);
    ctx.lineDashOffset = -clock*160;
    for (const k of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(60, k*wide);
        ctx.lineTo(w.aim.long, k*wide);
        ctx.stroke();
    }
    ctx.restore();
}

function worm_render_breath()
{
    const {worm: w} = worm_run;
    if (!w || !(w.burns > 0) || (w.z < -0.2)) {
        return;
    }
    const m = worm_mouth_at(w);
    const reach = worm_fire.reach*worm_size(w);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 9; ++i) {
        const k = ((clock*2.6 + i/9) % 1);
        const a = w.a + Math.sin(i*7.3 + clock*9)*worm_fire.half*0.55;
        arcade_glow(m.x + Math.cos(a)*reach*k, m.y + Math.sin(a)*reach*k, 34 + k*92, (k < 0.4) ? worm_colors.gold : worm_colors.hot, 0.75*(1 - k));
    }
    ctx.restore();
}

function worm_render_top()
{
    const s = worm_run;
    if (!s.stage) {
        return;
    }
    if (s.due && !s.meal && (s.worm.mode !== 'maw')) {
        const at = s.spot || player;
        ctx.save();
        arcade_count_draw({x: at.x, y: at.y - 58/zoom}, `${s.due}`, '', {size: 26 + Math.min(16, s.due*2), color: worm_colors.gold, dark: '#2a1408'});
        ctx.restore();
    }
    for (const v of s.meals) {
        const over = v.over < Infinity;
        const rise = over ? s.t - v.over : 0;
        if (v.n < 2) {
            continue;
        }
        arcade_count_draw({x: v.x, y: v.y}, over ? `${v.n} ${v.ride ? 'FROM ITS BACK' : 'AT ONE GO'}` : `${v.n}`, over ? `+${ui_number(v.points)} ◆ +${v.pay}` : '', {size: 34 + Math.min(26, v.n*2), pop: over ? rise : s.t - v.at, rise, alpha: over ? clamp(1.6 - rise, 0, 1) : 1, color: worm_colors.gold, dark: '#2a1408'});
    }
    worm_render_clock();
    if (player.swallowed > 0) {
        worm_render_inside();
    }
}

// Round your ship: how long the next bite of a meal may take; on the worm's head, how long the ride still is
function worm_render_clock()
{
    const {meal, t, ride, worm: w} = worm_run;
    const rides = ride && (w.mode === 'ridden');
    if (!rides && (!meal || meal.ride || (meal.n < 2) || (player.swallowed > 0))) {
        return;
    }
    const left = clamp(rides ? ride.left/arcade_mode_pick(worm_ride.lasts) : 1 - (t - meal.at)/worm_meal.gap, 0, 1);
    const r = ship_halo() + 20;
    ctx.save();
    ctx.lineCap = 'round';
    for (const [color, wide] of [['#2a1408aa', 9], [(left < 0.35) ? worm_colors.hot : worm_colors.gold, 5]]) {
        ctx.strokeStyle = color;
        ctx.lineWidth = wide;
        ctx.beginPath();
        ctx.arc(player.x, player.y, r, -Math.PI/2, -Math.PI/2 + Math.PI*2*left);
        ctx.stroke();
    }
    ctx.restore();
}

// In the dark of its throat: ring upon ring of teeth going by, the light of its mouth far ahead
function worm_render_inside()
{
    const show = clamp(player.swallowed*7, 0, 1)*clamp((worm_harm.dark - player.swallowed)*12, 0, 1);
    const falls = (clock*1.5) % 1;
    ctx.save();
    ctx.globalAlpha = 0.94*show;
    ctx.fillStyle = '#23070a';
    ctx.fillRect(camera.x - 50, camera.y - 50, W/zoom + 100, H/zoom + 100);
    // (each ring twice the next, the largest wider than the screen)
    for (let i = 5; i >= 0; --i) {
        const k = Math.pow(2, i + falls)*0.62;
        ctx.save();
        ctx.translate(player.x + Math.sin(clock*3 + i)*6*k, player.y + Math.cos(clock*2.3 + i)*5*k);
        ctx.rotate(i*0.7 + Math.sin(clock*1.7)*0.2);
        worm_sprite_draw('worm-maw', 0, 0, 0, k, show*((i === 5) ? 1 - falls : 1));
        ctx.restore();
    }
    ctx.restore();
}

function worm_render_marks()
{
}

// The minimap and the chart: your line, the worm and the crawlers
function worm_render_map(draw, sx, sy, w, h, left = 0, top = 0)
{
    const s = worm_run;
    if (!s.stage || !s.worm) {
        return;
    }
    const worm = s.worm;
    draw.save();
    draw.fillStyle = '#8a5636';
    draw.globalAlpha = 0.55;
    draw.fillRect(0, 0, w, h);
    draw.globalAlpha = 1;
    draw.translate(-left*sx, -top*sy);
    draw.lineCap = draw.lineJoin = 'round';
    if ((worm.mode !== 'sleep') || worm.comes) {
        draw.strokeStyle = worm_colors.plate;
        draw.lineWidth = Math.max(2, 70*sx);
        draw.beginPath();
        const p = {x: 0, y: 0, a: 0, z: 0};
        for (let i = 0; i < worm.grown; i += 2) {
            worm_ring_at(worm, i, p);
            draw[i ? 'lineTo' : 'moveTo'](p.x*sx, p.y*sy);
        }
        draw.stroke();
    }
    draw.fillStyle = '#ff8a5e';
    for (const v of s.herd) {
        draw.fillRect(v.x*sx - 1.5, v.y*sy - 1.5, 3, 3);
    }
    const harvester = worm_harvester_up();
    if (harvester) {
        draw.fillStyle = worm_colors.gold;
        draw.fillRect(harvester.x*sx - 4, harvester.y*sy - 3, 8, 6);
    }
    draw.restore();
}
