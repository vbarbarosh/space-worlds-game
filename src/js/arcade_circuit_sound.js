// What Ion Reach's live wire sounds like (arcade_circuit.js): it hums while it holds on to you, louder, brighter and
// higher as it is stretched towards its length, so it is heard before it snaps. Its thunder, and the rest, are sounds
// as any other (src/js/sfx/loop_close.js, wire_*.js, web_burst.js, storm_gather.js, cutter_dash.js).

// The hum slack and at the wire's length: its level against its recording, its lowpass (Hz), its speed
const circuit_hum_level = [0.62, 1.2];
const circuit_hum_cutoff = [850, 4200];
const circuit_hum_rate = [0.94, 1.32];
// The share of its length the wire is slack to
const circuit_hum_slack = 0.45;

// The loop as it plays (voice_loop), from the first wire on; null while its recording is not decoded yet
const circuit_hum = {ctx: null, loop: null};

// It follows the flight (update_audio_scene, 16 times a second); flight: whether it is flown now, not paused or over
function circuit_sound_watch(now, flight)
{
    const s = circuit_run;
    const v = circuit_hum;
    const on = flight && circuit_on() && (s.chain.length > 0);
    if (v.ctx !== sound.ctx) {
        Object.assign(v, {ctx: sound.ctx, loop: null});
    }
    if (on && !v.loop) {
        v.loop = voice_loop('wire_live_1');
    }
    if (!v.loop) {
        return;
    }
    const pull = on ? clamp((s.strain - circuit_hum_slack)/(1 - circuit_hum_slack), 0, 1)**1.6 : 0;
    const {source, gain, filter, pan} = v.loop;
    function between([slack, tight]) {
        return slack + (tight - slack)*pull;
    }
    gain.gain.setTargetAtTime(on ? between(circuit_hum_level) : 0, now, on ? 0.08 : 0.04);
    filter.frequency.setTargetAtTime(between(circuit_hum_cutoff), now, 0.08);
    source.playbackRate.setTargetAtTime(between(circuit_hum_rate), now, 0.1);
    // it comes from where it is tied
    const tied = on ? s.chain[s.chain.length - 1] : player;
    pan.pan.setTargetAtTime(tied ? clamp((tied.x - player.x)/1100, -0.6, 0.6) : 0, now, 0.15);
}
