# World Explorer: objects in space

Every kind of thing a world holds, and why it is there. Every object should
have a purpose for the player: something to do with it, or something it does
to you. The ones the code gives no purpose yet are listed at the end.

"Solid" follows [principles.md](principles.md): a solid thing stops shots and
ships. "Modes" is arcade, campaign or both.

## The world's frame

### Station (the main base)

- The central point of the world, one per world: you dock there, repair, buy,
  sell at the exchange, take and collect contracts. Most movement in a world
  starts and ends there.
- In the campaign the space round it is a shelter (see
  [principles.md](principles.md)); docking repairs and saves. In the arcade it
  is the depot, which opens between two worlds and never within one.
- Not solid: ships fly over its drawing. Cannot be damaged.
- Both modes, every world. Where: `station`, `station_size`,
  `station_shelter` in `src/js/worlds.js`; `dock_station` in
  `src/js/station.js`; `src/js/docking.js`.

### World gates

- Gates to another world: R beside one jumps there once your ship meets the
  destination's needs (weapons, defence, radiation; `allowed_world`). Each
  world has two or three (`world.links`). A gate faces the world it leads to,
  as the galaxy chart draws it, well away from the station
  ([placement.md](placement.md)).
- Not solid, cannot be damaged.
- Campaign only: the arcade moves on to the next world from the depot, so it
  draws no gates.
- Where: `world_gates` in `visual_base_generate_map`, `src/js/campaign.js`;
  `interact` in `src/js/navigation.js`; the jump in `src/js/teleport.js`.

### Portals (local gates)

- Cross big distances fast: a pair of gates, A1 and A2, in one world; fly into
  one and you leave the other. Both ends stand far apart, never by the
  station, and a pair that cannot keep the rules of
  [placement.md](placement.md) is left out; the arcade's small maps keep six
  portals. The guide's route uses them, and raiders take them too.
- Not solid, cannot be damaged.
- Both modes. Where: `configure_expedition_portals` in `src/js/expedition.js`;
  `update_player_navigation` in `src/js/map.js`; `enemy_waypoint`.

### Beacons

- Three per world: the places of scan stages (the survey robot scans beside
  one), survey contracts, and the defend relay.
- Not solid, cannot be damaged.
- Campaign only; the arcade draws none.
- Where: `beacons` in `src/js/campaign.js`; `operation_point` in
  `src/js/operations.js`; `src/js/survey.js`.

### Race rings and the start line

- A ring race's course: a start line with a place for each racer and three
  lights, and numbered gold rings to fly through in order, the next one lit,
  the passed ones faded, the last chequered (the finish).
