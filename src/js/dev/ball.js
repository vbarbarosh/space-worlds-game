// &ball=<moment> with Obsidian's Free world (&world=obsidian, &screen=arcade, &wave=n its stage): a moment of its
// wrecking ball (js/arcade_ball.js), for trying it and its screenshots. With the first stage: opening, the first blow,
// made for you; swing, the ball through a block; whirl, it whirls round you and a volley ends on it; throw, thrown at a
// powder cart; aim, two blocks have you in their sights; press, one comes on, shields first; powder, a cart goes up
// between them; riders, a wedge takes aim; run, it runs into the ball; guard, the whole guard abreast. With &wave=2:
// ring, a stone of the ring aims; row, the long row falls. With &wave=3: giant, the executioner whirls his ball; sent,
// he throws both; lies, he is off his feet. With &wave=flagship: stair, the Stair's lances; flies, a blow sends it off;
// square, the guard round it; keep, it stands on its keep again; iron, all the iron comes; storm, you have it.
// &speed=0.1 makes the moment last.
const dev_ball = new URLSearchParams(location.search).get('ball');

function dev_ball_open()
{
    if (!dev_ball || !player || !ball_on()) {
        return;
    }
    // the world's first stage would begin at its first frame
    if (arcade.world !== campaign.world) {
        arcade.world = campaign.world;
        arcade.world_start = {score, kills, run_time};
        arcade_wave_start(1);
    }
    dev_ball_moments[dev_ball]?.();
    update_camera(0, true);
    update_hud();
}

