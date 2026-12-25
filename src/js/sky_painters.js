// The eight skies, a painter each: given the noise fields (sky_fields_ready) it gives a function that writes the colour
// (red, green, blue, 0 to 255) at u, v of the tile into `out`. All of it repeats with the tile: noise is taken at u and
// v times whole numbers only, a wave goes round a whole number of times, and a light is measured the short way round.
// None is as bright as what flies in front of it, and none holds a shape that passes for a thing: no ring, no disc, no
// closed line as large as a ship.
const sky_painters = [
    sky_paint_haven, sky_paint_verdant, sky_paint_dustfall, sky_paint_ion_reach,
    sky_paint_obsidian, sky_paint_cryosphere, sky_paint_nova_forge, sky_paint_eclipse,
];
// The wind of each sky, units a second: it carries the gas and all that is painted of noise, and the page moves the
// tile by it (sky_wind_at). What stays where it is, a sun, a hearth, the heat below, is painted at u + x, v + y.
const sky_winds = [
    {x: 11, y: -6}, {x: 6, y: 2}, {x: -34, y: 0}, {x: 9, y: -5},
    {x: 2, y: -15}, {x: 4, y: 0}, {x: 3, y: -26}, {x: 0, y: 0},
];
// the tile's width for its height, for a light to be round
const sky_tile_ratio = sky_tile_size.w/sky_tile_size.h;

// What a painter is given beside the noise: the sky's own time, seconds, and how far the wind has gone, in tiles, when
// it has blown for `blown` seconds
function sky_moment(id, time, blown)
{
    const wind = sky_winds[id];
    return {time, x: (wind.x*blown)/sky_tile_size.w, y: (wind.y*blown)/sky_tile_size.h};
}

// Colours from dark to light, [at, '#colour'] each, as a table of 256
function sky_ramp_make(stops)
{
    const out = new Float32Array(256*3);
    let k = 1;
    for (let i = 0; i < 256; ++i) {
        const at = i/255;
        while ((k < stops.length - 1) && (at > stops[k][0])) {
            ++k;
        }
        const from = stops[k - 1];
        const to = stops[k];
        const share = clamp((at - from[0])/(to[0] - from[0]), 0, 1);
        for (let j = 0; j < 3; ++j) {
            const a = parseInt(from[1].slice(1 + j*2, 3 + j*2), 16);
            const b = parseInt(to[1].slice(1 + j*2, 3 + j*2), 16);
            out[i*3 + j] = a + (b - a)*share;
        }
    }
    return out;
}

// The ramp's colour at `at` (0 to 1) into out
function sky_ramp_put(out, ramp, at)
{
    const i = Math.floor(clamp(at, 0, 1)*255)*3;
    out[0] = ramp[i];
    out[1] = ramp[i + 1];
    out[2] = ramp[i + 2];
}

// Light of the colour r, g, b added, `k` of it
function sky_light_add(out, r, g, b, k)
{
    out[0] += r*k;
    out[1] += g*k;
    out[2] += b*k;
}

// 0 below `from`, 1 past `to` (either may be the larger), smooth between
function sky_step(from, to, v)
{
    const t = clamp((v - from)/(to - from), 0, 1);
    return t*t*(3 - 2*t);
}

// How far a is from b on the tile, the short way round
function sky_off(a, b)
{
    const d = a - b;
    return d - Math.round(d);
}

// How far a light at u0, v0 is, in the tile's heights
function sky_away(u, v, u0, v0)
{
    const dx = sky_off(u, u0)*sky_tile_ratio;
    const dy = sky_off(v, v0);
    return Math.sqrt(dx*dx + dy*dy);
}

// A light's glow d away from it, the smaller the larger `fall`; none at half a tile, where it comes round from the
// other side
function sky_glow(d, fall)
{
    return Math.exp(-d*fall)*sky_step(0.5, 0.25, d);
}

// 1 where the noise crosses its middle, 0 at its ends: lines
function sky_ridge(v)
{
    return 1 - Math.abs(2*v - 1);
}

// What a painter needs of u alone, or of v alone, worked out once for the whole tile: number_at(u) as a line of
// sky_field_side numbers, that repeats
function sky_line_make(number_at)
{
    return Float32Array.from({length: sky_field_side}, (v, i) => number_at((i + 0.5)/sky_field_side));
}