- Background: ships and shots pass through them. Campaign, while a race
  contract waits in the world, and the Races mode. Where: `src/js/race.js`;
  [placement.md](placement.md#race-courses).

### Combat zone

- The point where elite, boss and recover stages happen; the flagship of a
  boss stage waits there.
- Not drawn unless a contract uses it. Campaign.
- Where: `combat_zone` in `src/js/campaign.js`; `src/js/navigation.js`.

## Rock and debris

### Ore rocks (asteroids in mining fields)

- What ore is mined from. Twelve fields of nine rocks per world; every third
  field is rich and holds the world's resource. Your guns mine them: in the
  campaign your shots, missiles and the pulse cut units out of a rock's
  reserve, straight into your hold; in the arcade they break it for salvage.
- Solid. One bar, shown once a rock is below full: what is left of it (in
  the campaign the share of its reserve; see
  [principles.md](principles.md)).
- Broken, a rock flies apart in three or four pieces of its own drawing, which
  tumble away and fade in under two seconds (Effects on; eight pieces in
  flight at most, so in a chain the first rocks' pieces fly and the rest
  break without). The pieces are not solid, and they are drawn with the
  rocks, under every hull, shot and pickup. Where: `rock_break` in
  `src/js/hull_break.js`.
- Both modes, every world. Where: `base_generate_map` in `src/js/map.js`;
  `src/js/deposits.js` (the reserve and its cutting), `src/js/mining.js`;
  `resolve_solid_ore` in `src/js/flight.js`.

### Cliffs (arcade Dustfall, Scroll)

- Six rock faces along Dustfall's Scroll lane, each leaning over a strip of
  ground it would fall on (its fall zone, drawn faint, warmer with raiders under
  it). Shoot the crack in its foot: broken, it rumbles and falls, crushing what is
  in the zone (raiders, and you) and leaving its rubble there as rocks; where it
  stood is open. The guns turn to a crack with raiders under it.
- Solid; your shots damage it, a bar once hit; raiders' shots stop on it.
  Scroll, Dustfall only. Where: `src/js/arcade_cliffs.js`; numbers in
  [balance.md](balance.md#dustfalls-cliffs).

### The worm and its desert (arcade Dustfall, Free)

- **The worm:** it follows your line, dives where that ends in silence and comes
  up there, and lunges at you now and then. A ring longer for every three it
  swallows. Out of the sand its body is a wall; under it, a ridge.
- **Your line:** gold, where your engine burned. The worm takes what is on it.
- **Crawlers:** one bite each, in a column behind one that has a gun.
- **Tankers:** their fuel burns in the worm for 4.5 s, and it breathes fire.
- **Haulers:** count as four. Three bites, or one from below.
- **Runners:** raiders in plates, on your line right behind you. They only ram.
- **Harpooners:** trucks with a line each. Two lines hold the worm. Your guns take
  them.
- **The harvester:** a refinery on four tracks with two guns. Each track takes
  its bites; with none it stands, and goes down whole.
- **Mesas:** stone. By one the worm does not hear you.
- None of what drives on the sand is solid: you fly over it. Arcade Free, Dustfall
  only. Where: `src/js/arcade_worm.js`, drawn by `src/js/arcade_worm_draw.js`;
  numbers in [balance.md](balance.md#dustfalls-worm).

### The wrecking ball and its plain (arcade Obsidian, Free)

- **The ball:** iron scrap, 108 m across, on a tether of 190 m to your ship. It
  breaks what it meets when it is fast enough: it glows orange then, and is dark
  when it is not. No shot goes through it. It passes over you.
- **Guards:** men with a shield before them, in blocks of 7 to 15 that march in
  step. The front rank fires. A block left alone comes on and shoves you off.
  None of your guns marks one; the ball, a man sent flying, a cart's blast and
  your push wave do.
- **Powder carts:** in the middle of some blocks. One goes up as the ball or a man
  meets it, and throws all within 195 m.
- **Riders:** wedges of ten that run through where you are and come round again.
- **Standing stones:** 205 m high. One falls to the side it is struck to, on all
  that is there, and takes the next stone with it. The rings' have an eye that
  shoots. Standing, they stop ships and shots, yours and theirs.
- **The keep:** the tower in the middle, 205 m in radius. Everything comes out of
  its gate. The Iron Stair goes back up on it, and there the ball breaks it, a step
  at a time.
- **The executioner:** a guard as large as a house, with a ball of his own, two of
  them once he has lost a third of his plates.
- None of the men is solid: you fly over them. Arcade Free, Obsidian only. Where:
  `src/js/arcade_ball.js`, drawn by `src/js/arcade_ball_draw.js`; numbers in
  [balance.md](balance.md#obsidians-wrecking-ball).

### The stopped clock and its lake (arcade Cryosphere, Free)

- **Frost Sentinels:** ice in the shape of a star with a bow, in figures of 8 to 30
  round a heart: rings, stars, ranks, spirals. One icicle breaks one, and so does
  your turbo. No gun of yours marks one, and a shot stops on him.
- **Icicles:** they fly at the place where you stopped. In your turbo and as time
  stands they hang in the air. The push wave throws them back.
- **Lines:** where each will shoot. Gold ends in one of their own, pink in nobody.
- **Ice stars:** burst into 16 splinters to all sides when anything meets them.
- **The hours:** twelve stones of ice, I to XII, 640 m from the middle. Each takes
  two or three icicles, or as many passes of your turbo; its stump stays.
- **The hand:** 585 m long. It sweeps along whom it meets, but not in turbo.
- **Your reflections:** one, five, then eleven, under the ice and as fast as you.
  They break the columns they fly into, and form again. They shoot at you too.
- **Columns of ice:** only a reflection breaks one.
- **The Frost Crystal:** in the middle of the clock, with six arms round its heart.
- The hours, the columns and the Crystal are solid, for ships and for shots; a
  Sentinel or an ice star breaks as you fly into it. Arcade Free, Cryosphere only.
  Where: `src/js/arcade_frost.js`, drawn by `src/js/arcade_frost_draw.js`; numbers
  in [balance.md](balance.md#cryospheres-stopped-clock).

### The stolen sun and its dark (arcade Eclipse, Free)

- **Your light:** 105 m to 480 m with the pieces of the sun you have; Space lets it
  flare to twice as far. Stones, Nights and shrouds throw shadows in it.
- **Pieces of the sun:** six. Three hang in lamps, one lies under the great shroud, two
  are in the Nights. The Eclipse Eye tears all of them out of you.
- **Shades:** the dark with two eyes. They keep to the rim of your light and behind
  stones, and leap from there, their eyes flaring up half a second before. In the light
  they burn, and one that burns lights up those within 128 m.
- **Search lamps:** one, two and three lights, 660 m long. In it you are seen and
  fired at; behind a stone it loses you. Touched, a lamp goes out.
- **Shrouds:** ships that carry the dark over their crowd, 150 m round them, the great
  one 215 m. No light goes in from outside. Your guns shoot them down.
- **The great glass:** over the Black Crown. Your light goes in, and a ray comes out on
  the far side.
- **Nights:** five domes of dark 800 m out, that let shades out. Only the ray burns them.
- **The Eclipse Eye:** its gaze, 1 150 m long, puts your light out. What burns beside it
  burns it.
- **Standing stones:** 29, always in the same places: where you hide from a lamp, and
  the shades from you.
- The stones and the Nights are solid, for ships and for shots, the shrouds and the Eye as
  any raider; a shade, a lamp and the glass are not. Arcade Free, Eclipse only. Where:
  `src/js/arcade_sun.js`, `arcade_sun_light.js` (what is lit), `arcade_sun_lamps.js`,
  `arcade_sun_eye.js`, drawn by `src/js/arcade_sun_draw.js`; numbers in
  [balance.md](balance.md#eclipses-stolen-sun).

### The great train (arcade Haven, Free)

- **Rails:** bars of light on the ground, by the line: an oval, an eight, two
  rings with a switch from each to the other, an oval. Fly over them as you
  like, but not before a train.
- **The gate:** a train comes in by it, and leaves by it after its laps.
- **The engine:** no gun, blast or pulse hurts it. It goes up with the last of
  its wagons, or head on with another train.
- **Wagons:** each has a hull by your kit. Break one, and all behind it comes
  loose. Cargo throws out salvage; a tanker takes the wagon either side with
  it; a gun wagon fires three shots at a time within 720 m; a dome wagon stops
  your shots from outside its 200 m; a fighter wagon sends out raiders. Those
  next to the engine are plated. An EMP has domes and guns out for 7 s.
- **Loose wagons:** they stand on the rails until a train runs into them and
  loses as many. Nothing of yours harms them; the push wave rolls them along.
- **Tugs:** yellow and unarmed. Each takes hold of a loose wagon and jumps away
  with it a few seconds later.
- **Switches:** fly through one, and the next train over it changes to the
  other ring. It stays thrown for 12 s, or until you throw the other.
- A running train is solid: it hurts you and throws you off its rails. Loose
  wagons are not: ships and shots pass over them. Arcade Free, Haven only.
  Where: `src/js/arcade_train.js`, its rails `src/js/arcade_train_rails.js`,
  drawn by `src/js/arcade_train_draw.js`; numbers in
  [balance.md](balance.md#havens-great-train).

### The living swarm (arcade Verdant, Free)

- **Thornlings:** a hundred and more fly as one body. No gun hits them. The
  flame of your turbo lights them, the pulse close by does, and a blast; lit,
  each bursts and lights all within 40 m. They sting when they touch you, not
  while your turbo burns.
- **The glow:** those a spark would take together are gold, with their number
  in the middle.
- **Hives:** each breeds five swarms, one after another, and withers with the
  last. Only thornlings that burst over it burn it; its ring shows what is left
  and, in gold, what a fire would take now. Burnt, it goes up and lights all
  round it. A hive throws a fan of thorns at whoever is within 620 m.
- **Blossoms:** a ripe one is a bomb of pollen: lit, it lights every thornling
  within 210 m. It grows again in 16 s. A swarm you keep away from eats them.
- **Mist wardens:** raiders in the middle of a swarm; nothing burns within 165 m
  of one. Your guns take them.
- **The great moth:** two hundred thornlings as one figure, out of the last
  hive's ashes. Wet at first, it does not burn until it has darted at you twice.
  Folded, all of it hangs together; open, only a part.
- None of it is solid but the wardens: you fly over hives and blossoms. Arcade
  Free, Verdant only. Where: `src/js/arcade_swarm.js`, how they fly
  `src/js/arcade_swarm_flight.js`, drawn by `src/js/arcade_swarm_draw.js`;
  numbers in [balance.md](balance.md#verdants-swarm).

### The way out of the star (arcade Nova Forge, Free)

- **The star's fire:** a front across the whole map, from the west, that never
  stops. It ends whatever it reaches; it makes a run of the world.
- **Doors:** four walls with one opening each. A pulse lights a door's relays,
  the door unlocks, you go through, and it shuts and holds the fire a while.
- **Relays:** the lamps of a door, to light with the pulse, which charges by
  itself beside one.
- **Crews:** fifteen pods adrift. Fly at one to take it aboard: turbo, pulse,
  salvage, score and, the most, seconds off the next door's lock.
- **Slag rivers:** two bands of molten slag across the way, each with two
  fords.
- **Slag rocks:** big ones, and nothing breaks them: the shadow each throws
  hides a ship from the star's flashes.
- **Bulkheads:** five walls behind the last gate, open in one place each, to
  thread at full turbo.
- Arcade Free, Nova Forge only. Where: `src/js/arcade_escape.js`, drawn by
  `src/js/arcade_escape_draw.js`; numbers in
  [balance.md](balance.md#nova-forges-star).

### The web of pylons (arcade Ion Reach, Free)

- **Pylons:** thirteen coils in three rows, each 540 m from those beside it.
  Fly through one to take its live wire, or to tie the wire you have. Those of
  a loop that struck rest 5 s, dim, with a ring that fills as they wake.
- **The live wire:** from the last pylon tied to your ship. What it crosses
  stands still 0.9 s, and shots that meet it burn. It grows red as it is
  stretched, and snaps past 1 150 m.
- **Links:** the wire between two tied pylons. They hold and burn as the wire
  does, until the loop closes, a cutter dashes through one or the Storm Wheel
  rolls over it.
- **Gold pylons:** one the storm has just struck, gold for 11 s: a loop with
  it strikes 380 m outside itself too.
- **Storm shields:** pink, on every raider but the cutters. Lightning alone
  goes through them; a gun's shot pushes what wears one.
- Not solid: ships, shots and raiders pass through pylons and wires. Arcade
  Free, Ion Reach only. Where: `src/js/arcade_circuit.js`, drawn by
  `src/js/arcade_circuit_draw.js`; numbers in
  [balance.md](balance.md#ion-reachs-web-of-pylons).

### Drifting asteroids and wrecks

- Moving obstacles: they raise the difficulty a little and add noise, so
  flying is more interesting. A hit costs hull; your shots break them, and
  the turret shoots one drifting at you when no raider is near. A broken one
  leaves a little salvage (2).
- Solid for you, not for raiders or their shots. Damageable, no bar.
- Shot apart, one flies apart in pieces of its own drawing, as an ore rock
  does.
- Both modes, every world; 64 placed per world round the station, gates,
  beacons and fields. Where: `generate_drifting_debris`,
  `drifting_debris_hit` in `src/js/expedition.js`.

### Caches

- Salvage lying in space: 22 per world, each five artifacts and a repair kit,
  energy cell or repair. Taken ones stay taken in the campaign (saved per
  world).
- Pickups, not solid. Both modes. Where: `base_generate_map` in
  `src/js/map.js`; `store_world` in `src/js/campaign.js`.

### Pickups

- What raiders and rocks drop: artifacts (salvage), repairs (+18 hull),
  energy (+25 pulse), supplies (repair kit, EMP, stasis), and in the campaign
  cargo. The magnet module pulls them in.
- Both modes. Where: `drop_pickup`, `collect_pickup` in `src/js/upgrades.js`;
  `cargo_spill` in `src/js/resources.js`.

## Forces

### Black holes

- A danger to steer round, and a tool: they pull ships in, and the core kills
  a ship at once, shields or not. The lure mission uses one to destroy the
  Leviathan. Four per world, six from Ion Reach, eight from Nova Forge, but
  none in Haven: its small map leaves no place clear of the station and the
  gates (`gravity.js` drops a hole it cannot place). Eclipse pulls at 210%.
- The arcade's Eclipse has one hole beside its Scroll lane, and there it bends
  every shot's way, slings a ship that passes close past its cruising speed,
  and pulls in raiders that close on you past it (the rest steer out of its
  pull); one its core takes counts as your kill (`src/js/arcade_gravity.js`).
- Not solid; not damageable. Both modes. Where: `base_generate_map` and
  `fatal_gravity` in `src/js/map.js`; `src/js/gravity.js`; `src/js/lure.js`.

### Storm and flare zones

- Ion Reach storms: inside an active one, pulse charges +14 a second and the
  shield loses 12 a second. Nova Forge solar flares: heat +15 a second and a hit
  of 10 every second. Both warn before they turn on; up to four per world.
- Not solid. Both modes in those two worlds, but not in the arcade's Free
  kind: there Nova Forge's star itself flares, and Ion Reach's storm strikes
  its pylons. Where: `generate_environment`,
  `zone_state` in `src/js/environment.js`; `src/js/flight.js`.

### Arc pylons and charge fields (Ion Reach)

- The world's own trick, to learn to stay clear of and to dare. An arc pylon
  is a knot of charge with its reach drawn round it (230 m): a ship inside
  sets it charging, a gold ring closing in and a dashed line to the ship for
  1.1 s, then the bolt strikes what is still inside for 18, the shield first
  (play log cause `lightning`); a ship that got clear sees it strike the empty
  rim. It rests 2.4 s, then charges again. A charge field (violet, 170 m)
  fills the pulse 12 a second while you are in it. Two pylons of three have a
  field beside them, most of it inside the pylon's ring; a few lie alone.
- Not solid; not damageable; drawn as light. Raiders are neither struck nor
  charged. The campaign and the arcade's Scroll lanes, Ion Reach only (8 pylons
  round the campaign's station, 6 along the lane), none in the Races mode, and
  none in the arcade's Free kind, whose pylons are another thing (above).
  Where: `src/js/ion_pylons.js`; numbers in
  [balance.md](balance.md#ion-reachs-arc-pylons-and-charge-fields).

### Magnetic spires (Obsidian)

- The world's own trick: cover that both sides use. A spire is a needle of
  dark glass (40 m) with its field drawn round it (280 m), lines of force
  running in. Inside the field it draws ships in (30 m/s at its foot, nothing
  at the rim; yours unless you hold B, raiders too, a flagship aside) and
  bends every shot toward itself, yours and the raiders': one passing within
  about 70 m curves into the spire and stops there, one passing 100 to 160 m
  off is turned aside 50 to 100°. So a spire between you and a raider's guns
  covers you, and a raider behind one is covered from yours. A flagship's and
  a marksman's shots keep to the line their tell showed, and still stop on it.
- Solid: ships crash into it as into a rock (above 110 m/s it costs hull, up
  to 24, play log cause `rock`), raiders steer round it, drifting debris
  glances off it. Not damageable, no bar. The campaign (7 round the station) and
  the arcade's Scroll lane (8 along it), Obsidian only; none in the arcade's Free
  kind, whose plain holds other things (above), none in the Races mode. Where:
  `src/js/obsidian_spires.js`; numbers in
  [balance.md](balance.md#obsidians-magnetic-spires).

### Currents and planetary pull

- Verdant's currents carry ships, raiders and pickups; Obsidian's planet pulls
  ships within 2.1 km, less for hulls with more traction (not in the arcade's Free
  kind, where it is far off).
- Where: `world_flow` in `src/js/environment.js`; `src/js/flight.js`.

### Radiation

- A field over the whole of Ion Reach, Obsidian, Nova Forge and Eclipse that
  wears down the ship's radiation shield and then the hull, unless the lining
  is good enough. Arcade radiation is 35% of the campaign's.
- Where: `expedition.radiation` in the world files; `src/js/expedition.js`.

## Ships

### Raiders

- The world's faction: they attack you and the freighters you escort.
  Five types (chaser, tank, shooter, splitter, lancer) plus a splitter's
  shards; numbers in [balance.md](balance.md).
- In the arcade some are marksmen: they aim where you will be, and a dashed
  red line from them shows that aim for the half second before they fire.
- In the arcade five more kinds have a job each (an interceptor bursting
  faster than you cruise, a bulwark with a front shield, a carrier launching
  drones, a sniper with a charging red line, a mine-layer sealing a lane),
  and a squadron hunts as a pack: a cut-off, flanks, the rest from behind,
  and a ring round a ship that holds still. Where: `src/js/arcade_raiders.js`,
  `src/js/arcade_pack.js`.
- Solid, damageable, a bar once hit, a shield ring. Both modes.
- Where: `src/js/combat.js`, `spawn_enemy` in `src/js/campaign.js`,
  `src/js/navigation.js`, `src/js/update.js`.

### The raiders' guns

- A raider that fires shows its gun: its world's, in the raider's colour,
  turned to whom it fires at. A gunner's two cannons and a sniper's long
  barrel are part of the hull: a gunner turns to its aim before a shot, and
  its cannons take turns. The barrel that fired kicks back with the flash on
  its end, and the shot leaves from there, over the hull, as with your guns.
- One with no gun never shoots: a shard rams, and a carrier, a mine-layer and
  a drone have a job instead. The arcade's CHILL mode leaves raiders with the
  pulse cannon unarmed, all but the gunners, so there they show none.
- The other shooters fire from the barrels they are drawn with too, the flash
  on their end: Dustfall's crawlers, haulers and harvester; Haven's gun
  wagons, whose two barrels take turns; Obsidian's guards, thrown back a
  little by their rifles. Verdant's hives have no barrel and spit from their
  rim.
- When the hull breaks, the gun is thrown off its mount whole, burnt, turning
  over as it goes, and fades with the hull's pieces; so are your guns when
  your ship blows up (Effects on). Where: `src/js/hull_break.js`.
- Both modes. Where: `src/js/raider_guns.js`; how a drawing says where its
  gun stands: [designer/guns.md](designer/guns.md#on-a-raider).

### Your ship's hull

- Its parts move with the flight: wings sweep back at turbo, an aileron or a
  flap opens on the inside of a turn, air brakes open as you brake or let the
  ship run on, the engines' bells swing with their flames, vents light up at
  turbo, lamps flash. The courier's caps slide off its intakes, the miner's
  drill turns and its hold fills with ore you can see, the cruiser's radar
  turns. What you bought goes with the part it is bolted to.
- Only seen: how the ship flies and where it is hit do not change.
- The Scout comes in four looks for now, to choose the fleet's by flying them:
  9 steps them, Settings has a button for each. Classic; Falcon, with feathers
  that fan out to brake and fold at turbo; Blade, a dagger whose two shells part
  in a fight; Chariot, two engines ahead and the cabin in tow. A drawing each
  and nothing more. Where: `src/js/ship_looks.js`.
- Both modes, a race's rivals too, and the hangar's cards at BOOST. Where:
  `src/js/hull_pose.js`; each hull's parts and how a drawing says what they
  do: [designer/hulls.md](designer/hulls.md).

### Your ship's guns

- Each mount carries its own gun, large, its barrels reaching past the hull,
  turned to the target. It shows what it does: the barrel that fired kicks
  back and eases forward, and a heavy shot shoves the whole ship; the flash
  stands at that barrel's end, and the shot leaves from there, over your
  hull; the shotgun, the ion gun, the railgun and the launcher show their
  reload as three lights that fill, all lit when ready; a missile is gone
  from its rail and the next comes up; the muzzle glows after a shot and
  stays hot through a burst; the beam's emitter reaches out while it fires.
- With Effects off the parts move all the same and the glow is not drawn.
- Both modes. Where: `src/js/turrets.js`, `src/js/hardpoints.js`; the
  drawings and their layers in [designer/guns.md](designer/guns.md).

### Elites and flagships

- Tougher raiders to hunt: elites lead arcade squadrons and are the targets of
  elite stages; a flagship ends each arcade world and each boss stage.
- Solid, damageable; a flagship's bar is at the top of the screen. Both modes.
- A flagship's hull shows what is coming: its parts move as an attack winds up
  (legs draw in, teeth saw, arms swing guns out, a dome opens), and its guns
  turn to you, fill their lights and kick at each shot, which is seen from
  their barrels on. Its rings, spirals and rows of lanes leave the rim. What
  each of the eight does: [designer/hulls.md](designer/hulls.md#the-flagships).
- Shot down, it stays whole through a chain of blasts, and the last one breaks
  it and throws its guns off (Effects on).
- Where: `src/js/arcade.js`; `spawn_operation_enemy` in
  `src/js/operations.js`; the fights in `src/js/bosses.js`, their looks in
  `src/js/boss_look.js`.

### The Leviathan

- The lure mission's beast: guns cannot hurt it; lead it into a black hole.
- Solid, not damageable by shots. Campaign, Verdant (Haven has no black
  hole). Where: `src/js/lure.js`.

### A ring race's rivals

- The ships you race in a ring race: three or four, each a name, a hull and
  a colour; they fly the course's rings by a ship's rules, bump, and turbo,
  an engine's flame behind each in its colour, long on its turbo.
- Solid; raiders' shots and rams damage them (a bar once hit), your shots
  pass through, and they never shoot. Campaign and the Races mode. Where:
  `src/js/race.js`.

### World guards

- Each world's guard wing (campaign only): 2 ships in Haven and Verdant, 3 in
  Dustfall, Ion Reach and Obsidian, 4 in Cryosphere, Nova Forge and Eclipse,
  named as the world's guards (the Anchorage Patrol, the Canopy Wardens...).
  Each wears the world's colour, a shield mark over it, and the wing's name
  under the one who leads; on the map, a shield in the world's colour.
- They patrol a loop out of the station through the gates and the beacons
  (within 8 km of the station: in the wide worlds, Eclipse 240 by 180 km, a
  point on the way to a farther one), the others in their places behind the
  one who leads, and turn to fight any
  raider within 950 m of the wing or of you (not a flagship, a commander or
  the Leviathan: those are the contracts' own). In a fight they hold on the
  raider's flanks, square to your line of fire, and fire bolts that lead it,
  from the two guns in their noses in turn; a raider they destroy counts as
  yours. Raiders fight them back: a raider
  nearer to a guard than to you within 650 m takes it for its prey, and its
  bolts and missiles stop on it.
- By your reputation in the world ([goals.md](goals.md#reputation)): a
  Trusted pilot within 2.6 km of the station flies with the wing behind; a
  Suspect one, or one with sealed cargo aboard, may be stopped for a scan
  ([goals.md](goals.md#contraband-and-inspections)); a Wanted one is
  attacked on sight within 1.4 km.
- Your guns aim at raiders, and their shots pass over the guards as over
  every friendly hull. A shot you aim yourself (the turrets follow the
  pointer) stops on a guard and hurts it: a stray bolt is forgiven ("watch
  your fire"); more than five hits at once, each forgotten in two seconds,
  is fire on the guards (−2 reputation, the wing on you for 25 s); a guard
  destroyed is −5 and 45 s. A wing that fights you (Wanted, or fired on) is
  your guns' target too, and all your shots hit it. A raider you destroy
  while it fights them is +1, once in 90 s.
- Solid (no hull overlaps them), damageable, a bar once hurt; a shield that
  mends after 5 s with no hit. A guard lost comes back from the station 75 s
  later. Strength follows the world at the story's front: a hull of 450 ×
  the raiders' hit scale, twice the raiders' shield.
- Where: `src/js/guards.js`; the hooks in `src/js/update.js`,
  `src/js/bodies.js` and `src/js/missiles.js`.

### The convoy's freighter

- What escort stages protect: it loads at a mining field and unloads at the
  station; raiders strike at the stops. G flies you in formation behind it.
- Solid; raiders damage it (300 hull in Haven at level 1, growing as the
  raiders' hits do farther out and at higher levels; shown as a label).
  Campaign.
- Where: `update_escort` in `src/js/operations.js`; `src/js/formation.js`.

### Drones

- Orbit drones (a module) circle you and shoot the raider nearest to them,
  turned to it. The survey robot scans at a beacon while you guard it (80
  hull in Haven, more where raiders hit harder; a bar).
- The robot: campaign. Orbit drones: both.
- Where: `src/js/survey.js`, `src/js/render.js` (orbit drones).

## Background

### Sky

- Each world has its own, painted by the game: Haven's shoals, Verdant's veils,
  Dustfall's dust, Ion Reach's thunderheads, Obsidian's smoke, Cryosphere's
  aurora, Nova Forge's fire, Eclipse's light winding into the dark. The menu
  stands before the sky of the world you would go on in.
- Background, the farthest of all: it slides past at 0.05 of the world's speed
  and is nowhere as bright as what flies before it.
- It moves by itself, slower than anything that flies: the aurora waves, the
  storm rolls, the fire rises. It stands still with Effects off, and in a
  browser that draws without a graphics card.
- Where: `src/js/sky_paint.js`, `src/js/sky_painters.js`,
  `src/js/sky_motion.js`; [designer/skies.md](designer/skies.md).

### Planets and moons

- Each world has its planet ("PRIME") and an outer moon, painted by the game:
  Haven's seas and clouds, Verdant's bands and ring, Dustfall's craters, Ion
  Reach's thunderheads, Obsidian's works, Cryosphere's broken ice, Nova Forge's
  lava, Eclipse before its sun. The menu shows the planet of the world you would
  go on in.
- Obsidian's planet pulls ships (above); elsewhere they are scenery.
- Background, not solid, and darker than what flies before it.
- Where: `generate_environment` in `src/js/environment.js`;
  `render_celestial_body` in `src/js/physics.js`; `src/js/planet_paint.js`,
  `src/js/planet_painters.js`; [designer/planets.md](designer/planets.md).

### Scenery rocks and wrecks

- 260 + 8 × the world's `wave` dim shapes behind the world; ships and shots
  pass through.
- Where: `base_generate_map` in `src/js/map.js`; `render_map` in
  `src/js/surfaces.js`.

### Satellites

- In Haven only (the one world with satellite drawings), every fourth scenery
  item is a satellite, faded and turning slowly.
- Where: `render_map` in `src/js/surfaces.js`;
  `src/sprites/worlds/haven/satellite-*.svg`.

### Far scenery

- The world's scenery drawings again, far behind the plane of flight: small
  (20 to 51 m across at zoom 100%), faint (0.24 and 0.3) and sparse (about 14
  to a 1366 × 768 window), in two depths that slide past at 0.2 and 0.45 of
  the world's speed and grow and shrink with the zoom. They give open space
  depth and tell one world from another away from its planet.
- Background, not solid; behind the planet. With Effects on only; nothing of
  it moves by itself. A drawing that, small and faint, passes for a thing of
  the game is left out (`sky_far_arts`).
- Where: `src/js/sky_far.js`; `src/sprites/worlds/<world>/scenery-*.svg`.

## No purpose yet

What the code draws or places without giving the player anything to do with
it. Each has a suggestion, only a suggestion.

- **Satellites** (Haven): decoration only; nothing touches them and they do
  nothing. *Suggestion:* a satellite in range charts the map round it (as the
  map's fog of war is cleared today), so Haven teaches charting.
- **Scenery rocks and wrecks:** decoration only, kept dim so they never pass
  for solid things. *Suggestion:* none needed beyond depth, or let a scenery
  wreck hold a cache marker so the eye has a reason to look.
- **Far scenery:** decoration only, for depth and each world's own look.
  *Suggestion:* none needed.
- **Planets and moons** outside Obsidian: decoration only. *Suggestion:* a
  planet gives a slow gravity assist (a speed boost along its rim), so the
  sky is a route too.
- **The station's drawing as a body:** it is not solid, so ships fly over a
  1 km structure, against the rule that what looks like an object is one.
  *Suggestion:* make the hull solid outside the docking lane.
