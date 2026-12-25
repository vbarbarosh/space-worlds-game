# Skies: each world's own

Behind everything in a world is its sky. The game paints it itself, out of
noise and a table of colours, with no picture file: a painter per world, a few
lines of code each. This page says what each sky is, what a painter must keep
to, and what it costs, for whoever paints the next one.

## What a player sees

| World | Its sky |
|---|---|
| Haven | a shore from above: a pale shoal runs aslant through deep blue, foam along it, and a far sun warms the haze |
| Verdant | veils one behind another in a green mist, each a thin lit edge and the sheet that falls from it; gold light below, a blush of blossoms |
| Dustfall | dust in sheets along the wind, a sun lost in it |
| Ion Reach | thunderheads heaped on one another, their rims lit violet; the lightning strikes where they are thickest |
| Obsidian | smoke over the works; their fire, far below, throws shafts of light up through it |
| Cryosphere | the aurora: curtains of rays, green at the foot and violet above |
| Nova Forge | a sky on fire: tongues rise from below, soot hangs before them |
| Eclipse | light that falls into the dark: thin arcs that wind down to a point |

It slides past at a twentieth of the world's speed, slower than anything in it,
so it reads as the farthest thing there is. With Effects on it also sways a
little by itself. The menu stands before the sky of the world you would go on
in, which drifts by. In the arcade's Free kind the ground of Dustfall,
Obsidian, Cryosphere and Eclipse covers it.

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

`bin/play-check skies` holds every sky to the first two and the fifth: it
looks along the tile's edges for a seam, measures its light, and tells each
from the others.

## What it costs

A tile takes 50 to 115 ms to paint. A world does not wait for it: it begins
with a rough one a tenth as fine, and the whole one is painted beside the game,
in a worker (`src/js/paint_worker.js`), and is there within half a second. One
world's tile is kept, and a copy of it at the screen's own pixels, which is all
a frame draws.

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
- `src/js/paint_worker.js`: the worker that paints skies and planets.
- `src/js/world_visuals.js`: what goes over it: the near stars, the motes, Ion
  Reach's lightning, Cryosphere's glints.
- To try one: `build/dev.html?world=eclipse&screen=flight`.