function sky_line_at(line, u)
{
    const x = (u + sky_field_on)*sky_field_side - 0.5;
    const i = x | 0;
    const a = line[i & (sky_field_side - 1)];
    return a + (line[(i + 1) & (sky_field_side - 1)] - a)*(x - i);
}

// Haven: a shore seen from above: a pale shoal runs aslant through deep blue, foam along it, and a far sun warms it
function sky_paint_haven({gas, other, fine}, {time, x: x0, y: y0})
{
    const ramp = sky_ramp_make([[0, '#050c1b'], [0.3, '#0a1f38'], [0.52, '#113a59'], [0.72, '#1c6176'], [0.88, '#3f9496'], [1, '#8fd0c4']]);
    return function (u, v, out) {
        const a = sky_field_at(gas, u + time*0.0022, v) - 0.5;
        const b = sky_field_at(other, u + 0.31, v + 0.17 + time*0.003) - 0.5;
        const x = u + a*0.2;
        const y = v + b*0.24;
        const swell = sky_field_at(other, x, y);
        const shade = swell - sky_field_at(other, x + 0.01, y + 0.016);
        const shoal = sky_step(0.3, 0.02, Math.abs(sky_off(v + u + a*0.42, 1.02)));
        const foam = Math.pow(sky_ridge(sky_field_at(gas, x*2 + 0.2, y*2 + time*0.007)), 4)*shoal;
        sky_ramp_put(out, ramp, 0.1 + swell*0.26 + shoal*(0.1 + swell*0.26) + shade*(0.6 + shoal*0.9) + foam*0.2*sky_field_at(fine, x*2 + time*0.03, y*2));
        const d = sky_away(u + x0, v + y0, 0.3, 0.36);
        sky_light_add(out, 255, 176, 120, sky_glow(d, 5.5)*(0.1 + swell*0.2 + foam*0.3) + sky_glow(d, 34)*0.3);
    };
}

// Verdant: veils hung one behind another in a green mist, each a thin bright edge and the sheet that falls from it; a
// gold light below, a blush of the world's blossoms
function sky_paint_verdant({gas, other, broad}, {time, x: x0, y: y0})
{
    const ramp = sky_ramp_make([[0, '#03110c'], [0.3, '#08291d'], [0.55, '#115038'], [0.78, '#2f8a56'], [1, '#aee08c']]);

    // the light of one veil of `folds` folds at x, a fold as bright as its own place in the noise
    function veil(x, folds, row, edge) {
        const at = x*folds;
        const n = Math.floor(at);
        const f = at - n;
        const own = sky_field_at(broad, ((((n % folds) + folds) % folds)/folds)*1.7 + 0.05, row);
        return sky_step(0, edge, f)*Math.exp(-f*4.2)*sky_step(0.25, 0.8, own);
    }

    // a veil leans by its height alone, whatever the lean its folds never close into a ring; the noise only stirs it
    const near_lean = sky_line_make(v => (sky_field_at(broad, 0.37, v - time*0.003) - 0.5)*0.36 + (sky_field_at(gas, 0.11, v - time*0.005) - 0.5)*0.12);
    const far_lean = sky_line_make(v => (sky_field_at(broad, 0.81, v - time*0.0024) - 0.5)*0.44 + (sky_field_at(other, 0.52, v - time*0.004) - 0.5)*0.12);
    return function (u, v, out) {
        const a = sky_field_at(broad, u + time*0.003, v) - 0.5;
        const b = sky_field_at(broad, u + 0.41, v + 0.23 + time*0.003) - 0.5;
        const wisp = sky_field_at(gas, u, v);
        const mist = sky_field_at(gas, u + a*0.3, v + b*0.3 + 0.5);
        const near = u + sky_line_at(near_lean, v) + a*0.11 + (wisp - 0.5)*0.014;
        const far = u - sky_line_at(far_lean, v) - b*0.12 + (mist - 0.5)*0.016;
        const lit = veil(near, 7, 0.13, 0.035)*sky_step(0.2, 0.8, sky_field_at(broad, u + 0.2, v*2 + 0.4 - time*0.05))*(0.55 + wisp*0.6)
            + veil(far, 11, 0.61, 0.06)*sky_step(0.25, 0.85, sky_field_at(broad, u + 0.7, v*2 + 0.1 - time*0.035))*0.55;
        sky_ramp_put(out, ramp, 0.13 + mist*0.3 + lit*0.42);
        sky_light_add(out, 212, 218, 96, sky_glow(sky_away(u + x0, v + y0, 0.66, 0.74), 4)*(0.04 + mist*0.16 + lit*0.3));
        sky_light_add(out, 226, 92, 150, sky_step(0.5, 0.98, sky_field_at(broad, u + 0.55, v + 0.3))*(0.02 + mist*0.12 + lit*0.2));
    };
}

