// What Verdant's swarms sound like as they fly (arcade_swarm.js): the hum of their wings from where they are, louder the
// more of them are close, higher the faster they fly, so one is heard before it is seen; and the roar of a fire that runs
// through them. Their cries, their stings and what blows up are sounds as any other (src/js/sfx/swarm_*.js).

// A loop as it plays (voice_loop), its level at the most, and how fast it follows what it hears (s: rising, falling)
const swarm_loops = {
    hum: {name: 'swarm_hum_1', level: 0.5, follows: [0.12, 0.25], loop: null},
    fire: {name: 'swarm_fire_1', level: 0.7, follows: [0.04, 0.22], loop: null},
};
// The context those loops play in; another one means they are gone
let swarm_loops_ctx = null;
// A swarm is not heard any more from so far (m), and one of so many right by you is as loud as it gets
const swarm_hum_reach = 1100;
const swarm_hum_full = 60;
// The hum's speed as its thornlings hang in the air and at their fastest, and its lowpass far off and right by you (Hz)
const swarm_hum_rate = [0.88, 1.32];
const swarm_hum_cutoff = [420, 5200];
// So many burning at once are the fire at its loudest
const swarm_fire_full = 22;

// Both follow the flight (update_audio_scene, 16 times a second); flight: whether it is flown now, not paused or over
function swarm_sound_watch(now, flight)
{
    if (swarm_loops_ctx !== sound.ctx) {
        swarm_loops_ctx = sound.ctx;
        for (const v of Object.values(swarm_loops)) {
            v.loop = null;
        }
    }
    const heard = (flight && swarm_on()) ? swarm_sound_heard() : null;
    swarm_loop_follow(swarm_loops.hum, now, heard?.hum);
    swarm_loop_follow(swarm_loops.fire, now, heard?.fire);
}

// A loop goes to what is heard of it: {loud, rate, cutoff, pan}, or silence
function swarm_loop_follow(v, now, heard)
{
    if (heard?.loud && !v.loop) {
        v.loop = voice_loop(v.name);
    }
    if (!v.loop) {
        return;
    }
    const {source, gain, filter, pan} = v.loop;
    const loud = heard ? v.level*heard.loud : 0;
    const [rise, fall] = v.follows;
    gain.gain.setTargetAtTime(loud, now, (loud > gain.gain.value) ? rise : (heard ? fall : 0.05));
    if (loud) {
        filter.frequency.setTargetAtTime(heard.cutoff, now, 0.1);
        source.playbackRate.setTargetAtTime(heard.rate, now, 0.12);
        pan.pan.setTargetAtTime(heard.pan, now, 0.12);
    }
}

// What is in the air now, of the hum and of the fire: every third thornling is listened to, each louder the nearer it is
function swarm_sound_heard()
{
    const {bugs} = swarm_run;
    let near = 0;
    let side = 0;
    let fast = 0;
    let lit = 0;
    let lit_near = 0;
    let lit_side = 0;
    for (let i = 0; i < bugs.length; i += 3) {
        const v = bugs[i];
        const dx = v.x - player.x;
        const k = Math.max(0, 1 - Math.hypot(dx, v.y - player.y)/swarm_hum_reach)**2;
        if (v.lit > 0) {
            lit += 3;
            lit_near += k*3;
            lit_side += k*3*dx;
        }
        else {
            near += k*3;
            side += k*3*dx;
            fast += k*3*Math.hypot(v.vx, v.vy);
        }
    }
    function between([least, most], k) {
        return least + (most - least)*clamp(k, 0, 1);
    }
    const loud = Math.sqrt(Math.min(1, near/swarm_hum_full));
    const roar = Math.sqrt(Math.min(1, lit/swarm_fire_full))*Math.sqrt(lit ? lit_near/lit : 0);
    return {
        hum: {loud, rate: between(swarm_hum_rate, near ? fast/near/620 : 0), cutoff: between(swarm_hum_cutoff, loud), pan: near ? clamp(side/near/700, -0.7, 0.7) : 0},
        fire: {loud: roar, rate: 1, cutoff: 1200 + 6000*roar, pan: lit_near ? clamp(lit_side/lit_near/700, -0.7, 0.7) : 0},
    };
}
