# World Explorer: where things stand

The rules that place the station, the world gates and the portals in every
world, campaign and arcade, and the things placed round them. Each rule has
its reason and the number `bin/map-check` enforces (marked *checked*). A map
that breaks one fails the check; the generator follows them, and a portal
pair that cannot is left out rather than squeezed in.

A world's map can be edited by hand: the dev page's map editor
(`build/dev.html?screen=map-editor&world=3`) moves, adds and deletes its
things and checks these rules as it goes (`src/js/dev/map_rules.js`, which
`bin/map-check` runs too); what it exports goes in `src/maps/`
([src/maps/README.md](../src/maps/README.md)), and the game flies it in place of
the generated map.

## What R and a ring reach

Every thing you act on has a range, taken from the code:

| Thing | Acts when | Range from its centre |
|---|---|---|
| Station | R docks (campaign) | 750 m (`station_reach`; hull 500 m) |
| World gate | R jumps | 155 m (`gate_reach`) |
| Portal | your hull touches its ring | 71 m (ring 46 m + the widest hull, 25 m) |
| Survey beacon | it scans a ship | 120 m |

- **Two ranges never touch: 150 m between them at least.** One key must
  have one meaning; a gate in the docking range left R guessing. So the
  station and a gate stand 1055 m apart at least, a gate and a portal 376 m,
  two portals 292 m. *Checked.*
- **R picks in a fixed order** where ranges would meet: the campaign docks if
  the station is in reach, else jumps through the first gate in reach (list
  order, not the nearest), else sets a course to the station (`interact`,
  `src/js/navigation.js`); in the arcade it only says when the depot opens. The rule above keeps
  that order from ever mattering.

## The station

- **At the map's centre in the campaign**, one per world. Every flight
  starts and ends there, so the rest is measured from it. **In the arcade,
  where its world's shape puts it** (`arcade_shapes`,
  `src/js/arcade_shapes.js`; in Free a world's task may set another): each
  arcade world has its own size and proportions, its station in the middle, at an end or
  on a rim, and its rock fields in a pattern of its own (strewn, a band, a ring,
  a belt, columns, outcrops). The rules below hold for every shape. *Checked.*
- **Its shelter (900 m) holds no portal, gate or fight.** The space round
  the berths is for docking traffic. *Checked* through the rules
  below.

## World gates

- **A gate faces the world it leads to, as the galaxy chart draws it**
  (`galaxy_bearing`, `src/js/charts.js`). The gate to Verdant is up and
  right in Haven because Verdant is up and right on the chart; you find a
  gate without looking. Within 10°. *Checked.*
- **60% of the way from the station to the map's edge** along that bearing.
  A gate is a journey, not a doorstep, and still well inside the map. At
  least a quarter of the map's smaller side from the station (Haven: 2.5 km)
  and 1 km from every edge. *Checked.*
- **One portal beside it at most** within 1 km: the one that serves it.
  Two rings by a gate read as clutter and hide which one goes where.
  *Checked.*
- **None in the arcade**: they lead nowhere there, and the arcade draws none;
  nor survey beacons, which only contracts use.
- Where: `world_gates` in `visual_base_generate_map`, `src/js/campaign.js`.

## Portals (jump pairs)

A pair crosses a big distance: fly into one end, leave by the other.

- **The ends are far apart: 2 km, or a quarter of the map's smaller side if
  that is more.** A jump costs a few seconds of tunnel; a shorter pair saves
  nothing and only crowds the map. *Checked.*
- **Every end 1.5 km from the station's centre** (1 km beyond its hull).
  Near enough to reach in seconds after undocking, far enough that a ship
  leaving its berth never flies into a ring. *Checked.*
- **Two portals of different pairs stand 1 km apart.** Neighbouring rings
  look like one place and swap your destination. *Checked.*
- **300 m inside the map's edge**, so the exit point (125 m in from the
  ring) is always in space. *Checked.*
