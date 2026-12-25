// The eight planets, a painter each: given the noise fields and whether the picture is a small one of the interface, it
// gives the planet's design: how many pixels its radius takes in the fine picture, how much of a body's ball it is, its
// air, how far its picture reaches round it (in radii), its ring if it has one, and `ground`, which writes what lies at
// dx, dy of the ball (z: how far it bulges there) into `out`: its colour, height, gloss and light of its own.
const planet_painters = [
    planet_paint_haven, planet_paint_verdant, planet_paint_dustfall, planet_paint_ion_reach,
    planet_paint_obsidian, planet_paint_cryosphere, planet_paint_nova_forge, planet_paint_eclipse,
];

// A ramp's colour (sky_ramp_make) at `at` into out
function planet_ramp_put(out, ramp, at)
{
    const i = Math.floor(clamp(at, 0, 1)*255)*3;
    out.r = ramp[i];
    out.g = ramp[i + 1];
    out.b = ramp[i + 2];
}

// `k` of a colour over what is there
function planet_mix(out, r, g, b, k)
{
    out.r += (r - out.r)*k;
    out.g += (g - out.g)*k;
    out.b += (b - out.b)*k;
}

// How much farther a point lies on the ball than it is seen from its middle: a map laid on from the middle has no pole
// to be pinched at
function planet_spread(dx, dy, z)
{
    const far = Math.sqrt(dx*dx + dy*dy);
    return (far < 0.02) ? 0.159 : Math.acos(clamp(z, 0, 1))/(far*Math.PI*2);
}

// Haven: an ocean world: a few chains of islands in their shoals, clouds in streets along the winds, one great cyclone;
// on the night side the lights of its harbours
function planet_paint_haven({gas, other, fine})
{
    const sea = sky_ramp_make([[0, '#062a44'], [0.45, '#0d4f6d'], [0.78, '#1d8492'], [1, '#6fd0bd']]);
    const land = sky_ramp_make([[0, '#d9c58c'], [0.12, '#93a85e'], [0.45, '#4b7c4c'], [0.8, '#6f6d50'], [1, '#e2e0d2']]);
    const shore = 0.645;
    const cyclone = {x: 0.27, y: -0.21, r: 0.27};
    return {
        radius: 440, ball: 1, air: [126, 224, 236], haze: 0.8, fall: 17, wide: 1.2, high: 1.2, shine: 30,
        ground: function (dx, dy, z, out) {
            const k = planet_spread(dx, dy, z);
            const u = dx*k*1.05 + 0.2;
            const v = dy*k*1.4 + 0.36;
            const a = sky_field_at(gas, u, v) - 0.5;
            const height = sky_field_at(other, u + a*0.1, v + a*0.08)*0.7 + sky_field_at(fine, u*2, v*2)*0.3;
            const dry = sky_step(shore, shore + 0.012, height);
            const current = sky_field_at(fine, u + a*0.4, v*2 + a*0.5) - 0.5;
            planet_ramp_put(out, sea, 0.18 + sky_step(shore - 0.17, shore, height)*0.8 + current*0.16);
            if (dry > 0) {
                const {r, g, b} = out;
                planet_ramp_put(out, land, (height - shore)*5 + current*0.5);
                planet_mix(out, r, g, b, 1 - dry);
            }
            out.height = Math.max(height - shore, 0)*0.5;
            // the clouds: drawn along the winds, wound up round the cyclone, whose eye is clear
            const cx = dx - cyclone.x;
            const cy = dy - cyclone.y;
            const far = Math.sqrt(cx*cx + cy*cy)/cyclone.r;
            const pull = Math.exp(-far*far*1.1);
            const turn = pull*(2.6 + 1.6*Math.log(far + 0.12));
            const wind_x = cyclone.x + cx*Math.cos(turn) - cy*Math.sin(turn);
            const wind_y = cyclone.y + cx*Math.sin(turn) + cy*Math.cos(turn);
            const q = sky_field_at(gas, wind_x*k*1.6 + 0.3 + a*0.2, wind_y*k*4.2 + a*0.36);
            const w = sky_field_at(fine, wind_x*k*2.1, wind_y*k*4.6 + q*0.3);
            // three arms that wind in, frayed by the same winds
            const arms = 0.5 + 0.5*Math.cos(Math.atan2(cy, cx)*3 + Math.log(far + 0.05)*6 + (w - 0.5)*3);
            const street = 0.09*Math.cos(dy*9 + a*4);
            const curl = sky_field_at(fine, wind_x*k*5, wind_y*k*8 + q*0.4) - 0.5;
            const cloud = sky_step(0.5, 0.92, q*0.6 + w*0.4 + street + curl*0.16 + pull*(0.12 + arms*0.26))*sky_step(0.07, 0.17, far);
            // thin cloud is grey-blue, the thick heads of it white
            const thick = cloud*clamp(0.5 + (w - 0.62)*0.9 + curl*0.9, 0, 1);
            planet_mix(out, 134 + thick*120, 162 + thick*90, 182 + thick*72, cloud*0.92);
            out.height = out.height*(1 - cloud) + cloud*0.006 + thick*0.024;
            out.gloss = (1 - dry)*(1 - cloud)*0.8;
            const lean = dx*planet_light.x + dy*planet_light.y + z*planet_light.z;
            const town = sky_step(shore - 0.006, shore + 0.004, height)*sky_step(shore + 0.05, shore + 0.02, height)*sky_step(0.12, -0.06, lean)*(1 - cloud);
            const lamp = town*sky_step(0.62, 0.8, sky_field_at(fine, u*9, v*9));
            out.glow_r = 255*lamp;
            out.glow_g = 196*lamp;
            out.glow_b = 120*lamp;
        },
    };
}

