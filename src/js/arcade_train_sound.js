// What Haven's great train sounds like as it runs (arcade_train.js): its wheels and its engine from where it is, louder
// as it nears, brighter and faster the faster it runs, so it is heard before it is seen. Its horn, its brakes, its
// crashes and the rest are sounds as any other (src/js/sfx/train_*.js).

// Its level beside you against its recording, and how far off it is not heard any more (m); its lowpass standing and at
// full speed (Hz), and its speed the same
const train_rumble_level = 1.1;
const train_rumble_reach = 1500;
const train_rumble_cutoff = [260, 3600];
const train_rumble_rate = [0.72, 1.16];

// What is meant to be heard across the map (its horn, a crash, the bell over loose wagons) plays from where it is, but as
// if no farther off than this (m)
const train_call_most = 380;

// The loop as it plays (voice_loop); null while its recording is not decoded yet
const train_rumble = {ctx: null, loop: null};

// It follows the flight (update_audio_scene, 16 times a second); flight: whether it is flown now, not paused or over
function train_sound_watch(now, flight)
{
    const v = train_rumble;
    const near = (flight && train_on()) ? train_heard() : null;
    if (v.ctx !== sound.ctx) {
        Object.assign(v, {ctx: sound.ctx, loop: null});
    }
    if (near && !v.loop) {
        v.loop = voice_loop('train_run_1');
    }
    if (!v.loop) {
        return;
    }
    const {source, gain, filter, pan} = v.loop;
    const run = near ? clamp(near.train.speed/near.train.pace, 0, 1.4)/1.4 : 0;
    const close = near ? (1 - Math.min(1, near.far/train_rumble_reach))**2 : 0;
    function between([least, most]) {
        return least + (most - least)*run;
    }
    gain.gain.setTargetAtTime(train_rumble_level*close*Math.min(1, run*2.5), now, near ? 0.09 : 0.05);
    filter.frequency.setTargetAtTime(between(train_rumble_cutoff)*(0.35 + 0.65*close), now, 0.09);
    source.playbackRate.setTargetAtTime(between(train_rumble_rate), now, 0.12);
    pan.pan.setTargetAtTime(near ? clamp((near.at.x - player.x)/1100, -0.7, 0.7) : 0, now, 0.12);
}

// Where a call from `v` is heard from: on its side of you, train_call_most away at most
function train_call(v)
{
    const k = Math.min(1, train_call_most/Math.max(1, distance(v, player)));
    return {x: player.x + (v.x - player.x)*k, y: player.y + (v.y - player.y)*k};
}

// The train heard now: the one whose nearest part is nearest you, that part and how far off it is; null with none in reach
function train_heard()
{
    let out = null;
    for (const train of train_run.trains) {
        for (const at of [train.engine, ...train.cars]) {
            if (!at.came || at.gone) {
                continue;
            }
            const far = distance(at, player);
            if (far < (out ? out.far : train_rumble_reach)) {
                out = {train, at, far};
            }
        }
    }
    return out;
}
