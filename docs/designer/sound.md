# Sound: what the game plays, and what each world asks of it

Every sound World Explorer plays: the mix, each sound effect, the steady
sounds of flight, the music, and each world's character, so new sounds can be
made for it by a sound designer, by hand or by a tool, and checked against
what they replace.

The sounds are recordings of real things (`src/sounds/`, their sources and
licences in its README); the worlds' backgrounds and the music are made in
code as they play. There is one set of each: the first sounds, made of tones
in code, and the first music, every world on the same instruments, left the
game on 2026-12-22 and are in git, up to version 0.20.1.

The code is in `src/js/audio.js` (the mix, the hum of space),
`src/js/sound_track.js` (the recordings: their way through the mix, the
engine), `src/js/sfx/` (one file a sound: how it plays), `src/js/music.js`
(`sfx()`, the calm themes), `src/js/music_drive.js` (the arcade's and the
flagship's music) and `src/js/music_voices.js` (each world's instruments).
`bin/sound-render` records the game's own output as it plays, and the dev
page's Sounds tab (`build/dev.html`) plays any effect on demand.

The dev page's sound maker (`build/dev.html?screen=sound-maker`, `&sound=blast`
for that one) makes an effect by ear, out of tones and noises. It starts from
28 of them, the game's first sounds (`src/js/dev/sound_recipes.js`), from one
tone or from a copy: each opens as its layers, a row of sliders each, and
plays through `sfx()` and the whole mix, so it sounds as it would in the game;
its picture is the sound rendered offline through the same mix, with its
peak. Each change is kept in that browser; Fly with it is an arcade run with
the changed sounds in place of the game's recordings (`&sounds=made`), Copy
gives the sound as a recipe, WAV downloads it: brought to its loudness, a take
for `src/sounds/`.

