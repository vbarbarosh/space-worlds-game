// The director over a Free world's squadrons, where its task says they come from (arcade_tasks: source; Nova Forge's
// first three legs): a stage as a build-up and a crest, as Left 4 Dead's director paces a fight (docs/interest.md).
// Through the build-up it keeps raiders in play, more of them as it goes: when fewer are alive than it wants, the next
// squadron comes at once. Then, when the task says so, the crest: the stage's last raiders all at once, an elite leading
// the first squadron of them, bigger stage by stage.

// how long the build-up grows, in s; the raiders in play the director wants at its start and once it has grown (a
// factor on them by the mode: arcade_modes' press), and the fewest s between two of its squadrons
const pace_build = 36;
const pace_press = [1.5, 4];
const pace_gap_least = 1.6;
// the most s between two squadrons while as many as the director wants are alive: it calls the rest
const pace_gap_most = 14;
// the crest: the share it brings, stage 1 to 3, of this many of the stage's waves (arcade_wave_size), and at most this
// many full squadrons (arcade_squad_full)
const pace_crest_shares = [0.15, 0.17, 0.2];
const pace_crest_waves = 2;
const pace_crest_most = 1.5;

// A stage begins: its build-up
function pace_wave_start()
{
    arcade.pace = {crest: false, t: 0, since: 0};
}

// Each frame of the stage: the build-up's time; the raiders it never runs short of; the next squadron at once when
// fewer than the director wants are alive
function pace_update(dt)
{
    const pace = arcade.pace;
    if (pace.crest) {
        return;
    }
    pace.t += dt;
    pace.since += dt;
    spawn_left = Math.max(spawn_left, arcade_squad_full());
    const alive = enemies.filter(v => (v.hp > 0) && !v.anchor).length;
    if ((alive < pace_want()) && (pace.since >= pace_gap_least)) {
        arcade.squad_timer = Math.min(arcade.squad_timer, 0);
    }
}

// How many raiders the director wants in play now: more as the build-up goes, by the mode
function pace_want()
{
    return arcade_mode().press*(pace_press[0] + (pace_press[1] - pace_press[0])*Math.min(1, arcade.pace.t/pace_build));
}

// A squadron of the stage came
function pace_squad_came()
{
    arcade.pace.since = 0;
}

// Whether the crest is due: once a stage, when the world's task says its build-up is over (arcade_tasks)
function pace_crest_due()
{
    return !arcade.pace.crest && arcade_task().crest_due();
}

// The crest: the stage's last raiders at once, as squadrons out of the place the world's task gives, with its word for
// it (arcade_tasks), an elite leading the first from the mode's first elite world on
function pace_crest(full)
{
    arcade.pace.crest = true;
    const source = arcade_task().crest_source();
    show_toast(...source.toast, 3, 'danger');
    let left = Math.round(Math.min(arcade_wave_size(arcade.wave, pace_crest_waves)*pace_crest_shares[arcade.wave - 1], full*pace_crest_most));
    const squadrons = Math.max(2, Math.ceil(left/full));
    const angle = Math.random()*Math.PI*2;
    for (let i = 0; (i < squadrons) && (left > 0); ++i) {
        const size = Math.max(1, Math.ceil(left/(squadrons - i)));
        const type = (arcade.wave === 1) ? 'chaser' : enemy_type();
        const first = enemies.length;
        arcade_squad_source = source;
        arcade_squad_line(type, size, angle + i*Math.PI*2/squadrons, (i === 0) && (arcade_level() >= arcade_mode().elite_world), arcade_squad_mix(type, size), 700);
        arcade_squad_source = null;
        raider_squad_after(enemies.slice(first), true);
        left -= size;
        arcade.squads++;
    }
    spawn_left = 0;
}