// Where a point stands on a ball that turns on an axis leaning by `lean`: its longitude (a share of a turn) and
// latitude (-0.5 to 0.5, down) into out
function planet_globe(dx, dy, z, cos, sin, out)
{
    const x = dx*cos + dy*sin;
    const y = dy*cos - dx*sin;
    out.u = Math.atan2(x, z)/(Math.PI*2) + 0.5;
    out.v = Math.asin(clamp(y, -1, 1))/Math.PI;
}

// Bands of a gas giant with storms in them: how far the winds round a storm bend a latitude, and how deep in one we are
function planet_storms(storms, at, out)
{
    out.bend = 0;
    out.deep = 0;
    out.rings = 0;
    out.eye = 0;
    for (let i = 0, end = storms.length; i < end; ++i) {
        const s = storms[i];
        const dx = sky_off(at.u, s.u)*2*Math.cos(at.v*Math.PI)*s.squeeze;
        const dy = at.v - s.v;
        const d = Math.sqrt(dx*dx + dy*dy)/s.r;
        if (d < 3) {
            const g = Math.exp(-d*d*0.6);
            out.bend += dy*g*0.8;
            if (g > out.deep) {
                out.deep = g;
                // the arms wind in: a line that turns as it nears the eye
                out.rings = 0.5 + 0.5*Math.cos(Math.atan2(dy, dx)*2 - Math.log(d + 0.08)*6);
                out.eye = sky_step(0.32, 0.12, d);
            }
        }
    }
}

