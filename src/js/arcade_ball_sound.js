// What Obsidian's plain sounds like as it goes (arcade_ball.js): the ball through the air, louder and higher the faster
// it is, on the side it is on; the tether's hum as you whirl it, lower as the charge runs out; the riders' engines; and
// all the iron at the end. The ranks put their foot down on the beat of the music, and the executioner his on every
// second. The rest are sounds as any other (src/js/sfx/ball_*.js).

// A loop as it plays (voice_loop), its level at the most, and how fast it follows what it hears (s: rising, falling)
const ball_loops = {
    swing: {name: 'ball_swing_1', level: 0.42, follows: [0.05, 0.14], loop: null},
    tether: {name: 'ball_tether_1', level: 0.24, follows: [0.05, 0.12], loop: null},
    engines: {name: 'ball_engines_1', level: 0.32, follows: [0.12, 0.3], loop: null},
    iron: {name: 'ball_iron_1', level: 0.55, follows: [0.2, 0.4], loop: null},
};
// The context those loops play in; another one means they are gone
let ball_loops_ctx = null;
// How far off each is still heard (m)
const ball_hears = {swing: 1100, engines: 900, march: 1250, step: 1300};
// Under what speed the ball makes no wind, and at what speed it is at its loudest (m/s)
const ball_wind_speeds = [130, 1000];
// So many men in step right by you are a march at its loudest
const ball_march_full = 34;
// The beat whose step is scheduled already, counted as the music counts it; how far the plain's own beat is drawn to
// the music's in a sixteenth of a second, of what they are apart
let ball_stamped = -1;
const ball_beat_follows = 0.35;

// Follows the flight (update_audio_scene, 16 times a second); flight: whether it is flown now, not paused or over
function ball_sound_watch(now, flight)
{
    if (ball_loops_ctx !== sound.ctx) {
        ball_loops_ctx = sound.ctx;
        for (const v of Object.values(ball_loops)) {
            v.loop = null;
        }
    }
    const on = flight && !!ball_run.ball && ball_on();
    const heard = on ? ball_sound_heard() : null;
    for (const [kind, v] of Object.entries(ball_loops)) {
        voice_loop_follow(v, now, heard?.[kind]);
    }
    if (on && sound.drive) {
        ball_march_watch(now);
    }
}

// How near something is, 1 right by you to 0 where it is not heard any more
function ball_near_by(v, reach)
{
    return Math.max(0, 1 - distance(v, player)/reach)**1.5;
}

function ball_side_of(v)
{
    return clamp((v.x - player.x)/520, -0.7, 0.7);
}

// What is to be heard now of each loop
function ball_sound_heard()
{
    const {ball: b, storm, blocks} = ball_run;
    const [least, most] = ball_wind_speeds;
    const fast = clamp((ball_speed() - least)/(most - least), 0, 1);
    const near = ball_near_by(b, ball_hears.swing);
    const swing = near*fast**1.2;
    const whirls = b.mode === 'whirl';
    const turns = whirls ? clamp(Math.abs(b.w)/ball_whirl.most, 0, 1) : 0;
    const tether = whirls ? 0.35 + 0.65*turns : (b.mode === 'tied') ? 0.16*fast : 0;
    let engines = 0;
    let engines_side = 0;
    for (const v of blocks) {
        if (v.mode === 'ride') {
            const k = ball_near_by(v, ball_hears.engines)*Math.min(1, v.men.length/6);
            engines += k;
            engines_side += k*ball_side_of(v);
        }
    }
    const large = storm ? clamp((b.r - ball_sizes_now.second)/(ball_storm.r - ball_sizes_now.second), 0, 1) : 0;
    const iron = storm?.over ? 0 : large*(0.35 + 0.65*fast);
    return {
        // the larger, the lower
        swing: {loud: swing, rate: (0.62 + 0.75*fast)*(1 - 0.3*large), cutoff: 350 + 5200*swing, pan: ball_side_of(b)},
        // (what is left of the charge is to be heard)
        tether: {loud: tether, rate: storm ? 0.75 : 0.7 + 0.5*player.energy/100, cutoff: 500 + 4200*tether, pan: 0},
        engines: {loud: Math.min(1, engines), rate: 1 + 0.2*Math.min(1, engines), cutoff: 600 + 4600*Math.min(1, engines), pan: engines ? engines_side/engines : 0},
        iron: {loud: iron, rate: 0.75 + 0.35*fast, cutoff: 900 + 5600*iron, pan: ball_side_of(b)*0.6},
    };
}

// The march, on the music's beat: the plain's own beat is drawn to it, and the next step of those in step near you is
// scheduled right on it (the music plays an eighth at a time, music.js; two of them are a beat)
function ball_march_watch(now)
{
    const eighth = 60/music_drive_bpm(world_audio[campaign.world], sound.drive)/2;
    const beats = (sound.step - (sound.next - now)/eighth)/2;
    const apart = ((beats - ball_run.beat) % 1 + 1.5) % 1 - 0.5;
    ball_run.beat += apart*ball_beat_follows;
    const next = Math.ceil(sound.step/2);
    if (next === ball_stamped) {
        return;
    }
    ball_stamped = next;
    const t = sound.next + (next*2 - sound.step)*eighth;
    const {blocks, giant} = ball_run;
    let men = 0;
    let nearest = null;
    for (const v of blocks) {
        if (['ride', 'flee', 'down'].includes(v.mode) || (v.still > 0)) {
            continue;
        }
        const k = ball_near_by(v, ball_hears.march);
        men += v.men.length*k;
        if (k && (!nearest || (distance(v, player) < distance(nearest, player)))) {
            nearest = v;
        }
    }
    if (men > 1) {
        // (how near it is counts in `men` already; the left foot is a little lower than the right)
        sfx('ball_stamp', Math.min(1.1, 0.25 + 0.85*Math.sqrt(men/ball_march_full)), {x: player.x + (nearest.x - player.x)*0.5, y: player.y + (nearest.y - player.y)*0.5}, t, (next % 2) ? 1 : 0.93);
    }
    if (giant && !giant.gone && giant.moves && (next % 2 === 0)) {
        sfx('ball_step', 1, giant, t, (next % 4) ? 1 : 0.94);
    }
}
