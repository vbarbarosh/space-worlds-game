# What makes the arcade interesting, and how it is measured

The author, 2026-10-30: "make the arcade mode more interesting ... a game
is five minutes a world, and those five minutes must be engaging". This
page says what "interesting" means here, from game design, and how
`bin/playtest` measures it in every world the bot flies.

## What game design says

- **The interest curve** (Jesse Schell, *The Art of Game Design*): interest
  over time has a hook at the start, peaks that rise with valleys between
  them, and a climax at the end. A flat line, however high, bores.
- **Build-up, peak, rest** (Left 4 Dead's AI director, Michael Booth,
  Valve): the director watches each player's intensity, lets it build to a
  peak, holds it a few seconds, then gives a rest before the next build-up.
  A rest is part of the design, not a gap in it.
- **Peaks motivate** (a study of difficulty curves in a shooter, 67
  players, [HAL hal-03847459](https://hal.archives-ouvertes.fr/hal-03847459)):
  of the curves tried, the one with peaks had the strongest effect on
  motivation; a biosensor study found the most engaging moments often
  follow a calm stretch.
- **Interesting decisions** (Sid Meier): a game is a series of choices
  with something at stake: a prize to go for or leave, a risk to take.
- **Novelty** (Raph Koster, *A Theory of Fun*): play is learning a pattern;
  once it is learned, the same pattern bores, so something new has to come.

## The measures

`bin/playtest` takes a sample each second of a world's time and notes the
first time each new thing shows in the run (news). From them, per world
(`interest_of` in `bin/playtest`):

| Measure | What it counts | Aim |
|---|---|---|
| tension | raiders within 700 m (a flagship as 4), hull and shield lost in the last 3 s, low hull; 0 to 1, smoothed over 5 s | |
| peaks | how often tension climbs past 0.65 after falling under 0.35, in five minutes | 3 to 7 |
| spread | how much tension varies (its standard deviation) | 0.22 or more |
| climax | the flagship's tension over the rest of the world's | 1.3 or more |
| dead | the share of seconds with no raider within 900 m | 5% or less |
| lull | the longest stretch with tension under 0.2 | |
| news | things new to the run: a raider type close by, an elite, an event, the flagship and its second half; one met in an earlier world is no news; the longest gap between them | 45 s or less |
| choices | prizes offered to go for or leave (a convoy, an ace), in five minutes | 3 or more |
| close calls | the hull under 30% and back over 50% with no death, in five minutes | 2 |
| no reward | the longest stretch with no kill and no salvage | |

Nova Forge's Free world has a fire behind you and few raiders, so there the
measures count what it has instead (`escape_sample` in `bin/playtest`). The
fire counts as up to eight raiders, the nearer the more, none from 700 m on
or while a door holds it; a flash told with you in the open, as four more.
New are a crew's pod, a relay, a door, a slag river, a tongue of fire, a
flash, a bulkhead and the run out, each once a run. A pod within 1.2 km is a
choice: the way to it costs time. The run out counts with the flagship as
the world's climax.

Ion Reach's Free world has its raiders as any other (`circuit_sample`). New
there are the live wire, a loop that caught somebody, a gold pylon, a loop with
one in it, a cutter and the web's discharge, each once a run. A chain of three
pylons is a choice, and so is each pylon more: to close it on those inside, or
to go round one more with the crowd behind. That is some fifty in five
minutes, where a convoy to chase or leave is one, so the score takes no more
of them than its aim of three.

Haven's Free world has few raiders and a train (`train_sample`). Each of its
guns within 700 m counts as a raider close by, and a train that will be at
loose wagons within 3 s as four. New are the train, loose wagons, a crash, two
trains meeting head on, a tug, a gun wagon, a tanker, a dome, a fighter wagon,
two trains at once and a switch thrown, each once a run. A choice is each string
cut loose, for where to cut is one, and each switch that can still be thrown in
time.

Verdant's Free world has a swarm in place of raiders (`swarm_sample`). Fourteen
thornlings within 500 m count as a raider close by, eight at most, and a swarm
about to strike at you as three more. New are each shape it flies in (a cloud, a
stream, a snake, a ring, the jaws, the shell, the moth), a hive and its thorns, a
swarm that glows, a fire, a hive burnt, a blossom gone up, the mist, two swarms at
once and the Beetle open, each once a run. A choice is each swarm that begins to
glow, to light it now or lead it on to its hive first, and each second hive that
wakes.

Dustfall's Free world has a worm behind you (`worm_sample`). It counts as up to
eight raiders, the nearer the more, none from 700 m on, and as four more while it
rears, lunges or comes up within 500 m; each crawler or hauler whose gun has you
within its reach counts as one. On its back all within
700 m count, eight at most, and the ride counts with the flagship as the world's
climax. New are the worm, a column, a meal of five, a lunge, a bite from below,
its throat, its fire, a runner, a hauler, a harpooner, the worm tied down, the
harvester, that one standing, the Sawtooth stuck, a bite out of it, the ride and
the leap, each once a run. A choice is each moment three or more would go down if
you cut the engine where you are, and each meal of five with others near enough to
lead it on to.

Obsidian's Free world has an army in blocks (`ball_sample`). Five men within 700 m
count as a raider close by, eight at most; a block that takes aim, comes on or
rides at you as two more, a stone whose eye has you as one, and the executioner as
four, eight while his ball whirls or flies. With all the iron on your tether that
stage counts with the flagship as the world's climax. New are the parade, a block, a
powder cart, a line, a volley, a block that comes on, riders, their run, the whole
guard, both rings, an eye, the long row, a row that falls, a blow of twenty, the
executioner and five things he does, the Stair sent flying, its square, its keep,
that keep falling and all the iron, each once a run. A choice is each time a block
stands in the whirl's reach with a third of the bar full, to whirl now or to save
it, and each cart or standing stone with three men where it would throw them down.

Cryosphere's Free world has Sentinels round you and a clock that stands with you
(`frost_sample`). Three of them within 700 m count as a raider close by, eight at
most, and their lines on you as time stands as four more; three icicles in the air
within 400 m count as one, up to four, and a hand within 200 m as two. The nine
seconds in which only you go on count with the flagship as the world's climax. New
are each figure they stand in (a ring, a star, ranks, a spiral, an eight, a flake),
the first time their lines are on you, one that fires three at once, an ice star,
the cold, the great clock, an hour that strikes, its hand, its last hours, its end,
the mirror, five of you, eleven of you, a chain of over twenty, the Crystal, its
wreath, its bare heart, its hands, the army, time that stands for all but you, and
time that goes on, each once a run. A choice is each time three or more would hit
their own if you stopped now, to stop or to wait for more, and each ice star with
three of them in its reach.

Eclipse's Free world has the dark round you (`sun_sample`). Five shades awake within
700 m count as a raider close by, eight at most, and one that leaps at you as two, six at
most; a search lamp within 700 m counts as one, and a lamp or the Eye that has you in
its light as four. New are a lamp, one that sees you, a piece of the sun, a flare, the
first leap, shades behind the stones, a shroud, a column, the great shroud, a chain of
over forty, the great glass, your light on a Night, one that bursts, the Nights that go
round, the Eye, its gaze, the total eclipse, half the sun, you as the sun, and the dawn,
each once a run. A choice is each time a flare is ready and would burn five or more, but
not most of them, to let it shine or to wait; and each shroud within 520 m, to shoot down
or to fly into.

**The score**, 0 to 100, is the mean of seven parts, each 0 to 1 against
its aim: peaks, spread, climax, dead, news, choices and close calls.
`bin/playtest` prints it per world under the run's table, with the run's
mean, and writes each world's measures and its tension curve (a value
every 5 s) into the run's JSON as `interest`.

The bot is not a person: it does not get bored or excited. The measures
count what a person would feel through: how often the fight builds and
lets go, how long nothing happens, how long nothing new comes, how many
choices there are. They say where to look; flying the world says whether
it worked.

## Measured

The arcade before and after its pace, headlines and stakes (2026-10-31, when a
Free world was six waves; the numbers and the steps between:
[balance.md](balance.md#the-arcades-pace)):

| NORMAL, Free | before | after |
|---|---|---|
| interest | 39 | 63 |
| seconds with no raider within 900 m | 42% | 23% |
| tension's peaks in five minutes | 1.3 | 2.5 |
| the longest stretch with nothing new | 111 s | 65 s |
| prizes on offer in five minutes | 1.3 | 3.2 |
| runs won of 4 | 4 | 4 |

Scroll went from 50 to 61, CHILL from 33 to 52, OVERLOAD from 51 to 66.
Close calls stay near none: the bot uses a repair kit below half its hull,
so it seldom falls under 30% and comes back.

Until 2026-12-22 news was counted in each world by itself, so a raider met
in every world counted as new eight times, and a run that repeats itself
scored as well as one that does not. Counted across the run, the same
NORMAL run of v0.19.0 scores 57, not 65: its worlds bring 14, 10, 6, 4, 4,
2, 3 and 2 new things in the order flown, the longest stretch with none
nearly five minutes. The scores above are by the old count.

Nova Forge's Free world as a way out of a bursting star in place of its six
waves (2026-12-22; four NORMAL runs each, by the new count; its other numbers:
[balance.md](balance.md#nova-forges-star)):

| Nova Forge | six waves, seventh | the star, seventh | the star, first |
|---|---|---|---|
| interest | 48 | 57 | 65 |
| things new to the run | 3 | 10 | 17 |
| the longest stretch with nothing new | 218 s | 50 s | 32 s |
| tension's peaks in five minutes | 1.0 | 2.3 | 2.8 |
| interest of the whole run | 54 | 54 | 59 |

One world of eight hardly moved the whole run's mean. The other seven still had
their six waves: their mean was 55, and 53 and 58 after it, no more than one run
differs from the next. A first world scores high in any case, since nearly all
in it is new: Haven, where the first two columns' runs begin, has 68 and 67.

Ion Reach's Free world as a web of pylons in place of its six waves (2026-12-22;
four NORMAL runs each; its other numbers:
[balance.md](balance.md#ion-reachs-web-of-pylons)):

| Ion Reach | six waves, fourth | the web, fourth | the web, first |
|---|---|---|---|
| interest | 54 | 70 | 80 |
| things new to the run | 4 | 8 | 12 |
| the longest stretch with nothing new | 156 s | 67 s | 48 s |
| tension's peaks in five minutes | 1.6 | 5.5 | 8.7 |
| the longest lull | 31 s | 6 s | 6 s |
| interest of the whole run | 54 | 57 | 55 |

The other seven worlds, Nova Forge with its star among them now, have a mean of
54, 56 and 52 in the three.

Haven's Free world as the chase of a great train in place of its haulers
(2026-12-23; four NORMAL runs each; its other numbers:
[balance.md](balance.md#havens-great-train)):

| Haven | haulers, first | the train, first | haulers, second | the train, second |
|---|---|---|---|---|
| interest | 66 | 75 | 51 | 68 |
| things new to the run | 14 | 18 | 13 | 18 |
| the longest stretch with nothing new | 69 s | 56 s | 82 s | 46 s |
| tension's peaks in five minutes | 6.6 | 4.2 | 2.6 | 2.0 |
| the longest lull | 22 s | 22 s | 32 s | 36 s |
| interest of the whole run | 57 | 59 | 55 | 59 |

Tension peaks less often than with the haulers' waves: the train builds up for
twenty seconds to one crash, where a wave threw squadron after squadron.

Verdant's Free world as a living swarm in place of its brood nests (2026-12-23;
four NORMAL runs each; its other numbers:
[balance.md](balance.md#verdants-swarm)):

| Verdant | nests, second | the swarm, second | nests, third | the swarm, third | the swarm, first |
|---|---|---|---|---|---|
| interest | 60 | 72 | 60 | 74 | 74 |
| things new to the run | 17 | 24 | 15 | 22 | 26 |
| the longest stretch with nothing new | 62 s | 48 s | 84 s | 52 s | 53 s |
| tension's peaks in five minutes | 1.3 | 5.0 | 3.7 | 5.9 | 6.7 |
| the longest lull | 26 s | 6 s | 30 s | 8 s | 6 s |
| interest of the whole run | 59 | 62 | 59 | 61 | 62 |

Before the great moth rose at the end of its third stage the same world had 58 as
the second and 62 as the third, with 84 and 86 s in which nothing new came.

Dustfall's Free world as a hunt with a great worm in place of its juggernauts
(2026-12-23; NORMAL runs, eight with the juggernauts and four each with the worm;
its other numbers: [balance.md](balance.md#dustfalls-worm)):

| Dustfall | juggernauts, third | the worm, third | the worm, first |
|---|---|---|---|
| interest | 51 | 65 | 67 |
| things new to the run | 13 | 22 | 25 |
| the longest stretch with nothing new | 70 s | 32 s | 43 s |
| tension's peaks in five minutes | 2.0 | 2.9 | 4.3 |
| the longest lull | 30 s | 7 s | 6 s |
| interest of the whole run | 62 | 67 | 64 |

The flagship's stage is no tenser than the ones before it, 0.9 of them on average:
the worm is behind you from the first minute on. What sets the end apart is the
ride, where nothing can harm you, and that no measure here counts.

Obsidian's Free world as a wrecking ball among an army in place of its six waves
(2026-12-23; NORMAL runs, nine with the waves, three with the ball as the fifth
world and four as the first; its other numbers:
[balance.md](balance.md#obsidians-wrecking-ball)):

| Obsidian | six waves, fifth | the ball, fifth | the ball, first |
|---|---|---|---|
| interest | 69 | 68 | 68 |
| things new to the run | 13 | 28 | 33 |
| the longest stretch with nothing new | 56 s | 28 s | 28 s |
| tension's peaks in five minutes | 3.1 | 2.7 | 2.5 |
| the longest lull | 19 s | 13 s | 18 s |
| choices in five minutes | 3 | 38 | 34 |
| interest of the whole run | 65 | 66 | 66 |

The score says no more for it than for the waves, though twice as much in it is new
and there is ten times as much to decide: choices count up to three in five minutes,
and the waves had a flagship 1.7 times as tense as what came before it, where the
army is tense from its first volley on (1.0). Its end, all the iron on your tether,
is again one where little can harm you. On OVERLOAD it has 78, where the waves had
62.

Cryosphere's Free world as a lake where time moves only as you steer, in place of its
six waves (2026-12-23; NORMAL runs, seven with the waves, three with the clock as the
sixth world and four as the first; its other numbers:
[balance.md](balance.md#cryospheres-stopped-clock)):

| Cryosphere | six waves, sixth | the clock, sixth | the clock, first |
|---|---|---|---|
| interest | 57 | 68 | 74 |
| things new to the run | 11 | 30 | 36 |
| the longest stretch with nothing new | 68 s | 25 s | 24 s |
| tension's peaks in five minutes | 1.3 | 1.1 | 2.6 |
| the longest lull | 40 s | 11 s | 11 s |
| choices in five minutes | 4 | 34 | 37 |
| interest of the whole run | 66 | 68 | 68 |

Its tension has few peaks, for it hardly falls between them: somebody is loaded and
near from the first figure to the last. What it is made of is the choice of where to
stop, which comes every eight or nine seconds. On OVERLOAD it has 79, where the waves
had 58.

Eclipse's Free world as the dark round your light, in place of its six waves (2026-12-23;
the run's eighth world; seven NORMAL runs and three OVERLOAD with the waves, five and three
with the sun; its other numbers: [balance.md](balance.md#eclipses-stolen-sun)):

| Eclipse | six waves | the sun | six waves, OVERLOAD | the sun, OVERLOAD |
|---|---|---|---|---|
| interest | 66 | 71 | 71 | 75 |
| things new to the run | 10 | 19 | 10 | 19 |
| the longest stretch with nothing new | 288 s | 35 s | 193 s | 31 s |
| tension's peaks in five minutes | 5.2 | 1.7 | 4.9 | 3.4 |
| the longest lull | 24 s | 13 s | 18 s | 11 s |
| choices in five minutes | 3 | 35 | 3 | 28 |

The peaks of the waves were bought with lives, 1.6 a run. What stands in their place is the
choice of when to let the light flare, every eight or nine seconds, and a climax 2.6 times
as tense as what came before it. On CHILL it has 59: next to nothing of the hull is lost
there, and tension does not peak.