// Verdant: an emerald gas giant: bands that fray into each other, eye-storms in them, a ring of many thin ones
function planet_paint_verdant({gas, other, fine, broad}, small)
{
    const band = sky_ramp_make([[0, '#0c3526'], [0.28, '#1a6040'], [0.52, '#36935a'], [0.76, '#82c27e'], [1, '#e4efbb']]);
    const lean = 0.3;
    const cos = Math.cos(lean);
    const sin = Math.sin(lean);
    const storms = [{u: 0.55, v: 0.15, r: 0.075, squeeze: 0.8}, {u: 0.4, v: -0.14, r: 0.035, squeeze: 0.75}, {u: 0.63, v: -0.21, r: 0.026, squeeze: 0.8}];
    const at = {u: 0, v: 0};
    const storm = {bend: 0, deep: 0, rings: 0, eye: 0};
    return {
        radius: 400, ball: 0.74, air: [150, 255, 170], haze: 0.75, fall: 15, wide: small ? 1.46 : 2.02, high: small ? 1.46 : 1.22,
        ring: planet_ring_make(lean + 0.02, 0.2, small ? 1.16 : 1.24, small ? 1.45 : 1.98, function (t, out) {
            const w = sky_field_at(fine, 0.3, t*1.7)*0.55 + sky_field_at(gas, 0.7, t*4)*0.45;
            out.alpha = sky_step(0, 0.04, t)*sky_step(1, 0.93, t)*sky_step(0.22, 0.72, w)*sky_step(0.035, 0.055, Math.abs(t - 0.62))*0.78;
            out.r = 150 + w*90;
            out.g = 196 + w*60;
            out.b = 140 + w*70;
        }),
        ground: function (dx, dy, z, out) {
            planet_globe(dx, dy, z, cos, sin, at);
            planet_storms(storms, at, storm);
            const {u} = at;
            const v = at.v + storm.bend;
            const a = sky_field_at(gas, u*2, v*3) - 0.5;
            const fray = sky_field_at(fine, u*2 + a*0.3, v*5 + a*0.25) - 0.5;
            const curl = sky_field_at(other, u*3 + fray*0.24, v*8 + a*0.4) - 0.5;
            // the bands themselves know no longitude; what frays them does
            const line = sky_field_at(broad, 0.37, v*2.2 + a*0.05 + 0.2)*0.55 + sky_field_at(gas, 0.11, v*2.6 + a*0.09 + curl*0.035)*0.45;
            planet_ramp_put(out, band, 0.06 + line*0.76 + curl*0.2 + a*0.1 + storm.deep*(storm.rings*0.3 - 0.06));
            if (storm.eye > 0) {
                planet_mix(out, 14, 52, 38, storm.eye*storm.deep*0.8);
            }
            out.height = line*0.012 + curl*0.012 + storm.deep*storm.rings*0.02;
        },
    };
}

// Craters over a ball: `count` of them, from the largest down, and how the ground lies at dx, dy among them: its
// height, and how much fresh dust an impact threw there (0 to 1). They are sorted into cells, a pixel asks its own
// only.
function planet_craters_make(count, seed, largest)
{
    const random = visual_random_from_seed(seed);
    const side = 24;
    const cells = Array.from({length: side*side}, () => []);
    for (let i = 0; i < count; ++i) {
        const r = largest*Math.pow(0.06, Math.pow(i/count, 0.62))*(0.8 + random()*0.4);
        const crater = {x: random()*2 - 1, y: random()*2 - 1, r, fresh: (random() < 0.16) ? 1 : 0, turn: random()*7, deep: 0.7 + random()*0.5};
        const reach = r*(crater.fresh ? 3 : 1.35);
        const low = [crater.x - reach, crater.y - reach].map(v => clamp(Math.floor((v + 1)/2*side), 0, side - 1));
        const high = [crater.x + reach, crater.y + reach].map(v => clamp(Math.floor((v + 1)/2*side), 0, side - 1));
        for (let y = low[1]; y <= high[1]; ++y) {
            for (let x = low[0]; x <= high[0]; ++x) {
                cells[y*side + x].push(crater);
            }
        }
    }
    return {side, cells};
}

function planet_craters_at(craters, x, y, rough, out)
{
    const {side} = craters;
    const list = craters.cells[clamp(Math.floor((y + 1)/2*side), 0, side - 1)*side + clamp(Math.floor((x + 1)/2*side), 0, side - 1)];
    out.height = 0;
    out.dust = 0;
    for (let i = 0, end = list.length; i < end; ++i) {
        const c = list[i];
        const dx = x - c.x;
        const dy = y - c.y;
        const t = Math.sqrt(dx*dx + dy*dy)/c.r*(1 + (rough - 0.5)*0.22);
        if (t < 1.35) {
            // a bowl with a flat floor, a raised rim, and what fell round it
            const rim = Math.exp(-(t - 1)*(t - 1)*70);
            const bowl = (t < 1) ? sky_step(0.35, 1, t) - 1 : 0;
            // a new crater wipes out the ground it fell on
            const old = sky_step(0.8, 1.2, t);
            out.height = out.height*old + c.r*c.deep*(bowl*0.32 + rim*0.13);
        }
        if (c.fresh && (t < 3)) {
            const angle = Math.atan2(dy, dx);
            const ray = 0.5 + 0.5*Math.cos(angle*7 + c.turn + Math.sin(angle*3 + c.turn)*2 + rough*3);
            out.dust = Math.max(out.dust, (t < 1.1) ? 0.75 : sky_step(3, 1, t)*(0.3 + ray*ray*0.7));
        }
    }
}

