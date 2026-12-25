# Skies: each world's own

Behind everything in a world is its sky. The game paints it itself, out of
noise and a table of colours, with no picture file: a painter per world, a few
lines of code each. This page says what each sky is, how it moves, what a
painter must keep to, and what it costs, for whoever paints the next one.

## What a player sees

| World | Its sky | How it moves |
|---|---|---|
| Haven | a shore from above: a pale shoal runs aslant through deep blue, foam along it, and a far sun warms the haze | the water drifts by and the foam runs along the shoal; the sun stands |
| Verdant | veils one behind another in a green mist, each a thin lit edge and the sheet that falls from it; gold light below, a blush of blossoms | the veils sway, and light runs down them |
| Dustfall | dust in sheets along the wind, a sun lost in it | the wind drives the sheets by, faster than any other sky; the sun stands |
| Ion Reach | thunderheads heaped on one another, their rims lit violet; the lightning strikes where they are thickest | clouds roll over the thunderheads, which stand; a discharge lights them from inside |
| Obsidian | smoke over the works; their fire, far below, throws shafts of light up through it | the smoke climbs, and the shafts shift in it; the fire stands |
| Cryosphere | the aurora: curtains of rays, green at the foot and violet above | the curtains wave, and light runs along them, along each its own way |
| Nova Forge | a sky on fire: tongues rise from below, soot hangs before them | the fire rises; what it rises from stands |
| Eclipse | light that falls into the dark: thin arcs that wind down to a point | the arcs sink towards that point, and light runs along them |

It slides past at a twentieth of the world's speed, slower than anything in it,
so it reads as the farthest thing there is. The stars in it stand where they
are and twinkle, and the gas covers and uncovers them. The menu stands before
the sky of the world you would go on in, which drifts by. In the arcade's Free
kind the ground of Dustfall, Obsidian, Cryosphere and Eclipse covers it.

## What a painter keeps to

- **It repeats without a seam.** A sky is one tile, 2560 × 1920 units, laid
  edge to edge as far as the world goes; a wider window gets it larger, so no
  window sees a part of it twice. So noise is taken at whole multiples of the
  tile's width and height only, a wave goes round a whole number of times, and
  a light is measured the short way round.
- **It stays behind.** What flies before it is told from it at a glance: light
  past 72 of 255 counts by half, so the brightest of any sky is a little over
  half of what a shot, a hull's edge or the HUD's letters are.
- **It is painted, not drawn.** No outline and no edge as sharp as a hull's:
  those belong to what a ship can meet ([principles.md](../principles.md)).
- **Nothing in it passes for a thing.** No ring, no disc, no closed line as
  large as a ship. Eclipse's arcs wind down to a wide dim hollow for that
  reason: a dark disc in a bright ring there is a black hole, which kills.
- **It is its world's.** Its colours come from the planet and the station, with
  a little of a second one far from them: Haven's warm sun, Verdant's gold.
- **Gas is soft.** A pixel of the tile is four units wide; what is finer than
  that, the stars, is drawn over it.
- **It moves slowly.** The wind of the fastest sky goes 34 units a second, an
  eighth of what a Scout cruises at; a shape takes many seconds to become
  another. What moves fast in a world is what you fight.

`bin/play-check skies` holds every sky to the first two and the fifth, as it
begins and later on: it looks along the tile's edges for a seam, measures its
light, and tells each from the others.

## How it is moved

- **Keys.** The worker that painted the sky paints it over and over, each
  picture, a key, half a second of the sky's own time after the one before. A
  painter gets that time as `time` and moves with it the places it takes its
  noise from: by a few thousandths of the tile a second for a shape, by a few
  hundredths for light that runs along one.
- **A blend of three.** Three keys are shown at once, each as much as is due, so
  one shape runs into the next. The shares change without a corner: nothing
  pulses as a key goes and another comes.
- **The wind** (`sky_winds`) is the page's: in every frame it lays the tile a
  little farther on, so what the gas carries keeps its edges, and a key that is
  late is not seen. What stands in the sky (a sun, a fire, the thunderheads) a
  painter puts at `u + x0, v + y0`, where the wind will not have taken it when
  the key is seen.
- **The stars** are drawn over it in every frame, each as bright as the three
  keys let it through.
- **The worker rests** between two keys: it paints a fifth of the time at most.
  On a slow machine the shapes change more slowly; the wind blows as ever.

The sky stands still, as it was painted at first or as it was when it stopped:

- where no graphics card draws. A canvas that a program draws would have to
  scale the sky over the whole window in each frame. The worker asks its browser
  who draws, as it starts (`paint_worker_card`);
- with Effects off, which is how the game begins where the system asks for less
  motion;
- in a pause, a station, the map;
- in a browser that gives no worker;
- once it has held the frames back, in flight or behind the menu. When they fall
  behind, the sky stands still for three seconds and moves again for three:
  slower with it both times, it stays still for the rest of the run. Otherwise
  it moves on and is not asked again, and the resolution steps down
  (`resolution_sky_try`).

`bin/play-check sky-moves` holds it to all of this: no jump in any world, the
stars and what stands in the sky left where they are, the worker's rest, and
each case in which it stands still.

## What it costs

A tile takes 50 to 95 ms to paint. A world does not wait for it: it begins
with a rough one a tenth as fine, and the whole one is painted beside the game,
in a worker (`src/js/paint_worker.js`), and is there within half a second. One
world's tile is kept, and a copy of it at the screen's own pixels, which is all
a frame draws of a sky that stands still.

A sky that moves keeps the worker busy for about a seventh of the time. Thirty
times a second the three keys are blended in the tile, 640 × 480 pixels; between
two blends no shape changes by a level of light. Every frame lays the tile over
the window, where a sky that stands still is one copy over the window. The
game's own work in it is 0.1 ms. With a program standing in for the graphics
card, a frame took a tenth to an eighth longer, at 1366 × 768 and at 2611 × 1350
pixels (`bin/perf --gpu --sky`); it scales a picture slower than it copies one,
a card does not.

The worker is made out of the page's own painters: their source, and all they
use, by name. A helper that a painter starts to use gets its name in
`paint_worker_source`; `bin/play-check paint-worker` holds every picture of the
worker to the page's own, and says when a name is missing. In a browser that
gives no worker the game paints by itself, a few rows a frame.

## Where

- `src/js/sky_painters.js`: the eight painters, and the few functions they
  share: a table of colours, a glow, a step, a line in the noise.
- `src/js/sky_paint.js`: the noise fields, the tile, its stars, and how it is
  laid behind the window.
- `src/js/sky_motion.js`: the keys, their blend, the wind, and Ion Reach's
  clouds lit by a discharge.
- `src/js/paint_worker.js`: the worker that paints skies and planets.
- `src/js/world_visuals.js`: what goes over it: the near stars, the motes, Ion
  Reach's lightning, Cryosphere's glints.
- To try one: `build/dev.html?world=eclipse&screen=flight`; `&sky=moves` moves
  it without a graphics card too, `&sky=still` holds it.