- **Each end leads somewhere worth reaching:**
  - three crossings for every world: corner to corner (A: 10%, 12% to 90%,
    88%; B: the other diagonal) and edge to edge (C: 7% to 93% of the
    height);
  - in worlds 55 km wide or more, survey beacon 1 to beacon 3 (G) and a long
    diagonal (H);
  - the station's pairs: one end 1.5 km out toward a world gate, the other
    440 m beside that gate (D, E, F); a world with two gates gives F to the
    first beacon that fits; Haven has only D.
- **Placed in that order, and a pair that breaks a rule is left out.** The
  arcade has no gates, so no station's pairs: each of its worlds has crossings
  of its own shape instead (two, Nova Forge one on its Scroll lane; none in
  the Free worlds of Nova Forge and Ion Reach), set in `arcade_shapes`.
- Where: `configure_expedition_portals`, `src/js/expedition.js`.

## Race courses

A ring race's course (`race_course_make`, `src/js/race.js`): a start line and
7 to 10 rings in the campaign (5 to 12 in the Races mode, by its difficulty). A ring acts on a ship within its radius (85 to 120 m); the
start line on the five places along it (298 m from its middle).

- **The start line and every ring stand out of the station's shelter and
  150 m beyond every range above** (gate, portal, beacon), as two ranges
  never touch. *Checked.*
- **None in a gravity pull, and no leg crosses one.** A racer in a pull is
  dragged off the line, or into the core. *Checked.*
- **A ship's width (50 m) clear of every rock and drifting piece**, so a ring
  is never in a rock. *Checked*; while a race is on, a ring a rock drifts into
  moves off it.
- **No leg crosses a portal's ring or the station.** A portal on the line
  would jump a racer away. *Checked.*
- **Rings and the line 150 m clear of each other**, and the course turns at
  least 25° at every ring but the first and the last, so its line needs
  steering. *Checked.*
- 600 m from the combat zone.

## Round them

- **Survey beacons stand 1 km from every gate**; a beacon that would not
  takes its spot mirrored across the map's centre lines. A scan on a gate
  would read as one place. *Checked.*
- **The combat zone** (elite, boss and recover stages; campaign only) **1 km
  from every gate and portal and from the shelter's edge** (1.9 km from the
  station), its spot or the spot mirrored. A flagship waiting on a gate
  blocks it. *Checked.*
- **No gravity well pulls inside any range above** (its radius plus the
  range). A jump or a docking must never start in a pull. *Checked*;
  placed by `place_gravity_wells`, `src/js/gravity.js`.
- **Rocks and drifting debris leave a ship's width (50 m) round the station's
  hull, a gate's or a portal's ring and a beacon**; the rocks of a field that
  would not are left out. A solid in a ring stops the ship short of it.
  *Checked.*
- **Ion Reach's arc pylons and charge fields keep their reach out of the
  shelter and 150 m beyond every range above, out of every pull and storm,
  and no race ring lies in a pylon's;** two pylons' rings stand 400 m apart,
  so one charges at you at a time. A pylon strikes where you fly, never
  where you dock, jump or race to. *Checked*; placed by `pylons_generate`,
  `src/js/ion_pylons.js` (round the station, or along a Scroll lane from
  1.8 km past its start to 1.2 km before its end; none in arcade Free).
- **Ion Reach's web of pylons (arcade Free) is shaken by dice each run, and
  its board is kept empty: thirteen pylons in three rows, no two that stand
  beside each other nearer than 440 m or farther than 640 m, no rock within
  240 m of the board, and the ship set down 280 m or more from the first.** A chain can
  be tied from any pylon to those beside it, and nothing solid stands where the
  wire is flown. *Checked* over many webs; placed by `circuit_generate`,
  `src/js/arcade_circuit.js`.
- **Obsidian's magnetic spires keep their field out of the shelter and 150 m
  beyond every range above, out of every pull and storm; no race ring lies in
  a field and no race leg crosses one;** two fields stand 300 m apart, and
  every rock leaves a ship's width round a spire's solid body. A spire pulls
  and covers where you fly and fight, never where you dock, jump or race.
  *Checked*; placed by `spires_generate`, `src/js/obsidian_spires.js` (round
  the station 2.4 to 4.4 km out, or along a Scroll lane from 1.6 km past its start
  to 1.2 km before its end, 120 to 260 m either side of its middle; none in
  arcade Free).