// Dustfall: a cratered desert moon: bright highlands full of old craters, dark plains the sand has filled, and a few
// new ones that threw their dust out in rays
function planet_paint_dustfall({gas, other, fine, broad})
{
    const sand = sky_ramp_make([[0, '#43230f'], [0.3, '#7c4522'], [0.6, '#bd7f47'], [0.85, '#e6b67c'], [1, '#fbe3b8']]);
    const craters = planet_craters_make(260, 2207, 0.24);
    const spot = {height: 0, dust: 0};
    return {
        radius: 440, ball: 1, air: [255, 190, 126], haze: 0.5, fall: 20, wide: 1.16, high: 1.16,
        ground: function (dx, dy, z, out) {
            const k = planet_spread(dx, dy, z);
            const u = dx*k + 0.1;
            const v = dy*k*1.33 + 0.5;
            const a = sky_field_at(other, u, v) - 0.5;
            const rough = sky_field_at(fine, u*2, v*2);
            const grit = sky_field_at(gas, u*4 + a*0.1, v*4);
            // where the sand lies deep the ground is dark and smooth, and only the largest rims stand out of it
            const plain = sky_step(0.44, 0.62, sky_field_at(broad, u + 0.55 + a*0.12, v + 0.2 + a*0.1)*0.7 + sky_field_at(gas, u + 0.4, v)*0.3);
            planet_craters_at(craters, dx*k*4, dy*k*4, rough, spot);
            planet_ramp_put(out, sand, 0.52 - plain*0.27 + (grit - 0.5)*0.24 + (rough - 0.5)*0.26 + a*0.14 + spot.dust*0.36);
            out.height = (spot.height*1.5 + rough*0.05 + grit*0.03)*(1 - plain*0.6);
        },
    };
}

// Ion Reach: an indigo storm world: thunderheads piled up in bands, great storms winding in them, lightning in the
// night
function planet_paint_ion_reach({gas, other, fine, broad})
{
    const cloud = sky_ramp_make([[0, '#10144a'], [0.28, '#262f86'], [0.55, '#4f5cbc'], [0.8, '#8494ea'], [1, '#c9d3ff']]);
    const lean = -0.2;
    const cos = Math.cos(lean);
    const sin = Math.sin(lean);
    const storms = [{u: 0.44, v: -0.12, r: 0.1, squeeze: 0.95}, {u: 0.61, v: 0.12, r: 0.066, squeeze: 0.95}, {u: 0.37, v: 0.2, r: 0.045, squeeze: 0.95}];
    const at = {u: 0, v: 0};
    const storm = {bend: 0, deep: 0, rings: 0, eye: 0};
    return {
        radius: 440, ball: 1, air: [150, 170, 255], haze: 0.8, fall: 15, wide: 1.2, high: 1.2,
        ground: function (dx, dy, z, out) {
            planet_globe(dx, dy, z, cos, sin, at);
            planet_storms(storms, at, storm);
            const {u} = at;
            const v = at.v + storm.bend;
            const a = sky_field_at(gas, u*2, v*2) - 0.5;
            // the heads: round tops with creases between them, the reverse of a ridge, small ones upon large ones
            const heads = Math.abs(2*sky_field_at(other, u*2 + a*0.12, v*3 + a*0.2) - 1)*0.62 + Math.abs(2*sky_field_at(fine, u*2 + a*0.1, v*3) - 1)*0.38;
            const line = sky_field_at(broad, 0.7, v*2.4 + a*0.12)*0.6 + sky_field_at(gas, 0.2, v*2 + a*0.1)*0.4;
            planet_ramp_put(out, cloud, 0.06 + line*0.62 + heads*(0.1 + line*0.34) + storm.deep*(storm.rings*0.42 - 0.12));
            if (storm.eye > 0) {
                planet_mix(out, 14, 16, 60, storm.eye*storm.deep*0.85);
            }
            out.height = heads*0.034 + line*0.02 + storm.deep*storm.rings*0.03;
            // in the night the heads are lit from inside, and a few bolts run between them
            const night = sky_step(0.26, -0.06, dx*planet_light.x + dy*planet_light.y + z*planet_light.z);
            if (night > 0) {
                const where = sky_step(0.38, 0.95, sky_field_at(broad, u*2 + 0.13, v*4 + 0.6))*night;
                const bolt = Math.pow(sky_ridge(sky_field_at(gas, u*3 + a*0.1, v*4)), 40)*sky_step(0.2, 0.7, where);
                const glow = where*where*(0.12 + heads*0.95);
                out.glow_r = night*heads*9 + glow*92 + bolt*215;
                out.glow_g = night*heads*12 + glow*116 + bolt*232;
                out.glow_b = night*heads*38 + glow*240 + bolt*255;
            }
        },
    };
}