const dev_ball_moments = {
    opening: function () {
        dev_ball_run(() => ball_run.blow?.n > 5);
    },
    swing: function () {
        dev_ball_plain();
        dev_ball_blocks(['ranks', 170, -40, -2.7], ['ranks', 330, 170, -2.4], ['ranks', 420, -230, 2.6]);
        dev_ball_tie(-2.3, 960);
        dev_ball_run(() => ball_run.blow?.n > 9);
    },
    whirl: function () {
        dev_ball_plain();
        dev_ball_blocks(['ranks', 430, 90, -2.9], ['line', -90, -430, 1.4], ['square', -420, 200, -0.4]);
        dev_ball_tie(0.6, 900);
        dev_ball_whirl();
        dev_ball_volleys();
        dev_ball_run(() => ball_run.blow?.n > 2, 40);
    },
    throw: function () {
        dev_ball_plain();
        dev_ball_blocks(['ranks', 250, 20, -3], ['column', 520, 40, 2.9], ['ranks', 560, 330, -2.6]);
        dev_ball_tie(0.4, 700);
        ball_let_go(ball_run.ball);
        dev_ball_run(() => ball_run.blow?.n > 7);
    },
    aim: function () {
        dev_ball_plain();
        dev_ball_blocks(['ranks', 420, 120, -2.86], ['line', 60, -450, 1.7], ['column', 640, -240, 2.8]);
        dev_ball_tie(2.4, 420);
        for (const block of ball_run.blocks.slice(0, 2)) {
            Object.assign(block, {mode: 'aim', left: ball_volley.fixed});
        }
        dev_ball_for(0.1);
    },
    press: function () {
        dev_ball_plain();
        dev_ball_blocks(['ranks', 290, 40, -3], ['line', -30, -430, 1.5], ['ranks', 470, 330, -2.5]);
        dev_ball_tie(2.4, 300);
        ball_run.blocks[0].mode = 'press';
        dev_ball_for(0.4);
    },
    powder: function () {
        dev_ball_plain();
        dev_ball_blocks(['column', 330, 30, 3], ['ranks', 470, 230, -2.5], ['square', 520, -220, 2.6]);
        dev_ball_tie(3, 420);
        ball_cart_light(ball_run.blocks[0].men.find(v => v.kind === 'cart'), 0);
        dev_ball_for(0.24);
    },
    riders: function () {
        dev_ball_riders(() => ball_run.blocks.some(v => (v.phase === 'aims') && (v.left < 0.3)));
    },
    run: function () {
        dev_ball_riders(function () {
            const [near] = ball_run.blocks.filter(v => v.phase === 'runs').sort((v, vv) => distance(v, player) - distance(vv, player));
            if (near && (distance(near, player) < 420) && (ball_run.ball.mode === 'tied')) {
                dev_ball_whirl();
            }
            return ball_run.blow?.n > 3;
        });
    },
    guard: function () {
        dev_ball_plain();
        dev_ball_stand(ball_keep.x - 520, ball_keep.y + 640, -Math.PI/2);
        ball_guard_comes();
        dev_ball_run(() => ball_run.blocks.some(v => distance(v, player) < 400));
        dev_ball_tie(-1.2, 800);
        dev_ball_for(0.12);
    },
    ring: function () {
        dev_ball_stand(ball_keep.x - 820, ball_keep.y + 40, 0.3);
        ball_run.sortie_left = 99;
        dev_ball_run(() => ball_run.stones.some(v => v.aims && (v.aims.left < 0.35)));
        dev_ball_tie(2.2, 600);
        dev_ball_for(0.05);
    },
    row: function () {
        const s = ball_run;
        dev_ball_stand(ball_keep.x - 980, ball_keep.y + 160, 0);
        s.sortie_left = 99;
        s.stones = [];
        Object.assign(s, {rings: 2, felled: ball_quota_now()});
        dev_ball_run(() => (s.rings === 3) && s.stones.filter(v => v.row).every(v => v.up === 1));
        const first = ball_row_first();
        ball_stone_push(first, Math.cos(first.a), Math.sin(first.a));
        dev_ball_run(() => s.stones.filter(v => v.row).length < s.row - 12);
        const next = ball_row_first();
        dev_ball_stand(next.x + (next.x - ball_keep.x)*0.22, next.y + (next.y - ball_keep.y)*0.22, 0);
        dev_ball_tie(1.9, 420);
        dev_ball_for(0.05);
    },
    giant: function () {
        dev_ball_giant(1, () => (ball_run.giant.mode === 'spin') && (ball_run.giant.t > 1.2));
    },
    sent: function () {
        const {giant: g} = ball_run;
        g.plates = Math.floor(g.all*0.6);
        g.balls.push(ball_giant_ball_new(-1));
        dev_ball_giant(1.6, () => (g.mode === 'sent') && (g.t > 0.4));
    },
    lies: function () {
        dev_ball_giant(1, () => ball_run.giant.mode === 'spin');
        ball_giant_mode('stun');
        ball_giant_hurt(2, 0);
        dev_ball_for(0.7);
    },
    stair: function () {
        dev_ball_stair(v => v.lifts > ball_stair.lifts, v => v.attack?.p.kind === 'lances');
        dev_ball_for(0.5);
    },
    flies: function () {
        const boss = dev_ball_stair(v => v.lifts > ball_stair.lifts + 0.3);
        dev_ball_blocks(['ranks', distance(player, boss) + 230, 40, 0], ['column', distance(player, boss) + 330, -190, 0.2]);
        ball_stair_blow(boss, Math.atan2(boss.y - player.y, boss.x - player.x));
        dev_ball_for(0.3);
    },
    square: function () {
        dev_ball_stair(() => ball_run.squares > 0);
        dev_ball_for(1.8);
    },
    keep: function () {
        const boss = dev_ball_stair(v => v.lifts > ball_stair.lifts);
        dev_ball_steps(boss, ball_perch.steps);
        dev_ball_stair(v => v.perch === 'sits');
        ball_perch_struck();
        dev_ball_place(ball_keep.x - 420, ball_keep.y + 210, -0.5);
        dev_ball_tie(-0.5, 640);
        dev_ball_for(0.4);
    },
    iron: function () {
        dev_ball_storm(() => ball_run.storm?.came > 24);
    },
    storm: function () {
        dev_ball_storm(() => ball_run.storm?.t > ball_storm.comes + 0.4);
        const {ball: b} = ball_run;
        ball_run.sortie_left = 99;
        ball_run.blocks = [];
        dev_ball_blocks(['ranks', 380, -120, 0.2], ['square', 330, 180, 0.4], ['ranks', 520, 60, 0.1], ['column', -60, 470, 1.5]);
        Object.assign(b, {x: player.x + 60, y: player.y - ball_storm.long, mode: 'tied', vx: 1100, vy: 160});
        dev_ball_run(() => ball_run.storm.n > 9);
    },
};

// You at a place, facing a way, and not moving
function dev_ball_stand(x, y, angle)
{
    Object.assign(player, {x, y, angle, vx: 0, vy: 0, energy: 100});
}

// You at a place, under way
function dev_ball_place(x, y, angle)
{
    Object.assign(player, {x, y, angle, vx: Math.cos(angle)*cruise_speed()*0.6, vy: Math.sin(angle)*cruise_speed()*0.6, engine_thrust: 1, energy: 100});
}

// The plain with nobody on it yet and nobody coming, you before the avenue
function dev_ball_plain()
{
    Object.assign(ball_run, {alarm: 0.001, blocks: [], flying: [], blow: null, blows: [], sorties: 0, sortie_left: 99, raider_left: 99});
    ball_run.act = 3;
    dev_ball_place(ball_keep.x - 1010, ball_keep.y + 30, 0);
}

