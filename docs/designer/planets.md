# Planets: each world's own

In each world's sky hangs its planet, and far from it an outer moon. The game
paints them itself, out of the same noise as the skies ([skies.md](skies.md)),
with no picture file: a painter per world, some forty lines of code each. This
page says what each planet is, what a painter must keep to, and what it costs,
for whoever paints the next one.

## What a player sees

| World | Its planet |
|---|---|
| Haven | an ocean: islands in their shoals, clouds in streets along the winds, one great cyclone; at night the lamps of its harbours |
| Verdant | an emerald gas giant: bands that fray into each other, storms in them, a ring of many thin ones that throws its shadow on the ball |
| Dustfall | a cratered moon: bright highlands, dark plains the sand has filled, a few new craters that threw their dust out in rays |
| Ion Reach | thunderheads piled up in bands, great storms winding in them, lightning in its night |
| Obsidian | works as large as a world: black plates, trenches between them, furnaces, the lamps of its shifts in rows |
| Cryosphere | a moon of ice broken into floes: cracks that run half round it, the aurora over its pole |
| Nova Forge | black crust over the fire: seams that glow, lakes skinned over and cracked |
| Eclipse | black before its sun: the crown's streamers round its edge, a thin ring |

The outer moon is a ball of its world's rock, cratered all over, no two alike.

The interface shows the same planets: large in the menu, the one of the world
you would go on in, and small on the arcade's route and depot, the star chart,
the saved games and the arcade's end.

## What a painter keeps to

- **The light comes from the upper left,** as on every hull. A painter gives the
  ground its colour, its height, its gloss and a light of its own; the shading,
  the slopes, the air and the night are the same code for all eight.
- **It stays behind.** Ships and shots fly before it, so in the world it stands
  behind a veil: 28% of its light is taken off, and light past 160 of 255 counts
  by half before that. The menu takes the veil off again, and the small pictures
  have none.
- **Its edge is air, not a line.** A dark outline belongs to what a ship can
  meet ([principles.md](../principles.md)).
- **No pole is seen pinched.** A world of rock has its map laid on from the
  middle (`planet_spread`); a gas giant turns on an axis that leans, and its
  bands follow it (`planet_globe`).
- **Nothing is thinner than a pixel.** A line that is breaks into beads in the
  rough picture and the small ones: a painter asks for a pixel's width
  (`out.step`) and draws no crack narrower; a ring is measured at four places of
  each pixel.
- **It is no other world's,** by its colour and by its forms, small as well.

`bin/play-check planets` holds every planet and moon to the second and the last
of these. It also looks that each is a solid ball, that none of it is cut off by
its picture's edge, and that the menu shows each world's own.

## What it costs

The fine picture of a planet, 600 to 1120 pixels across the ball, takes 250 to
450 ms to paint. A world does not wait for it: it begins with a rough one, and a
fair one and the fine one are painted beside the game, in the worker that paints
the skies ([skies.md](skies.md)), within a second; the moon after them. One
world's two are kept. A small one takes 10 to 50 ms, and is painted while the
menu is open, or when a screen first asks for it.

What the screen shows is kept as well, scaled to its own pixels, in squares made
as they come into view (`planet_draw`): a frame only copies them. Scaled anew in
each frame, a planet that fills a sharp screen would cost a canvas drawn without
a graphics card 15 to 25 ms.

## Where

- `src/js/planet_painters.js`: the eight painters, the moons', and what they
  share: storms, craters, cracks.
- `src/js/planet_paint.js`: the light, the veil, the air, the rings; which
  pictures are kept, and how they get finer.
- `src/js/physics.js` (`render_celestial_body`) draws them in the world,
  `src/js/menu.js` (`menu_planets_draw`) in the menu.
- To try one: `build/dev.html?world=nova-forge&screen=flight`; it hangs by the
  station.