// One number, 0 to 1, for a cell of a grid: the same each time it is asked for
function planet_cell(x, y)
{
    return Math.abs(Math.sin(x*12.9898 + y*78.233)*43758.5453) % 1;
}

// Obsidian: a works as large as a world: black glass cut into plates, trenches between them, the lights of its shifts
// in their rows and the mouths of its furnaces, brightest in the night
function planet_paint_obsidian({gas, other, fine, broad})
{
    const rock = sky_ramp_make([[0, '#15121a'], [0.35, '#322b3a'], [0.65, '#5b5064'], [0.88, '#8f8197'], [1, '#cabccf']]);
    return {
        radius: 440, ball: 1, air: [206, 156, 200], haze: 0.42, fall: 20, wide: 1.16, high: 1.16, shine: 22,
        ground: function (dx, dy, z, out) {
            const k = planet_spread(dx, dy, z);
            const u = dx*k + 0.3;
            const v = dy*k*1.33 + 0.2;
            const a = sky_field_at(gas, u, v) - 0.5;
            const rough = sky_field_at(fine, u*2, v*2);
            // a grid that leans, each of its plates at a height of its own; a large one is cut into small ones
            const gx = (dx*0.94 + dy*0.34)*k*13 + a*0.3;
            const gy = (dy*0.94 - dx*0.34)*k*17 + a*0.3;
            const large = planet_cell(Math.floor(gx), Math.floor(gy));
            const cut = (large > 0.45) ? 3 : 1;
            const plate = planet_cell(Math.floor(gx*cut) + 7, Math.floor(gy*cut) + 3);
            const trench = Math.max(planet_line(gx, 0.035), planet_line(gy, 0.045), (cut > 1) ? Math.max(planet_line(gx*cut, 0.05), planet_line(gy*cut, 0.06))*0.55 : 0);
            const works = sky_step(0.36, 0.56, sky_field_at(broad, u + 0.1, v + 0.4) + a*0.3);
            planet_ramp_put(out, rock, 0.13 + sky_field_at(other, u + a*0.2, v)*0.42 + (rough - 0.5)*0.3 + works*((plate - 0.5)*0.24 - trench*0.26));
            out.height = rough*0.03*(1 - works*0.6) + a*0.06 + works*(plate*0.014 - trench*0.022);
            out.gloss = (0.12 + rough*0.45)*(1 - trench);
            const night = sky_step(0.5, 0.04, dx*planet_light.x + dy*planet_light.y + z*planet_light.z);
            // the lamps stand in rows, a row a shift, more of them where the works are thick
            const lx = gx*13;
            const ly = gy*11;
            const one = planet_cell(Math.floor(lx), Math.floor(ly));
            const from = Math.sqrt(Math.pow(lx - Math.floor(lx) - 0.5, 2) + Math.pow(ly - Math.floor(ly) - 0.5, 2));
            const lamp = works*night*sky_step(0.42, 0.12, from)*((one < plate*0.7 - 0.1) ? 1 : 0)*(0.35 + one*1.6);
            // one large plate in seven has a furnace, open to the sky
            const mouth = Math.sqrt(Math.pow(gx - Math.floor(gx) - 0.5, 2) + Math.pow((gy - Math.floor(gy) - 0.5)*0.8, 2));
            const fire = (large < 0.15) ? works*(sky_step(0.2, 0.1, mouth) + sky_step(0.5, 0.1, mouth)*0.24)*(0.4 + night*0.6) : 0;
            const seam = trench*works*night*sky_step(0.5, 0.8, sky_field_at(gas, u*2 + 0.21, v*2 + 0.4))*0.9;
            out.glow_r = lamp*255 + fire*255 + seam*235;
            out.glow_g = lamp*190 + fire*132 + seam*82;
            out.glow_b = lamp*116 + fire*62 + seam*52;
        },
    };
}