// Dustfall: dust in sheets along the wind, lit from above by a sun lost in the haze
function sky_paint_dustfall({gas, other, fine, broad}, {time, x: x0, y: y0})
{
    const ramp = sky_ramp_make([[0, '#130906'], [0.25, '#2a150c'], [0.5, '#56301a'], [0.75, '#8f562c'], [1, '#e0b076']]);
    return function (u, v, out) {
        const a = sky_field_at(gas, u, v + time*0.003) - 0.5;
        const b = sky_field_at(other, u, v + time*0.004);
        const x = u + b*0.08;
        const y = v + a*0.2 + Math.sin(u*Math.PI*2 + 1)*0.03;
        const bank = sky_field_at(gas, x, y*3 + (b - 0.5)*0.34);
        const lit = clamp(sky_field_at(gas, x, (y - 0.014)*3 + (b - 0.5)*0.34) - bank, -0.2, 0.2);
        const grain = sky_field_at(fine, u*2 + time*0.012, y*12 + a*0.6) - 0.5;
        sky_ramp_put(out, ramp, 0.1 + bank*0.26 + sky_field_at(broad, u + time*0.02, v + 0.3)*0.2 + lit*0.75 + grain*0.1);
        const d = sky_away(u + x0, v + y0, 0.69, 0.36);
        sky_light_add(out, 255, 200, 126, (sky_glow(d, 4)*0.24 + Math.exp(-d*d*150)*0.17)*(0.35 + bank*1.2));
    };
}

// Ion Reach: thunderheads heaped on one another, their rims lit violet, a cold light inside a few
function sky_paint_ion_reach({gas, other, fine, broad}, {time, x: x0, y: y0})
{
    const ramp = sky_ramp_make([[0, '#060820'], [0.3, '#11164a'], [0.55, '#272b7c'], [0.78, '#5256b4'], [1, '#bdb8ff']]);

    function heap(x, y) {
        return sky_ridge(sky_field_at(gas, x, y))*0.6 + sky_ridge(sky_field_at(other, x*2, y*2 + time*0.006))*0.27 + sky_ridge(sky_field_at(fine, x*3, y*3 + time*0.014))*0.13;
    }

    return function (u, v, out) {
        const x = u + (sky_field_at(gas, u + 0.5, v + time*0.004) - 0.5)*0.13;
        const y = v + (sky_field_at(other, u + time*0.004, v + 0.5) - 0.5)*0.15;
        const cloud = heap(x, y);
        const lit = clamp(cloud - heap(x + 0.006, y + 0.012), -0.12, 0.16);
        const mass = sky_step(0.12, 0.8, sky_field_at(broad, u + x0, v + y0));
        sky_ramp_put(out, ramp, 0.1 + cloud*(0.1 + mass*0.34) + lit*(0.5 + mass*0.9));
        sky_light_add(out, 70, 180, 255, sky_step(0.62, 0.98, sky_field_at(broad, u + 0.37 + time*0.03, v + 0.61))*cloud*cloud*0.26);
    };
}

