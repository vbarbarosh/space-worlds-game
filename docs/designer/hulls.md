# Hulls: the parts that move

One of your six ships is one drawing, `src/sprites/3d/ship-<id>.svg`: a hull
and the parts that move on it. The game moves them with the flight: wings
sweep back at turbo, an aileron opens on the inside of a turn, air brakes open
as the ship slows, the engines' bells swing and their flames with them. This
page says what each part does and how its drawing says so, for whoever draws
the next hull. The guns that stand on it are told in [guns.md](guns.md). The
worlds' flagships are drawn the same way, and their parts move with their
attacks: [below](#the-flagships).

## What a player sees

| Ship | At turbo | In a turn | Braking | Besides |
|---|---|---|---|---|
| Scout | the wings sweep back 18 degrees, the tail fins tuck in | the aileron on the inside opens, the fins are rudders | both ailerons and both fins open, the wings come forward | |
| Interceptor | the outer wings sweep back 24 degrees, the fins tuck in | as the scout | as the scout | |
| Courier | the pods' caps slide ahead, off the glowing intakes under them; the winglets go in | the winglet on the inside comes out | both winglets come out | |
| Miner | | | | the drill turns, fast for a moment after a shot of yours broke ore; a lump of ore lies in the open hold for each sixth of it that is full |
| Gunship | | the flap on the inside opens, the armour panel there slides half off its bay | both flaps open, both panels slide off | |
| Cruiser | the wing blocks draw in, the stern planes tuck in | the block and its flap on the inside go out, the stern planes are rudders | both blocks go out, both flaps open | a radar turns on the stern deck |

On all six the bells swing in a turn, so that the flame throws the tail round,
and reach out under thrust; the vents over the engines light up at turbo; and
the lamps flash, twice in a row, red and green together, blue in between.

A ship let run on with no key opens its air brakes as well, part of the way,
as far as it is fast. Parts take a fifth to half a second to move, so a tap of
a key is a twitch and a long turn holds them open. In the arcade there is no
hold, and the miner is drawn full.

What you bought goes with the part it is bolted to: an armour plate on a wing
sweeps back with it, a booster swings with its bell. A race's rivals fly the
same hulls and move the same parts.

It is only seen: how a ship flies, where it is hit and where its guns stand do
not change. With Effects off the parts move all the same; the lamps do not
flash.

## Four looks of the Scout, for now

Three other ways a hull could be built, drawn on the Scout to be flown and
compared: 9 steps them in flight or at a pause, and Settings has a button for
each (`src/js/ship_looks.js`). The one that is settled on becomes the way the
whole fleet is drawn, and the others go.

| Look | Its idea | At turbo | In a turn | Braking | In a fight |
|---|---|---|---|---|---|
| Classic | the Scout as it was | the wings sweep back | an aileron opens | the ailerons and fins open | |
| Falcon | a bird of prey: wings of long feathers, each a part of its own | the wings fold along the body, the tail closes: a dart | the inner wing folds half, the tail is a rudder | the feathers fan out, the tail opens | its eyes light up, the wings come forward |
| Blade | two shells round a core with the cabin, the gun and the reactor | they close to a dagger, the fins fold in | the inner shell swings out | their tails are thrown out | they part on their struts, the core lights up |
| Chariot | two engines ahead on a yoke with the gun, the cabin in tow | the engines run ahead, the light between them flares | the inner engine falls back, the cabin swings out | the engines toe out, their brakes stand up | their cylinders glow |

A look is a drawing, `src/sprites/3d/ship-scout-<look>.svg`, with every mark the
Scout's has. The Falcon's and the Blade's gun stands 4 and 2 m further aft, so
that it does not cover the head and the cabin. A race's rivals keep the Classic.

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
- The file as it stands is the ship at rest: wings out, brakes shut, vents
  dark. The depot and the shop's cards show it so. What is not to be seen at
  rest (the lit vents, the drill's other steps) has `display="none"`.
- A moving part is a top-level group of its own, named by its kind and a
  number: `wing-1` on the left, `wing-2` on the right. Before the group `hull`
  in the file it is drawn under the body, so its root is hidden as it turns;
  after it, over the body. What a part uncovers is drawn on the body or on the
  wing: a dark slot under an aileron, a bay under a panel.
- The group carries the outline's stroke itself, as the groups `hull` and
  `lamps` do: nothing outside it is seen by it.

What a part does is in its attributes:

| Attribute | What it says | For instance |
|---|---|---|
| `data-hinge` | the point it turns about | `112 132` |
| `data-turbo`, `data-left`, `data-right`, `data-brake`, `data-thrust`, `data-fight` | how it stands in that state: degrees clockwise, then its shift right and down | `-18`, `0 -6 7` |
| `data-on` | the part it sits on and goes with: an aileron on its wing. A flame's line, an armour line, a module or a side thruster in `anchors` takes it too | `wing-1` |
| `data-glow` | it does not move, it lights up with that state | `turbo` |
| `data-spin` | it turns all the time, so many turns a minute | `24` |

States add up: at turbo in a right turn a wing stands at the sum of the two. A
turn's state is 1 at 2.4 radians a second, a slower turn opens a part less. A
fight is on while a gun of yours has fired within the last second and a half,
and off at turbo: there a hull is as narrow as it goes.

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
| `wing`, `fin`, `flap`, `cowl`, `panel`, `nozzle` | plates and bells that turn or slide; the names differ only for the reader |
| `vent-1` | slits with light in them, over the dark ones of the body |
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
  `sprite_hull_raster` is the whole hull as one picture, at rest or swept, for
  its trail, its wreck and the light of a blast on it.
- `src/js/boss_look.js`: how far a flagship is in each state of its fight
  (`boss_look_update`), and its guns.
- `src/js/ship_parts.js`: what you bought, on its part. `src/js/engine.js`:
  the flames. `src/js/hangar_preview.js`: the hangar's cards, which move their
  parts at BOOST. `src/js/race.js`: `race_rivals_pose`, the rivals'.
- `bin/play-check hull-moves` flies all six and checks the above, and
  `bin/play-check flagship-moves` fights all eight. To look:
  `build/dev.html?world=haven&ship=interceptor`.