// 1 on the lines between whole numbers, `half` of a cell wide to either side
function planet_line(v, half)
{
    return sky_step(half, half*0.3, Math.abs(v - Math.round(v)));
}

// Cracks round a ball of ice: `count` arcs, each a cut through the ball by a plane: the way the plane looks (x, y, z),
// how far from the middle it cuts, how far along it runs, how wide it is, how much the ice bends it
function planet_cracks_make(count, seed)
{
    const random = visual_random_from_seed(seed);
    const out = [];
    for (let i = 0; i < count; ++i) {
        const turn = random()*Math.PI*2;
        const tilt = (random() - 0.5)*1.5;
        const share = i/count;
        out.push({
            x: Math.cos(turn)*Math.cos(tilt), y: Math.sin(turn)*Math.cos(tilt), z: Math.sin(tilt)*0.6,
            off: (random() - 0.5)*1.5, wide: 0.012*Math.pow(1 - share, 2.6) + 0.0022,
            // along the cut as it is seen: across the way it looks
            ax: -Math.sin(turn), ay: Math.cos(turn), from: -1.2 + random()*0.9, to: 0.3 + random()*0.9, bend: 0.08 + random()*0.16,
        });
    }
    return out;
}

// Cryosphere: a moon of ice broken into floes: cracks that run half round it, the oldest wide and stained, frost on the
// old ice, and its aurora round the pole
function planet_paint_cryosphere({gas, other, fine})
{
    const ice = sky_ramp_make([[0, '#124a6b'], [0.3, '#317fa3'], [0.62, '#6bb2cf'], [1, '#d6f3fa']]);
    const cracks = planet_cracks_make(30, 911);
    return {
        radius: 440, ball: 1, air: [142, 240, 226], haze: 0.72, fall: 17, wide: 1.2, high: 1.2, shine: 26,
        ground: function (dx, dy, z, out) {
            const k = planet_spread(dx, dy, z);
            const u = dx*k + 0.62;
            const v = dy*k*1.33 + 0.1;
            const a = sky_field_at(gas, u, v) - 0.5;
            const b = sky_field_at(other, u + 0.3, v) - 0.5;
            const rough = sky_field_at(fine, u*2, v*2) - 0.5;
            let crack = 0;
            let stain = 0;
            let bank = 0;
            for (let i = 0, end = cracks.length; i < end; ++i) {
                const c = cracks[i];
                const d = Math.abs(dx*c.x + dy*c.y + z*c.z - c.off + a*c.bend + b*0.05 + rough*0.012);
                const wide = Math.max(c.wide, out.step*1.3);
                if (d < wide*5) {
                    const along = dx*c.ax + dy*c.ay;
                    const here = sky_step(c.from, c.from + 0.25, along)*sky_step(c.to, c.to - 0.25, along);
                    const t = d/wide;
                    crack = Math.max(crack, sky_step(1, 0.35, t)*here);
                    stain = Math.max(stain, sky_step(5, 1, t)*here*Math.min(c.wide*70, 1));
                    // the ice pushed up to either side
                    bank = Math.max(bank, sky_step(1, 1.7, t)*sky_step(3.4, 1.7, t)*here);
                }
            }
            const hair = Math.pow(sky_ridge(sky_field_at(fine, u*2 + a*0.12, v*2 + b*0.12)), 40)*0.4;
            const frost = sky_step(0.4, 0.78, sky_field_at(other, u, v));
            planet_ramp_put(out, ice, 0.24 + frost*0.42 + rough*0.4 + a*0.36 + bank*0.2);
            planet_mix(out, 96, 108, 128, stain*0.42);
            planet_mix(out, 14, 62, 88, Math.max(crack*0.86, hair));
            out.height = frost*0.022 + rough*0.03 + a*0.05 - crack*0.012 + bank*0.008;
            out.gloss = (0.1 + frost*0.25)*(1 - crack);
            // the aurora stands over the pole, a thin crown seen aslant
            const px = dx + 0.1;
            const py = (dy + 0.77)*3.1;
            const crown = Math.abs(Math.sqrt(px*px + py*py) - 0.5 - a*0.16);
            const curtain = sky_step(0.13, 0, crown)*(0.3 + sky_field_at(fine, Math.atan2(py, px)*0.8, 0.3)*0.8);
            out.glow_r = curtain*20;
            out.glow_g = curtain*150;
            out.glow_b = curtain*104;
        },
    };
}

