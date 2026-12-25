# Hulls: the parts that move

One of your six ships is one drawing, `src/sprites/3d/ship-<id>.svg`: a hull
and the parts that move on it. The game moves them with the flight: the hull is
a blade that shuts at turbo and opens in a fight, the shell on the inside of a
turn swings out, the engines' bells swing and their flames with them. This page
says what each part does and how its drawing says so, for whoever draws the
next hull. The guns that stand on it are told in [guns.md](guns.md). The
worlds' flagships are drawn the same way, and their parts move with their
attacks: [below](#the-flagships).

## What a player sees

| Ship | It is | At turbo | In a fight | In a turn | Braking | Besides |
|---|---|---|---|---|---|---|
| Scout | a dagger: two shells round a core with the cabin, the gun and the reactor | the shells close to one point, the fins fold in | the shells part on their struts, the fins spread | the inner shell swings out, its fin with it | the shells' tails are thrown out, the fins open | |
| Interceptor | two sickles beside a needle, a gun at the root of each | the sickles slide in under the engines, their points at the nose | they spread, their inner edges light up | the inner sickle swings out | both swing back, the fins open | |
| Courier | a winged spear, its shells a sheath over three boxes of cargo | the sheath shuts over the boxes, the wings draw in | it parts, the boxes lie open in the light | the inner half of the sheath opens, its wing with it | the tails and the wings are thrown out | |
| Miner | a pick: two blades over the open hold, the drill between them | the blades shut over the hold | they stand off it, lights along the hold | the inner blade swings out | both tails are thrown out | the drill turns, fast for a moment after a shot of yours broke ore; a lump of ore lies in the hold for each sixth of it that is full |
| Gunship | an axe with two heads on hafts, a gun at each side of its neck and the heavy one on the middle | the heads draw in and back | they slide out and forward | the inner head slides out | both turn back | |
| Cruiser | a greatsword: two edges along a lit spine, its guard, the bridge on its hilt | the edges shut over the spine, the arms of the guard fold forward along them | the edges part, the arms slide out | the inner edge and the inner arm swing out | the edges open at the guard, its arms stand out | a radar turns on the stern deck |

On all six the core lights up white in a fight, and on the scout, the courier
and the cruiser light leaps between the points of the shells; the bells swing in
a turn, so that the flame throws the tail round, and reach out under thrust; the
vents on the shells and over the engines light up at turbo; and the lamps flash,
twice in a row, red and green together, blue in between.

A fight is on while a gun of yours has fired within the last second and a half,
and off at turbo: there a hull is as narrow as it goes. A ship let run on with
no key brakes with its hull as well, part of the way, as far as it is fast.
Parts take a fifth to half a second to move, so a tap of a key is a twitch and
a long turn holds them open. In the arcade there is no hold, and the miner is
drawn full.

What you bought goes with the part it is bolted to: an armour plate on a shell
closes with it, a booster swings with its bell. A race's rivals fly the same
hulls and move the same parts, but for a fight.

It is only seen: how a ship flies, where it is hit and where its guns stand do
not change. With Effects off the parts move all the same; the lamps do not
flash.

## A blade: how the six are drawn

What the next ship keeps, so that it is one of them:

- One thing with an edge, told by its outline alone at 40 pixels: a dagger, a
  sickle, a spear, an axe.
- A core that stands still, dark, with a row of cells, the reactor and the
  cabin on it, and the guns' mounts. Two shells of plate beside it or over it,
  that move and never carry a gun.
- Only what cuts and what steers is orange: the edges, the points, the fins. The
  plate is grey, lit from the left, with seams, bolts and dark vents; what is
  power is blue.
- At turbo it is narrower than at rest by a twentieth and more, in a fight
  wider by 3% and more.
- It stays inside the ring of its shield, open too: 0.58 of its length and 3 m
  from its middle (`ship_halo`). An axe's horns are cut to that.
- The guns are drawn large and lie on top. A gun's drawing is 36, 41 or 57 m
  across by its size and covers the hull ahead of its mount by the length below,
  so what is to be seen stands ahead of that or beside it.

| Ship | It is drawn long | A gun covers ahead of its mount, in units of the canvas |
|---|---|---|
| Interceptor | 40 m | 117 |
| Scout | 46 m | 89 |
| Courier | 56 m | 73 |
| Miner | 72 m | 65 |
| Gunship | 86 m | 54, the heavy one 75 |
| Cruiser | 120 m | 39, the heavy ones 54 |

## The flagships

A world's flagship is `src/sprites/3d/flagship-<world>.svg`. Its parts begin
to move as an attack begins to wind up and stand all the way over as it comes,
so the hull says what is coming and how soon.

| Flagship | In its attacks | Standing exposed | In its second half |
|---|---|---|---|
| Haven, the Crescent | before a strafe the wings sweep back and the vent between the engines glows; before a ring the wings' edges light up | the flaps drop, a hatch over the reactor opens | two blades swing out from under the wings |
| Verdant, the Thorn Beetle | the legs of its shell shake as it throws spines, all six draw in before the thorns; its sacs swell with spores; before a brood its eyes burn and its jaws open | its wing cases open on the eggs | |
| Dustfall, the Sawtooth | five teeth saw to and fro through a charge; lids slide off its missile tubes | the teeth stand askew, the armour comes off hot motors | the teeth reach further out |
| Ion Reach, the Storm Wheel | the spokes turn with its beams and the rim's lamps flare; light runs round the rim before a jump | the plates between the spokes glow hot | its four pods leave the rim to shield it |
| Obsidian, the Iron Stair | two arms swing out, a rail gun on each, and the spine lights up as it tracks you; barrels come out of both sides for a broadside; a lens opens for a gravity well | the arms hang, the lens stands open | two more arms with a gun each |
| Cryosphere, the Frost Crystal | the four blades turn one way as it sheds shards; the icicles drop off them and grow again; before the nova all of it closes to one block of ice | the blades stand open, cracks run over the core | the shell stands off, light in its facets |
| Nova Forge, the Furnace | a burner on its rail turns with the flame and the armour rattles; a ramp slides off five embers; a lid opens on a missile; before the flare all plates stand off and it blows off steam | the furnace stands wide open | light in every gap |
| Eclipse, the Eye | the iris opens, the pupil and the lamp on the ring turn with the beam; shutters slide off a row of lanes; the horns close in before a jump; the dome parts on a singularity | the dome is wide open on a white core | the horns stand apart |

What is alive stirs between attacks as well: the beetle's feelers, the
crystal's blades, the eye's iris. A charge is flown as a turbo, with the
flames of one.

At each point its aimed shots leave from stands the gun that fires them:
[guns.md](guns.md#on-a-flagship).

Shot down, it stays whole through the chain of blasts across it: each throws
it a little and whitens it, its doors swing open, its engines are out. The
last blast breaks it in five and throws its guns off (`src/js/hull_break.js`).
What crushes it (the great worm's last bite, all the iron of Obsidian's plain)
breaks it at the blow.

All of it is only seen: when an attack comes, where its shots start and what
they hit is said by `boss_designs` in `src/js/bosses.js` alone.

## The file

- Canvas `viewBox="0 0 256 256"`, nose up. Units below are those of the
  canvas: a scout is drawn a fifth of a game unit to one of them, the cruiser
  half, so a part that moves by 2 units is seen on the large hulls only. Turn
  a small part by 10 degrees and more.
- The file as it stands is the ship at rest: shells a little open, vents and
  core dark. The depot and the shop's cards show it so. What is not to be seen
  at rest (the lit vents, the drill's other steps) has `display="none"`.
- A moving part is a top-level group of its own, named by its kind and a
  number: `wing-1` on the left, `wing-2` on the right. Before the group `hull`
  in the file it is drawn under the body, so its root is hidden as it turns;
  after it, over the body. What a part uncovers is drawn on the body: the cells
  and the struts between the shells. A thing that stands still over a shell or
  under one is a part as well, with no moves (a gun's mount, an axe's hafts):
  all that is no part is one picture, the body.
- The group carries the outline's stroke itself, as the groups `hull` and
  `lamps` do: nothing outside it is seen by it.

What a part does is in its attributes:

| Attribute | What it says | For instance |
|---|---|---|
| `data-hinge` | the point it turns about | `104 131` |
| `data-turbo`, `data-left`, `data-right`, `data-brake`, `data-thrust`, `data-fight` | how it stands in that state: degrees clockwise, then its shift right and down | `-34`, `11 -17 4` |
| `data-on` | the part it sits on and goes with: a fin on its shell. A flame's line, an armour line, a module or a side thruster in `anchors` takes it too | `wing-1` |
| `data-glow` | it does not move, it lights up with that state | `turbo`, `fight` |
| `data-spin` | it turns all the time, so many turns a minute | `24` |

States add up: at turbo in a right turn a shell stands at the sum of the two. A
turn's state is 1 at 2.4 radians a second, a slower turn opens a part less.

A flagship's drawing has these as well:

| Attribute | What it says | For instance |
|---|---|---|
| `data-<attack>` | how it stands as that attack comes, and while it runs: an attack of `boss_designs` by its name without the ending, `saw` for `saw_twice` too | `data-saw="0 0 -4"` |
| `data-open`, `data-half` | how it stands while the flagship is exposed, and in the second half of its fight | `data-half="-17"` |
| `data-breath` | how far it goes and comes back all the time, 24 times a minute | `data-breath="1.6"` |
| `data-<state>-beat` | how far it shakes either way in that state, six times a second | `data-saw-beat="0 8 0"` |
| `data-gone` | the state in which it is not there: a pod that has left, an icicle that dropped | `data-gone="pods"` |
| `data-wheel` | `1`: it turns about its hinge with the beams; between them it points at you, or goes on turning on a flagship that spins | `data-wheel="1"` |

| Group | What it is |
|---|---|
| `wing`, `fin`, `flap`, `cowl`, `panel`, `nozzle` | shells, plates and bells that turn or slide; the names differ only for the reader |
| `vent-1` | light: slits over the dark ones of the body, the cells of the core, an edge |
| `dish-1` | a radar |
| `ore-1` to `ore-6` | a lump for each sixth of the hold |
| `drill-1` to `drill-4` | the drill's flutes in four steps of a quarter of their pitch, one shown at a time |
| `tooth`, `lid`, `door`, `blade`, `ring`, `arm`, `jaw`, `head`, `pod`, `gun` | a flagship's: these too differ only for the reader |

## Where it lives

- `src/js/hull_pose.js`: how far your ship is in each state (`player_pose`),
  how fast it gets there (`hull_pose_rates`), the drill, the lamps' flashes.
- `src/js/sprites.js`: `sprite_part_names`, the groups that are parts;
  `sprite_part_moves` reads the attributes; `sprite_part_place` says where a
  part stands in a pose, `sprite_pose_draw` draws them all; `sprite_anchors`
  gives the nozzles and points where their parts have taken them;
  `sprite_hull_picture` is the whole hull as one picture, at rest, at turbo or
  open in a fight, for its trail, its wreck and the light of a blast on it.
- `src/js/boss_look.js`: how far a flagship is in each state of its fight
  (`boss_look_update`), and its guns.
- `src/js/ship_parts.js`: what you bought, on its part. `src/js/engine.js`:
  the flames. `src/js/hangar_preview.js`: the hangar's cards, which move their
  parts at BOOST and as they fire. `src/js/race.js`: `race_rivals_pose`, the
  rivals'.
- `bin/play-check hull-moves` flies all six and checks the above, `hull-fight`
  shoots with them, and `flagship-moves` fights all eight. To look:
  `build/dev.html?world=haven&ship=interceptor`.