// Obsidian: smoke over the works: their fire, far below, throws shafts of light up through it
function sky_paint_obsidian({gas, other, fine, broad}, {time, x: x0, y: y0})
{
    const ramp = sky_ramp_make([[0, '#08080c'], [0.3, '#18161f'], [0.55, '#332d3c'], [0.78, '#64566c'], [1, '#c5b3c6']]);
    return function (u, v, out) {
        const x = u + (sky_field_at(gas, u, v + time*0.004) - 0.5)*0.16;
        const y = v + (sky_field_at(other, u + time*0.003, v) - 0.5)*0.18;
        const smoke = sky_field_at(other, x, y);
        const lit = clamp(smoke - sky_field_at(other, x + 0.008, y + 0.014), -0.12, 0.14);
        const angle = Math.atan2(sky_off(u + x0, 0.6)*sky_tile_ratio, sky_off(0.86, v + y0))/(Math.PI*2);
        const shaft = sky_field_at(fine, angle*2 + 0.3, 0.37 + time*0.022)*0.65 + sky_field_at(fine, angle*5 + 0.1, 0.81 + time*0.022)*0.35;
        const d = sky_away(u + x0, v + y0, 0.6, 0.86);
        const fire = sky_step(0.5, 0.06, d);
        // the shafts begin some way out of the fire, whose heart is a glow in the smoke
        const beam = sky_step(0.5, 0.95, shaft)*fire*sky_step(0.03, 0.16, d)*(0.3 + smoke*0.9);
        sky_ramp_put(out, ramp, 0.12 + smoke*0.27 + sky_field_at(broad, u + 0.2, v + 0.1)*0.12 + lit + beam*0.22);
        sky_light_add(out, 240, 104, 126, fire*fire*(0.03 + smoke*0.12 + beam*0.26 + Math.max(lit, 0)*0.7) + sky_glow(d, 9)*(0.1 + smoke*0.2));
    };
}

// Cryosphere: the aurora: curtains of rays one over another, green at the foot and violet above, in a night of ice
function sky_paint_cryosphere({gas, other, fine, broad}, {time})
{
    const ramp = sky_ramp_make([[0, '#020c14'], [0.4, '#062030'], [0.75, '#0e3e52'], [1, '#3f8c98']]);
    // foot: where its lower edge hangs; rise: how high it goes; a wave goes round `turns` times over the tile; run: how
    // fast light runs along it
    const curtains = [
        {foot: 0.52, wave: 0.06, turns: 1, phase: 0.4, rise: 0.3, light: 0.76, run: 0.045, low: [64, 255, 196], high: [64, 84, 230]},
        {foot: 0.68, wave: 0.045, turns: 2, phase: 2.2, rise: 0.2, light: 0.5, run: -0.06, low: [90, 236, 255], high: [140, 84, 230]},
        {foot: 0.31, wave: 0.04, turns: 2, phase: 4.1, rise: 0.17, light: 0.4, run: 0.07, low: [120, 255, 176], high: [60, 130, 240]},
        {foot: 1.04, wave: 0.055, turns: 1, phase: 3.3, rise: 0.28, light: 0.7, run: -0.05, low: [70, 246, 214], high: [96, 80, 236]},
    ];

    function foot_at(c, i, u) {
        const wave = Math.sin(u*c.turns*Math.PI*2 + c.phase + time*0.07)*c.wave;
        const ripple = Math.sin(u*(c.turns + 2)*Math.PI*2 + c.phase*2.3 - time*0.16)*c.wave*0.35;
        return c.foot + wave + ripple + (sky_field_at(broad, u, i*0.31 + time*0.005) - 0.5)*0.12;
    }

    function light_at(c, i, u) {
        return c.light*(0.25 + 0.75*sky_step(0.2, 0.75, sky_field_at(broad, u*2 + i*0.4 + time*c.run, 0.5 + time*0.01)));
    }

    const feet = curtains.map((v, i) => sky_line_make(vv => foot_at(v, i, vv)));
    const lights = curtains.map((v, i) => sky_line_make(vv => light_at(v, i, vv)));
    return function (u, v, out) {
        sky_ramp_put(out, ramp, 0.14 + sky_field_at(other, u + (sky_field_at(gas, u, v) - 0.5)*0.16, v*2)*0.26 + Math.cos(v*Math.PI*2)*0.03);
        for (let i = 0, end = curtains.length; i < end; ++i) {
            const c = curtains[i];
            const over = sky_off(sky_line_at(feet[i], u), v);
            if ((over < -0.06) || (over > c.rise*1.6)) {
                continue;
            }
            const lean = u + over*0.05;
            const ray = sky_field_at(fine, lean*5 + i*0.37, 0.2 + i*0.21 - over*0.12 + time*0.02)*0.6 + sky_field_at(fine, lean*13, 0.7 + i*0.13 - over*0.2 + time*0.026)*0.4;
            // over the curtain's lower edge, which the rays make uneven
            const up = over + (ray - 0.5)*0.05;
            const reach = c.rise*(0.4 + ray*0.9);
            const light = sky_step(-0.03, 0.035, up)*Math.exp((-Math.max(up, 0)/reach)*2.6)*(0.3 + ray*ray*1.2)*sky_line_at(lights[i], u)*sky_step(c.rise*1.6, c.rise, over);
            const share = clamp((up/reach)*0.8, 0, 1);
            sky_light_add(out, c.low[0] + (c.high[0] - c.low[0])*share, c.low[1] + (c.high[1] - c.low[1])*share, c.low[2] + (c.high[2] - c.low[2])*share, light*0.5);
        }
    };
}