// Nova Forge: a molten world: plates of basalt over the fire, the seams between them glowing, and a few lakes where it
// broke through, skinned over and cracked
function planet_paint_nova_forge({gas, other, fine, broad})
{
    const crust = sky_ramp_make([[0, '#1a0a0b'], [0.35, '#3a1713'], [0.65, '#6e3222'], [0.88, '#a8613c'], [1, '#d08c58']]);
    const fire = sky_ramp_make([[0, '#2a0705'], [0.3, '#8c220c'], [0.6, '#e2611a'], [0.85, '#ffb444'], [1, '#ffeaa6']]);
    const hot = {r: 0, g: 0, b: 0};
    return {
        radius: 560, ball: 1, air: [255, 132, 52], haze: 0.95, fall: 11, wide: 1.3, high: 1.3,
        ground: function (dx, dy, z, out) {
            const k = planet_spread(dx, dy, z);
            const u = dx*k + 0.1;
            const v = dy*k*1.33 + 0.55;
            const a = sky_field_at(gas, u, v) - 0.5;
            const b = sky_field_at(other, u, v) - 0.5;
            const rough = sky_field_at(fine, u*2 + a*0.1, v*2) - 0.5;
            const grit = sky_field_at(fine, u*7, v*7 + a*0.2) - 0.5;
            // where the fire is near: the seams there are wide and all lit, elsewhere only the largest
            const near = sky_step(0.36, 0.72, sky_field_at(broad, u + 0.2, v + 0.1));
            const river = sky_ridge(sky_field_at(gas, u*2 + b*0.1 + grit*0.006, v*2 + a*0.1 + grit*0.006));
            const vein = sky_ridge(sky_field_at(other, u*3 + b*0.14 + grit*0.008, v*3 + a*0.14 + grit*0.008));
            const hair = sky_ridge(sky_field_at(fine, u*2 + b*0.1, v*2 + a*0.1));
            const seam = Math.max(Math.pow(river, 26)*(0.35 + near*0.6), Math.pow(vein, 30)*near*0.85, Math.pow(hair, 36)*near*0.55);
            const deep = sky_field_at(other, u + 0.42 + rough*0.03, v + 0.3) + rough*0.06 + grit*0.03;
            const lake = sky_step(0.765, 0.785, deep);
            // a lake is brightest at its shore; its skin is dull, and cracks into floes
            const crack = Math.pow(sky_ridge(sky_field_at(fine, u*4 + a*0.3, v*4 + b*0.3)), 7);
            const skin = lake*(0.42 + grit*0.24 + crack*0.4 + sky_step(0.83, 0.77, deep)*0.24);
            const halo = Math.pow(river, 5)*near*0.16 + sky_step(0.66, 0.77, deep)*(1 - lake)*0.2;
            const heat = clamp(Math.max(seam, skin) + halo, 0, 1);
            planet_ramp_put(out, crust, 0.4 + rough*0.9 + b*0.5 + grit*0.35);
            planet_ramp_put(hot, fire, heat);
            const lit = sky_step(0.03, 0.42, heat);
            planet_mix(out, 0, 0, 0, lit);
            out.glow_r = hot.r*lit;
            out.glow_g = hot.g*lit;
            out.glow_b = hot.b*lit;
            out.height = (rough*0.085 + b*0.05 + grit*0.018)*(1 - lake) - seam*0.01;
        },
    };
}

