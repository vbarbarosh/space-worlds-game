// The rails of Haven's great train (arcade_train.js). A track is a line of points a step apart, closed or from one end
// to the other, so a place on it is one number: how far along it, in m. A train leaves a trail of where its front has
// run, and its wagons follow the trail, whatever tracks it took: a switch, or a track that crosses itself, asks nothing
// more of them.

// a track's points are this far apart, and a trail's (m)
const rails_step = 20;
const rails_trail_step = 6;

// The track through these points, its own evenly spaced along it
function rails_track(raw, closed = true)
{
    const far = [0];
    const count = closed ? raw.length : raw.length - 1;
    for (let i = 0; i < count; ++i) {
        const next = raw[(i + 1) % raw.length];
        far.push(far[i] + Math.hypot(next.x - raw[i].x, next.y - raw[i].y));
    }
    const length = far[count];
    const n = Math.max(2, Math.round(length/rails_step));
    const step = length/n;
    const x = [];
    const y = [];
    let k = 0;
    for (let i = 0; i < n + (closed ? 0 : 1); ++i) {
        const want = Math.min(length, i*step);
        while ((k < count - 1) && (far[k + 1] < want)) {
            k++;
        }
        const f = (want - far[k])/((far[k + 1] - far[k]) || 1);
        const a = raw[k];
        const b = raw[(k + 1) % raw.length];
        x.push(a.x + (b.x - a.x)*f);
        y.push(a.y + (b.y - a.y)*f);
    }
    return {x, y, step, length, closed};
}

// A place along a track kept on it: round again on a closed one, no farther than its ends on another
function rails_wrap(track, s)
{
    return track.closed ? ((s % track.length) + track.length) % track.length : clamp(s, 0, track.length);
}

// The point s m along a track, and the way it runs there (a)
function rails_at(track, s, out = {x: 0, y: 0, a: 0})
{
    const {x, y, step, closed} = track;
    const n = x.length;
    const at = rails_wrap(track, s)/step;
    const i = Math.min(Math.floor(at), closed ? n - 1 : n - 2);
    const j = closed ? (i + 1) % n : i + 1;
    const f = at - i;
    out.x = x[i] + (x[j] - x[i])*f;
    out.y = y[i] + (y[j] - y[i])*f;
    // the way at each of the two points, by those either side of it, so it turns evenly along the track
    const before = closed ? (i + n - 1) % n : Math.max(0, i - 1);
    const after = closed ? (j + 1) % n : Math.min(n - 1, j + 1);
    const ax = (x[j] - x[before])*(1 - f) + (x[after] - x[i])*f;
    const ay = (y[j] - y[before])*(1 - f) + (y[after] - y[i])*f;
    out.a = Math.atan2(ay, ax);
    return out;
}

// Where along a track it passes within `reach` m of p, each pass once: a track that crosses itself passes twice
function rails_passes(track, p, reach)
{
    const {x, y, step, closed} = track;
    const n = x.length;
    const out = [];
    for (let i = 0; i < n; ++i) {
        const d = Math.hypot(x[i] - p.x, y[i] - p.y);
        if (d > reach) {
            continue;
        }
        const before = closed ? (i + n - 1) % n : Math.max(0, i - 1);
        const after = closed ? (i + 1) % n : Math.min(n - 1, i + 1);
        if ((d <= Math.hypot(x[before] - p.x, y[before] - p.y)) && (d < Math.hypot(x[after] - p.x, y[after] - p.y))) {
            out.push(i*step);
        }
    }
    return out;
}

// How far p is from a track's nearest point (m), and that place along it
function rails_nearest(track, p)
{
    let far = Infinity;
    let s = 0;
    for (let i = 0; i < track.x.length; ++i) {
        const d = Math.hypot(track.x[i] - p.x, track.y[i] - p.y);
        if (d < far) {
            far = d;
            s = i*track.step;
        }
    }
    return {far, s};
}

// An oval round a middle, its radius waving by the dice: a and b its half axes, from the angle `from` on, clockwise as
// the screen shows it
function rails_oval(middle, a, b, waves, from)
{
    const raw = [];
    for (let i = 0; i < 720; ++i) {
        const t = from + i*Math.PI/360;
        const r = waves.reduce((sum, [k, size, turn]) => sum + size*Math.cos(k*t + turn), 1);
        raw.push({x: middle.x + Math.cos(t)*a*r, y: middle.y + Math.sin(t)*b*r});
    }
    return rails_track(raw);
}

// An eight lying on its side: it crosses itself in the middle
function rails_eight(middle, a, b, turn, from)
{
    const raw = [];
    for (let i = 0; i < 720; ++i) {
        const t = from + i*Math.PI/360;
        const x = Math.cos(t)*a;
        const y = Math.sin(t*2)*b;
        raw.push({x: middle.x + x*Math.cos(turn) - y*Math.sin(turn), y: middle.y + x*Math.sin(turn) + y*Math.cos(turn)});
    }
    return rails_track(raw);
}

// A track from one place to another that leaves and meets both along their rails: `from` and `to` are places with the
// way a train runs there (rails_at's, turned round for one that runs the other way)
function rails_link(from, to)
{
    const bend = Math.hypot(to.x - from.x, to.y - from.y)*0.45;
    const points = [from, {x: from.x + Math.cos(from.a)*bend, y: from.y + Math.sin(from.a)*bend}, {x: to.x - Math.cos(to.a)*bend, y: to.y - Math.sin(to.a)*bend}, to];
    const raw = [];
    for (let i = 0; i <= 120; ++i) {
        const t = i/120;
        const k = [(1 - t)**3, 3*t*(1 - t)**2, 3*t*t*(1 - t), t**3];
        raw.push({x: points.reduce((sum, v, j) => sum + v.x*k[j], 0), y: points.reduce((sum, v, j) => sum + v.y*k[j], 0)});
    }
    return rails_track(raw, false);
}

// A trail, empty: the places a train's front has run over, rails_trail_step apart, from the gate it came in by
function rails_trail()
{
    return {x: [], y: []};
}

// A place on a trail, `d` m from where it began, and the way it runs there; past its last point it goes straight on
function rails_trail_at(trail, d, out)
{
    const {x, y} = trail;
    const last = x.length - 1;
    const at = Math.max(0, d/rails_trail_step);
    const i = Math.max(0, Math.min(Math.floor(at), last - 1));
    const f = at - i;
    const j = Math.min(last, i + 1);
    out.x = x[i] + (x[j] - x[i])*f;
    out.y = y[i] + (y[j] - y[i])*f;
    // a wagon stands on two bogies: it lies from one to the other
    const back = Math.max(0, i - 5);
    const ahead = Math.min(last, j + 5);
    if (ahead > back) {
        out.a = Math.atan2(y[ahead] - y[back], x[ahead] - x[back]);
    }
    return out;
}
