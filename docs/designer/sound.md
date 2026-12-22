# Sound: what the game plays, and what each world asks of it

Every sound World Explorer plays: the mix, each sound effect, the steady
sounds of flight, the music, and each world's character, so new sounds can be
made for it by a sound designer, by hand or by a tool, and checked against
what they replace.

The game has two sets of sounds, chosen in Settings (Sound set):

- **New**, the default: recordings of real things (`src/sounds/`, their
  sources and licences in its README), sounds for moments the classic set
  leaves silent, and a background of its own for each world. It is described
  in [The new set](#the-new-set), and what a fight is made of comes in three
  soundtracks.
- **Classic:** all made in code, with the browser's Web Audio, one file per
  effect in `src/js/sfx/`. [The mix](#the-mix) and
  [The sound effects](#the-sound-effects) describe it.

The code is in `src/js/audio.js` (the mix, `tone()`, `noise()`, the classic
flight's steady sounds), `src/js/music.js` (`sfx()`, the calm themes),
`src/js/sound_tracks.js` (the new set: its soundtracks, its way through the
mix, its engine), `src/js/music_drive.js` (the arcade's and the flagship's
music) and `src/js/music_voices.js` (the new music set: each world's
instruments; the music has two sets of its own, Settings' Music set).
`bin/sound-render` records the game's own output as it plays
(`--set=classic` or `--set=new`), and the dev page's Sounds tab
(`build/dev.html`) plays any effect on demand, a button for each set beside
every sound.

The dev page's sound maker (`build/dev.html?screen=sound-maker`, `&sound=blast`
for that one) makes an effect by ear: each of the 28 opens as its layers, the
tones and noises its file plays, a row of sliders each, and plays through
`sfx()` and the whole mix, so it sounds as in the game; its picture is the
sound rendered offline through the same mix, with its peak. New sounds start
from one tone or from a copy. Each change is kept in that browser; Fly with it
is an arcade run with the changed sounds in place of the game's
(`&sounds=made`), Copy gives the sound as its file of `src/js/sfx/`, WAV
downloads it.

`bin/sound-pack --label=my-pack` generates separate stereo 48 kHz WAV masters
with MP3 and Ogg Vorbis copies in `data/sound/my-pack/`. It needs ffmpeg and Playwright's
Chromium (`npx playwright install chromium`). A label must be new; existing
packs are never overwritten. Open `playlist.m3u` to listen or `README.md` to
choose an asset. `manifest.json` records durations, levels, tempos, loop frame
counts, aliases and checksums. The generator rejects silent, non-finite or
clipped PCM and verifies that every MP3 and Ogg decodes. WAV preserves the
exact loop frame count; MP3 copies are for listening and sharing.

The pack has 100 assets: the 28 named effects below, six alternate explosion
takes, 32 full music loops (calm, campaign combat, arcade and boss for each
world), eight boss-arrival stingers, 22 flight stems and four listening demos.
It uses the existing scores and effect recipes with full-band noise, and new
non-resonant explosion bodies. It is locally synthesized, not recordings or
newly composed music. The six reference recordings mentioned below are not
included in the repository and were not used for the synthesis.

Music loops last one complete 256-eighth cycle; two preceding chords supply
their reverb tails. Loops run seamlessly from end to start (a music loop begins
with its own ending's tails; a flight stem's end is blended into its start), and
`manifest.json`'s `seam` measures the join. Flight stems preserve their
relative levels with a shared gain; other assets are peak normalized, so
integration must balance them against the game's buses. `air-idle` is turning
without thrust; straight idle air is silent. Shelter and ducking remain mixer
gain changes. The demos cover chained explosions, kill plus a ship blast,
rapid shots with impacts, and the settings test mix.

Generation does not change the game. In particular, the chain demo plays
every blast, while the game's current cooldowns still drop closely spaced
calls. Events described as silent below do not acquire sounds in this pack.

## What the author has said so far

The sound was reworked on 2026-10-21; this is what the author heard and said,
so a new sound does not walk back into it:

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
  (`cde0869`). **Today's explosions are the ones the author called a tin can,
  and a chain of them still plays as one.** They are the first thing to make
  anew.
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
| Effects bus | every sound effect, the engine and the flight's air | 0.85 by default |
| Music bus | the music, and a room (a 2.6 s reverb, 30% wet) | 0.65 by default |
| Ambience bus | the world's space hum and the reactor's tone | 0.7 by default |

The settings panel sets the four volumes and mutes all (M); Test plays a
chord, a pickup and a thump. The music dips to 0.38 of its level while a hit
(0.55 s), a pulse (1.1 s) or a portal (1.5 s) sounds.

**Where an effect plays from:** one played at a place (a raider, a blast) is
panned by how far left or right of you it is (750 m to one side is ±0.85, the
most) and quieter with distance (×(1 − d/1500), at least ×0.12). Raiders'
shots play at ×0.65, only within 900 m, and one every 0.16 s at most for all
the raiders together.

**How often:** each effect has a cooldown; a call within it is dropped, not
delayed (so a chain of explosions plays as its first one). In a 20 s arcade
fight in Ion Reach the game played: your shot 101 times, its hit on a raider
96, raider ion shots 44 to 65, small blasts 12 to 17, raider missiles 5 to
8, a ship's blast 1 to 3, a portal 2 to 4, a kill 1 to 3. At most 35 to 50
sounds at once.

## The sound effects

Levels are the effect's peak alone, at full volume and in the middle (as
`bin/sound-render effects` records them, through the mix); length is how long
until it falls under −50 dB. Every effect is a few tones (`note`: a waveform,
a pitch that may slide, a lowpass) and a few noises (`air`: the game's own
noise in a band, which holds next to nothing over 1 kHz) at given volumes and
delays, some a little off in pitch each time.

### Your weapons

| Effect | When | Cooldown | How it is made now | Peak, length |
|---|---|---|---|---|
| `shot` | your Pulse cannon (plasma) fires; also its shots in the hangar's preview | 0.065 s | a click (noise at 4.2 kHz, 22 ms), a sawtooth zap falling 620 → 150 Hz, a thump 124 → 52 Hz, a short hiss; pitch ±6% each time | −19.4 dB, 0.13 s |
| `missile` | your Seeker launcher fires | 0.12 s | a thump 72 → 40 Hz, a puff of noise, then the motor: a hiss at 2.4 kHz and a sawtooth rising 160 → 480 Hz | −20.4 dB, 0.38 s |
| `enemy_scatter` | your Scatter gun fires, and raiders' scatter guns | 0.1 s | a crack, grit falling 1.8 kHz → 500 Hz, a sawtooth 150 → 45 Hz, a thump 70 Hz | −17.2 dB, 0.19 s |
| `enemy_ion` | your Ion gun, and raiders' ion guns | 0.08 s | an electric snap: a square 880 → 220 Hz, a sawtooth 1.3 kHz → 420 Hz, crackle at 5.2 kHz, a thump 110 Hz | −22 dB, 0.14 s |
| `enemy_railgun` | your Rail gun, and raiders' | 0.12 s | a crack at 5 kHz, a sawtooth 2.4 kHz → 300 Hz, a ringing sine at 1.76 kHz, a thump 80 Hz, the air closing | −19.6 dB, 0.26 s |
| `enemy_beam` | your Beam, raiders' beams, a flagship's beams, Ion Reach's arc pylons | 0.1 s | a sizzle: a sawtooth 340 → 240 Hz, a square 680 → 480 Hz, noise at 4.2 kHz, a hum at 85 Hz | −23.6 dB, 0.2 s |
| `impact` | your shot landing on a raider's hull or shield | 0.05 s | a square knock 190 → 90 Hz and a tick at 6 kHz | −25.9 dB, 0.12 s |

The game's names come from the raiders' guns: your own scatter, ion, rail and
beam guns play the raiders' sounds at full volume.

### Raiders

| Effect | When | Cooldown | How it is made now | Peak, length |
|---|---|---|---|---|
| `enemy_plasma` | a raider's plasma shot (Haven's and others') | 0.08 s | your shot's darker cousin: a zap 420 → 110 Hz, a thump 96 → 48 Hz | −23.2 dB, 0.13 s |
| `enemy_missile` | a raider or a flagship launches a missile (dart, seeker, torpedo) | 0.18 s | a rush of noise at 650 Hz, a triangle rising 82 → 145 Hz | −18.8 dB, 0.28 s |
| `kill` | a raider destroyed; a Dustfall cliff falling; a flagship's part destroyed or rammed | 0.09 s | noise at 480 Hz, a thump 72 → 29 Hz, a triangle 142 → 44 Hz | −13.4 dB, 0.34 s |

### Explosions (to make anew)

Every explosion the game draws (`explode()`, `src/js/explosions.js`) plays
one of three by its size; a smaller one than 12 (a spark, a shot's flash)
plays none.

| Effect | What explodes (size) | Cooldown | How it is made now | Peak, length |
|---|---|---|---|---|
| `blast` | a missile's blast, a mine, a shard or a drone dying (12 to 35) | 0.07 s | a crack at 4.5 kHz, noise from 2.6 kHz to 260 Hz, a thump 80 → 32 Hz, debris at 5.2 kHz | −12 dB, 0.39 s |
| `blast_big` | every other raider dying (a chaser 40, a shooter 46, a lancer or splitter 48, a bulwark 70, a tank 72, a carrier 74); a flagship's chain of blasts (36 to 179) | 0.12 s | a crack, noise from 1.9 kHz to 160 Hz, a thump 58 → 26 Hz, a sawtooth growl 112 → 40 Hz, debris at 4.2 and 3 kHz | −6.1 dB, 0.64 s |
| `blast_huge` | a flagship's last blast (180 and over) | 0.8 s | a crack, a roar from 1.5 kHz to 70 Hz for 2.4 s, a sub 44 → 21 Hz, a sawtooth 88 → 30 Hz, a rumble at 240 Hz, debris four times over 1.4 s | −4.7 dB, 1.78 s |

What they should be, from the author: heavy, not a tin can; several at once
heard one after another and swelling together ("pa-pa-pa-pam"), not one pop;
like the six examples above. A raider dies with `kill` and `blast_big` together.

### You

| Effect | When | Cooldown | How it is made now | Peak, length |
|---|---|---|---|---|
| `hit` | your ship hit (shield or hull alike); the radiation alert; a bump in a race | 0.18 s | noise at 950 Hz, a thump 105 → 38 Hz, a triangle 210 → 82 Hz; the music dips | −13.6 dB, 0.2 s |
| `boost` | your dash (Shift: a burst of turbo); a flagship charging; a rival's turbo in a race | 0.08 s | a thump 56 → 34 Hz, a roar opening from 280 Hz to 2.4 kHz, a whoosh 900 Hz → 3.8 kHz, a whine 320 → 980 Hz, a sawtooth rumble | −12.8 dB, 0.64 s |
| `pulse` | your pulse (Space) going off; an EMP charge; falling into a black hole's core | 0.08 s | noise at 450 Hz for 0.95 s, a thump 155 → 30 Hz, a sine 310 → 62 Hz; the music dips. The loudest but the blasts | −10.2 dB, 0.68 s |
| `dash` | a stasis charge used (the name is old) | 0.08 s | a whoosh falling 3.6 kHz → 600 Hz, a thump 95 → 45 Hz, a sawtooth zip 260 → 820 Hz | −20.5 dB, 0.26 s |
| `portal` | your jump through a portal or gate; a flagship escaping (Haven's Crescent) or jumping | 0.6 s | noise at 850 Hz for 1.4 s, three sines rising an octave each (D3, A3, D4, staggered), a sub 44 → 75 Hz; the music dips | −13.1 dB, 1.14 s |
| `mine` | an ore rock broken; drifting debris hit; a Dustfall cliff struck; a flagship's mine | 0.12 s | noise at 1.8 kHz, a triangle 480 → 230 Hz, a thump 135 → 60 Hz | −20.7 dB, 0.17 s |

### Rewards, the shop, the race

| Effect | When | Cooldown | How it is made now | Peak, length |
|---|---|---|---|---|
| `pickup` | salvage or a supply picked up; buying in a shop; cargo traded; the depot opened; a card chosen; a medkit used | 0.16 s | triangles E5 then B5, a sine E6 over them | −23.3 dB, 0.35 s |
| `upgrade` | a module, gun, ship or drone bought or fitted; a contract claimed; on from the break | 0.25 s | sines C4, G4, C5, 0.14 s apart | −22.7 dB, 0.74 s |
| `win` | a flagship destroyed; a goal reached; a mission's step done | 0.5 s | sines C4, G4, C5, E5, 0.14 s apart | −22.7 dB, 0.88 s |
| `countdown` | a race's start count, each second | 0.5 s | a square beep D5 | −23.4 dB, 0.19 s |
| `go` | a race's green light | 0.5 s | a square D6, a sine D5, a rush of air | −19.1 dB, 0.41 s |
| `ring` | through a race's ring; a race finished | 0.2 s | triangles G5 then D6 | −22.3 dB, 0.27 s |

### The worlds' hazards

| Effect | When | Cooldown | How it is made now | Peak, length |
|---|---|---|---|---|
| `gravity` | flying into a gravity well (the warning); a flagship's gravity moves | 1.2 s | triangles G3, then D3 0.31 s later | −23 dB, 0.23 s and again |
| `storm` | inside an Ion Reach storm (every 2.5 s); an arc pylon's strike; a flagship's storm | 1.5 s | noise at 1.8 kHz, a thump 82 → 36 Hz | −19.2 dB, 0.42 s |
| `flare` | inside a Nova Forge flare (every 2.5 s); a flagship's heat; a flagship's second phase | 1.5 s | noise at 480 Hz, a thump 61 → 32 Hz | −17.7 dB, 0.56 s |

### Moments with no sound

In the classic set nothing plays when (the new set has a sound for each of
these, see [The moments that had no sound](#the-moments-that-had-no-sound)): you dock or undock; a button is pressed (no click
anywhere); a wave starts or is cleared; a world is cleared (only its
flagship's `win` as it dies); a life is lost and the world starts again; your shield
breaks (a hit on the shield sounds as one on the hull).

## The new set

**All of it is recordings.** Guns and jets, explosions out of doors, steel,
glass, stone and ice breaking, electric arcs, a ship groaning in a harbour,
an orchestra's low brass, timpani, gongs, a harp and singing bowls: several
laid over each other, cut, slowed and filtered into one take, long before
the game plays it, with a little synthesis under them (a blast's lowest
octave). Only the worlds' backgrounds and the music are made in code as they
play. Each recording's author and licence are in `src/sounds/README.md`.

**Three soundtracks.** What a fight is made of (24 sounds: the guns, the
hits, the blasts, a hull breaking up, the shield, the pulse, the turbo, the
salvage coming aboard) is made three times over, a folder of `src/sounds/`
each, and one of them plays:

| Soundtrack | Your gun | A ship's blast | Salvage |
|---|---|---|---|
| Cannons (`cannons`), the first | heavy machine guns and rifles, whole | charges going off in the open, bits raining after | drawn in on a jet's rush, a latch shut on it |
| Energy (`energy`) | a bolt of current over a gun's kick | a charge that tears, then burns out | drawn in on an electric arc |
| Thunder (`thunder`) | the same guns slowed to a deep cough | thunder close by, nothing over 3 kHz | drawn in low, a dull thud |

7 steps to the next one, in flight or at a pause: the game says which and
plays a few shots landing and the blast they were for. Settings has a button
for each (Soundtrack). The pick is kept in that browser
(`pulse_drift_sound_track`). Only the soundtrack that plays is in memory, as
each is some 20 MB once decoded. The other 45 sounds (`common`) are the same
in all three.

**No two in a row are the same.** A sound heard often has two to six takes,
each made of other recordings, or other moments of them; any but the one
just heard comes next, a little off in pitch (`vary`, ±4% unless its file
says).

**Its levels.** Every take is brought to one loudness when it is made (-16
LUFS over its loudest 150 ms), so its place in the mix is one number,
`level`, in its file of `src/js/sfx_new/`: dB against a ship's blast.

| Level | What |
|---:|---|
| +2, +1 | a flagship's last blast; your pulse |
| 0 | a ship's blast |
| -3, -4 | your hull struck; a small blast, your shield broken, a life lost, a portal, a world cleared |
| -5 to -6 | a crest breaking, a wave, a win, a storm's strike, a flare, the world's debris |
| -8 to -11 | your shield struck, a hull breaking up, the turbo, the alarms and calls, docking, a supply, the raiders' rail guns, missiles and scatter guns, your rail gun |
| -12 to -16 | your missile and scatter gun, salvage, the raiders' plasma, ion guns and beams, a graze, the ready notes |
| -17 to -20 | your plasma, ion gun and beam, a shot landing, the combo, a button, the counter's tick |

What is heard oftenest lies lowest: a gun fires five times a second and adds
up.

**Its way through the mix.** Every sound goes through one quick compressor
and a soft clip (`sound_track_graph`), so a fight is one dense sound and not
a row of clicks standing out of it, then the effects bus. Two things branch
off before that:

- **What a blast covers.** The guns and the hits (`under`) go down by 4 dB
  for a moment while a near blast sounds, so it needs no more level to be
  heard.
- **What the music gives way to** (`duck`): down to half under a ship's blast
  for 0.2 s, to a quarter under a flagship's for 1.1 s, and back in about
  half a second. A far blast takes less of it.

**How many at once.** A sound rings in at most so many voices (`most`: four
blasts, five of your shots); one more lets the oldest go. A blast called
while the last one starts waits its turn (`queue`, four at most), so a chain
is heard blast by blast; any other sound called within its `limit` is
dropped.

**Near and far.** A sound from a place is panned and quieter with distance,
as in the classic set. Past 15% of its reach (1,500 m) it loses its top, and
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

**Who fires.** Each raider's gun is a thing of its own, so a fight tells what
is coming: plasma a ball of fire with no crack to it, ion an arc that snaps
over and hums out, a rail gun one crack and the sky rolling after it, a
scatter gun seven in a row left and right, a beam steady current, a missile a
motor going off.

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
pilot and recorded through the game's whole mix, with Cannons (2026-12-22),
beside the same fights in 0.19.1:

| | 0.19.1 | Now |
|---|---:|---:|
| Your shots under the blasts, by the mean loudness of each | 21 dB | 15 dB |
| A shot landing, under the blasts | 31 dB | 20 dB |
| Different recordings in a fight | 14 to 18 | 43 to 53 |
| The one played oftenest, times a minute | 182 to 533 | 47 to 77 |
| The peak above the mean (high for a row of clicks, low for a dense fight) | 17 to 21 dB | 13 to 16 dB |
| The sides against the middle (0 is mono) | 0.01 to 0.06 | 0.18 to 0.34 |
| The effects over the music | 3 to 13 dB | 1 to 11 dB |
| The world named from the 2.4 s after a raider's end (chance: 13%) | 52% | 79% |

The last line is a listening model's (LAION CLAP). It also chose between the
tries for what is heard oftenest (the shot, salvage, a supply, the combo):
each played as a fight plays it, at the times a recorded fight called for it,
and the one least like "a mobile game for children", "a cheap retro 8-bit
video game", "a toy xylophone", "a cartoon", "tin cans being hit" was kept. A
sound alone and the same sound five times a second are not alike to it, nor
to an ear.

### To change a sound or add one

1. Put its takes in `src/sounds/<folder>/<kind>_<n>.mp3`, numbered from 1:
   in `common`, or in all three soundtracks when its file says `own`. Bring
   each to -16 LUFS over its loudest 150 ms, start it within 80 ms, and name
   its sources in `src/sounds/README.md`.
2. Say how it plays in `src/js/sfx_new/<kind>.js`; a new kind is also named
   in `sfx_new_by_kind` (`src/js/music.js`). What each word there means is
   at the top of `src/js/sound_tracks.js`.
3. `bin/build`, then `bin/play-check sound-sets`: it fails on a take with no
   file and on a file no take names.
4. Hear it in a fight, not alone.

### Sounds the new set tells apart

| Sound | In the classic set | When |
|---|---|---|
| `gun_scatter`, `gun_ion`, `gun_rail`, `gun_beam` | the raiders' `enemy_scatter`, `enemy_ion`, `enemy_railgun`, `enemy_beam` | your own gun of that kind fires (`src/js/fleet.js`); a gun with no sound of its own fires with the raiders' |
| `shield_hit` | `hit` | a hit your shield took whole; `hit` is then a hit that reached the hull |
| `salvage` | `pickup` | salvage or ore coming aboard; `pickup` is then a supply, a purchase, a card |
| `wreck` | none | a raider's end: the world's own debris under its blast |

### The moments that had no sound

`src/js/sound_moments.js` watches the game from the music's clock, 16 times
a second, and plays a sound for what changed since its last look, so no
part of the game calls for these. In the classic set they stay silent.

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
| `wave_clear` | a wave cleared, its breather begun |
| `nest_hatch`, `nest_burst` | Verdant's nests in the arcade (`src/js/arcade_nests.js`): a raider hatching from one, and a nest burnt; the nests' hunters come with `event_danger` |
| `cargo_loose` | Haven's haulers in the arcade (`src/js/arcade_haulers.js`): a container breaking off a hauler's string and bursting open (in the classic set a missile's blast); the hauler comes in with `event_danger`, leaves through its gate with `portal`, and all fifteen saved ring `upgrade` |
| `juggernaut_charge`, `juggernaut_stun`, `juggernaut_plate`, `juggernaut_buried` | Dustfall's juggernauts in the arcade (`src/js/arcade_juggernauts.js`): its drive winding up before a charge; the charge ending in a rock; a shot its plating shrugs off; a cliff come down on it (the classic set plays `boost`, `hit`, `impact` and `blast_big`). It arrives with `event_danger`, and five buried ring `upgrade` |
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
space hum and the reactor's tone; a call goes through a room of the
ambience's own. Each bed is set to the same level, about 11 dB under the
calm music with the engine and the hum (-40 LUFS against -29), ×0.4 by the
station. What each world's is made of is in
`src/js/sound_ambience_worlds.js`:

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

Played all through flight, faded in and out with it (`create_flight_audio`
and `update_audio_scene` in `src/js/audio.js`). In the new set the engine and
the air are two loops of recordings ([The new set](#the-new-set)) and the
reactor's tone is silent; the space hum is the same in both:

| Sound | Bus | Made of | Follows |
|---|---|---|---|
| Engine | effects | sines at 62 Hz and 220 Hz (the upper one wavering ±11 cents at 0.23 Hz) through a lowpass at 700 Hz | thrust: level 0.012 + 0.036 × thrust (+0.022 in turbo), the lowpass opening +250 Hz (+450 in turbo) |
| Air | effects | the game's noise in a band at 1.2 kHz | thrust ×0.014, turning ×0.006; in turbo +0.04 and the band down to 700 Hz (a deep roar) |
| Space | ambience | the game's noise played slow (×0.42) under a lowpass, by world (below) | its level by world, ×0.35 near the station |
| Reactor | ambience | a sine by world (below) at 0.008 | |

## The music

Each world has a theme (its file's `music`: tempo, root note, four chords, a
scale, a short tune, a rhythm and a filter); the game plays it three ways,
in one of two music sets (Settings, "Music set: New | Classic"; kept in
the browser as `pulse_drift_music_set`):

- **Classic:** the music as it was made first. Every world plays the same
  instruments (sine pads, a sine tune, the same drums, a square, triangle or
  sawtooth lead in the drive), only the notes differ. The three ways below
  describe it.
- **New**, the default: the same three ways, the same chords, scales, tunes,
  tempos and figures, each world on instruments of its own
  ([The new set](#the-new-set), below), so a world is known by its first
  notes.

Choosing a set changes the music at once: the other set's notes fade out on
their own bus in about 0.1 s and the theme starts again at its chord.

**The calm theme** (`music_step` in `src/js/music.js`): the menu, the
campaign, the station, the shop. A cycle of 256 eighths: each chord 16
eighths (two bars), the four chords four times, a section of 64 eighths
apart. Over it: a pad of the chord's notes an octave up (sines and a softer
triangle, 8 beats, slow in, slow out), a bass on the root every 8 eighths, the
tune on every fourth eighth (its register changing by section), and the
world's percussion (its `rhythm`, 0 to 7). In a fight in the campaign
(raiders within 850 m) a kick, a snare and hats join, and the music drops to
0.65 of its level.

**The drive** (`src/js/music_drive.js`): the arcade. The same chords, scale and
tune, faster (`drive.bpm`), over a drum kit (`kit`: four on the floor, broken,
or half time), a running bass (`bass`: eighths, offbeat or gallop), an
arpeggio of the chord in sixteenths (`arp`, the lead's sound) from the start,
the tune doubled a little out of tune from the second section (about 15 s
in), a quiet sawtooth pad, a crash every 64 eighths.

**The boss** (`music_drive.js`): a flagship within 1.8 km, until it is down.
It starts with a hit (a boom 120 → 32 Hz, a crash, the chord stabbed) and is a
piece of its own: 8% faster, a kick on every beat and an extra one before each
bar, a snare on 2 and 4 and a roll into every fourth bar, hats in sixteenths,
the bass in sixteenths jumping an octave, a dark riff in eighths (semitones
over the chord's root: 0 0 1 0 3 0 1 6) in a sawtooth with a square under it,
the chord stabbed on its change and on the and of three. The world's tune,
arpeggio and pad stop. A change of music starts on a fresh bus and the old
one fades out in about 0.1 s.

**Its level by the game's state:** the menu 0.42, flight 0.8 (0.65 in a
campaign fight), docked at the station or choosing an upgrade 0.54, a jump 0.42, under a hit or a
pulse 0.38; none while the tab is hidden, sound is off, or the music or the
master volume is at zero.

### The new set

`src/js/music_voices.js`: a world's `music.voices` names its four
instruments, and the new set's steps (`music_voices_step`,
`music_voices_drive_step`, `music_voices_drive_hit`) play the classic
steps' cycle with them. Every instrument is made of `voice_tone` and
`voice_noise` (`src/js/sound_voices.js`: a tone with a modulator, a drive
and a sliding filter; white, pink or brown noise; an envelope that starts
from silence) on the music's bus.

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

- **The calm theme:** the pad holds each chord, the bass its root, the lead
  the tune, as the classic set places them. The drums keep the world's
  classic figure (its `rhythm`) on the world's kit, and a kit may add a
  figure of its own (Verdant's shaker, Dustfall's "tek" and second "dum", Ion
  Reach's hats, Obsidian's steps in three bars of four and its anvil, Nova
  Forge's low drums); a campaign fight's kick, snare and hats are the kit's
  too.
- **The drive:** each world plays a bar of its own (its `voices.groove`,
  `music_voices_groove`), so a world is known in the arcade by its rhythm
  as well as its instruments; the tune (from the second section), the pad
  and the crash every 64 eighths stay where the classic set has them. A
  groove is rows of slots, a character each, `grid` slots a bar (16
  sixteenths, or 12 for a bar in triplets), a row one bar long or two: the
  drums' `low`, `mid` and `high` and the lead's chord `stab` (`X` a full
  hit, `x` a lighter one, `o` a ghost), the `bass` (`r` the chord's root,
  `f` its fifth, `u` the octave up, held for each `-` after it) and the
  `arp` (`x` the next note of the chord's arpeggio). An arpeggio's or a
  stab's note is the lead's body alone, one voice; a note of the tune is
  the whole instrument.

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
- **The boss:** the classic piece (its tempo, its kit figure, the bass in
  sixteenths, the riff, the stabs, the hit that starts it) with the riff
  and the stabs on the world's lead over an edge of sawtooth, the bass and
  the drums the world's.
- **Its levels:** `voices.calm`, `voices.drive` and `voices.boss` give each
  part (lead, pad, bass, kit; `fight` the drums of a campaign fight) its
  level, set by measurement: both sets rendered offline through the game's
  mix (60 s of a calm theme and of a drive, 30 s of a campaign fight and of
  a boss fight), the new set's mean level within 1.2 dB of the classic one's
  in every world, and its peak within 1.6 dB. A struck or plucked instrument
  peaks higher than a held sine at the same mean level, so the new set sits
  at or a little under the classic mean. At most 24 music voices are alive
  at once in a calm theme (25 in a campaign fight), 36 in a drive, 35 in a
  boss fight.
- `bin/sound-render --music-set=classic` (or `new`) records the game with
  that set; `bin/world-music` composes the docs' tracks with the classic
  set, the one they were approved with.

## The tracks

`bin/world-music [world...]` composes a world's five-minute track for its page
of the docs, `docs/worlds/<world>/music.mp3`, with the game's own music and
the classic set's instruments: the world's calm theme, fading in over
its first chord, for as many whole chords as fit, then an ending on its home
chord (the calm pad, the tune slow, the root an octave up ringing out to
5:00). One piece, relaxed, as the author asked (2026-10-24: a first version
followed a level's arc, calm, drive, boss, win, and was heard as "several
variants combined"). Everything goes through the game's mix and room; the
master's peak is at -1 dBFS and the MP3 (128 kbit/s) is brought to -16 LUFS,
background music under the game's own. `music.json` beside it holds the
waveform the page draws. The WAV master stays in `data/world-music/`. The
page plays it (`assets/track.js`): play, the time, the waveform, the length,
the volume; by itself where the browser allows, else at the reader's first
click; pause and volume hold for every page. Haven's is the first; the others
wait for the author's word, and an arcade track may follow.

## The worlds

Each world, Haven to Eclipse (`src/js/worlds/`, `campaign.world` 0 to 7): what
the player sees and flies through, what fights them, what it sounds like now,
and what its sounds can carry. Every world has gate jumps (`portal`); in the
campaign every world has a black hole (the `gravity` warning repeats every
1.4 s inside it, 3.5 s in its outer field), in the arcade only Eclipse. The
raiders' shots are their world's gun. Arcade events (none has a sound of its
own): a convoy (a freighter of salvage), an ace (an elite that jumps away in
20 s), a jammer (blinds the minimap and radar), a heat surge (eight vents
along a line, 1.4 s warning).

Notes are the theme's root (MIDI number and note); its chords are semitones
over the root.

| World | Calm theme | Tempo | Root | Rhythm | Drive: tempo, lead, bass, kit | Space level, lowpass | Reactor |
|---|---|---|---|---|---|---|---|
| Haven | Home among the stars | 72 | 48, C3 | 0 | 124, square, eighths, four | 0.014, 420 Hz | 62 Hz |
| Verdant | The breathing nebula | 78 | 50, D3 | 1 | 118, triangle, offbeat, broken | 0.034, 950 Hz | 73 Hz |
| Dustfall | Caravan of dust | 84 | 43, G2 | 2 | 132, sawtooth, gallop, four | 0.025, 380 Hz | 55 Hz |
| Ion Reach | Signals in the rain | 94 | 45, A2 | 3 | 140, square, eighths, broken | 0.042, 1500 Hz | 82 Hz |
| Obsidian | Silent machinery | 64 | 36, C2 | 4 | 112, sawtooth, offbeat, half time | 0.035, 260 Hz | 46 Hz |
| Cryosphere | A sky made of glass | 60 | 50, D3 | 5 | 126, triangle, offbeat, four | 0.018, 1100 Hz | 88 Hz |
| Nova Forge | The sun below | 96 | 45, A2 | 6 | 136, sawtooth, gallop, broken | 0.05, 650 Hz | 65 Hz |
| Eclipse | Between distant tides | 56 | 38, D2 | 7 | 120, square, eighths, half time | 0.028, 190 Hz | 38 Hz |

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
  gap and two chasers. In the arcade it runs for a gate: each third of its
  hull lost stalls its engine (`kill`), and at the gate it escapes (`portal`)
  with its bounty.
- **Music:** C major, warm and open (chords I, IV, vi, V with added ninths; a
  pentatonic tune). The new set: an electric piano over a warm pad, a round
  bass, a soft kick.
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
  phase (`portal`). In the arcade, nests hold a green shield over it that no
  hit gets through, and it sows new ones at half hull.
- **Music:** D minor (Dorian), breathing. The new set: a marimba, in the
  tune and in a figure between its notes, over a reed pad that swells in and
  out, a plucked double bass, a log drum and a shaker.
- **Its sounds can carry:** something alive: wet, organic, spores and
  currents. The current has no sound now.

### Dustfall: the dune belt

- **Look:** a cratered desert moon, amber dust and a dense asteroid belt;
  grit blows across the screen.
- **Flight:** "low-gravity drift": you coast, slow to turn and stop; shots
  fly farther; rocks are solid cover that enemy fire wears down.
- **Cliffs (arcade):** six rock faces; struck, a cliff rumbles for 0.6 s
  ("ROCKFALL", `mine`) and falls (`kill`), crushing raiders and you and
  leaving rubble. Half the squadrons warp in under a cliff.
- **Raiders:** the Dune Marauders, with missiles (`enemy_missile`, reloading
  twice as slowly in the arcade); a third are marksmen. Elites charge.
  Events: jammer, convoy.
- **Flagship, the Sawtooth:** coasts; missiles from its hatches, flak from its
  pods, a spinning saw charge (`boost`) that leaves bursts of dust. In the
  arcade it jousts: its blade lets half a shot through, and a charge that ends
  on a rock stuns it with its hull open (`kill` as it rams).
- **Music:** G minor pentatonic, a caravan's trot. The new set: a twanging
  plucked string over a drone of the root and fifth, a picked low string, a
  hand drum.
- **Its sounds can carry:** dry and gritty: sand, stone, rockfalls, the saw.

### Ion Reach: the electric storm

- **Look:** an indigo storm planet with lightning veins, flashes across the
  sky, suspended prisms.
- **Flight:** "conductive storms": shots fly farther; the shield recharges
  twice as fast; radiation.
- **Storms:** four ion fields round the station on a 16 s cycle (3 s of
  warning, then 4 s active; `storm` every 2.5 s inside): they charge the
  pulse and drain the shield.
- **Arc pylons:** eight (six in the arcade); come within 230 m and one charges
  for 1.1 s (`enemy_beam`) and strikes for 18 (`storm`, quieter if you got
  clear), then rests 2.4 s. Violet fields round them charge the pulse.
- **Raiders:** the Volt Collective, with ion guns (`enemy_ion`) that drain
  the pulse; a third are marksmen. Elites blink 300 m. Events: ace, convoy.
- **Flagship, the Storm Wheel:** spins at range; four-way ion volleys,
  lightning spokes sweeping a quarter turn, blink jumps; pods shield its hub
  in its second phase. In the arcade a turning shell with two gaps; its arcs
  light every plate but the gaps (`enemy_beam`, then `storm`).
- **Music:** A minor, a brisk rain of notes. The new set: glassy digital
  notes with two echoes and an arpeggio between them, a sub bass, a thin
  pad, tight hats.
- **Its sounds can carry:** electricity: crackle, hum, thunder.

### Obsidian: the iron expanse

- **Look:** a fortified industrial planet, steel wreckage and armoured
  outposts (graphite, rose-pink lights, a dark ring).
- **Flight:** "heavy gravity": slow and heavy; shots fly shorter; the black
  hole pulls 65% harder and the planet pulls gently; rocks are solid;
  radiation.
- **Magnetic spires:** seven (six in the arcade), each a 40 m body in a 280 m
  field that draws ships in at up to 30 m/s and bends passing shots into it;
  a crash costs hull. They make no sound.
- **Raiders:** the Iron Dominion, with rail guns (`enemy_railgun`), armour
  and shields. Elites lock a tracking rail lance before they fire. Events:
  jammer, ace.
- **Flagship, the Iron Stair:** slow, stepping forward every 2.4 s; rail
  sights lock 0.35 s before they fire, gravity wells (`gravity`), a six-lane
  broadside. In the arcade a siege: armour stops every shot but at one glowing
  weak point, stern, flanks, bow, each a quarter of its hull (`kill` as it
  breaks).
- **Music:** C minor pentatonic, the lowest root, slow. The new set: struck
  metal low down, a dark hum, a growling bass, a heavy step in three bars of
  four and an anvil's ring.
- **Its sounds can carry:** weight and metal: magnetic hum, steel, machinery.

### Cryosphere: the frozen aurora

- **Look:** a fractured ice moon, aurora ribbons (aqua and blue) across the
  screen, glinting crystal fields, falling ice motes.
- **Flight:** "frozen inertia": the longest drift of all, a slow shield
  recharge, guns firing faster. No zones, no cold damage.
- **Raiders:** the Frost Sentinels, with cryo scatter guns
  (`enemy_scatter`), heavy shields. Elites cast a frost ring. Events: convoy,
  ace.
- **Flagship, the Frost Crystal:** glides; ice plates orbit it and stop your
  shots; shard spirals, icicles dropping where you are (`mine`), a frost nova
  that pulls the plates in (`enemy_beam`, then `pulse`). In the arcade it can
  be hurt only while it glows.
- **Music:** D minor, the slowest but one, the brightest filter. The new set:
  a celesta ringing long over a thin glass pad and a band of air, no low
  bass, ice cracking now and then.
- **Its sounds can carry:** ice and glass: chimes, crystal, cracking, a cold
  shimmer. Nothing of it sounds now.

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
- **Flagship, the Furnace:** lumbers in close; a sweeping flame beam that
  heats your guns, mortar embers leaving slag (`mine`), missile salvos, a
  flare wave that opens its core (`flare`). In the arcade a ring of fire
  closes on you as it heats (`flare` each step); outside it you burn.
- **Music:** A minor, the fastest calm theme. The new set: brass, in the
  tune and swelling under it, a tuba, big drums.
- **Its sounds can carry:** fire and furnace: roar, sizzle, molten metal,
  overheating. Overheated guns have no sound now.

### Eclipse: the black crown

- **Look:** an eclipsed world, a dark disc with violet rings and a pink and
  gold crescent rim, a corona, broken void monuments; the stars dimmed.
- **Flight:** "tidal void": the black hole pulls 210% harder and its core
  kills even through a shield or a dash; the pulse leaks; each dash costs
  energy; the heaviest radiation. The arcade's only black hole.
- **Raiders:** the Void Armada, with void rail guns (`enemy_railgun`),
  heavy armour and shields. Elites blink 320 m. Events: heat surge, ace.
- **Flagship, the Eclipse Eye:** hovers and blinks (`portal`); an eye beam
  that turns after you and drains energy, fans of rail lanes, a singularity
  well (`gravity`) while its dome is open. In the arcade it keeps to the
  hole's edge, and its surge makes the hole pull harder ("THE HOLE SURGES",
  `gravity`).
- **Music:** D minor, the slowest theme, the darkest space hum (190 Hz) and
  the lowest reactor (38 Hz). The new set: a choir on "oh", a far piano
  ringing long, a deep bass, a boom from below.
- **Its sounds can carry:** the end of the world: void, vast and dark,
  gravity you can hear.

## What has no sound of its own

In either set, beyond the moments above (the new set has Verdant's current
and a hum near Obsidian's spires): anything of
Cryosphere's cold, the heat surge's vents, Nova Forge's overheated guns,
radiation (its alerts play `hit`; the new set adds the counter's ticks), the
arcade's events (the new set has a call for each as it begins, none while it
lasts).

## The author's notes

- **2026-11-14:** the sounds became the first priority: better ones, more of
  them, background sounds, music of its own for each world. The new set is
  the answer to the first three, built beside the classic one so that
  either can be played and compared in the game; the music follows as a set
  of its own. Every new sound is made in code and set by measure, not by
  ear: what is wrong to the ear is changed sound by sound from what the
  author says after playing.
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