// Eclipse: a dark world before its sun: black but for a thin light round its edge, the sun's crown behind it, a ring of
// what fell in
function planet_paint_eclipse({gas, other, fine}, small)
{
    const lean = 0.24;
    return {
        radius: 300, ball: 0.74, air: [255, 120, 200], haze: 0, fall: 10, wide: small ? 1.46 : 2.3, high: small ? 1.46 : 2.3,
        ring: planet_ring_make(lean, 0.16, small ? 1.16 : 1.3, small ? 1.44 : 1.86, function (t, out) {
            const w = sky_field_at(fine, 0.1, t*1.4);
            out.alpha = sky_step(0, 0.08, t)*sky_step(1, 0.8, t)*sky_step(0.25, 0.8, w)*0.7;
            out.r = 170 + w*85;
            out.g = 92 + w*70;
            out.b = 214 + w*40;
        }),
        // the crown: streamers drawn out by the sun's wind, pink by the edge, violet farther out
        crown: function (dx, dy, far, out) {
            const angle = Math.atan2(dy, dx)/(Math.PI*2);
            const out_by = far - 1;
            const long = sky_field_at(gas, angle*2 + 0.1, 0.4 + out_by*0.06)*0.6 + sky_field_at(fine, angle*4, 0.2 + out_by*0.1)*0.4;
            const reach = (0.12 + Math.pow(long, 2.2)*1.35)*(small ? 0.42 : 1);
            const ray = 0.45 + sky_field_at(fine, angle*9, 0.7 + out_by*0.05)*0.9;
            const light = Math.exp(-Math.max(out_by, 0)/reach*2.3)*ray;
            const edge = Math.exp(-Math.abs(out_by)*34);
            const share = clamp(out_by*1.6, 0, 1);
            out.r = 255 - share*120;
            out.g = 150 + edge*90 - share*84;
            out.b = 214 + share*26;
            out.gloss = clamp(light*0.62 + edge*0.7, 0, 1);
        },
        ground: function (dx, dy, z, out) {
            const bands = sky_field_at(other, 0.3 + dx*0.06, dy*0.42 + dx*0.08 + 0.4) - 0.5;
            const edge = Math.pow(1 - z, 4);
            out.r = 0;
            out.g = 0;
            out.b = 0;
            out.glow_r = 9 + bands*13 + edge*150;
            out.glow_g = 6 + bands*7 + edge*60;
            out.glow_b = 18 + bands*22 + edge*128;
        },
    };
}

// A world's outer moon: a small ball of its world's rock, cratered all over, no two of them alike. Farther off than the
// planet, so with less light and hardly any air.
function planet_paint_moon({gas, other, fine}, id)
{
    const rock = color_mix(worlds[id].planet, '#8c8a92', 0.45);
    const shades = sky_ramp_make([[0, color_mix(rock, '#000000', 0.8)], [0.5, color_mix(rock, '#000000', 0.3)], [1, color_mix(rock, '#ffffff', 0.5)]]);
    const craters = planet_craters_make(320, 4409 + id*97, 0.3);
    const spot = {height: 0, dust: 0};
    return {
        radius: 280, ball: 1, air: [170, 180, 200], haze: 0.14, fall: 40, wide: 1.05, high: 1.05, dim: 0.85,
        ground: function (dx, dy, z, out) {
            const k = planet_spread(dx, dy, z);
            const u = dx*k + id*0.13;
            const v = dy*k*1.33 + id*0.29;
            const rough = sky_field_at(fine, u*2, v*2);
            const grit = sky_field_at(fine, u*6 + 0.3, v*6) - 0.5;
            const sea = sky_step(0.5, 0.66, sky_field_at(other, u, v));
            planet_craters_at(craters, dx*k*4, dy*k*4, rough, spot);
            planet_ramp_put(out, shades, 0.58 - sea*0.26 + (rough - 0.5)*0.36 + grit*0.2 + (sky_field_at(gas, u*3, v*3) - 0.5)*0.2 + spot.dust*0.3);
            out.height = (spot.height*1.5 + rough*0.05 + grit*0.014)*(1 - sea*0.4);
        },
    };
}