// Blocks round you: a drill, how far ahead of you and how far to your right, and the way they face
function dev_ball_blocks(...list)
{
    const cos = Math.cos(player.angle);
    const sin = Math.sin(player.angle);
    for (const [kind, ahead, side, a] of list) {
        const block = ball_block_new(kind, player.x + cos*ahead - sin*side, player.y + sin*ahead + cos*side, player.angle + a, 'march');
        block.left = 9;
    }
}

// The ball on your tether, on that side of you, so fast across it
function dev_ball_tie(at, speed)
{
    const {ball: b} = ball_run;
    const a = player.angle + at;
    const x = player.x + Math.cos(a)*ball_rope.long;
    const y = player.y + Math.sin(a)*ball_rope.long;
    Object.assign(b, {x, y, px: x, py: y, vx: player.vx - Math.sin(a)*speed, vy: player.vy + Math.cos(a)*speed, mode: 'tied', t: 9, hot: 1, trail: []});
    player.hull_turn = 2.2;
    ball_run.taught.add('space');
}

// It whirls, as if Space were held
function dev_ball_whirl()
{
    ball_whirl_start(ball_run.ball);
    ball_run.ball.w = ball_whirl.most;
    keys.add('Space');
}

// What the blocks round you have fired is on its way
function dev_ball_volleys()
{
    for (const block of ball_run.blocks) {
        const a = Math.atan2(player.y - block.y, player.x - block.x);
        for (const v of block.men.filter(vv => ball_fires(vv, block))) {
            ball_shot({x: v.x + Math.cos(a)*90, y: v.y + Math.sin(a)*90}, a, ball_volley.shot, 1);
        }
    }
}

function dev_ball_riders(there)
{
    dev_ball_plain();
    const block = ball_block_new('wedge', player.x + 760, player.y - 330, 2.7, 'ride');
    block.phase = 'wheels';
    ball_block_new('wedge', player.x + 700, player.y + 420, -2.6, 'ride');
    dev_ball_tie(2.4, 500);
    Object.assign(player, {vx: 0, vy: 0});
    dev_ball_run(there);
}

// The executioner is out of the keep, you so far before him, of his reach
function dev_ball_giant(away, there)
{
    const {giant: g} = ball_run;
    ball_run.sortie_left = 99;
    dev_ball_stand(ball_keep.x - 1000, ball_keep.y + 60, 0.1);
    dev_ball_run(() => g.mode !== 'comes');
    g.x -= 260;
    dev_ball_stand(g.x - 330*away, g.y + 90, 0);
    dev_ball_run(there);
    dev_ball_tie(2.2, 520);
    dev_ball_for(0.05);
}

// The Stair's fight goes on until both hold, you before it
function dev_ball_stair(there, state_there = null)
{
    const boss = ball_boss();
    if (!boss) {
        return null;
    }
    const state = boss_states.get(boss) || boss_state_new(boss);
    dev_ball_run(function () {
        if (!state.duel || (state.duel.lifts < ball_stair.lifts)) {
            dev_ball_stand(ball_keep.x - 1080, ball_keep.y + 120, -0.1);
            dev_ball_tie(2.5, 520);
        }
        return state.duel && there(state.duel) && (!state_there || state_there(state));
    });
    return boss;
}

// So many of its steps are left
function dev_ball_steps(boss, steps)
{
    boss.hp = boss.max_hp*(ball_stair.runs + ball_stair.step*steps);
}

function dev_ball_storm(there)
{
    const boss = dev_ball_stair(v => v.lifts > ball_stair.lifts);
    ball_run.squares = 9;
    boss.hp = boss.max_hp*ball_stair.runs*0.99;
    dev_ball_place(ball_keep.x - 1020, ball_keep.y + 240, -0.2);
    dev_ball_tie(2.2, 500);
    dev_ball_run(there);
}

// The plain goes on by itself, you neither hurt nor thrown off your way, until `there` gives something; not past half a
// minute, or so many frames
function dev_ball_run(there, most = 1800)
{
    const {hp, shield, vx, vy} = player;
    let out = there();
    for (let i = 0; (i < most) && !out; ++i) {
        dev_ball_step(1/60);
        Object.assign(player, {hp, shield, vx, vy, push_vx: 0, push_vy: 0});
        out = there();
    }
    hit_stop = 0;
    return out;
}

function dev_ball_for(seconds)
{
    let left = seconds;
    dev_ball_run(() => (left -= 1/60) < 0);
}

function dev_ball_step(dt)
{
    time += dt;
    player.x += player.vx*dt;
    player.y += player.vy*dt;
    const boss = ball_boss();
    if (boss) {
        boss_update(boss, dt, {x: 0, y: 0}, distance(boss, player));
    }
    ball_update(dt);
    update_effects(dt);
}