`bin/sound-pack --label=my-pack` writes the music as files: stereo 48 kHz WAV
masters with MP3 and Ogg Vorbis copies in `data/sound/my-pack/`, 40 of them,
four loops for each world (calm, campaign combat, arcade and boss) and its
boss-arrival stinger. It needs ffmpeg and Playwright's Chromium (`npx
playwright install chromium`). A label must be new; existing packs are never
overwritten. Open `playlist.m3u` to listen or `README.md` to choose a file.
`manifest.json` records durations, levels, tempos, loop frame counts and
checksums. The generator rejects silent, non-finite or clipped PCM and
verifies that every MP3 and Ogg decodes.

A loop lasts one complete 256-eighth cycle; two preceding chords supply its
reverb tails. It runs seamlessly from end to start (it begins with its own
ending's tails), and `manifest.json`'s `seam` measures the join. WAV preserves
the exact loop frame count; MP3 copies are for listening and sharing. Every
file's peak is at -6 dB, so integration must balance them against the game's
buses.

## What the author has said so far

This is what the author heard and said of the first sounds and the first
music (2026-10-21), so a new sound does not walk back into it:

- **The music:** all the themes "sound alike, sad, quiet, calm; for the arcade
  they don't fit at all". The arcade now plays a driving version of each
  world's theme.
- **The boss:** it should bring "more movement and energy at once". A flagship
  in reach now turns the music into a piece of its own at once. Its first
  version stacked the boss's layers over the world's tune, and the author
  heard "two musics playing together".
- **Shots and boosts:** "sound like a cheap Tetris" (square and triangle beeps,
  a major chord on the turbo). They were remade with noise and falling zaps;
  the turbo once more after "the turbo's sound is not great".
- **Explosions:** "not heard at all" (no explosion made a sound). Then, in
  turn: "as if someone hit a tin can" (ringing high bands, buzzing tones);
  several at once "op, nothing at all" where they should go "pa-pa-pa-pam,
  fuller"; then six recorded explosions sent as examples ("everything so far
  was bad"). The explosions fitted to them by measurement were "terrible,
  just terrible", and the two last explosion changes were reverted
  (`cde0869`). They are recordings of real explosions now, and a chain of
  them is heard blast by blast.
- The author's six examples are in their message of 2026-10-21 22:00
  (`agentdir/messages/20261021_215000-me/files/`): a sci-fi explosion, a
  medium one, debris breaking, a big one, a cartoon one, a missile's. Measured
  (the share of energy by octave in the first 0.25 s, and how fast they fade):
  about half their energy at 63 Hz, a few % over 2 kHz, swelling for 0.06 to
  0.5 s, 20 dB down in 0.5 to 1.6 s and 40 dB in 0.9 to 2.5 s.

## The mix

| Stage | What | Numbers |
|---|---|---|
| Master | the player's master volume | 0.85 by default |
| Compressor | evens out the whole | −16 dB, ratio 3, knee 18, attack 15 ms, release 280 ms |
| Limiter | keeps it from clipping | −3 dB, ratio 20, attack 2 ms, release 120 ms |
| Effects bus | every sound effect and the engine | 0.85 by default |
| Music bus | the music, and a room (a 2.6 s reverb, 30% wet) | 0.65 by default |
| Ambience bus | the hum of space and the world's background | 0.7 by default |

The settings panel sets the four volumes and mutes all (M); Test plays a
chord, a supply taken aboard and a blast. The music gives way to what is loud
for a moment ([Its way through the mix](#how-a-recording-plays)).

**Where an effect plays from:** one played at a place (a raider, a blast) is
panned by how far left or right of you it is (750 m to one side is ±0.85, the
most) and quieter with distance (×(1 − d/1500), at least ×0.12). Raiders'
shots play at ×0.65, only within 900 m, and one every 0.16 s at most for all
the raiders together.

**How often:** each effect has a cooldown; a call within it is dropped, but a
blast waits its turn, so a chain is heard blast by blast. In a 20 s arcade
fight in Ion Reach the game played: your shot 101 times, its hit on a raider
96, raider ion shots 44 to 65, small blasts 12 to 17, raider missiles 5 to
8, a ship's blast 1 to 3, a portal 2 to 4, a kill 1 to 3. At most 35 to 50
sounds at once.

## The sound effects

**All of it is recordings.** Guns and jets, explosions out of doors, steel,
glass, stone and ice breaking, electric arcs, a ship groaning in a harbour,
an orchestra's low brass, timpani, gongs, a harp and singing bowls: several
laid over each other, cut, slowed and filtered into one take, long before
the game plays it, with a little synthesis under them (a blast's lowest
octave). Each recording's author and licence are in `src/sounds/README.md`.

**A shot is energy let go, not a gun.** Your ship throws bundles of light, so
its shot is a line that falls from the top of hearing to under 100 Hz in a
tenth to a third of a second and lands on a low thump: one blow a shot, never
two. Real guns were tried here (0.20.0) and heard as slaps: 30 to 50 ms of
noise with no line in it. The hit that ends a shot was the same slap once
more; now it is the bolt bursting, with sparks and the plate under it.

**A blast is a crunch, then deep.** Its top is over in a tenth of a second and
its body lies under 250 Hz for a second and a half, with the middle 10 dB down
and more: heavy, and the shots go on over it. Filled from 200 Hz to 4 kHz for
as long, a blast is a wall that everything else is lost behind.

**Three ways of each, for now** (`src/js/sound_ways.js`). They are heard in a
fight and not on a page, so the game has all of them for the time of choosing:
7 steps your shots, 8 the blasts, and Settings has a button for each.

| Shots | What it is |
|---|---|
| Blaster | three lines side by side, 0.25 s on their way down, long and round; a recording, a line of its own under it |
| Bolt | one steep fall in 0.1 s, a crack at its head and a small thump at its foot; made in code |
| Cannon | the blow first, a ring over it, and a thin hot line leaving; two recordings over a low thump |

| Blasts | What it is |
|---|---|
| Deep | heavy recordings with a short crunch and a long low swell, the middle left free |
| Film | explosions of films, brighter and wider, their fire heard to the end |
| Reactor | an explosion that a great bolt falls through, and sparks raining after it |

### Your weapons

| Sound | When | Cooldown | What it is |
|---|---|---:|---|
| `shot` | your Pulse cannon (plasma) fires; also its shots in the hangar's preview | 0.065 s | energy let go, a line that falls and lands on a thump, six takes; in three ways |
| `gun_scatter` | your Scatter gun fires | 0.1 s | a wide short blast of many |
| `gun_ion` | your Ion gun fires | 0.08 s | a quick light crackle |
| `gun_rail` | your Rail gun fires | 0.12 s | one hard crack and the air it tears |
| `gun_beam` | your Beam fires | 0.1 s | a burst of steady current |
| `missile` | your Seeker launcher fires | 0.12 s | the kick as it leaves its rail, then its motor going away |
| `impact` | your shot landing on a raider's hull or shield | 0.05 s | the bolt bursts, sparks fly, the plate answers; six takes, quieter than the shot; in three ways |

A gun with no sound of its own would fire with the raiders' of its kind
(`sfx_kind`).

### Raiders

| Sound | When | Cooldown | What it is |
|---|---|---:|---|
| `enemy_plasma` | a raider's plasma shot (Haven's and others') | 0.08 s | a ball of fire with no crack to it, duller and rounder than yours |
| `enemy_scatter` | a raider's scatter gun | 0.1 s | seven in a row, left and right |
| `enemy_ion` | a raider's ion gun | 0.08 s | an arc that snaps over and hums out |
| `enemy_railgun` | a raider's rail gun | 0.12 s | one crack and the sky rolling after it, heard across the field |
| `enemy_beam` | a raider's beam, a flagship's, Ion Reach's arc pylons | 0.1 s | steady current |
| `enemy_missile` | a raider or a flagship launches a missile (dart, seeker, torpedo) | 0.18 s | a motor going off and rising, a warning as much as a shot |
| `kill` | a raider breaking up, over its blast; a cliff falling on Dustfall's Scroll lane; a flagship's part destroyed or rammed | 0.09 s | plates and rivets let go |
| `wreck` | a raider's end, a moment after its blast | 0.12 s | what its world makes of a wreck ([below](#how-a-recording-plays)) |

### Explosions

Every explosion the game draws (`explode()`, `src/js/explosions.js`) plays
one of three by its size; a smaller one than 12 (a spark, a shot's flash)
plays none. A larger ship's plays lower.

| Sound | What explodes (size) | Cooldown | What it is |
|---|---|---:|---|
| `blast` | a missile's blast, a mine, a shard or a drone dying (12 to 35) | 0.07 s | a small charge, over in half a second, four takes; in three ways |
| `blast_big` | every other raider dying (a chaser 40, a shooter 46, a lancer or splitter 48, a bulwark 70, a tank 72, a carrier 74); a flagship's chain of blasts (36 to 179) | 0.12 s | a crunch, then a long low swell, five takes; in three ways; every other level is measured against it |
| `blast_huge` | a flagship's last blast (180 and over) | 0.8 s | the loudest sound of the game, the music all but gone under it |

### You

| Sound | When | Cooldown | What it is |
|---|---|---:|---|
| `hit` | a hit that reached your hull; the radiation alert; a bump in a race | 0.18 s | heavy steel, close, with nothing else in its way |
| `shield_hit` | a hit your shield took whole | 0.18 s | the current it is made of flares up and dies |
| `boost` | your dash (Shift: a burst of turbo); a flagship charging; a rival's turbo in a race | 0.08 s | a jet's burner catching |
| `pulse` | your pulse (Space) going off; an EMP charge; falling into a black hole's core | 0.08 s | a deep blast going outward |
| `dash` | a stasis charge used (the name is old); a module taken out | 0.08 s | air drawn in and let go |
| `portal` | your jump through a portal or gate; a flagship jumping | 0.6 s | the world drawn in and let go somewhere else |
| `mine` | an ore rock broken; drifting debris hit; a Dustfall cliff struck; a flagship's mine | 0.12 s | stone, ice and timber giving way |

### Rewards, the shop, the race

| Sound | When | Cooldown | What it is |
|---|---|---:|---|
| `salvage` | salvage or ore coming aboard, up to three times a second | 0.09 s | drawn in on a rush, and shut; no note |
| `pickup` | a supply picked up; buying in a shop; cargo traded; the depot opened; a card chosen; a medkit used | 0.12 s | a hatch shut on it, two horns far under |
| `upgrade` | a module, gun, ship or drone bought or fitted; a contract claimed; on from the break | 0.25 s | the ratchet, the latch, and the ship better for it |
| `win` | a flagship destroyed; a goal reached; a mission's step done | 0.5 s | full brass |
| `countdown` | a race's start count, each second | 0.5 s | one stroke of the timpani |
| `go` | a race's green light | 0.5 s | brass, bright |
| `ring` | through a race's ring; a race finished | 0.2 s | a bell and the air in it |

### The worlds' hazards

| Sound | When | Cooldown | What it is |
|---|---|---:|---|
| `gravity` | flying into a gravity well (the warning); a flagship's gravity moves | 1.2 s | a slow deep beating |
| `storm` | inside an Ion Reach storm (every 2.5 s); an arc pylon's strike; a flagship's storm | 1.5 s | lightning close by: the crack, then its thunder |
| `flare` | inside a Nova Forge flare (every 2.5 s); a flagship's heat; a flagship's second phase | 1.5 s | fire going up, roaring |

### How a recording plays

**No two in a row are the same.** A sound heard often has two to six takes,
each made of other recordings, or other moments of them; any but the one
just heard comes next, a little off in pitch (`vary`, ±4% unless its file
says).

**Its levels.** Every take is brought to one loudness when it is made (-16
LUFS over its loudest 150 ms), so its place in the mix is one number,
`level`, in its file of `src/js/sfx/`: dB against a ship's blast.

| Level | What |
|---:|---|
| +2, +1 | a flagship's last blast; your pulse |
| 0 | a ship's blast |
| -3, -4 | your hull struck; your shield broken, a life lost, a portal, a world cleared |
| -5 to -6 | a small blast, a crest breaking, a wave, a win, a storm's strike, a flare, the world's debris |
| -8 to -11 | your shield struck, a hull breaking up, the turbo, the alarms and calls, docking, a supply, the raiders' rail guns, missiles and scatter guns |
| -12 to -16 | a shot landing, salvage, the raiders' plasma, ion guns and beams, a graze, the ready notes |
| -17 to -20 | the combo, a button, the counter's tick |

Your own guns (`own`) lie on a way of their own, and there -8 is your plasma,
your ion gun and your beam, -5 a missile, -3 your rail gun and your scatter
gun, which fire once where the others fire five times.

**Its way through the mix.** Every sound but those of your own guns goes
through one quick compressor and a soft clip, the glue (`sound_track_graph`),
so a fight is one dense sound and not a row of clicks standing out of it, then
the effects bus. Three things branch off:

- **Your own guns go past the glue** (`own`, `sound_track_own_bus`), through a
  compressor of their own. In the glue each blast pressed them down for as long
  as it rang, on top of standing 17 dB over them; past it, a shot is as loud
  under a flagship's last blast as alone. What you do is heard, whatever else
  goes off. A gun that fires faster is quieter each time, so its stream stays
  as loud.
- **What a blast covers.** The hits and the raiders' guns (`under`) go down by
  4 dB for a moment while a near blast sounds, so it needs no more level to be
  heard.
- **What the music gives way to** (`duck`): down to half under a ship's blast
  for 0.2 s, to a quarter under a flagship's for 1.1 s, and back in about
  half a second. A far blast takes less of it.

**How many at once.** A sound rings in at most so many voices (`most`: four
blasts, five of your shots); one more lets the oldest go. A blast called
while the last one starts waits its turn (`queue`, four at most), so a chain
is heard blast by blast; any other sound called within its `limit` is
dropped.

**Near and far.** A sound from a place is panned and quieter with distance
([The mix](#the-mix)). Past 15% of its reach (1,500 m) it loses its top, and
past 42% it is heard mostly as the place answering, dull and wide.

**Each world's room.** Every sound sends its share (`room`) to an echo made
for the world (`sound_rooms`):

| World | How it answers |
|---|---|
| Haven | open, over in 1.2 s |
| Verdant | soft, 1.7 s |
| Dustfall | dry, 0.7 s: sand swallows it |
| Ion Reach | bright, beating like sheet metal, 1.1 s |
| Obsidian | deep and dark, 2.3 s |
| Cryosphere | clear and long, 2.8 s |
| Nova Forge | dull, 1.5 s |
| Eclipse | the darkest and the longest, 3.4 s |

**What each world makes of a wreck** (`wreck`). Under every raider's end, a
moment after its blast, the world's own debris: hull plates in the open in
Haven, wet flesh and wood in Verdant, stone and sand coming down in Dustfall,
sparks jumping in Ion Reach, chains and stone in Obsidian, ice splintering in
Cryosphere, fire and embers in Nova Forge, the dark drawn in and let go in
Eclipse.

**Who fires.** Each raider's gun is a thing of its own, and none sounds like
yours, so a fight tells what is coming.

**What is heard all the time rings no note.** Salvage comes aboard up to
three times a second: as a bell, a string or a mallet it is a children's
game, at any pitch. So it is matter, drawn in and shut, and the combo is a
charge snapping in. Notes are for what is rare: a wave, a win, a warning, a
supply.

**Big and small, ship by ship.** A large raider's gun, wreck and blast play
lower than a small one's (`sound_size_pitch`), and your own ship's guns and
engine are tuned to it (`sound_ships`): the Interceptor's highest, the
Cruiser's lowest.

**In the world's own key.** Brass, bowls and bells are recorded in D, in open
fifths and with no third, since one world's theme is minor and another's
major; `tuned` plays them at the world's root. The combo's charge climbs a
step with each kill of a run (`steps`, `streak`).

**The engine** is two loops: the reactor's hum, always there, and the burn,
which rises with the thrust and opens with the turbo
(`sound_track_engine_watch`).

### How it measures

The arcade's fourth wave in each of the eight worlds, flown by the same
pilot and recorded through the game's whole mix (2026-12-22), beside the
same fights in 0.19.1:

| | 0.19.1 | Now |
|---|---:|---:|
| Your shots under the blasts, by the mean loudness of each | 21 dB | 2 dB |
| A shot landing, under the blasts | 31 dB | 15 dB |
| Different recordings in a fight | 14 to 18 | 43 to 53 |
| The one played oftenest, times a minute | 182 to 533 | 47 to 77 |
| The peak above the mean (high for a row of clicks, low for a dense fight) | 17 to 21 dB | 13 to 16 dB |
| The sides against the middle (0 is mono) | 0.01 to 0.06 | 0.18 to 0.34 |
| The effects over the music | 3 to 13 dB | 1 to 11 dB |
| The world named from the 2.4 s after a raider's end (chance: 13%) | 52% | 79% |

The first two lines were measured anew when the shots and the blasts were made
anew (2026-12-23); in between they stood at 16 dB and 20 dB, and 22 of 100
shots were lost under the rest of a fight. Now none of the 9 429 shots of
three whole runs is: each stands out in three bands at least of the 0.14 s
after it.

The last line is a listening model's (LAION CLAP). It also chose between the
tries for what is heard oftenest (the shot, salvage, a supply, the combo):
each played as a fight plays it, at the times a recorded fight called for it,
and the one least like "a mobile game for children", "a cheap retro 8-bit
video game", "a toy xylophone", "a cartoon", "tin cans being hit" was kept. A
sound alone and the same sound five times a second are not alike to it, nor
to an ear.

### To change a sound or add one

1. Put its takes in `src/sounds/<kind>_<n>.mp3`, numbered from 1
   (`<kind>_<way>_<n>.mp3` for one that comes in several ways). Bring each to
   -16 LUFS over its loudest 150 ms, start it within 80 ms, and name its
   sources in `src/sounds/README.md`.
2. Say how it plays in `src/js/sfx/<kind>.js`; a new kind is also named in
   `sfx_by_kind` (`src/js/music.js`). What each word there means is at the
   top of `src/js/sound_track.js`.
3. `bin/build`, then `bin/play-check recordings`: it fails on a take with no
   file and on a file no take names.
4. Hear it in a fight, not alone.

### The moments

`src/js/sound_moments.js` watches the game from the music's clock, 16 times
a second, and plays a sound for what changed since its last look, so no
part of the game has to call for most of these.

| Sound | When |
|---|---|
| `ui_click` | a button pressed, on any panel |
| `launch` | a run begun from the menu |
| `pause` | the game paused, and going on again |
| `dock`, `undock` | docked at the station, and leaving it (the campaign) |
| `card_open` | the arcade's cards laid out for a pick |
| `shield_down` | your shield broken: from a tenth of it or more to next to nothing |
| `shield_up` | your shield whole again after it was worn under a third |
| `hull_low` | your hull under 30%, again every 2.8 s while it lasts |
| `life_lost`, `life_gained` | a life lost in the arcade, and one won back |
| `wave_start` | the arcade's next wave begun |
| `crest` | a wave's crest breaking (`src/js/arcade_pace.js`) |
| `swarm_hatch`, `swarm_hum`, `swarm_screech`, `swarm_dive`, `swarm_step`, `swarm_wing` | Verdant's swarm in the arcade's Free kind (`src/js/arcade_swarm.js`, `src/js/arcade_swarm_sound.js`): a hive's husk creaking and bursting as it lets a swarm out; the swarm's wings, a loop from where it is, louder with how many are close, higher as they fly faster; its cry as it has seen you; its wings past your head as it strikes; the ring round you a step closer, higher with each; the great moth folding its wings |
| `swarm_light`, `swarm_pop`, `swarm_note`, `swarm_fire`, `swarm_boom` | the same swarm's fires: your turbo's flame taking hold; each thornling's burst, dry and short; a note each few of them, up the scale; the fire's roar, a loop as loud as many burn; and a large one's end |
| `swarm_bloom`, `swarm_hive`, `swarm_thorns`, `swarm_feed`, `swarm_sting` | what else is there: a ripe blossom going up; a hive burning down with what lives in it; its thorns, its hide drawn tight for 0.6 s and loosed; a swarm eating a blossom bare; a sting |
| `train_rails`, `train_horn`, `train_gate`, `train_run` | Haven's great train in the arcade's Free kind (`src/js/arcade_train.js`, `src/js/arcade_train_sound.js`): the rails laid as a stage begins; its horn before it comes out of its gate, and on its last lap; the gate as it comes and goes; the train as it runs, a loop louder and faster with how near and how fast it is |
| `train_couple`, `train_cut`, `train_brakes`, `train_bell` | the same train's wagons: a coupling knocking home, as what is left closes up; a wagon broken and the string behind it let go; the string's brakes as it rolls to a stop; a bell as a train comes to it, faster the nearer it is |
| `train_crash`, `train_blow`, `train_note`, `cargo_loose` | a crash: the engine striking the first wagon; each wagon that goes up, and a note with it, one step up the scale from the last; a wagon that goes up by itself, its cargo bursting open |
| `train_tug`, `train_switch` | a tug taking hold of a loose wagon (it jumps away with it by `portal`); a switch thrown |
| `worm_slide`, `worm_roar`, `worm_lunge`, `worm_sink`, `worm_rise` | Dustfall's worm in the arcade's Free kind (`src/js/arcade_worm.js`, `src/js/arcade_worm_sound.js`): stones over its back, a loop from where it is, louder the faster it runs; its roar as it rears; the lunge; the sand sinking away where it dives, and its mouth coming up there |
| `worm_snap`, `worm_gulp`, `worm_note`, `worm_fuel` | the same worm's meals: its jaws; one going down, and a note with it, a step up the scale from the last; fuel catching fire in it, and then its breath, `swarm_fire`'s loop |
| `worm_spit`, `worm_scrape`, `worm_harpoon_shot`, `worm_harpoon` | you out of its throat again; you, or the Sawtooth's blade, along its plates; a harpooner's line fired, and struck home |
| `worm_tracks`, `worm_track`, `worm_whole`, `worm_saw` | what it hunts: the engines and links of the columns, a loop; a track of the harvester coming off; the harvester going down whole; the Sawtooth's blade, a loop that slows where it is stuck |
| `worm_comes`, `worm_ride`, `worm_leap` | the ride: the ground swelling under you, and a breath of silence; you on its head; its leap |
| `ball_swing`, `ball_tether`, `ball_iron` | Obsidian's wrecking ball in the arcade's Free kind (`src/js/arcade_ball.js`, `src/js/arcade_ball_sound.js`), three loops: the ball through the air, on the side it is on, higher and louder the faster it is; the tether's hum as you whirl it, lower as the bar runs out; and all the iron at the end |
| `ball_hit`, `ball_note`, `ball_lands`, `ball_powder` | the same ball's blow: through a man in plate; an anvil with each one broken, a step up the scale from the last; one coming down out of the air; a powder cart |
| `ball_throw`, `ball_call`, `ball_clunk`, `ball_shove`, `ball_ting` | the tether letting go, taking hold again, and the ball back on it; the ball too slow to break, only pushing; a shot that stops on it |
| `ball_stamp`, `ball_horn`, `ball_siren`, `ball_aim`, `ball_volley` | the army: its foot down on the beat of the music; its horn, two calls; the keep's alarm; a block bringing its rifles up, and the volley a second later |
| `ball_riders`, `ball_engines` | the riders: a wedge opening its engines up as it aims, and their loop from where they are |
| `ball_rises`, `ball_stone`, `ball_crash`, `ball_eye` | the standing stones: grinding up out of the ground; one struck; one falling flat; one that looks at you and fires |
| `ball_step`, `ball_chain`, `ball_wind`, `ball_clash`, `ball_plate`, `ball_giant_falls` | the executioner: his foot, on every second beat; the chain through his hands; his ball going round before the throw; iron on iron, his ball met by yours, the keep or the Stair; a plate off him; his fall |
| `ball_wall`, `ball_storm`, `ball_heap` | the keep giving way; all the iron of the plain getting up, for 3 s; and all of it falling apart |
| `frost_still`, `frost_cold`, `frost_hand`, `frost_last` | Cryosphere's stopped clock in the arcade's Free kind (`src/js/arcade_frost.js`, `src/js/arcade_frost_sound.js`), four loops: the rims of glasses and a wind a long way off while time stands; the cold over them as it comes in; the clock's hand as it goes by you, on its side; and at the end what is left of the time, rubbed out of a glass, a fifth higher as it runs out |
| `frost_tick`, `frost_stop`, `frost_go` | the same clock: tick and tock on the beat of the music for as long as time runs; time standing, a tick and a tock too late and too low; time going on |
| `frost_aim`, `frost_shot`, `frost_break`, `frost_note` | the Sentinels: all who are loaded drawing as you stop, higher the more of them will hit their own; an icicle leaving a bow; one of them broken, and a wine glass with it, a step up the scale from the last |
| `frost_rise`, `frost_burst`, `frost_cut` | a figure of them coming up through the ice; an ice star bursting; your turbo going through one, who does not know it yet |
| `frost_back`, `frost_bite` | time run back: glass that puts itself together; the cold biting |
| `frost_hour`, `frost_chip`, `frost_falls`, `frost_hand_hit`, `frost_clock_ends` | the great clock: an hour striking, a tower's bell under the lake; thick ice struck and standing; an hour or a column falling; its hand taking you along; its spring letting go at the end |
| `frost_mirror`, `frost_mirror_breaks` | the ice becoming a mirror, and breaking from shore to shore |
| `frost_crystal_rises`, `frost_wreath`, `frost_crystal_hit`, `frost_army` | the Frost Crystal coming up; its wreath thrown out, to hang there; a hit on it; its call to them all |
| `frost_frozen`, `frost_on`, `frost_avalanche`, `frost_ends` | the end: all there is to hear drawn in, and gone; time going on; all you cut breaking, round the lake; the Crystal down |
| `sun_hum`, `sun_ray`, `sun_gaze`, `sun_whispers`, `sun_fire` | Eclipse's stolen sun in the arcade's Free kind (`src/js/arcade_sun.js`, `src/js/arcade_sun_sound.js`), five loops: a search lamp's organ pipe with its relays; the ray out of the great glass, a glass rim rubbed; the Eye's gaze, two pipes that beat against each other; the shades round you, a crowd whispering; the fire of those that burn |
| `sun_flare` | your light flaring: fuel that catches, a flame that runs out in a ring, a choir's breath in it |
| `sun_eyes`, `sun_growl`, `sun_leap`, `sun_bite` | the shades: a pair of eyes opening, one whispered breath; a throat half a second before one leaps; a bark, and rags that crack; its teeth |
| `sun_burn`, `sun_note`, `sun_ember` | one burning, paper in a flame, ten in a second; a harp with it, a step up the scale from the last; its light coming to you |
| `sun_piece`, `sun_lamp_out` | a piece of the sun yours: a choir opens on it, a step higher with each of the six; its lamp dying, glass, relays and a hum that runs down |
| `sun_seen`, `sun_rail_loads`, `sun_rail` | a lamp has found you: the organ's two worst notes at once; its rail loading, half a second; and going off along the light |
| `sun_crowd`, `sun_shroud`, `sun_shroud_falls`, `sun_column` | the dark coming to you: whispers from all round and a drum; a shroud, cloth drawn over a light and men who chant under it; the cloth torn away; a column marching |
| `sun_glass`, `sun_night_calls`, `sun_night_bursts` | the great glass rising; a Night calling its pack; one with too much light in it, blown open |
| `sun_eye_rises`, `sun_hurt`, `sun_eclipse`, `sun_heart` | the Eclipse Eye: its shells parting; burnt, it hisses, and a pipe in it cries out of tune; all your light running backwards into one point; and then a heart, on the beat of the music |
| `sun_risen`, `sun_ends`, `sun_dawn` | you the sun: the whole organ, and everybody sings; the Eye looking into it, and bursting; morning, with bells and birds, over the whole world |
| `star_burst`, `star_fire`, `star_rise`, `star_tongue`, `star_flash` | Nova Forge's star in the arcade's Free kind (`src/js/arcade_escape.js`, `src/js/arcade_escape_sound.js`): the star bursting as you arrive; the fire behind you, a loop that grows as it nears; a surge in it as it closes in; a tongue striking; a flash. A flash is told with `event_danger` |
| `relay_lit`, `door_open`, `door_shut`, `door_burst`, `crew_aboard` | the same world's doors and crews: a relay lit (all of them ring `upgrade`); a door sliding open, shutting behind you, and giving way to the fire, as a bulkhead does; a crew taken aboard |
| `wire_tie`, `wire_live`, `wire_snap` | Ion Reach's live wire in the arcade's Free kind (`src/js/arcade_circuit.js`, `src/js/arcade_circuit_sound.js`): the wire tied to a pylon, a step up the scale with each; its hum while it is on you, a loop that rises as it is stretched; the wire snapping, or a link cut |
| `loop_close`, `storm_gather`, `web_burst`, `cutter_dash` | the same world's strikes: a loop closing on what is inside it, deeper and louder the more it holds; the storm gathering over the pylon it is about to strike (then `storm`); the whole web's discharge as a stage ends; a cutter dashing at a link |
| `overheat`, `guns_ready` | your guns locked by heat, and free again |
| `combo` | the combo one higher, a step up the scale with each |
| `graze`, `streak_lost` | a raider's shot that just missed you (`src/js/arcade_streak.js`), climbing through a run of them; a streak long enough for the game to call out, broken |
| `event_convoy`, `event_ace`, `event_jammer`, `event_danger` | an arcade event begun: a convoy, an ace, a jammer, any other (a heat surge) |
| `geiger` | radiation building in the hull: ticks, the faster the higher the dose |
| `pulse_ready` | the pulse charged again after it fell under 60 |
| `turbo_ready` | the turbo ready again after a burst |
| `victory` | a world cleared |

### Each world's background

`src/js/sound_ambience.js` plays, in flight, a bed that never stops and a
call out of the distance every few seconds, on the ambience bus over the
hum of space; a call goes through a room of the ambience's own. Each bed is
set to the same level, about 11 dB under the calm music with the engine and
the hum (-40 LUFS against -29), ×0.4 by the station. What each world's is
made of is in `src/js/sound_ambience_worlds.js`:

| World | Its bed | Its calls |
|---|---|---|
| Haven | a far surf rolling in and out | the traffic's radio chirps, a sonar's ping, an engine passing far off |
| Verdant | the nebula breathing, a faint high shimmer | bubbles rising, spores chirring, something large groaning |
| Dustfall | wind in gusts, grit hissing | a long gust, grit across the hull, rock tumbling |
| Ion Reach | a charge humming, swelling and dying, a crackle over it | thunder far off, a snap of static, the hum swelling |
| Obsidian | machinery throbbing far below | a clank in the works, steam let go, a girder groaning |
| Cryosphere | thin cold air, a glassy shimmer that comes and goes | chimes of ice, a crack running through it, the aurora singing |
| Nova Forge | the furnace roaring, a flicker of crackle | embers popping, a flare rumbling up, slag rolling over |
| Eclipse | a drone that beats against itself, the dark swelling | a voice calling from far inside, the dark rising, ticks echoing away |

A flagship within 2.5 km is heard too, from its side, louder as it closes
(its level is its nearness squared; each is set to -36 LUFS at its nearest
and to no more than the others to the ear): the Crescent an engine's low
whine in a rush of air; the Thorn Beetle chitin chittering over a
slow throb; the Sawtooth its blade whirring; the Storm Wheel a hum that
comes round as it turns, sparks along its spokes; the Iron Stair one heavy
step every 2.4 s; the Frost Crystal glass singing; the Furnace its fire
roaring and fluttering; the Eclipse Eye a slow pulse in a drone that beats
against itself. It ends with the flagship.

Three more things are heard the same way, from their side: the nearest of
Obsidian's magnetic spires, a buzzing hum from one and a half times its
field's reach in; a black hole, the dark rumbling and turning, from its
outer field in, full at its strong field's edge; and Verdant's current, the
nebula streaming past the hull, by its strength where the ship is.

## The steady sounds of flight

Played all through flight, faded in and out with it: the engine's two loops
([How a recording plays](#how-a-recording-plays)), on the effects bus, and
under everything the hum of space (`create_flight_audio` and
`update_audio_scene` in `src/js/audio.js`), on the ambience bus: the game's
noise played slow (×0.42) under a lowpass, its level and its lowpass by world
([The worlds](#the-worlds)), ×0.35 near the station.

## The music

Each world has a theme (its file's `music`: tempo, root note, four chords, a
scale, a short tune, a rhythm) and four instruments of its own to play it, a
lead, a pad, a bass and a drum kit ([The instruments](#the-instruments)), so
a world is known by its first notes. The game plays it three ways:

**The calm theme** (`music_step` in `src/js/music.js`): the menu, the
campaign, the station, the shop. A cycle of 256 eighths: each chord 16
eighths (two bars), the four chords four times, a section of 64 eighths
apart. The pad holds each chord, an octave up, the bass plays its root every
8 eighths, the lead the tune on every fourth eighth (its register changing by
section). The drums play the world's figure (its `rhythm`, 0 to 7) on the
world's kit, and a kit may add a figure of its own (Verdant's shaker,
Dustfall's "tek" and second "dum", Ion Reach's hats, Obsidian's steps in
three bars of four and its anvil, Nova Forge's low drums). In a fight in the
campaign (raiders within 850 m) the kit's kick, snare and hats join, and the
music drops to 0.65 of its level.

**The drive** (`src/js/music_drive.js`): the arcade. The same chords, scale
and tune, faster (`drive.bpm`), over a bar of the world's own (its
`voices.groove`, `music_drive_groove`), so a world is known in the arcade by
its rhythm as well as its instruments; the tune joins from the second section
(about 15 s in), over a quiet pad and a crash every 64 eighths. A groove is
rows of slots, a character each, `grid` slots a bar (16 sixteenths, or 12 for
a bar in triplets), a row one bar long or two: the drums' `low`, `mid` and
`high` and the lead's chord `stab` (`X` a full hit, `x` a lighter one, `o` a
ghost), the `bass` (`r` the chord's root, `f` its fifth, `u` the octave up,
held for each `-` after it) and the `arp` (`x` the next note of the chord's
arpeggio, the drive's `arp`). An arpeggio's or a stab's note is the lead's
body alone, one voice; a note of the tune is the whole instrument.

| World | Its bar in the drive |
|---|---|
| Haven | a light two-step: the kick on 1, before 3 and after it, brushes on 2 and 4, offbeat hats; the bass leaps to the octave; a bouncing arpeggio |
| Verdant | the shaker leads in sixteenths, accents on the beats; the log drum and the bass in a broken 3+3+4+3+3; a wood block answers |
| Dustfall | a caravan trot in triplets (12 slots): "dum" on every beat, "tek" between; the bass and the plucked arpeggio long-short, long-short |
| Ion Reach | hats in sixteenths, a broken kick, a snap on 2 and 4; a syncopated sub; the arpeggio on every sixteenth |
| Obsidian | half time: a heavy step on 1, on 3 and once more after it, the anvil on 3, a link of chain before each half; the bass marches in quarters; the arpeggio in quarters |
| Cryosphere | the bells lead, on every sixteenth; a thud at the start of two bars and once more in the second, ice cracking on 3, a splinter on 2 and 4; the bass in half notes |
| Nova Forge | big drums on every beat with pickups, a snare on 2 and 4; brass stabs twice a bar; a driving tuba; the arpeggio in eighths |
| Eclipse | a heartbeat, two booms at the start of each bar, and a far blow on 3; one long bass note a bar under the choir; three piano notes a bar |

**The boss** (`music_drive.js`): a flagship within 1.8 km, until it is down.
It starts with a hit (a boom 120 → 32 Hz under the kit's low drum, a crash,
the chord stabbed) and is a piece of its own, on the world's instruments: 8%
faster, a kick on every beat and an extra one before each bar, a snare on 2
and 4 and a roll into every fourth bar, hats in sixteenths, the bass in
sixteenths jumping an octave, a dark riff in eighths (semitones over the
chord's root: 0 0 1 0 3 0 1 6) on the lead with an edge of sawtooth under it,
the chord stabbed on its change and on the and of three. The world's tune,
arpeggio and pad stop. A change of music starts on a fresh bus and the old
one fades out in about 0.1 s.

**Its level by the game's state:** the menu 0.42, flight 0.8 (0.65 in a
campaign fight), docked at the station or choosing an upgrade 0.54, a jump
0.42; none while the tab is hidden, sound is off, or the music or the master
volume is at zero.

### The instruments

`src/js/music_voices.js`: a world's `music.voices` names its four. Every
instrument is made of `voice_tone` and `voice_noise`
(`src/js/sound_voices.js`: a tone with a modulator, a drive and a sliding
filter; white, pink or brown noise; an envelope that starts from silence) on
the music's bus.

| World | Lead (`lead`) | Pad (`pad`) | Bass (`bass`) | Drums (`kit`) |
|---|---|---|---|---|
| Haven | `epiano`: an electric piano, a soft body under a tine's ping | `warm`: two sawtooths a little apart, only their first harmonics | `round`: a sine with a soft octave | `soft`: a round kick, brushes |
| Verdant | `marimba`: the bar, its overtone two octaves up, the mallet's knock; it also plays the chord as a figure on the eighths the tune leaves free (`arp`) | `breath`: a hollow reed that swells in and out twice a chord, with a breath of air | `wood`: a plucked double bass | `wood`: a log drum, a wood block, a shaker on every eighth |
| Dustfall | `pluck`: a plucked string with a twang, a second course an octave up | `drone`: the chord's root and fifth an octave down, buzzing and held | `string`: a low string, picked | `hand`: a hand drum, its "dum" and its "tek" |
| Ion Reach | `digital`: a glassy digital note that comes back twice, a dotted eighth apart; it also plays the chord as an arpeggio on the eighths the tune leaves free (`arp`) | `thin`: a narrow band of a square wave | `sub`: a held sine | `tight`: an electric kick, a snap, short hats on every eighth |
| Obsidian | `anvil`: struck metal an octave down under a clang of partials that are not its harmonics | `iron`: a dark driven sawtooth, the root doubled an octave down | `growl`: a driven sawtooth with a rough undertone, opening as it is held | `iron`: a heavy step, an anvil's ring, a link of chain |
| Cryosphere | `celesta`: a small bell an octave up, ringing long | `glass`: the chord an octave up, thin and slow, under a band of air at 7.5 kHz | `soft`: a slow sine, an octave up | `ice`: a far thud, ice cracking, a splinter of glass |
| Nova Forge | `brass`: two driven sawtooths, the filter opening as the note swells | `swell`: brass swelling over half the chord | `tuba`: a driven sawtooth that opens at once | `big`: big drums, two more low ones in every second bar |
| Eclipse | `piano`: two strings a little apart, bright at the hammer, ringing long | `choir`: two voices a little apart, each through one band of a sung "oh" (480 and 880 Hz) | `deep`: a pressed sine and its octave below | `void`: a boom from far below, a far blow, a faint tick |

**Their levels:** `voices.calm`, `voices.drive` and `voices.boss` give each
part (lead, pad, bass, kit; `fight` the drums of a campaign fight) its level,
set by measurement (2026-11-14): rendered offline through the game's mix
(60 s of a calm theme and of a drive, 30 s of a campaign fight and of a boss
fight), every world's mean level is within 1.2 dB of the one its theme was
first mixed at, and its peak within 1.6 dB. A struck or plucked instrument
peaks higher than a held tone at the same mean level. At most 24 music voices
are alive at once in a calm theme (25 in a campaign fight), 36 in a drive, 35
in a boss fight.

## The tracks

`bin/world-music [world...]` composes a world's five-minute track for its page
of the docs, `docs/worlds/<world>/music.mp3`, with the game's own music on the
world's instruments: its calm theme, fading in over its first chord, for as
many whole chords as fit, then an ending on its home chord (the pad, the tune
slow, the root an octave up ringing out to 5:00). One piece, relaxed, as the
author asked (2026-10-24: a first version followed a level's arc, calm, drive,
boss, win, and was heard as "several variants combined"). Everything goes
through the game's mix and room; the master's peak is at -1 dBFS and the MP3
(128 kbit/s) is brought to -16 LUFS, background music under the game's own.
`music.json` beside it holds the waveform the page draws. The WAV master stays
in `data/world-music/`. The page plays it (`assets/track.js`): play, the time,
the waveform, the length, the volume; by itself where the browser allows, else
at the reader's first click; pause and volume hold for every page.

The eight tracks there now are of 2026-10-24, before the worlds had
instruments of their own: the same soft tones in every world. Run for a world,
the tool writes its track anew on the instruments the game plays.

## The worlds

Each world, Haven to Eclipse (`src/js/worlds/`, `campaign.world` 0 to 7): what
the player sees and flies through, what fights them, what it sounds like now,
and what its sounds can carry. Every world has gate jumps (`portal`); in the
campaign every world has a black hole (the `gravity` warning repeats every
1.4 s inside it, 3.5 s in its outer field), in the arcade only Eclipse's Scroll lane. The
raiders' shots are their world's gun. Arcade events (each has a call as it
begins, [The moments](#the-moments)): a convoy (a freighter of salvage), an
ace (an elite that jumps away in 20 s), a jammer (blinds the minimap and
radar), a heat surge (eight vents along a line, 1.4 s warning).

Notes are the theme's root (MIDI number and note); its chords are semitones
over the root.

| World | Calm theme | Tempo | Root | Rhythm | The drive's tempo | The hum of space: level, lowpass |
|---|---|---:|---|---:|---:|---|
| Haven | Home among the stars | 72 | 48, C3 | 0 | 124 | 0.014, 420 Hz |
| Verdant | The breathing nebula | 78 | 50, D3 | 1 | 118 | 0.034, 950 Hz |
| Dustfall | Caravan of dust | 84 | 43, G2 | 2 | 132 | 0.025, 380 Hz |
| Ion Reach | Signals in the rain | 94 | 45, A2 | 3 | 140 | 0.042, 1500 Hz |
| Obsidian | Silent machinery | 64 | 36, C2 | 4 | 112 | 0.035, 260 Hz |
| Cryosphere | A sky made of glass | 60 | 50, D3 | 5 | 126 | 0.018, 1100 Hz |
| Nova Forge | The sun below | 96 | 45, A2 | 6 | 136 | 0.05, 650 Hz |
| Eclipse | Between distant tides | 56 | 38, D2 | 7 | 120 | 0.028, 190 Hz |

### Haven: blue shores

- **Look:** an ocean planet, soft blue nebulae and orbital traffic (navy, teal,
  pale cyan stars). The first world and the calmest.
- **Flight:** "stable orbit": strong stabilisers stop the ship when you let
  go; no radiation, no zones.
- **Raiders:** the Rim Corsairs, light unarmoured scouts with plasma
  (`enemy_plasma`); no marksmen. Elites fire a fan of three plasma shots.
  Events: convoy, ace.
- **Flagship, the Crescent:** circles you at 380 m fanning plasma from its
  wingtips, strafes in a charge (`boost`); in its second phase a ring with one
  gap and two chasers. On an arcade Scroll lane it runs for a gate: each third
  of its hull lost stalls its engine (`kill`), and at the gate it escapes
  (`portal`) with its bounty. In Free it pulls a train of its own, and running
  into its wagons opens it (`train_crash`).
- **In the arcade's Free kind** the first thing you hear is a train: a horn far
  off, then the wheels over the joints of its rails. A bell rings by the wagons
  you cut loose, faster as the train comes, and the crash runs up a scale, a
  note a wagon (`train_note`), so a large one ends high.
- **Music:** C major, warm and open (chords I, IV, vi, V with added ninths; a
  pentatonic tune): an electric piano over a warm pad, a round bass, a soft
  kick.
- **Its sounds can carry:** home, light and clean; the arcade's first steps.

### Verdant: the living veil

- **Look:** an emerald gas giant with a ringed eye-storm, luminous spores
  drifting, organic structures (deep greens, pale green light).
- **Flight:** "living currents": the nebula's current pushes ships, shots,
  ore and pickups (up to about 60 m/s, its direction changing slowly; the HUD
  shows it); the hull mends itself 0.4 a second after 5 s unhit.
- **Raiders:** the Thorn Swarm, with scatter guns (`enemy_scatter`); a fifth
  are marksmen. Elites sow two spore mines. Events: convoy, jammer.
- **Flagship, the Thorn Beetle:** drifts with the current; spine spirals,
  drifting spore mines (`mine`), a thorn ring; its brood hatches in its second
  phase (`portal`). On an arcade Scroll lane nests hold a green shield over it
  that no hit gets through, and it sows new ones at half hull. In Free it is a
  hive that flies, and its own swarm burnt beside it opens it (`swarm_boom`).
- **In the arcade's Free kind** you hear the swarm before you see it: a hum that
  comes from where it is and climbs as it comes. It cries out, falls silent for
  a breath and is past your head. The fire is an instrument: dry pops by the
  hundred, and over them a wooden bar that climbs the scale (`swarm_note`), so a
  large fire ends high, then in one deep blast. The great moth folds its wings
  with a stroke you feel: that is the moment to go.
- **Music:** D minor (Dorian), breathing: a marimba, in the tune and in a
  figure between its notes, over a reed pad that swells in and out, a plucked
  double bass, a log drum and a shaker.
- **Its sounds can carry:** something alive: wet, organic, spores and
  currents.

### Dustfall: the dune belt

- **Look:** a cratered desert moon, amber dust and a dense asteroid belt;
  grit blows across the screen.
- **Flight:** "low-gravity drift": you coast, slow to turn and stop; shots
  fly farther; rocks are solid cover that enemy fire wears down.
- **In the arcade's Free kind** a great worm lives under the dunes, and you hear it
  before you see it: stones over its back, behind you, on the side it is on
  (`worm_slide`). Your engine is what it hears, so letting go of the keys is a
  sound too: silence, then the sand sinking. What it swallows goes down with a
  gulp and a note, up the scale through one meal.
- **Cliffs (its Scroll lane):** six rock faces; struck, a cliff rumbles for 0.6 s
  ("ROCKFALL", `mine`) and falls (`kill`), crushing raiders and you and
  leaving rubble.
- **Raiders:** the Dune Marauders, with missiles (`enemy_missile`, reloading
  twice as slowly in the arcade); a third are marksmen. Elites charge.
  Events: jammer, convoy.
- **Flagship, the Sawtooth:** coasts; missiles from its hatches, flak from its
  pods, a spinning saw charge (`boost`) that leaves bursts of dust. In the
  arcade's Free kind its saw sticks in the sand at the end of a charge, its loop
  (`worm_saw`) slowing to nothing: then the worm can bite it. On a Scroll lane it
  jousts: its blade lets half a shot through, and a charge that ends on a rock
  stuns it with its hull open (`kill` as it rams).
- **Music:** G minor pentatonic, a caravan's trot: a twanging plucked string
  over a drone of the root and fifth, a picked low string, a hand drum.
- **Its sounds can carry:** dry and gritty: sand, stone, rockfalls, the saw.

### Ion Reach: the electric storm

- **Look:** an indigo storm planet with lightning veins, flashes across the
  sky, suspended prisms.
- **Flight:** "conductive storms": shots fly farther; the shield recharges
  twice as fast; radiation.
- **Storms:** four ion fields round the station on a 16 s cycle (3 s of
  warning, then 4 s active; `storm` every 2.5 s inside): they charge the
  pulse and drain the shield.
- **Arc pylons:** eight (six on an arcade Scroll lane); come within 230 m and
  one charges for 1.1 s (`enemy_beam`) and strikes for 18 (`storm`, quieter if
  you got clear), then rests 2.4 s. Violet fields round them charge the pulse.
- **In the arcade's Free kind** the pylons are yours: a live wire hums behind
  you, ties to each with a note higher than the one before (`wire_tie`), and
  the loop you close goes off as a crack with thunder under it
  (`loop_close`), one burst after another inside it. Your guns only tap at
  the storm shields.
- **Raiders:** the Volt Collective, with ion guns (`enemy_ion`) that drain
  the pulse; a third are marksmen. Elites blink 300 m. Events: ace, convoy.
- **Flagship, the Storm Wheel:** spins at range; four-way ion volleys,
  lightning spokes sweeping a quarter turn, blink jumps; pods shield its hub
  in its second phase. On an arcade Scroll lane a turning shell with two gaps;
  its arcs light every plate but the gaps (`enemy_beam`, then `storm`). In
  Free it rolls over the web, its drive winding up before each roll
  (`wheel_winds`), and a loop closed round it opens it.
- **Music:** A minor, a brisk rain of notes: glassy digital notes with two
  echoes and an arpeggio between them, a sub bass, a thin pad, tight hats.
- **Its sounds can carry:** electricity: crackle, hum, thunder.

### Obsidian: the iron expanse

- **Look:** a fortified industrial planet, steel wreckage and armoured
  outposts (graphite, rose-pink lights, a dark ring).
- **Flight:** "heavy gravity": slow and heavy; shots fly shorter; the black
  hole pulls 65% harder and the planet pulls gently; rocks are solid;
  radiation.
- **Magnetic spires:** seven (eight on the arcade's Scroll lane), each a 40 m body
  in a 280 m field that draws ships in at up to 30 m/s and bends passing shots
  into it; a crash costs hull. The nearest one hums.
- **In the arcade's Free kind** an army marches on a plain of black glass, and it
  marches to the music: the plain's own beat is drawn to the track's, and each
  step near you is scheduled right on it (`ball_stamp`). Your ball is heard before
  it is seen, by the side it is on and by how high it sings, so the ear tells when
  it is fast enough. One blow rings an anvil up the scale, a step with each one
  broken. The common blast is not heard here: forty come down at once.
- **Raiders:** the Iron Dominion, with rail guns (`enemy_railgun`), armour
  and shields. Elites lock a tracking rail lance before they fire. Events:
  jammer, ace.
- **Flagship, the Iron Stair:** slow, stepping forward every 2.4 s; rail
  sights lock 0.35 s before they fire, gravity wells (`gravity`), a six-lane
  broadside. In the arcade's Free kind only the ball opens it, a step with each
  blow (`ball_clash`), and it goes back up on its keep to one last horn. On a
  Scroll lane a siege: armour stops every shot but at one glowing weak point,
  stern, flanks, bow, each a quarter of its hull (`kill` as it breaks).
- **Music:** C minor pentatonic, the lowest root, slow: struck metal low
  down, a dark hum, a growling bass, a heavy step in three bars of four and an
  anvil's ring.
- **Its sounds can carry:** weight and metal: magnetic hum, steel, machinery.

### Cryosphere: the frozen aurora

- **Look:** a fractured ice moon, aurora ribbons (aqua and blue) across the
  screen, glinting crystal fields, falling ice motes.
- **Flight:** "frozen inertia": the longest drift of all, a slow shield
  recharge, guns firing faster. No zones, no cold damage.
- **Raiders:** the Frost Sentinels, with cryo scatter guns
  (`enemy_scatter`), heavy shields. Elites cast a frost ring. Events: convoy,
  ace.
- **In the arcade's Free kind** time moves only while you steer, and the ear is the
  first to know: let go, and the music waits on the note it has reached, the clock
  stops between tick and tock, and only the rims of glasses go on, with a wind a
  long way off. Steer, and the music goes on from there. A clock ticks on its beat
  under the ice. The sound of the bows drawn as you stop is higher the more of them
  will hit their own, so a good place can be heard before it is seen; and what
  breaks then climbs a scale of glasses, a step with each one. The common blast is
  not heard here: ten break in a second.
- **Flagship, the Frost Crystal:** glides; ice plates orbit it and stop your
  shots; shard spirals, icicles dropping where you are (`mine`), a frost nova
  that pulls the plates in (`enemy_beam`, then `pulse`). In the arcade's Free kind
  it stands in the middle of the lake and breaks under its own icicles
  (`frost_crystal_hit`), and at its end it stops the clock for all but you: all
  there is to hear is drawn in, and nine seconds are heard running out. On a Scroll
  lane it can be hurt only while it glows.
- **Music:** D minor, the slowest but one: a celesta ringing long over a thin
  glass pad and a band of air, no low bass, ice cracking now and then.
- **Its sounds can carry:** ice and glass: chimes, crystal, cracking, a cold
  shimmer.

### Nova Forge: the solar foundry

- **Look:** a molten planet with gold fissures, a blazing corona, embers rising
  with tails, volcanic debris.
- **Flight:** "reactor heat": every shot and the turbo add heat; at 100 the
  guns lock until it falls under 55. Heavy radiation.
- **Flares:** four solar fields round the station on a 20 s cycle (3 s of
  warning, then 4 s active; `flare` every 2.5 s inside): heat +15 a second and
  10 damage a second. Storms and flares also line its arcade Scroll lane.
- **Raiders:** the Ember Legion, with seeker volleys (`enemy_missile`).
  Elites drop three embers where you are. Events: heat surge, ace.
- **In the arcade's Free kind** the star bursts and its fire comes after you:
  a low roar that swells behind you, under everything, until a door shuts on
  it (`star_fire`); steel doors, relays, crews' radio.
- **Flagship, the Furnace:** lumbers in close; a sweeping flame beam that
  heats your guns, mortar embers leaving slag (`mine`), missile salvos, a
  flare wave that opens its core (`flare`). On an arcade Scroll lane a ring of
  fire closes on you as it heats (`flare` each step); outside it you burn. In
  Free it holds the last gate.
- **Music:** A minor, the fastest calm theme: brass, in the tune and swelling
  under it, a tuba, big drums.
- **Its sounds can carry:** fire and furnace: roar, sizzle, molten metal,
  overheating.

### Eclipse: the black crown

- **Look:** an eclipsed world, a dark disc with violet rings and a pink and
  gold crescent rim, a corona, broken void monuments; the stars dimmed.
- **Flight:** "tidal void": the black hole pulls 210% harder and its core
  kills even through a shield or a dash; the pulse leaks; each dash costs
  energy; the heaviest radiation. In the arcade the only black hole, beside its
  Scroll lane.
- **Raiders:** the Void Armada, with void rail guns (`enemy_railgun`),
  heavy armour and shields. Elites blink 320 m. Events: heat surge, ace.
- **In the arcade's Free kind** there is no hole; it is dark, and what you hear is
  mostly round you: whispers at the rim of your light, from the side they stand on, and
  a throat half a second before one leaps. The light is the loudest thing in it: a
  flare is a flame, and what burns then climbs the strings of a harp, a step with each
  one, over paper in a fire. The more of the sun you have, the more there is in the
  music; in the eclipse there is a heart and nothing else, and it comes back one part
  with each piece. The common blast is not heard for a shade: ten burn in a second.
- **Flagship, the Eclipse Eye:** hovers and blinks (`portal`); an eye beam
  that turns after you and drains energy, fans of rail lanes, a singularity
  well (`gravity`) while its dome is open. In the arcade's Free kind it is heard
  looking at you (`sun_gaze`), and at half its hull it takes the music with the light.
  On a Scroll lane it keeps to the
  hole's edge, and its surge makes the hole pull harder ("THE HOLE SURGES",
  `gravity`).
- **Music:** D minor, the slowest theme, over the darkest hum of space
  (190 Hz): a choir on "oh", a far piano ringing long, a deep bass, a boom from
  below.
- **Its sounds can carry:** the end of the world: void, vast and dark,
  gravity you can hear.

## What has no sound of its own

Anything of Cryosphere's cold but its background (in the arcade's Free kind it has
one), the heat surge's vents, an arcade event while it lasts (each has a call as it
begins).

## The author's notes

- **2026-12-22:** one set of sounds, the recordings of real guns and
  explosions, and one of music, each world on instruments of its own. The two
  other sets of recordings (0.20.0), the first sounds and the first music are
  out of the game, with their switches.
- **2026-11-14:** the sounds became the first priority: better ones, more of
  them, background sounds, music of its own for each world. All four were
  built beside the first ones, to be compared in the game.
- **2026-10-23 00:17, the author:** "lets return them": the very first
  explosions, the code-made blasts of a8e6b51 (2026-10-21), back for every
  blast and for a rock. The evening before, from ten recordings played
  blind by the game, they had picked 04 (their own Pixabay 40472) for every
  blast and 05 (Freesound 665092) for the stones (`364a699`, `541b889`);
  heard against the first ones, those lost. The recording plumbing went
  with them; it stays in git.
- **22:43, the author:** "undo all sfx to the state before 24h". Done:
  every sound file is as it was before 2026-10-22's work (the recordings,
  the per-world echoes, the engine loops, the flagships' presence, the
  pulse, the shots, the ladder's changes); that day's work stays in git,
  `07e4f40` to `623e940`, and its notes in this file's history.