// Nova Forge: a sky on fire: tongues rise from the sun below, soot hangs in front of them
function sky_paint_nova_forge({gas, other, broad}, {time, y: y0})
{
    const ramp = sky_ramp_make([[0, '#0e0306'], [0.25, '#2c080b'], [0.5, '#651810'], [0.72, '#a33a17'], [0.88, '#d6762a'], [1, '#f0b760']]);
    return function (u, v, out) {
        const a = sky_field_at(gas, u, v + time*0.004) - 0.5;
        const b = sky_field_at(other, u + time*0.003, v);
        const x = u + a*0.17;
        const y = v + (b - 0.5)*0.26;
        const body = sky_field_at(gas, x*2, y + b*0.1);
        const lit = clamp(body - sky_field_at(gas, x*2, y - 0.016 + b*0.1), -0.15, 0.15);
        const tongue = Math.pow(sky_ridge(sky_field_at(other, x*3 + 0.3, y + time*0.005)), 3);
        // hottest at three quarters of the way down, coolest at a quarter
        const heat = 0.5 - 0.5*Math.sin((v + y0)*Math.PI*2);
        const soot = sky_step(0.4, 0.85, sky_field_at(broad, u + (b - 0.5)*0.24, v + a*0.2 + time*0.01));
        sky_ramp_put(out, ramp, (0.12 + heat*0.24 + body*0.2*heat + lit*(0.6 + heat) + tongue*heat*0.3)*(1 - soot*0.45));
    };
}

// Eclipse: light that falls into the dark: arcs drawn out thin as they wind down to a point
function sky_paint_eclipse({gas, other, fine, broad}, {time})
{
    const ramp = sky_ramp_make([[0, '#020208'], [0.25, '#0a0718'], [0.5, '#23103c'], [0.74, '#5c2a76'], [0.92, '#a556a6'], [1, '#d58fc8']]);
    return function (u, v, out) {
        const du = (u - 0.8)*Math.PI;
        const dv = (v - 0.26)*Math.PI;
        const bend = sky_field_at(broad, u, v) - 0.5;
        // how far the point is and which way, by sines, so that both repeat with the tile
        const x = Math.sin(du)*0.42;
        const y = Math.sin(dv)*0.36;
        const d = Math.sqrt(x*x + y*y + Math.sin(du*2)*Math.sin(dv*2)*0.012) + bend*0.035;
        const turn = Math.atan2(Math.sin(dv*2), Math.sin(du*2)*1.25)/(Math.PI*2);
        // brightest some way out: the middle is a wide dim hollow, not a hole with an edge
        const near = sky_step(0.47, 0.2, d)*sky_step(0.03, 0.2, d);
        const way = d*1.6 + turn*0.25;
        const along = sky_step(0.2, 0.8, sky_field_at(broad, turn*2 + 0.4 + time*0.06, way*4 + 0.3));
        const arcs = sky_step(0.4, 1, sky_field_at(fine, turn + 0.2, way*4 + time*0.01))*0.34
            + sky_step(0.5, 1, sky_field_at(fine, turn + 0.63, way*8 + time*0.02))*0.4
            + sky_step(0.55, 1, sky_field_at(fine, turn*2 + 0.11, way*12 + time*0.03))*0.26;
        const mist = sky_field_at(other, u + bend*0.3, v + (sky_field_at(gas, u + time*0.004, v) - 0.5)*0.16);
        const haze = sky_step(0.3, 0.95, sky_field_at(gas, u + (mist - 0.5)*0.2 + 0.3, v + bend*0.3 + 0.45));
        sky_ramp_put(out, ramp, 0.1 + mist*0.22 + haze*mist*0.3 + near*0.06 + near*along*arcs*0.95);
    };
}