- **Obsidian's plain (arcade Free) is a parade ground: the same every run, laid by
  rule, and nothing on it but what belongs there.** The keep in its middle, two rows
  of six stones 292 m either side of the way to its gate, then two rings of 20 and
  32 stones round it with four gates each, then one spiral of some 40, each stone
  152 to 183 m from the next and 205 m high, so that one that falls always reaches
  the next. You begin 1.5 km before the gate. Laid by `ball_generate`,
  `ball_ring_rise` and `ball_row_rise`, `src/js/arcade_ball.js`.
- **Cryosphere's lake (arcade Free) is one clock face, 780 m from its middle to its
  rim, in the middle of the map, with no rock on it and the station in the corner,
  2.3 km from its middle.** Its twelve hours stand 640 m out, always in the same places. The
  columns of ice of its third stage are laid by dice each run: 210 to 740 m from the
  middle, 144 m or more from one to the next (their middles; a column is 88 m wide),
  so that a ship goes between any two, and none closer than 200 m to you as it
  rises. *Checked* over many lakes; laid by `frost_columns_grow`,
  `src/js/arcade_frost.js`.
- **Eclipse's floor (arcade Free) has the Black Crown in its middle, 29 standing stones
  round it, and nothing else on it; the station is in the north-west corner.** Ten stones
  stand 640 m from the middle, five at 352 m, fourteen further out, the same ones every
  visit, so that wherever a lamp's light falls on you a shadow is close. The three lamps
  stand in the same places too, and the 114 who sleep under them in five blocks, 48 m from
  one to the next: close enough that one burning lights the next. A Night stands 800 m out,
  a piece of the sun in the eclipse 430 to 790 m, neither in a stone. Laid by
  `sun_stones_lay` and `sun_lamps_begin`, `src/js/arcade_sun.js`, `arcade_sun_lamps.js`.
- **Verdant's hives and blossoms (arcade Free) are laid by dice each run on a
  board kept empty: none within 300 m of the map's edge or the station or within
  160 m of a rock; no hive within 450 m of another, 140 m of a blossom or 260 m
  of where you are set down.** A swarm comes at you over its hive with nothing
  else in the way, a fire at one hive is not at the next, and you never begin on
  top of one. *Checked* over many boards; laid by `swarm_hives_lay` and
  `swarm_generate`, `src/js/arcade_swarm.js`, which clears the rocks too.
- **Haven's rails (arcade Free) are laid by dice each run, and their board is
  kept empty: no rail within 200 m of the map's edge or the station or within
  120 m of a rock, you set down 150 m or more from them, no bend tighter than
  110 m, the two switches 270 m apart or more, and every train shorter than
  the ring it runs on.** Nothing stands in a train's way but what you left
  there, and you never begin on its rails. *Checked* over many sets of rails;
  laid by `train_lay`, `src/js/arcade_train.js`, the rocks cleared by
  `train_generate`.
- **Nova Forge's way out (arcade Free) is laid by dice each run, and keeps
  itself clear: no rock within 50 m of a door's opening or a relay, or within
  40 m of a crew; no crew in the slag, by a door or within 120 m of the map's
  edge; the bulkheads' openings on the map, 330 m aside of the one before at
  the most.** What you must fly through, touch or light is never shut by a
  rock the dice threw. *Checked* over many ways; placed by `escape_generate`,
  `src/js/arcade_escape.js`.
- **Dustfall's desert (arcade Free) is laid by dice each run and kept empty: five
  mesas on it and no other rock; the worm at its largest passes between any two
  of them; the first column has its place within sight of where you are set down;
  the harvester comes in 60 m or more clear of every mesa.** You draw your line
  where you like, and nothing you must lead the worm to stands against stone.
  *Checked* over many deserts; laid by `worm_generate`, `worm_column_new` and
  `worm_harvester_new`, `src/js/arcade_worm.js`. A later column comes in 380 m or
  more from the others and 110 m clear of the mesas on its first 600 m.
- Storm and flare zones keep 200 m beyond their edge from a gate
  (`src/js/environment.js`).
