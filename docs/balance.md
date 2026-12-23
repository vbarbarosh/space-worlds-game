# World Explorer: balance

How hard the game is, what things cost and what they pay, and where each
number lives, so the next change knows what to edit. Every number here is
read from the code; a change to the code changes this file too.

Two modes share one combat core and differ in tuning:

- **Arcade** (`src/js/arcade.js`): one run through the eight worlds. In Free
  each is a game of its own in four or five stages, two and a half to six
  minutes with its flagship (a section each, from
  [Haven's great train](#havens-great-train) on); on a Scroll lane each is
  three waves along 16 to 19 km, four to six minutes. Its numbers are
  tuned for a dense run; three difficulty rows in `arcade_modes` change them. The worlds
  come in an order of the player's (a route, a card at each break: see
  [The arcade's route and cards](#the-arcades-route-and-cards)), so its
  numbers go by the run's **step** (0 for the first world flown to 7 for
  Eclipse), which is the world's index on the map's order.
  Its Scroll kind, on a screen that moves on by itself, has a few numbers of
  its own ([The arcade's Scroll kind](#the-arcades-scroll-kind)).
- **Campaign** (stations, contracts, trade): raiders come in patrols, the
  world's armour and shields are met at full strength, and the pace is set by
  contracts and ranks.

The world files (`src/js/worlds/<world>.js`) are the base both modes start
from.

## The worlds: threat, armour, shields

Each world has a threat level, `wave`, that scales raiders' hull and speed,
and an armour share and shield that every raider there carries.

| World | wave | Armour | Shield | Raider gun | Gate needs: weapons / defence / radiation |
|---|---|---|---|---|---|
| Haven | 1 | 0 | 0 | plasma | 0 / 0 / 0% |
| Verdant | 3 | 12% | 0 | scatter | 1 / 1 / 0% |
| Dustfall | 5 | 25% | 0 | missile | 2 / 1 / 0% |
| Ion Reach | 7 | 20% | 65 | ion | 4 / 3 / 15% |
| Obsidian | 9 | 50% | 45 | rail | 7 / 4 / 30% |
| Cryosphere | 11 | 35% | 140 | scatter | 10 / 5 / 0% |
| Nova Forge | 13 | 60% | 90 | missile | 12 / 5 / 80% |
| Eclipse | 15 | 65% | 200 | rail | 15 / 6 / 90% |

- A world's place in the order of threat is `world_tier` (`(wave - 1)/2`):
  Haven 0 to Eclipse 7. The raiders' tier, contract rewards, resource prices
  and the threat shown read it, never the world's place in the list.

- Where: `world.wave`, `world.armor`, `world.shield`, `world.weapon`,
  `world.attack`, `world.defense` and `expedition.required` in each world file.
- The gate check (`allowed_world` in `src/js/campaign.js`) compares the gate's
  needs with your ratings:
  - weapons (`attack_rating`): Hotter plasma + Rapid resonance levels + 3 per
    Prism level + 2 per Orbit drone + Guided plasma level + the gun rating
    (`guns_rating` in `src/js/hardpoints.js`: your best gun's `rating` plus
    its tier minus 1, and 2 more for each gun past the first);
  - defence (`defense_rating`): Phase armor + Shield capacitor levels + the
    ship's shield / 35, rounded down;
  - radiation (`radiation_protection` in `src/js/expedition.js`): the hull's
    own share + 20% per Radiation lining level, at most 98%;
  - armour (`armour_rating`, `gate_armour_share` in `src/js/campaign.js`):
    one mounted gun that keeps at least 20% of each hit through the world's
    raider armour (`gun_armour_share` in `src/js/hardpoints.js`; the armour
    at the story's front, `world_armour`). A cannon with no Hotter plasma
    keeps 19% in Dustfall, so the guide's plan adds Hotter plasma 1 (38);
    in Obsidian the cannon, the shotgun and the ion gun keep 9% to 13% at
    any tier a pilot has by then, so the plan names a gun that bites (the
    Seeker or the Lance railgun, licensed at Vanguard with chapter 4). The
    guide's plan adds up to two Hotter plasma levels when they are enough,
    else that gun (`preparation_plan` in `src/js/guide.js`), and its button
    opens the ARSENAL. Before, the gate let a pilot with a shotgun into
    Obsidian, where it died over and over (18 to 39 deaths for the bot).
- The raider mix (`world.mix`) is the share of each type: chaser, tank,
  shooter, splitter, lancer. Haven is `[0.7, 0, 0.3, 0, 0]`: chasers and
  shooters only.
- Each world's flight rules (`rules` in the world file) change speed, shield
  recharge, gravity and the pulse energy drain; they are part of the
  difficulty too. Eclipse drains 1.8 pulse a second; Haven recharges shields
  25% faster.

## Raiders

A raider's hull grows with the world's `wave` (`base_spawn_enemy` in
`src/js/combat.js`):

| Type | Hull | Speed | Score |
|---|---|---|---|
| chaser | 22 + 7·wave | 90 + 5·wave | 80 |
| tank | 80 + 13·wave | 53 + 2·wave | 140 |
| shooter | 38 + 9·wave | 70 + 2·wave | 100 |
| splitter | 52 + 10·wave | 90 + 5·wave | 110 |
| lancer | 35 + 9·wave | 100 | 80 |
| shard (from a splitter) | 12 + 3·wave | 150 + 3·wave | 80 |

In the campaign every raider but a flagship carries twice that hull
(`campaign_raider_hull` in `src/js/campaign.js`; the arcade scales its own,
below). That gives, in the campaign at NORMAL:

| World | chaser | tank | shooter | splitter | lancer | shield (tank) |
|---|---|---|---|---|---|---|
| Haven | 58 | 186 | 94 | 124 | 88 | 0 |
| Verdant | 86 | 238 | 130 | 164 | 124 | 0 |
| Dustfall | 114 | 290 | 166 | 204 | 160 | 0 |
| Ion Reach | 142 | 342 | 202 | 244 | 196 | 65 (91) |
| Obsidian | 170 | 394 | 238 | 284 | 232 | 45 (63) |
| Cryosphere | 198 | 446 | 274 | 324 | 268 | 140 (196) |
| Nova Forge | 226 | 498 | 310 | 364 | 304 | 90 (126) |
| Eclipse | 254 | 550 | 346 | 404 | 340 | 200 (280) |

- A tank carries 1.4 times the world's shield (`spawn_enemy` in
  `src/js/campaign.js`).
- **The story's front** (campaign; `raider_tier` in `src/js/campaign.js`):
  a world the story has moved past fights harder. Its tier is the larger of
  the world's index and the chapters claimed less one. Past the world's own
  index, each tier is a threat level of two more `wave` (hull and speed, as
  in the tables), 4% more armour (72% at most), 15 more shield, 8% more to
  the raider's gun, 8% more flagship hull, and a patrol as often and as many
  as that tier's world sends. In act I it touches only a world you go back
  to (Haven during chapter 3 fights like Verdant). In act II (chapters 9 to
  16, story 8 to 15) every world fights seven tiers past its own: Haven's
  raiders have Eclipse's hull and guns, 28% armour and 105 shield; Eclipse's
  in chapter 16 have a threat level of 29 (a chaser 225 hull), 72% armour,
  305 shield and guns 2.12 times Haven's.
- A shot is taken by the shield first; what passes is cut by the armour
  twice (`armour_hull_damage` in `src/js/campaign.js`): its plating takes a
  flat 50 × the armour share off every hit, never more than three quarters
  of it, then the share takes the rest in proportion. Many small bolts lose
  more to a heavy hull than one slug does: in Eclipse (52% in the arcade) a
  hit loses 26 before the share. A raider's shield comes back at 10
  a second after 6 seconds unhit (`src/js/navigation.js`).
- Raider guns (`world_audio_base_enemy_fire` in `src/js/campaign.js`): rail
  30, missile 14 to 40 by its kind (below), ion 17 (and it drains 8 pulse),
  scatter 12 a pellet in a fan of three, plasma 10; each 8% more a world past
  Haven (`raider_hit_scale`), Eclipse's 1.56 times, and in the campaign 8%
  more a tier of the story's front (above). From Nova Forge on, darts
  and seekers come in pairs. A raider fires every 3.6 s, a tank every 2.8 s
  (`src/js/navigation.js`), a shooter every 2.1 − 0.04·wave s, at least 1.2
  (`src/js/update.js`), each times its reload (`raider_reload` in
  `src/js/campaign.js`): in the campaign half of that
  (`campaign_raider_reload`), so every 1.8 s, 1.4 s and 0.6 to 1 s; in the
  arcade the mode's gap. In both a missile raider reloads twice as slowly
  as one with another gun (`arcade_reloads`).
- Measured (a bot taking contracts with a story pilot's kit, 4 minutes a
  world, seeds 1 to 3 in Haven, 1 and 2 elsewhere; before, and after the
  raiders took twice the hull and half the reload, with the growing hold
  waves, the campaign dash's grace and one gun a mount of the same change):
  shots at you a minute, Haven 4 → 18, Obsidian 13 → 33, Eclipse 14 → 28;
  raiders killed before they fire 74% → 49%, 49% → 25%, 77% → 65%; the
  share of the time in a fight 24% → 45%, 41% → 46%, 36% → 44%. Deaths:
  Haven one in 12 minutes, before and after; Obsidian and Eclipse none
  before, one in each 4-minute run after.
- Raider shot speeds (`raider_shot_first` × `raider_shot_boost`, read by
  `raider_shot_speed` in `src/js/campaign.js`), before the world's
  projectile rule: a gun's bolt flies 3.84 times the speed it is fired at
  (plasma and scatter 210, so 806; a shooter's 180 + 4·wave; a flagship's
  gun its design's, `boss_designs` in `src/js/bosses.js`), a rail slug
  520 × 3.84 = 1997, an ion bolt 275 × 3.84 = 1056; a missile 190 × its
  kind's speed × 4.32 (dart 1067, seeker 821, torpedo 575); a shot of a
  flagship's pattern (a ring, a fan, a spiral) 1.61 times its speed. A
  bolt's flight is 6 s over its factor, a missile's its kind's flight
  (below) over 1.8, so the reach stays as it was before the boost (2.4 for
  guns and missiles, 1.4 for a pattern). In every
  world each bolt and missile outflies the fastest cruising ship (an
  interceptor with three Slipstreams; the closest are a Haven shooter's
  bolt, 707 against 620, and an Eclipse torpedo, 575 against 558); turbo
  outruns the bolts, not the missiles (below). Hits are checked along a shot's whole step
  (`hostile_shot_contact`), so a slug never passes through a small hull
  between two frames.
- Every raider's gun leads its aim (`raider_aim` in `src/js/arcade.js`), in
  the campaign and the arcade alike: it fires where you will be when the
  shot gets there if you hold your course, at the shot's real speed, or
  straight at you when it could not catch you within 1.5 s. The course is
  taken as straight, so a turn is what dodges it.
- A raider's missile keeps up with the ship it chases, turbo included: it
  flies at 1.15 times the ship's speed at that moment when that is more
  than its own (`missile_chase` in `src/js/missiles.js`). It turns no
  harder sideways than at its own speed (its turn rate falls as it speeds
  up), so a ship in turbo that turns hard shakes it, and one far enough
  ahead keeps its lead until the missile's flight ends.
- A raider's missile goes off at its fuse, units from your shield's edge (or
  your hull without one), and its blast is a wave: the full damage within
  the fuse, falling to half at the blast's rim; a wave sets off the missiles
  it reaches whose toughness its damage there beats, three deep at most
  (`missile_kinds`, `missile_kind_for` in `src/js/missiles.js`). Fighters
  (chaser, splitter, lancer) fire darts; shooters, elites (Haven's carry
  missiles) and flagships fire seekers; tanks fire seekers, torpedoes from
  Nova Forge on.
- A dash (Shift) gives a quarter second of grace, in the campaign and the
  arcade alike: it covers bolts, slugs and rams but not a blast, a
  missile's wave or a ship's explosion (`dash_grace`, `damage_player`'s
  `blast`): a missile is outturned or cleared by the EMP, not dashed
  through. The run's first raider missile within 600 m says so in a toast.
  Before, the campaign's dash made you untouchable for that quarter second:
  a bot dashing at every missile within 220 m took no damage at all in
  Dustfall and Nova Forge (4 raiders, 60 s, a story pilot's kit).

| Kind | Size | Speed | Turn | Flight | Fuse | Blast | Damage | Toughness | Trail |
|---|---|---|---|---|---|---|---|---|---|
| Dart | 11 | ×1.3 | 1.25 rad/s | 2 s | 6 | 45 | 14 | 8 | short yellow, little smoke |
| Seeker | 14 | ×1 | 0.85 rad/s | 2.5 s | 14 | 70 | 23 | 20 | orange, grey smoke |
| Torpedo | 22 | ×0.7 | 0.5 rad/s | 3.4 s | 40 | 120 | 40 | 45 | red, thick smoke |

- Measured before the boost above (stepped, 120 s, three raiders 560 m
  out, no shield): a missile costs you on average about 15 hull sitting
  still and 7 to 11 circling at 260/s, before and after the fuse and the
  wave; a dart 14 still and 9.5 circling; a torpedo 39 still, 10 circling:
  slow and dodgeable, deadly to a ship that sits.
- Ramming you costs 16 hull, a tank 25, a flagship 35 (`src/js/update.js`).
- The difficulty switch scales raiders at spawn: CHILL 0.8 speed and hull,
  OVERLOAD 1.2 speed and 1.15 hull (`base_spawn_enemy`).
- Score: `base_damage_enemy` in `src/js/combat.js`; a flagship scores 5000.
- XP (campaign only): a kill gives the raider's full hull as it was born,
  its "energy" (`kill_xp` in `src/js/resources.js`), so a raider counts as
  much as it took to break: at NORMAL a Haven chaser 58, a Haven shooter 94,
  a Verdant tank 238, an Eclipse chaser 254 and tank 550, a splitter's shard
  30 to 114; a contract's raiders more by its level (12% a level past the
  first), an elite commander 3.5 times its type and 600 at least (Dustfall's
  Marauder captain 1015, Obsidian's commander 1379); a flagship its hull,
  10 500 (Eclipse's 19 000), 8% more a tier of the story's front (the Helios
  warship of chapter 15 16 380, the reborn dreadnought of chapter 16 29 640).
  The difficulty's hull factor counts too: CHILL 0.8, OVERLOAD 1.15. The
  Leviathan, which no gun can hurt, counts as the tank it is built on. A
  shield does not count. Before, a kill gave 2 to 6 by its type (a shard 1,
  a flagship 60), the same in Haven as in Eclipse.

## Your ship

| Ship | Opens in | Rank | Price | Hull | Shield | Speed | Cargo | Mounts | Radiation |
|---|---|---|---|---|---|---|---|---|---|
| Wisp Scout | Haven | Cadet | 0 | 100 | 0 | ×1 | 40 | light | 0% |
| Kestrel Courier | Haven | Courier | 350 | 120 | 20 | ×1.2 | 100 | 2 light | 12% |
| Viper Interceptor | Verdant | Pathfinder | 850 | 85 | 45 | ×1.5 | 25 | 2 medium | 4% |
| Mule Prospector | Dustfall | Pathfinder | 1050 | 190 | 25 | ×0.8 | 150 | medium | 35% |
| Bastion Gunship | Ion Reach | Vanguard | 2300 | 250 | 70 | ×0.88 | 65 | 2 medium, heavy | 55% |
| Aurora Cruiser | Cryosphere | Commander | 5600 | 340 | 130 | ×0.78 | 120 | 2 medium, 2 heavy | 75% |

- Where: one file per ship in `src/js/ships/`; `ship` is the catalog entry
  (`opens`: the world it goes on sale in, below), `hull_profile` the
  radiation, traction, braking, cooling, turbo and extra turbo seconds
  (`endurance`).
- The Mule Prospector's shots cut ore rocks 2.5 times faster (`mining: 2.5`,
  [Mining](#mining)).
- All six ships deal ×1 damage today (`damage: 1`).
- Shield: the ship's own + 25 per Shield capacitor level (`shield_max` in
  `src/js/helpers.js`). It recharges after 5 seconds unhit at
  (5 + 2 per capacitor level) a second, times the world's shield rule
  (`src/js/update.js`).
- Damage you take is multiplied by the difficulty (CHILL 0.65, OVERLOAD 1.2)
  and cut 12% per Phase armor level, 15% in Obsidian; after a hit you cannot
  be hit for 0.85 s, and the combo resets (`damage_player` in
  `src/js/combat.js`).
- **Crowds** (the arcade only, `src/js/arcade_crowds.js`): a raider's shot,
  missile or dying blast hurts × 0.45, and after it only that raider's next
  hit waits 0.35 s, anyone's 0.1 s. With 0.85 s for any hit one raider firing
  at you filled most of it (a raider of Ion Reach hits about 50 times a
  minute on its own), so twelve hurt little more than three; a 0.35 s for any
  hit lifts twelve only × 1.2. Measured with immortal raiders round a pilot
  that circles and dodges as the playtest bot does (NORMAL, damage a minute):

  | World | 3 raiders before / now | 12 raiders before / now |
  |---|---|---|
  | Verdant | 546 / 386 | 792 / 884 |
  | Ion Reach | 1202 / 1235 | 1540 / 1955 |
  | Nova Forge | 1073 / 817 | 1314 / 1455 |

  A ram, a flagship's fire (its beams, pools, rings of shots), a flare, a
  vent, an arc pylon's strike and a rock keep the whole hit and 0.85 s for
  any hit, as in the campaign.
- Crashes: an ore rock costs hull above 110 m/s, up to 24
  (`resolve_solid_ore` in `src/js/flight.js`), and an Obsidian spire the
  same (`spire_resolve`, `src/js/obsidian_spires.js`); drifting debris costs
  8 + 2.2% of the closing speed, up to 40 (`src/js/expedition.js`).

## Weapons

| Gun | Size | Opens in | Rank | Price | Damage | Interval | Arcade price | Special |
|---|---|---|---|---|---|---|---|---|
| Pulse cannon | light | Haven | 0 | 0 | 14 | 0.19 s | (start gun) | Prism: two bolts more a level; Guided plasma |
| Shard shotgun | light | Haven | 1 | 220 | 13 ×5 | 0.5 s | 210 | five pellets; Prism: two more a level |
| Ion disruptor | medium | Verdant | 2 | 550 | 24 | 0.3 s | 300 | triple shield damage, slows to 55% for 3 s; Prism: two bolts more a level |
| Lance railgun | heavy | Ion Reach | 3 | 1100 | 75 | 0.65 s | 390 | ignores 75% of armour; Prism: the slug goes through a raider more a level |
| Seeker launcher | medium | Ion Reach | 3 | 1400 | 60 | 0.9 s | 390 | homing missiles; fuse 18; a blast wave of 100 m (Shaped warhead up to 175); Prism: a missile more a salvo |
| Flux beam | medium | Obsidian | 4 | 2600 | 19 | 0.105 s | 525 | ignores 40% of armour, 1.8 pulse a lance; Prism: a lance more a level |

- Where: `weapon_catalog` in `src/js/fleet.js` (`opens`, below); the specials in
  `hit_with_weapon` and `fire_equipped_weapon`.
- The ARSENAL's gun cards show ARMOUR: the share of one hit, at the tier you
  own and your Hotter plasma, that passes the armour of the world the guide
  heads for (`gun_armour_share` in `src/js/hardpoints.js`), red below the
  gates' 20%.
  At tier 1 with no Hotter plasma, in Obsidian (50%): the cannon, the
  shotgun and the ion gun keep 13%, the beam 18%, the Seeker 29%, the rail
  80%.
- A shot deals gun damage × (1 + 36% per Hotter plasma level) × (1 + 22%
  per tier past the first) × the ship's damage: Hotter plasma lifts a slug as
  much as a bolt (`hotter_plasma_share`). Prism gives every gun more a shot
  (`gun_shot_count`): two bolts or pellets more a level to the cannon, the ion
  gun and the shotgun, a missile more to the Seeker's salvo, a lance more to
  the beam, and the rail's slug goes through a raider more. The interval is
  cut 12% per Rapid resonance level, never below 0.065 s.
- Fully upgraded (tier 5, Hotter plasma 5, Rapid resonance 3, Prism 2), on a
  hull with no armour: the cannon 2860 a second, the ion gun 3100, the
  shotgun 1810, the beam 4200 while the pulse lasts, the rail 890 a raider
  and up to three in a line, the Seeker 1550 and its blast.
- Tiers run 1 to 5. In the campaign a tier costs (130 + 22% of the gun's
  price) × the tier you have × 1.5 (`gun_tier_cost` in `src/js/fleet.js`):
  tiers 2 to 5 cost 2676 for the shotgun, 3765 for the ion gun, 5580 for the
  rail, 6570 for the Seeker and 10530 for the beam. (Before, without the
  1.5, a story pilot had its gun at tier 5 by chapter 7 and kept 15 000 to
  25 000 salvage unspent through act II.) In the arcade a cleared world
  raises every gun you own a tier, and a new gun takes the run's tier
  (`arcade_weapon_take`).
- A gun fits a mount of its size or larger (`gun_fits` in
  `src/js/hardpoints.js`), and every mount fires its own gun, in the campaign
  and the arcade alike. A mount fires only a gun bought for it
  (`ship_loadout`, `guns_owned`): the cannon you start with is one gun, and a
  second mount needs a second gun, the same or another. A gun bought goes on
  a mount it fits, an empty one first, else the weakest gun there making way
  (in the campaign only a weaker one), which stays yours, spare, and goes
  back on for free (`mount_gun_anywhere`). A gun no mount of your ship fits
  names the ships that take it; a mount with no gun left stays empty, and
  the ARSENAL draws it red, with Buy another on the cards of the guns that
  fit it; the HANGAR counts a ship's empty mounts. A tier is one for every
  one of a gun.
- Before, in the campaign, one gun bought armed every mount of its size: the
  cruiser with one rail and one ion gun fired four guns. A campaign save from
  then gets as many of each gun as its ships carried (`guns_kept`), so every
  mount it had armed stays armed.
- Arcade gun price: 120 + 45 × the gun's `rating`. Campaign: a gun's price,
  and the same again for each more of it (`gun_copy_price`; the start
  cannon 120).

## Modules and supplies

A module level costs its base price × (1 + 0.48 per level you have; in the
arcade the levels owned, installed or not) (`module_cost` in
`src/js/upgrades.js`). Modules move between ships. In the arcade each level
installed draws the reactor's power (Power, below; [The arcade's power
budget](#the-arcades-power-budget)), and the drones, nanites, Pulse amplifier, Turbo drive, Evasive thrusters, Slipstream, Rapid resonance and
Phase armor do more there (its Builds).

| Module | Levels | Opens (level by level) | Base price | Power (arcade) | Per level (code) |
|---|---|---|---|---|---|
| Artifact magnet | 7 | H V D I C N E | 32 | 1 (none for the level 1 you start with) | reach 45 + 110 per level (starts at 1) |
| Orbit drones | 3 | H I C | 65 | 1 | one more drone |
| Shield capacitor | 3 | H V O | 44 | 1 | +25 shield (the generator refills it: [The generator](#the-generator)) |
| Repair nanites | 3 | H I C | 60 | 1 | 0.35 hull a second after 5 s unhit |
| Guided plasma | 2 | H O | 55 | 1 | plasma and ion bolts turn toward targets |
| Generator | 3 | H I C | 42 | 1 | +5 energy a second ([The generator](#the-generator)) |
| Relic processor | 3 | H I C | 35 | 1 | +25% salvage from artifacts |
| Turbo drive | 3 | H I C | 70 | 1 | turbo speed + 0.65 on a ×3.2 base; dash cooldown −0.9 s |
| Booster reservoir | 4 | H D O N | 65 | 1 | +3 s of turbo |
| Radiation lining | 4 | H D O N | 90 | 1 | +20% radiation protection |
| Vector stabilizers | 3 | H I C | 60 | 1 | steering +15%, braking +40% |
| Evasive thrusters | 3 | H I C | 70 | 1 | steers round obstacles |
| Radar | 3 | H I C | 40 | 1 | sees raiders 2.5, 4, 6 km off: markers on the window's edge; every weapon of yours reaches +20% a level (a gun's shot life and its 900 m fire limit, the Seeker's burn and lock, the drones' 550 m pick and bolt life); Seeker missiles +0.5 rad/s turn, lock to its reach, held while it sees the target (`src/js/radar.js`) |
| Reactor cooling | 3 | H I C | 75 | 1 | dash cooldown −0.35 s (the turbo's energy cheaper); Cryosphere shield recharge |
| Prism cannon | 2 | H O | 75 | 2 | more a shot, by the gun (Weapons, above) |
| Hotter plasma | 5 | H D I C N | 38 | 2 | +36% of the gun's damage a shot |
| Rapid resonance | 3 | H I C | 45 | 2 | fire interval −12% |
| Slipstream | 3 | H I C | 30 | 1 | cruise speed +15% |
| Phase armor | 3 | H V O | 46 | 1 | −12% damage taken (−15% in Obsidian) |
| Pulse amplifier | 3 | H I C | 42 | 1 | pulse reach +80, damage +60 (flagship +120) |
| Seeker head, Rocket motor, Shaped warhead | 3 each | H I C | 55, 50, 60 | 1 | the Seeker launcher's missiles; on sale with the launcher |

H Haven, V Verdant, D Dustfall, I Ion Reach, O Obsidian, C Cryosphere, N Nova
Forge, E Eclipse: see What each world opens, below.

| Supply | Key | Price | Effect | Carry |
|---|---|---|---|---|
| Repair kit | Q | 20 | +40 hull | 8 |
| EMP charge | E | 26 | a ring out to 650 m in 0.6 s: as it arrives, clears shots and deals 160 + 12·wave (the arcade: the step's wave) (flagship 400), the same all the way out; breaks drifting rocks and wrecks (ore rocks in the arcade only), as the pulse does | 8 (the arcade: 3, `supply_cap`) |
| Stasis cell | F | 24 | slows raiders and shots to 35% for 8 s, each once its ring (1 s across the view) has passed it | 8 |

- Where: `upgrade_options` and `supply_options` in `src/js/upgrades.js`; the
  effects in `src/js/update.js`, `src/js/helpers.js`, `src/js/expedition.js`,
  `src/js/flight.js`, `src/js/combat.js`.
- The pulse (Space) fires at 100 energy: a ring runs out at 760 m/s to 480 m
  and hits each thing as its front arrives, 200 damage beside you down to 110
  at the edge (140 on average, as before; a flagship 457 to 251), before the
  amplifier; a kill blows up 0.05–0.14 s later and sends a chain ring: 110 m,
  28 damage, ×0.82 a step, 3 steps, ×1.35 from a tank, elite or flagship
  (`src/js/pulse.js`). The generator charges it; kills and salvage do not.
- The push wave (V, the arcade only) deals nothing: a ring runs out at 380
  m/s to 560 m and throws each raider and drifting rock it reaches away from
  you, 480 m/s beside you down to 265 at the edge, times a hull's lightness
  as a blast's shove (`crash_weight`, at most ×1.6). The front runs slower than
  what it throws, so a raider thrown from a crowd's near side overtakes it and
  slams into the next one before the front arrives (the crashes, below). Two
  charges, one back every 7 s; no shop (`push_ring_fire` in
  `src/js/pulse.js`).
- Ore rocks in the arcade (`src/js/rocks.js`): a rock weighs (r/14)² × 2 (a
  cliff does not move); a shove moves it by that, its drift halving every
  second. Rocks that meet bounce (0.3) and crack by the crash's speed as
  hulls do. A ship's blast hurts the rocks it reaches as much as a raider; a
  rock broken blows up: 3 × its radius, 60 to rocks at its middle (falling
  from the rock's surface, not its middle), 16 to a raider, 8 to you times
  the mode's blast, the shove of a ship's blast of 1.5 × its radius. The
  fields' rocks touch or overlap and hold 60 to 110, so a field at rest loses
  one rock to a shot; a rock your push wave moved is loose for 4 s and takes
  twice a blast's damage, so a herd goes up together: one push into a field
  of 9, one shot, 7 broken in a chain. A rock broken down a chain scores 60
  times its place in the chain, besides its salvage.
- The chain (the gold ×N over the HUD): kills in a row, each within 1.2 s of
  the last and each a pulse's, a blast's, a crash's, or any kill of a raider
  still thrown loose (its shove past 60 m/s), your guns' too; another kill
  starts a count of one its blast can go on with. A blast's, a crash's or a
  thrown raider's kill scores ×(1 + 0.25 × its place past the first), ×3 at
  most from the ninth; a pulse's by its depth, as above (`chain_kill`,
  `pulse_score_scale`).

## The generator

One generator charges the ship (2026-10-20, the author: "a generator gives the
energy, and these things refill from it ... I buy a stronger generator, it
gives more power"; `src/js/generator.js`). Each second its output goes to the
shield first, then the turbo and the pulse share the rest, half each, the one
that is full giving its half to the other. Before it, the pulse filled from
kills (4 a kill + the amplifier level) and salvage (2), the shield by itself 5
s after a hit (5 + 2 a Shield capacitor level a second), the turbo by itself
over its cooldown, and the Pulse reactor added 1.5 pulse a second (9 in the
arcade).

| What | Value | Where |
|---|---|---|
| Output a second | 2 energy a unit of the reactor's power (the ship's own, 1 a world reached, 1 a Reactor tuning: a new run's Wisp Scout 4 units, 8 energy), + 5 a Generator module level | `generator_output` |
| The shield | first, 2 s after a hit (was 5); 2 energy a point, times the world's shield factor | `generator_cost.shield`, `shield_mend_delay` |
| The turbo | 5 energy a second of turbo × the dash cooldown ÷ 8 s (the Turbo drive and the cooling make it cheaper); not while it burns, nor in the dash's cooldown | `generator_cost.turbo` |
| The pulse | 2 energy a percent | `generator_cost.pulse` |
| An energy cell | 50 energy into the same supply (was +25 pulse) | `generator_cell` |
| Its own | a world's trickle or drain (Haven +0.6, Verdant +0.8, Eclipse −1.8 a second), a storm's harvest (+14 a second) and Ion Reach's charge fields (+12) still fill the pulse straight | `flight.js`, `ion_pylons.js` |

The bot, Standard, seeds 1–3, pulses fired a minute before and after: Base
2.77 and 2.83, Scroll 1.49 and 1.36, Free 2.05 and 1.92; its deaths fell from
9 to 2 in the nine runs (the shield back after 2 s, not 5), all still won.
Overload: Base 4.06 and 4.26, Scroll 2.79 and 2.07, Free 2.47 and 2.43, as many
won (one more in Free); Chill as before.

## The arcade's power budget

In the arcade (`src/js/arcade_power.js`; the campaign has none) a module level
bought is owned for the rest of the run, but it works only installed, and every
level installed draws power from the ship's reactor, which holds a limited
amount. So no ship flies with everything, and a run ends with "which build next
time?", not with the whole shop bought.

- **The reactor:** the ship's own power (`power` in `src/js/ships/`) + 1 for
  each world cleared (`arcade_power_per_world`; the step, and from a world's
  cleared screen on the next one, as `world_reached` counts) + 1 for each
  Reactor tuning bought (below):

  | Ship | Power | at the depot before world 2 | before Obsidian (5) | before Eclipse (8) |
  |---|---|---|---|---|
  | Wisp Scout | 4 | 5 | 8 | 11 |
  | Kestrel Courier | 5 | 6 | 9 | 12 |
  | Mule Prospector | 5 | 6 | 9 | 12 |
  | Viper Interceptor | 6 | 7 | 10 | 13 |
  | Bastion Gunship | 7 | 8 | 11 | 14 |
  | Aurora Cruiser | 8 | 9 | 12 | 15 |

- **The draw:** Hotter plasma, Rapid resonance and Prism draw 2 a level
  (`arcade_power_draws`): they multiply every shot, the strongest levels in
  the shop for their price, and the three at their caps alone would take 20.
  Every other level draws 1; the magnet's level 1, which every run starts with,
  draws none. All 75 levels would draw 84, so an Eclipse cruiser flies about a
  fifth of them.
- **Reactor tuning** (the depot's Ships shelf): +1 power on every ship for the
  rest of the run, at 600, 1200 and 1800 salvage, three a run at most
  (`arcade_reactor_prices`), kept in the save. It gives the salvage a run piles
  up a use, dear enough that a run buys one or two: the bot bought one or two
  in every run that reached Eclipse, and its salvage left at the end fell from
  700–3394 (median 2000) to 426–1663 (median 1200).
- **Owned and installed:** a level bought goes in at once when the reactor has
  the power for it, else it stays owned, spare, and the depot says so (the
  row's Install says No power, and a note heads the list). At the depot a level
  comes out (Remove) or an owned one goes in (Install) for free, so each world
  can fly its own build. A module's row shows its draw (POWER), its levels
  installed (lit pips), owned but not installed (outlined) and not owned, and
  ON SHIP once a level of a module you see on the ship is installed; the
  header shows the power used against the reactor's, a cell a unit. A level's
  price goes by the levels owned. `upgrades` stays the levels installed, so
  every effect reads only those; `arcade.owned` holds the levels bought and
  `arcade.fitted` those installed past the start's, in the order they went in.
- **A smaller reactor** (a ship with less power taken at the depot): the
  newest levels installed come out until it holds the rest, they stay owned,
  and a note at the head of the list names them (The Wisp Scout's reactor
  holds 8: Orbit drones 1, Shield capacitor 1–2 came out...); a ship's row says
  beforehand how many levels its reactor would take out. A bigger reactor puts
  nothing back by itself: Install does.
- **The save** (`arcade_snapshot`) keeps the levels installed (`upgrades`),
  owned (`owned`) and the order they went in (`fitted`); a retry and a load
  start the world with them. A save from before the budget owns every level it
  had and installs as many as the reactor holds, Hotter plasma, Phase armor,
  the shield, Prism, Rapid resonance, drones, nanites and the pulse first
  (`arcade_power_fill`).
- **Cards:** a module level a card gives (Field upgrade, Prototype, a Flagship
  wager's prize) is owned and goes in if there is power; the card names its
  draw (Shield capacitor level 2 (1 power)). Each break's three cards hold a
  trade-off (a run-long card with a downside) while one is left
  (`arcade_cards_draw` draws one of each kind).
- **The raiders' hull** went down with it: the shop's factor on it
  (`arcade_shop_hull`, `arcade_shop_flagship`; [The arcade's difficulty
  rows](#the-arcades-difficulty-rows)) assumed every level bought and
  installed. The armour of the later worlds takes a flat share off every hit,
  so the smaller damage of a budget kit bites it much less: with Eclipse's
  raiders at a third of their old hull the bot won no run of 12.
- **Builds.** In the arcade the levels that are not the guns' do more, so a
  build of one kind carries a run (`arcade_module_tune`, the campaign keeps
  its numbers; the depot's rows say the arcade's):

  | Module | Campaign | Arcade |
  |---|---|---|
  | Orbit drones | a bolt of 10 + 3 per Hotter plasma level every 0.42 s | the same + 16 a step, every 0.3 s |
  | Repair nanites | 0.35 hull a second after 5 s unhit | 1.2% of the hull a second, under fire too |
  | Pulse reactor | 1.5 energy a second | 9 |
  | Pulse amplifier | +60 damage (flagship +120) | +60 + 80 a step (twice that to a flagship) |
  | Turbo drive | dash cooldown −0.9 s | −1.4 s |
  | Evasive thrusters | steers round rocks and ships | that, and 17% of the raiders' shots that reach you slip by |
  | Slipstream | cruise +15% | that, and 8% of the shots slip by (with the thrusters, 50% at most) |
  | Rapid resonance | interval −12% | −20% |
  | Phase armor | −12% a hit (−15% in Obsidian) | −15% |

  A shot that slips is counted out, not rolled: at 30% the 4th, 7th and 10th
  of ten slip (`arcade_evade_shot`). The draws stay as above: with the guns at
  2 a level a guns build is the weakest of the three (6 of 12), at 3 it would
  fall further; and no stat is taken from the guns' levels for the same
  reason, as the reactor is their price.
- **The bot** (`bin/playtest`) flies a build: levels in its order, each that
  fits the power left; once those are bought, a sturdier ship (more power), a
  gun for each empty mount, Reactor tuning while the salvage lasts, the levels
  the next two worlds' power will hold; then at each depot it takes out what
  is not in its build and installs what is. `--build=` names one of four
  (`builds` in `bin/playtest`), each on the same core of Prism 1, Phase armor 1
  and Shield capacitor 1, or gives its own order. Measured (NORMAL, seeds
  1–12):

  | Build | Its levels (after the core) | Won | Deaths | The kit at the end of a won run | Salvage left |
  |---|---|---|---|---|---|
  | mixed (the default) | Hotter plasma, armour, shield, Prism 2, ... | 8 of 12 | 17: Haven 1, Verdant 2, Obsidian 2, Nova Forge 1, Eclipse 11 | Hotter plasma 4, Prism 2, armour 3, shield 2 | 426–1663 |
  | guns | Hotter plasma, Rapid resonance, Prism 2 | 6 of 12 | 22: Haven 1, Verdant 2, Obsidian 3, Nova Forge 2, Eclipse 14 | Hotter plasma 3, Rapid resonance 2, Prism 2 | 476–1691 |
  | tank | armour, shield, drones, nanites, then Hotter plasma | 8 of 12 | 18: Haven 1, Verdant 3, Ion Reach 1, Obsidian 4, Eclipse 9 | armour 3, shield 3, drones 3, nanites 3, Hotter plasma 1 | 572–2224 |
  | evasion | Evasive thrusters, the pulse and its reactor, Slipstream, Turbo drive, Guided plasma | 6 of 12 | 24: Haven 1, Verdant 2, Dustfall 1, Ion Reach 1, Obsidian 2, Eclipse 17 | evasion 3, Pulse amplifier 3, Pulse reactor 3, Slipstream 2, Turbo drive 1 | 433–3059 |

  A won run took 700–890 s (median), before the worlds of five minutes
  (2026-10-21): now about 40 min. Before the arcade's own numbers the
  guns won 1 to 2 runs of 12, the tank 0 to 1, evasion none (it died in Ion
  Reach); with evasion at 20% a level and Slipstream 10% (90% of the shots
  slipping) evasion won 11 of 12; at 17% and 8% with no cap (up to 75%) 7 of
  12, and with the slips capped at 50% (`evade_max`) 6. The mixed build before them won 7 of 12
  (below).
- Measured (`bin/playtest`, NORMAL, seeds 1–12, the budget and the hull below
  against the game before, the mixed build, before the arcade's own module
  numbers and Reactor tuning):

  | | before | with the budget |
  |---|---|---|
  | runs won | 6 of 12 | 7 of 12 |
  | deaths | 25: Haven 1, Verdant 3, Ion Reach 1, Eclipse 20 | 25: Haven 1, Verdant 2, Obsidian 1, Eclipse 21 |
  | levels at the end, owned / installed | 46–62 / all of them | 11–15 / 10 (power 15 of 15) |
  | the kit at Eclipse | every module near its cap | Hotter plasma 3, Prism 2, Phase armor 3, Shield capacitor 2, the rest spare |
  | salvage left at the end | 845–7513 (median 3960) | 700–3394 (median 2000) |
  | damage taken a world without a death (median, hull and shield): Verdant, Dustfall, Ion Reach, Obsidian | 244, 161, 293, 262 | 257, 343, 357, 592 |
  | the same: Cryosphere, Nova Forge, Eclipse | 208, 256, 746 | 296, 450, 744 |
  | a won run, s (median) | 709 | 695 |

  Raider hull ×1, 0.7, 0.55, 0.4, 0.3, 0.5, 0.6, 0.5 by step (before ×1 to
  Obsidian, 2.2, 2.8, 3), flagships ×1, 0.7, 1, 0.5, 0.6, 1, 1, 0.45 (before
  1, 1, 1.8, 1.3, 2, 4, 4, 2). Tried on the way: the old hull lost all 12 runs
  (Verdant to Obsidian); ×0.75 to 0.5 up to Obsidian, then 1.1, 1.4, 1.5, also
  0 of 12 (Obsidian and later); the factors above with Eclipse at 0.6 (flagship
  0.5) 4 of 12, at 0.42 (0.4) 8 of 12. The middle worlds cost more than
  before, not less, as the kit fights them with fewer levels. CHILL (seeds
  1–3): 3 won, 1 death (with the builds' numbers and Reactor tuning: 3 won, no death). With the
  trade-off card taken at every break (NORMAL, seeds 1–8): 3 of 8 won.

## What each world opens

Every ship, gun and module level goes on sale in a world of its own, and
reaching that world opens it at every shop from then on, in the arcade and the
campaign alike (`src/js/tech.js`). The world reached (`world_reached`) is in
the arcade the run's step, and from a world's cleared screen on the next one,
as its depot is the way into it; in the campaign the furthest world visited
(`campaign.visited`) or that a chapter claimed took the pilot to, so an old
save opens what its trips earned. What a save already owns beyond that stays its own and flies
or fires as before; only buying it, or one more of it, waits. In the campaign
the rank still licenses ships and guns on top; the arcade's free gun tier for
each world cleared stays, up to the tier the next step opens: 2 in Dustfall,
3 Ion Reach, 4 Obsidian, 5 Nova Forge (`gun_tier_opens` in `src/js/tech.js`;
the play log of v0.9.0 had every gun at tier 5 after Ion Reach). Tier 4 waits
for Obsidian, not Cryosphere: with a plasma kit a tier lower the bot could not
clear Obsidian's siege on any of three seeds.

- Ships and guns: `opens` on each ship (`src/js/ships/`) and gun
  (`weapon_catalog`), a world tier.
- Module levels: level L of a module with M levels opens at world
  round((L − 1)/M × 8) (`module_level_opens`): 2 levels Haven, Obsidian; 3
  levels Haven, Ion Reach, Cryosphere; 4 Haven, Dustfall, Obsidian, Nova
  Forge; 5 Haven, Dustfall, Ion Reach, Cryosphere, Nova Forge; 7 one a world
  from Haven to Eclipse, Obsidian skipped. Phase armor and the Shield
  capacitor name their own (`opens: [0, 1, 4]`): Haven, Verdant, Obsidian. With
  the formula's Ion Reach and Cryosphere, the gate to Ion Reach (defence 3,
  from Verdant or Dustfall) and those to Cryosphere and Nova Forge (defence 5,
  from Obsidian) would let in only a pilot flying the Viper or the Bastion.

| World | Opens |
|---|---|
| Haven | Wisp Scout, Kestrel Courier, Pulse cannon, Shard shotgun, level 1 of every module (23) |
| Verdant | Viper Interceptor, Ion disruptor, 3 module levels (magnet 2, Phase armor 2, Shield capacitor 2) |
| Dustfall | Mule Prospector, 4 module levels (magnet 3, Hotter plasma 2, Booster reservoir 2, Radiation lining 2) |
| Ion Reach | Bastion Gunship, Lance railgun, Seeker launcher, 17 module levels (level 2 of the 15 three-level modules, magnet 4, Hotter plasma 3) |
| Obsidian | Flux beam, 6 module levels (Prism 2, Guided plasma 2, Phase armor 3, Shield capacitor 3, Booster reservoir 3, Radiation lining 3) |
| Cryosphere | Aurora Cruiser, 17 module levels (level 3 of the 15 three-level modules, magnet 5, Hotter plasma 4) |
| Nova Forge | 4 module levels (magnet 6, Hotter plasma 5, Booster reservoir 4, Radiation lining 4) |
| Eclipse | magnet 7 |

- What a world opens is said once: in the arcade's depot before it, under the
  next world's rules (New on sale Bastion Gunship, Lance railgun, Seeker
  launcher, 17 module levels); in the campaign by a toast as you first arrive
  (Now on sale · ... · at every station). An item not yet open shows its
  world in a lock badge where a rank-locked gun shows its rank (Opens in Ion
  Reach), and cannot be bought.
- Why the arcade opens a world at the depot before it, not on arrival: its
  depot between worlds is where a run shops. Opened on arrival, what a world
  opens is bought only after it is cleared, and Ion Reach (the first raider
  shields, a flagship of 18 900) became a wall: `bin/playtest`'s bot died
  three times there in two seeds of three (NORMAL), where it had cleared it
  with no death before.
- The campaign's story still works (checked by hand against the gates'
  needs, `allowed_world`): each gate is met with what the world before it
  opens. The Obsidian gate's gun that bites (the Seeker or the rail) opens in
  Ion Reach, where chapter 4 brings its Vanguard licence; Nova Forge's 80%
  radiation from Obsidian asks for a hull with 20% of its own (the Mule or the
  Bastion) as Radiation lining 4 opens in Nova Forge itself. The guide's plan
  (`preparation_plan` in `src/js/guide.js`) names only what is on sale: module
  levels up to what is open, a gun or a protected hull you own or that is open.

- Measured (`bin/playtest`'s bot, NORMAL, seeds 1 to 3, before and after;
  the bot now arms each empty mount with one more of its gun, keeps its
  mounts when it buys a sturdier ship, and buys the rest of the shop once the
  fight's core is bought):

  | | before | after |
  |---|---|---|
  | runs won, deaths | 1 of 3; 0, 3, 3 (all in Eclipse) | 3 of 3; 0, 0, 0 |
  | run, s | 616, 619, 574 | 720, 509, 634 |
  | Ion Reach, s | 79, 76, 88 | 102, 67, 80 |
  | Obsidian, Cryosphere, s | 67 and 69, 71 and 58, 50 and 70 | 137 and 115, 59 and 48, 54 and 89 |
  | Nova Forge, Eclipse, s | 69 and 50, 128 and 172, 61 and 176 | 76 and 57, 48 and 50, 59 and 61 |
  | left after the Cryosphere depot (levels + ships, salvage kept) | 29 + 3, 2339; 32 + 3, 1231; 34 + 3, 2678 | 32 + 3, 2589; 15 + 2, 12; 28 + 3, 2118 |
  | the shop ran out | never | seed 2 at the Nova Forge depot (7.7 min), the others never |
  | salvage left at the end | 861, 607, 605 | 1353, 3469, 854 |

  The bot is a poorer shopper than the play logs' pilots (it saves for the
  next ship and never maxed out before), so it shows the shape, not the
  pilots' pace: nothing can run out before the depot ahead of Eclipse, and it
  did there once. Its deaths went because what a world locks pushes it to a
  two-gun ship sooner, and the later worlds still take it about a minute.
  OVERLOAD: the bot dies three times in Haven in every seed, before and after
  (Haven's shop is the same), so it cannot say whether OVERLOAD got easier;
  its raider growth (`arcade_modes.overload.growth`) stays 0. The campaign
  has no bot in `bin/playtest`; its gates were checked by hand (above).

## Salvage in

Salvage (◆) is the one currency.

- **Kills:** a raider drops an artifact 76% of the time (in the arcade ×0.175
  in Free, where a world's own game pays most, ×0.75 on a Scroll lane:
  `arcade_kill_drop_k`), worth
  2 + wave / 4 (rounded down; in the arcade the step's wave, 1 + 2 × step,
  `threat_wave`): 2 in Haven and Verdant, 3 in Dustfall and Ion
  Reach, 4 in Obsidian and Cryosphere, 5 in Nova Forge and Eclipse. Shards drop
  none. A flagship drops 12 artifacts of 10. (`base_damage_enemy` in
  `src/js/combat.js`.) The Relic processor adds 25% a level.
- **Rocks:** a broken ore rock drops 3 artifacts of 4 + wave / 5 (2 in an
  arcade Free world, `arcade_free_rock_drops`; a cache there holds 3, not 5)
  (`base_damage_ore` in `src/js/render.js`); a broken drifting rock or wreck
  one of 2. A Dustfall cliff that falls (Scroll) drops 2 of them and one more
  a raider it crushed ([Dustfall's cliffs](#dustfalls-cliffs)).
- **Arcade:** a cleared world pays 80 + 40 × the step, so 80 for
  the first world up to 320 for the seventh (`arcade_clear_bonus`); Eclipse ends the run.
  Salvage left at the end scores 10 points each (`arcade_salvage_points`).
- **Campaign:** you start with 90. Contracts pay most (see
  [goals.md](goals.md)); a raider may also spill cargo (`cargo_spill` in
  `src/js/resources.js`: 15% for most, 30% shooters, 50% tanks, always a
  flagship), and cargo sells at stations.

What a world paid the bot on NORMAL, its bonus aside (`bin/playtest`,
2026-12-23: three runs in Free, each through the worlds in an order of its own,
and one on Scroll). In Free most of it comes from the world's own game, and more
of it the later in the run the world is flown:

| World | Its game, in Free | Picked up, in Free | Picked up, on a lane |
|---|---|---|---|
| Haven | crashes: 225 as the 1st world, 1 258 and 1 302 as the 3rd | 359 to 585 | 730 |
| Verdant | fires: 614 as the 1st, 678 as the 2nd, 1 672 as the 7th | 352 to 834 | 688 |
| Dustfall | the worm's meals: 1 381 as the 3rd, 1 655 and 2 134 as the 4th | 212 to 308 | 1 133 |
| Ion Reach | loops: 740 as the 4th, 712 as the 6th, 817 as the 7th | 416 to 656 | 1 087 |
| Obsidian | the ball's blows: 802 and 945 as the 2nd, 968 as the 5th | 120 to 136 | 1 213 |
| Cryosphere | the clock's stops: 1 229 as the 5th, 1 152 and 1 240 as the 6th | 144 to 160 | 986 |
| Nova Forge | the crews: 210 as the 1st, 450 as the 5th, 570 as the 7th | 186 to 506 | 1 413 |
| Eclipse | what the light burns: 2 594 to 2 734 as the 8th | 120 to 130 | 683, and 144 for raiders its hole took |

The Free runs took 24 to 28 minutes and ended with 3 700 to 5 200 unspent, the
one on Scroll 41 minutes with 1 495.

## Salvage out

| What | Arcade | Campaign |
|---|---|---|
| Repair | Full repair 60 | free on docking |
| A life back | 1500, and 1000 more for each bought before in the run, while a life is lost (`arcade_life_price`) | none |
| Ships | half the campaign price, rounded to 10 (`arcade_ship_price`): 180, 430, 530, 1150, 2800; from the world that opens it | the price above, gated by rank and by the world that opens it |
| Guns | 120 + 45 × rating, no rank; from the world that opens it | the price above, gated by rank and by the world that opens it; each more of a gun the same (the cannon 120) |
| Gun tier | free, one per world cleared, up to the tier the next world opens: 2 in Dustfall, 3 Ion Reach, 4 Obsidian, 5 Nova Forge (`gun_tier_open`) | (130 + 22% of price) × tier × 1.5 |
| Modules, supplies | the tables above; a module level from the world that opens it, and it works installed, within the reactor's power ([The arcade's power budget](#the-arcades-power-budget)) | the same, every level installed |

- A save from before 2026-11-14 may own what was taken out that day: mining
  drones (45 each past the two every pilot began with), their tiers (Hauler
  220, Harvester 520), the builder drone (150), mining outposts (120 and 6
  ore) and defense platforms (160 and 4 ore), transport lines (350). Loading
  it pays all of that back, the ore into the hold or sold at the structure's
  world's plain price when there is no room, with what the outposts' stores
  and the lines' holds kept (`checkpoint_without_strategy` in
  `src/js/checkpoint.js`).

## Trade

- Each world has its own prices for refined ore, energy cells and relic
  components (`world.prices`). You buy at that price and sell at that
  price −2.
- Each world imports one good (`expedition.import`); its demand starts at
  80 + 20 × the world's index. While it lasts, a sale pays +6 a unit (up to
  the demand left), and the buying price there is +6 too. Demand
  comes back by 10 units every 90 seconds of flight (`src/js/expedition.js`).
- Each world's own resource (Haven iron 16 up to Void matter 60, `resources`
  in `src/js/resources.js`) sells for 60% of its worth at home and 30% more
  for each world farther along the list; it is never bought.
- Where: `market_price`, `trade_total` in `src/js/trade.js`;
  `commodity_base_price` in `src/js/resources.js`.

## Mining

In the campaign your guns mine: a shot, a missile or the pulse that lands on
an ore rock cuts it by its damage (the arcade's rocks break and drop salvage,
[Salvage in](#salvage-in)).

- A rock holds a reserve by its size: 8 units of ore for each unit of its
  radius (176 to 368 for a rock 22 to 46 across), a rich rock 2.5 of its
  world's resource (55 to 115) (`ore_reserve` in `src/js/deposits.js`).
- Every 250 of damage frees one unit (`ore_cut_cost`), into the hold at once
  and counted toward a mining stage; the rest of a hit is kept for the next
  unit. With the hold full the rock is still cut, nothing is loaded, and the
  news says CARGO FULL once. The rock's bar is the share of its reserve left,
  and it breaks with its last unit; one of Dustfall then leaves a unit of ore
  more.
- The Mule Prospector's shots count 2.5 times (`mining` in
  `src/js/ships/miner.js`). The pulse and the EMP cut each rock in their
  reach by their own damage (140 and 160 at the start: half a unit a rock).
- Tuned on the start ship (2026-11-10): the Wisp Scout's Pulse cannon (14 a
  bolt, one every 0.19 s), parked where FLY TO OBJECTIVE parks it, no raiders,
  fills its hold of 40 in 146 s. Its two mining drones, since taken out,
  filled it in 143 to 145 s. The story's first mining stage (10 units)
  takes 36 s of fire, 41 s from the scan's beacon with the flight, 47 s with
  Haven's patrols (39 s with the drones). The Mule Prospector with the same
  cannon fills its 150 in 219 s (212 s with its drones).
- A stronger gun mines as much faster as it hits harder.
- When the guns' own aim takes a rock: [principles.md](principles.md).

## Elites and flagships

| | Arcade | Campaign |
|---|---|---|
| Elite | from the mode's first elite world, the leader of every second squadron from wave 2: hull ×3, size ×1.35, shield 40 + 25 × step, drops a repair kit or an EMP; a trick of its world (below) | the target of an `elite` stage: hull ×3.5 (at least 600), armour +12% (at most 72%), shield ×1.6 (at least 80), speed ×0.8; carries missiles in Haven |
| Flagship | 1500 × (1 + 0.6 × step) hull × the design's factor of the step's world on the map's order (so any world's flagship at step 3 has Ion Reach's design) × its own duel's factor over its own design's, for its way to be won (so on the worlds' own order it is the duel's factor: Haven and Verdant 1, Dustfall 0.7, or 2.2 in Free, Ion Reach 2.6, Obsidian 3, or 2.2 in Free, Cryosphere 2.3, or 2.2 in Free, Nova Forge 1.5, Eclipse 4.5, or 2.2 in Free) (CHILL ×0.8, OVERLOAD ×1.25), × a card's factor; fights its world's duel (below); calls escorts and a last stand where its duel has it (66% and 33% for most); on OVERLOAD, overdrive at 15% | 10500 hull, 19000 in Eclipse; three times the world's shield |

- Where: `arcade_elite_make`, `arcade_flagship_spawn`,
  `arcade_flagship_update` in `src/js/arcade.js`; `spawn_operation_enemy` in
  `src/js/operations.js`; `spawn_enemy` in `src/js/campaign.js`.
- Every flagship fights as its world's entry in `boss_designs`
  (`src/js/bosses.js`) has it, an arcade one as its duel changes it (below): a way of moving, a gun between
  attacks, and a cycle of attacks; below 50% hull it roars (1.4 s, a toast
  naming what changes) and runs a second cycle. Each attack shows a tell
  first: a drawn lane, aim lines, a dashed reach, a glow, a swirl. A big
  attack ends in a stall: the hull is exposed for 1.6 to 4.5 s, its shield
  drops and hits do ×1.6 (`boss_hit_factor`, asked by `damage_enemy`).
  Hits that are not shots (a beam, a burst, a wave, a well) grow as a
  raider's do (`raider_hit_scale`) and by the mode's hits; shots are the
  raiders' own (`enemy_fire`), at `raider_shot_speed`'s pace. The mode sets
  the gap between attacks (CHILL ×0.8, OVERLOAD ×1.15, overdrive ×1.3 more),
  never the length of a tell. Drawn attacks aim where you are; only the gun
  between them leads you, as a raider's does.
- The campaign's flagships fight as their world's design, with their own
  hull: with a gunship (rail and two launchers at tier 3), the Ember
  flagship falls in 15 s and the Void Dreadnought in 28 s. The table is the
  campaign's fight; the arcade's duels below change some of it.

  | World | Moves | Attacks | Below 50% | Exposed |
  |---|---|---|---|---|
  | Haven, the Crescent | orbits you at 380 m | wingtip plasma fans; a strafing run down a drawn lane, dropping bolts to both sides | wider fans, a ring with one gap (marked green), two chasers | 2.2 s after a strafe |
  | Verdant, the Thorn Beetle | drifts with the current, lunging sideways | a spiral of spines; spores that drift and burst near you; three rings of thorns | faster spiral, more spores, its eyes burn and it hatches a brood (shards and a splitter) | after the thorns and the brood |
  | Dustfall, the Sawtooth | coasts, overshooting as you do | hatch missiles; side-pod flak; a saw charge leaving dust that bursts | missiles from four hatches, two charges in a row, two lancers | 2.2 to 2.6 s after a charge |
  | Ion Reach, the Storm Wheel | holds 520 m; jumps (a ring marks where) | ion bursts from its four pods; four lightning spokes sweeping a quarter turn, draining your pulse | four pods launched round it: while any flies, the hub takes a third of a hit | 1.6 s after the spokes; 3 s when the last pod falls |
  | Obsidian, the Iron Stair | still, then a heavy step | rail sights that track, lock and fire; a gravity well under you; a broadside of six lanes | five sights, two wells, a double broadside half a lane apart | 2 s after a broadside |
  | Cryosphere, the Frost Crystal | glides round you | ice plates turning round it stop your shots (4 of 6); a spiral of shards; icicles bursting round you; a frost nova that slows you | 5 plates turning faster, a three-arm spiral, more icicles | 2.6 s after the nova, the plates drawn in |
  | Nova Forge, the Furnace | lumbers in to 320 m | a sweeping flame from its vents that heats your guns; embers that leave burning slag; missiles; a flare | twin flames, more slag | 2.6 s after the flare |
  | Eclipse, the Eclipse Eye | hovers at 560 m; jumps | an eye beam turning after you at 0.4 rad/s, draining your pulse; a fan of rail lanes; a singularity pulling you in | two beams, wider fans, more jumps | 4.5 s while it holds the singularity |

- In the arcade each flagship is a duel of its own, a way to win it besides
  its hull (`boss_duels` in `src/js/boss_duels.js`): the line said as it
  appears, the HUD's card says what to go for now and an edge marker points
  at it off the screen. Its hull carries the duel's factor, for time to fight
  the duel through both its halves. While the flagship turns your shots from
  where you are (armour, blade, ice, a shut dome, a plate of its shell) and
  it is the nearest raider, the guns take the nearest other raider within
  650 m; a nest within 760 m is taken before the Beetle (`boss_duel_aim`).
  A part of a duel (a nest) goes with its flagship. When the flagship falls,
  its own drop (12 × 10 salvage) is drawn in (`boss_duel_watch`): a duel
  keeps you at a gap, a weak point or the edge rather than at its hull, and
  the flagship is often the last ship, so the world cleared at once and its
  drop was lost (the bot's salvage at Haven's depot was 120 short). Drawing
  in all the salvage lying round gave the bot half as much again as the base
  there, so only the flagship's is.

  | World | The duel | Its fight changes | Escorts |
  |---|---|---|---|
  | Haven, the Crescent | in Free it is the engine of a train, and only a crash into its own wagons opens it ([Haven's great train](#havens-great-train)); on a lane it has no duel and fights as in the campaign | in Free 2 s between attacks (the campaign's 1.1), fans and no strafe; on a lane the campaign's | 50%, no last stand |
  | Verdant, the Thorn Beetle | in Free it is a hive that flies, and only a fire of its own swarm beside it opens it ([Verdant's swarm](#verdants-swarm)); on a lane 2, 3, 3 nests 600 m round it, unarmed, a tenth of its hull each; while one stands grown, a shield round the Beetle stops every hit; at half its hull 1, 2, 2 more sprout, and the shield rises again 2.5 s later | as the campaign's | 50%, no last stand |
  | Dustfall, the Sawtooth | in Free only the worm can bite it, once its saw is stuck in the sand ([Dustfall's worm](#dustfalls-worm)); on a lane its blade lets half of a shot through; a charge that ends on a rock stuns it 4.5, 3.6, 3.2 s, hits ×2; the rock in its lane is lit while it winds up | in Free saw charge, flak, charge, then two charges in a row; on a lane saw charge, hatch missiles, charge, flak; then two charges in a row, more missiles; two lancers at half | 40%, in Free 50%, no last stand |
  | Ion Reach, the Storm Wheel | in Free it rolls over the web and only a loop of lightning opens it ([Ion Reach's web of pylons](#ion-reachs-web-of-pylons)); on a lane a shell of six plates with two gaps turns round its core at 0.32 rad/s and stops your shots; below half eight plates, two gaps, 0.45 rad/s, turning back every 6 s; lit lanes show the gaps | its spokes become arcs: lightning out to 700 m across each plate's side, 12 a hit and your pulse drained, safe in the gaps; no pods | 50%, no last stand |
  | Obsidian, the Iron Stair | in Free only the ball opens it, a step with each blow ([Obsidian's wrecking ball](#obsidians-wrecking-ball)); on a lane it stands still and turns its bow to you at 0.3 rad/s; armour stops your shots but at one weak point, each a quarter of its hull, opening in turn at its stern, a flank, the other flank, its bow; a broken one opens the hull 2 s | in Free three rail sights that track, a broadside, and a gravity well in its second half, 2 s between attacks; on a lane three rail sights, never five; they hold fire while you are more than 1.1 rad off its bow; 1.8 s between attacks | 50%, no last stand |
  | Cryosphere, the Frost Crystal | in Free only what is shot at you there opens it, its six arms first, then its heart ([Cryosphere's stopped clock](#cryospheres-stopped-clock)); on a lane ice lets 15% of a hit through; it glows (×1.5) after its spiral, while it gathers its nova and 3 s after it, and while it roars at half | in Free wreaths of icicles that hang round it and aim as you stop, and the clock's hands once its arms are off; on a lane no plates; its nova gathers 2.4 s (the campaign's 1.4) | in Free none; on a lane 66%, 33% |
  | Nova Forge, the Furnace | in Free it holds the last gate ([Nova Forge's star](#nova-forges-star)); on a lane a ring of fire 1400 m round the fight closes to 620, 500, 440 m as it heats (75% of its hull lost and the time: 240 s, 150 s in its second half); outside it, 10 a hit and your guns heat 30 a second; it keeps inside | as the campaign's | 50%, 20% |
  | Eclipse, the Eclipse Eye | in Free no gun marks it: what burns beside it does, and at half its hull it takes the sun from you ([Eclipse's stolen sun](#eclipses-stolen-sun)); on a lane it keeps to the black hole's edge at 1.3 radii, its jumps too; its dome opens only while you are 1 to 1.8 radii from the hole's centre, 15% of a hit through otherwise; a surge makes the hole pull ×1.35 for 4.5 s, the dome wide open | in Free its gaze, in which your light goes out, and a storm of shades; on a lane a surge in place of the singularity | in Free none; on a lane 66%, 33% |

- Arcade elites have a trick of their world, every 5 to 7 s while you are
  within 750 m, of the same kinds (`elite_tricks`): Haven a three-bolt
  burst, Verdant two spores, Dustfall a charge, Ion Reach and Eclipse a
  jump, Obsidian a locked rail sight, Cryosphere a small frost ring, Nova
  Forge three embers. From wave 2, 35% of the lines and pincers fly mixed:
  a second type of the world's mix in every other place
  (`arcade_squad_mix`).
- Contract enemies grow with the contract's level: +12% hull a level past the
  first, up to ten levels (`spawn_operation_enemy`).
- A chapter's flagship keeps the damage you dealt it: towed home or docked,
  you find it as you left it (`boss_hp` on the contract, kept by
  `src/js/navigation.js`, and carried past the autosave by the tow in
  `src/js/checkpoint.js`). Before, it came back whole after each tow, or as
  it was at the autosave up to 15 s before: in chapter 16 a story pilot
  (the Aurora Cruiser, two Lance railguns at tier 5, every module) took the
  reborn dreadnought (29 640 hull) to half in each life, died ten times in
  13 minutes without killing it, and the bot gave the chapter up. After, the
  same pilot kills it in its second life. Its bar names the ship the stage
  sends you after (`boss` on the stage): the Helios warship of chapter 15
  was shown as the Ember flagship.

## The arcade's difficulty rows

| Row | CHILL | NORMAL | OVERLOAD |
|---|---|---|---|
| extra raiders a squadron | 0 | 1 | 2 |
| extra raiders a wave | 0 | 3 | 5 |
| gap between squadrons | ×1 | ×0.8 | ×0.7 |
| first world with elites | Verdant | Haven | Haven |
| repairs that still drop | all | 35% | none |
| repair kits at the start | 2 | 1 | 1 |
| plasma raiders fire | no | yes | yes |
| raider gun cooldown | ×1 | ×0.45 | ×0.4 |
| raider shot damage (a missile: the blast row) | ×1 | ×1.3 | ×1.75 |
| raider hull | ×1 | ×1.5 | ×1.8 |
| raider hull growth a world past Haven | +10% | +15% | none |
| share of the world's shop on raider and flagship hull (`arcade_shop_hull`) | half | all | all |
| share of the world's armour and shield | 80% | 80% | 50% |
| blast damage to you (a ship's explosion, a raider missile) | ×0.8 | ×0.65 | ×1.2 |
| raiders grow with your gun tier | no | no | +22% a tier |
| raiders grow a world past the one your guns first stood at tier 5 (Free; not in the run's last world) | +12%, at most +30% | +12%, at most +30% | +12%, at most +30% |
| flagship overdrive | no | no | yes |
| marksmen (a factor on the world's share) | ×0.5 | ×1 | ×1.3 |
| a crowd's hit in a Free world (on top of [Your ship](#your-ship)'s, Crowds: `arcade_hit_share`) | ×0.7 | ×0.7 | ×0.5 |

- NORMAL's shots came down from ×1.6 and its blasts from ×0.8 on 2026-10-20 (the author: "at Standard it is like
  hardcore, no fun"; 3 of their 5 deaths that night were to Dustfall's missiles): the bot then won 8 Free runs of 8
  and 7 Scroll runs of 8 (3 of 4 each before), Dustfall's damage taken in Free about halved (317 to 167).
- Where: `arcade_modes` in `src/js/arcade.js`; the menu's line for each mode
  is `sync_mode_note`.
- **Lives:** a run has 3 on every row (`arcade_lives` in
  `src/js/arcade.js`). A death costs one; with lives left its screen offers
  to retry the world (in Free from the stage it was at, on a lane from its
  start), as the run stood when it began but with the lives the run has now (`arcade_retry`); the depot opens
  first, with that world's salvage and kit, and its button (Retry <world>)
  starts it, so another kit can be tried (the author, 2026-10-19); the HUD
  blinks the one lost for 2.4 s (`arcade_life_flash`). The last ends the
  run: its score is weighed against the best and recorded if it beats it
  (`save_best`, as every death and the finale do). A save keeps the lives
  (`arcade_snapshot`); one from before lives loads with all three. The bot
  (bin/playtest) plays by the same lives. Before them it allowed three
  deaths in each world, so the runs counted won below with deaths in two
  worlds or more would be lost now. Measured with lives (NORMAL, seeds
  1–12): 5 of 12 won instead of 8; of the 7 lost, 4 lost all three lives
  in Eclipse and one in Verdant, as the old rule would have lost them too,
  and 2 lost them across two worlds (Obsidian twice then Eclipse, Haven then
  Eclipse twice).
- A raider's hull is the first table's (`base_spawn_enemy`, without the
  campaign's ×2) × the mode's hull × (1 + growth × step) × the
  step's shop × (1 + 0.12 a world past a full kit, at most 1.3, but in the last world: `arcade_late_k`), so on NORMAL an Eclipse raider has ×2.05 and ×0.5 on top of the
  mode's ×1.5; the flagship keeps its own scale but for the shop
  (`arcade_hull_scale`). The shop (`arcade_shop_hull`, `arcade_shop_flagship`)
  since the power budget: raiders ×1, 0.7, 0.55, 0.4, 0.3, 0.5, 0.6, 0.5 by
  step; flagships ×1, 0.7, 1, 0.5, 0.6, 1, 1, 0.45 ([The arcade's power
  budget](#the-arcades-power-budget)). Before it, with every level bought and
  installed: raiders ×1 to Obsidian, then ×2.2 Cryosphere, ×2.8 Nova Forge, ×3
  Eclipse; flagships ×1, 1, 1.8, 1.3, 2, 4, 4, 2. From Obsidian on a world sells the
  gunship's third mount, Prism 2, the cruiser's fourth and the top gun tiers,
  and a play log of v0.9.0 (NORMAL, 0 deaths, 19 min) killed a raider there in
  0.4–0.6 s against 1.7 s before, a flagship in 2–13 s. Measured after it
  (bin/playtest, seeds 1–3): NORMAL 793–824 s instead of 572–651, two of three
  won (the third reached Nova Forge's depot 22 short of the cruiser and died
  three times in Eclipse; seed 1 lost two lives in Obsidian's siege); CHILL
  626–633 s, no deaths. OVERLOAD carries the shop too since v0.10.3: its growth
  with your gun tier stops at tier 5, and a play log of v0.10.2 there (16.6
  min, no deaths) lost no hull from Cryosphere on. Its Eclipse flagship that
  died in 2 s had fallen into the black hole: raiders spawned within the
  hole's reach of you and the core took them. No raider spawns
  within 1.5 × a hole's radius now (`base_spawn_enemy`, the campaign too), and
  the arcade's flagship is neither pulled nor taken by a core. Measured after
  it (NORMAL seeds 1–3): Eclipse 114–129 s instead of 49–112, its flagship
  wave a real fight (643–1283 hull); two of three won. The bot cannot clear
  OVERLOAD's Haven, so OVERLOAD waits on a play log. Raiders carry
  the mode's share of the world's armour and shield, elites of its armour
  (`defense`, read in `arcade_update` and `arcade_elite_make`). Radiation is
  35% of the campaign's (`arcade_radiation`).
- Measured (a bot through the keyboard, NORMAL, 4 runs each of a careful and
  a casual player, before growth and with the share at 50%, then as now):
  8 of 8 runs won instead of 7 of 8. From Dustfall to Nova Forge a world
  costs the careful player 40 to 65 hull and shield instead of 21 to 48, and
  the casual one 72 to 195 instead of 37 to 74. Eclipse costs them 533 and
  705 instead of 163 and 153, with one casual death there. Haven and
  Verdant (no armour or shield to speak of) stay as they were. A run takes
  394 to 448 s instead of 368 to 486. CHILL: still no deaths, Eclipse 90
  instead of 44. OVERLOAD is unchanged. The cost: with the railgun or the
  beam instead of the cannon (one run each) the careful player now dies
  three times in Eclipse, where both got through before. Why: problem 1 of
  [playtest-2026-10-05.md](playtest-2026-10-05.md).
- A wave holds 10 + step + 4 per wave past the first, up to the third, + the
  mode's extra raiders (`arcade_wave_size`): on NORMAL 13 in Haven's first wave,
  24 in Eclipse's second. A Scroll lane's waves are that times their stretch of
  the lane ([The arcade's Scroll kind](#the-arcades-scroll-kind)); in Free only
  Nova Forge's legs go by it, the other worlds have raiders of their own. With
  the world goals gone (2026-10-18) waves 1 and 2
  are full again, and 2 a step made Eclipse's second wave 31: the bot won
  3 runs of 12 (27 deaths in Eclipse); with 1 a step it wins 8 of 12, as
  before, every death in Eclipse. A squadron is
  3 + min(3, step / 2) + min(2, wave − 1) + the mode's extra, and the next
  comes after max(2.6, 5.5 − 0.3 × step) seconds × the mode's gap,
  but not while more than 14 raiders are alive (`arcade_squads_update`).
- Wave 1 is chasers (70%) and shooters; later waves follow the world's mix.
  The type drawn sets how the squadron comes (`arcade_squad_pattern`):
  - a tank (three raiders or more) leads a **wall**, shooters in a row 80 m
    behind it carrying the world's gun, not missiles, or a **convoy**,
    chasers in a ring round it, half and half; two tanks from seven raiders
    on. The escorts keep their places at the tank's pace until it dies or
    you come within 300 m (`arcade_role_steer`);
  - lancers lie in **ambush** (70%, when there are rocks 450 to 1000 m from
    you): still beside the rocks, with no warp flash, until you come within
    420 m, hit one, or 25 s pass;
  - the rest come in a **line** across their heading, 640 m away, or, from
    four raiders on and 35% of the time, in a **pincer**: the line split to
    both sides of you.
- **Packs** (`src/js/arcade_pack.js`): a squadron's chasers, shooters,
  splitters and lancers (three at least; not an elite, an escort or a lurker)
  hunt together. Farther than 300 m (340 m for a shooter) from you, the first
  flies for where you will be, 1.2 times as fast while it is beyond 450 m
  (the **cut-off**); the next two swing to your sides, 300 m out (the
  **flanks**); the rest come in 220 m behind you. Closer, each fights as its
  type does. Hold still or circle within 300 m for 4 s (CHILL 6, OVERLOAD
  3.5) and a pack within 1.2 km closes a **ring** round you: from as far as
  it is (330 to 600 m) down to 230 m (CHILL 270, OVERLOAD 210) at 30 m/s,
  turning slowly, its round drawn; closed, it holds 3 s (CHILL 2, OVERLOAD
  3.5), then breaks and its raiders fight close; it rings you again no sooner
  than 10 s after (CHILL 14, OVERLOAD 9), and opens at once when you are
  150 m out of it. A second pack ringing you joins the first's ring. By
  world (`pack_flanks`, `pack_rings`):

  | | Haven | Verdant | Dustfall | Ion Reach | Obsidian | Cryosphere | Nova Forge | Eclipse |
  |---|---|---|---|---|---|---|---|---|
  | packs | from wave 2 | yes | yes | yes | yes | yes | yes | yes |
  | flanks | – | – | yes | yes | – | yes | yes | – |
  | ring | – | yes | yes | yes | – | yes | yes | – |

  Flanks are kept from Haven and Verdant, as the fanning out of squadrons
  that the packs replace was, and both from the rail worlds, where a slug
  crosses the screen in a quarter second.
- **Raiders with jobs** (`src/js/arcade_raiders.js`, `raider_kinds`): by the
  world's share a squadron gives one of its line raiders' places (two from
  Cryosphere on in a squadron of six or more) to a raider of a kind; a kind
  opens in its world from wave 2 and in every later world from wave 1, twice
  as often in its own world. At most world + 1 of a kind at once (one in
  Haven), and fewer of the slow-to-answer ones in a rail world. CHILL
  brings 60% as many. The campaign has none.

  | | Haven | Verdant | Dustfall | Ion Reach | Obsidian | Cryosphere | Nova Forge | Eclipse |
  |---|---|---|---|---|---|---|---|---|
  | share | 40% | 50% | 55% | 60% | 50% | 65% | 70% | 55% |
  | opens | interceptor | carrier | bulwark | sniper | mine-layer | | | |

  - **Interceptor**: hull 20 + 6 × threat, 95 m/s; near (950 m), it winds up
    for 0.45 s (its engines flare, a dashed arrow shows its way), then
    bursts for 1.1 s at 1.3 × your cruise (CHILL 1.15, OVERLOAD 1.4), never
    above 0.6 × your turbo, turning slowly, then coasts 0.7 s.
  - **Bulwark**: hull 100 + 16 × threat, 1.4 × a tank's shield; an arc of
    ±63° round its front stops your shots, turned to you at 0.75 rad/s
    (CHILL 0.55); your guns pass over a bulwark that faces you for a raider
    up to 350 m farther.
  - **Carrier**: hull 120 + 18 × threat; keeps 520 to 720 m; two drones from
    its bays every 7 s (CHILL 9), 4 at most (CHILL 3), each tied to it by a
    thin line, ringing you at 110 m, darting in, popping on a ram (9 before
    the world's growth); they fall when the carrier dies; it drops 2 salvage
    pieces, the drones none.
  - **Sniper**: keeps 580 to 820 m; a red line follows you for its charge,
    1.6 s (CHILL 2.1, a rail world +0.3), locked for the last 0.35 s; a slug
    of 24 before the world's growth, every 4.5 s (CHILL 6.5); a rock in the
    way grays the line and holds the shot.
  - **Mine-layer**: plans a 700 m lane across your way, 420 m ahead of you
    or through itself when it is farther ahead, and drops a mine every 55 m
    (CHILL 75) along it; a mine arms after 0.9 s, lives 15 s (CHILL 11),
    trips within 60 m, bursts 0.35 s later for up to 18 (before the world's
    growth and the mode's blast) within 85 m; a pulse or an EMP clears the
    mines it passes; 70 at most.

  The run's first of each kind brings a toast that says what it asks of you.
- **Marksmen** (`arcade_marksmen`, `raider_aim`): a share of the raiders
  shows its aim, where you will be when the shot gets there if you keep
  your course (as every raider aims), as a dashed line for the last half
  second before it fires (`arcade_aim_time`, drawn in
  `render_hostile_marks`). Its missiles steer for that point too, and turn
  1.15 times as hard as others (`arcade_marksman_turn`). Holding one
  course, a circle included, gets you hit; turning as the line brightens
  breaks the aim. The share, before the mode's factor:

  | Haven | Verdant | Dustfall | Ion Reach | Obsidian | Cryosphere | Nova Forge | Eclipse |
  |---|---|---|---|---|---|---|---|
  | 0 | 20% | 30% | 30% | 15% | 25% | 20% | 5% |

  An elite is always a marksman where the share is above 0; a flagship and
  a shard never are. The run's first marksman brings a toast that says what
  the line means. The campaign has no marksmen; its raiders lead their
  shots all the same.
- Measured (`bin/playtest`'s bot, NORMAL, seeds 1 to 3, with one more of its
  gun bought for each empty mount; before and after the marksmen and the
  fanning out): all six runs won with no deaths. All damage taken, hull and
  shield: Ion Reach 83 to 149 instead of 10 to 51, Cryosphere 94 to 161
  instead of 45 to 126, Obsidian 131 to 510 instead of 131 to 222, Eclipse
  455 to 689 instead of 243 to 522; Dustfall and Nova Forge stay at 0 to 14,
  as the bot dashes past every missile and a dash's quarter second of grace
  covers it. Raider bolts that hit: Ion Reach 17% instead of 6%, Obsidian 18%
  instead of 9%.
- Measured (the same bot, NORMAL, seeds 1 to 6, with one more of its gun
  for each empty mount; before and after a dash stopped covering blasts,
  missile raiders reloaded twice as slowly and a missile's blast took the
  mode's blast factor instead of its shot factor): all damage, hull and
  shield, Dustfall 79 to 130 instead of 0 to 19, Nova Forge 100 to 325
  instead of 0 to 56; most of it lands on the shield (hull 0 to 29 in
  Dustfall, 0 to 268 in Nova Forge). Missiles now cost something from Verdant
  on: Ion Reach 36 to 155 (57 to 149 before), Cryosphere 76 to 269 (84 to
  161). Seeds 1, 2, 3 and 6 are won with no deaths, seed 6 lost before;
  Eclipse costs them 321 to 820 instead of 455 to 689. Seeds 4 and 5 die
  three times in Eclipse, as they did before (2227 and 2241 then, 1961 and
  1981 now, most of it rail slugs): a wall for this bot that seeds 1 to 3
  had hidden. Tried and dropped: a dash that covered nothing for 1.5 s
  after the last (the first round) made the rail worlds walls; the blast at
  the shot factor (×1.6) with missiles at their old pace cost Nova Forge
  three deaths in every seed; at ×1.2 with the slower reload it walled Nova
  Forge for seeds 4 and 5, whose repairs had left them one gun. CHILL seed
  1: still no deaths, Dustfall 52 and Nova Forge 51 instead of 9 and 0.
  OVERLOAD was lost before on seeds 1 and 2 (three deaths in Eclipse); seed
  2 still reaches Eclipse and dies there, seed 1 now dies three times in
  Dustfall, after three deaths in Haven and Verdant.
- A Scroll lane's second half (its wave 2) draws an **event** from the world's
  pool (`arcade_event_pools` in `src/js/arcade_events.js`), with a toast and a
  mark on the map, in every world but the run's last; it ends with the wave. A
  Free world has none: what happens there is its own game's.

  | Event | What it does | Worlds |
  |---|---|---|
  | Convoy | an unarmed freighter (a tank's hull ×4) across the screen's front half at 60 m/s, gone once it is out of the view; 6 artifacts of 8 + 2 × step if caught | Haven, Verdant, Dustfall, Ion Reach, Cryosphere |
  | Fleeing ace | an elite, 30% faster, jumps away after 20 s; 4 artifacts of 10 + 2 × step if caught | Haven, Ion Reach, Obsidian, Cryosphere, Nova Forge, Eclipse |
  | Jammer | a gunner with twice the hull, from past the lane's front edge; while it lives the minimap and the radar show only it | Verdant, Dustfall, Obsidian |
  | Heat surge | every 6 s a line of 8 vents, 1400 m long, across the lane 260 m ahead of you; each warns for 1.4 s, then bursts for 22 within 80 m | Nova Forge, Eclipse |

  The ion storm (your shield at 0 for the wave, wherever you were) went on
  2026-10-15: there was no answer to it, and it undid Ion Reach's own storms.
- A ship that explodes sends a front 900 m/s over 1.8 × its blast size; each
  hull it reaches is hurt, less with distance, and shoved (`src/js/blasts.js`):
  - the hurt at the middle: a chaser 10, a tank 26, a flagship 50, an elite
    ×1.5, times the mode's `blast` for you and twice that for a raider, so a
    crowd goes up in a chain while your hull takes what it took before;
  - the shove at the middle, for a hull of weight 1 (radius 14): 100 + 4 ×
    blast size m/s (a raider's 260, a tank's 390, a flagship's 980), divided
    by the hull's weight (by area; a tank, bulwark and carrier ×1.6, a
    flagship ×4; your ship by its size, never under 1), at most 1.6 times it
    and never past 500 m/s (300 for your ship, so a blast by Eclipse's hole
    cannot throw you deep into its pull), dying to a quarter in a second;
  - a mine: 85 m, 18 at the middle and half at the rim (as before), a shove of
    260; a Heat surge vent: its 22 to the raiders over it and a shove; a
    flagship's mine and a missile's blast: a shove only.
- A crash hurts by its closing speed past 50 m/s, 0.12 a m/s, by the other
  hull's share of the two weights (at most 1.5 times, a rock twice): a
  raider thrown at 200 m/s into one of its weight at rest takes 18 and gives
  18; you at cruise into a chaser coming at you, about 50 to it. Raiders hurt
  each other only when one is thrown loose (its shove past 60 m/s). A ram
  throws your ship back at most 200 m/s, a flagship's too.
- **On a Scroll lane Eclipse is the gravity world** (`src/js/arcade_gravity.js`; in Free
  it has no hole any more; the numbers here were taken when it had one there: one hole of
  560 m, core 56 m, its pull reaching 2260 m: 131 m/s at
  600 m from the centre, 490 at 300). A toast as the world begins says so:
  "it bends every shot · pass close to the hole to sling · lead raiders in".
  - **Shots bend.** On top of the pull that moves everything, a shot's way
    curves toward the hole by 1.2 × 10⁻⁶ rad a metre for each m/s of pull
    across it (`arcade_shot_bend`), the same curve at any speed. A bolt of
    1100 m/s aimed to pass 600 m from the centre turns 33° (15° with the pull
    alone), aimed at 1 km 22° (11°); a rail slug of 2600 m/s 14° at 600 m
    (3°); one aimed within 400 m swings round into the core, which takes it.
    Your shots and the raiders' alike, missiles too (their guidance steers
    back); a flagship's shots and a marksman's keep the line they showed.
    Twice the bend whipped a bolt aimed at 600 m 120° round the core.
  - **The slingshot.** Within 1.5 radii of the centre (840 m) and 120 m
    clear of the core, the part of your flight across the pull builds extra
    speed: pull ÷ cruise × 0.45 of cruise a second, at most +60%; diving
    straight in builds none. It holds 1 s after the pass, then fades by 40%
    of cruise a second; B drops it, and the ship turns as it does at cruise
    (`arcade_sling_*`). A pass at 550–650 m reaches it in 3 s; SLINGSHOT
    shows once a pass, at +20%. The core still kills.
  - **Raiders mind the pull, but not while closing on you.** Within 1.8
    radii of the centre (1010 m) a raider's way leans outward by the pull
    over its speed × 1.5 (`arcade_mind_band`, `arcade_mind_lean`): it holds
    off at the edge rather than drift in (before, nothing steered them out).
    One within 500 m of you and heading at you (within 72°: an attack run, a
    chaser coming in; `arcade_lure_reach`, `arcade_lure_heading`) forgets
    the pull, and the hole pulls it ×1.5 (`arcade_lure_pull`), so a chaser
    of 165 m/s cannot pull out within about 800 m of the centre instead of
    480: lead it past the hole. The flagship, as before, is neither pulled
    nor taken, and holds its place itself. A raider the core takes is a kill
    as before, and its drop, which fell in with it, is paid instead: 150
    points and 6 salvage, SWALLOWED over where it fell.
  - Measured (bin/playtest, NORMAL, seeds 1–12, against the build before
    it run beside it): 7 runs of 12 won instead of 6, 21 deaths in Eclipse
    instead of 22 (6 elsewhere in both), Eclipse 66–323 s instead of
    61–245; the hole took 339 of the bot's 1891 Eclipse kills (18%). The
    bot keeps 1.6 radii off the hole, so it never slings. With every raider
    careless near you (900 m, any heading) a pilot circling at 600 m let
    the hole take a whole first wave in about 5 s, and the bot won 9 of 12.
  - Circling against fighting away from the hole (build/dev.html, no god
    mode, a cruiser with four tier-5 cannons and the bot's Eclipse modules,
    340 hull and 205 shield, three tries each): wave 1 (20 raiders) circled
    with the stick took 14–18 s, the hole 6–13 of them, 17–34 hull and
    shield lost; circled with the keys' eight ways 18–19 s, 2–5, 26–51;
    the bot's way away from it 17–23 s, none, 58–77. Wave 2 (24): circled
    9–16 s, 6–12 swallowed, 0–70 lost; away 17–25 s, 94–392 lost. Most of
    the loss is raiders' shots either way: led for a straight flight, they
    miss a ship going round, and the raiders that mind the pull keep 400 m
    or more off it. The circle's price is the core, which a slip costs.

NORMAL in numbers, a row a step (named for the world flown at it on the map's
order; any world flown at that step has its numbers):

| World | chaser | tank | armour, shield (tank) | elite shield | flagship | raiders a wave | squadron | gap (s) | clear bonus |
|---|---|---|---|---|---|---|---|---|---|
| Haven | 44 | 140 | 0%, 0 | 40 | 1500 | 13 / 17 / 21 | 4 / 5 / 6 | 4.40 | 80 |
| Verdant | 52 | 144 | 10%, 0 | 65 | 1680 | 15 / 19 / 23 | 4 / 5 / 6 | 4.16 | 120 |
| Dustfall | 61 | 156 | 20%, 0 | 90 | 3300 | 17 / 21 / 25 | 5 / 6 / 7 | 3.92 | 160 |
| Ion Reach | 62 | 149 | 16%, 52 (73) | 115 | 9450 | 19 / 23 / 27 | 5 / 6 / 7 | 3.68 | 200 |
| Obsidian | 61 | 142 | 40%, 36 (50) | 140 | 9180 | 21 / 25 / 29 | 6 / 7 / 8 | 3.44 | 240 |
| Cryosphere | 130 | 292 | 28%, 112 (157) | 165 | 7500 | 23 / 27 / 31 | 6 / 7 / 8 | 3.20 | 280 |
| Nova Forge | 193 | 426 | 48%, 72 (101) | 190 | 8625 | 25 / 29 / 33 | 7 / 8 / 9 | 2.96 | 320 |
| Eclipse | 196 | 423 | 52%, 160 (224) | 215 | 9126 | 27 / 31 / 35 | 7 / 8 / 9 | 2.72 | (run ends) |

## Dustfall's cliffs

On its Scroll lane Dustfall is the world where you change the ground, not only
shoot what flies over it (`src/js/arcade_cliffs.js`; the campaign has none, and
in Free the world is [its worm's](#dustfalls-worm)).

- **Six cliffs** (`cliff_count`), 115 to 150 m across in radius
  (`cliff_size`), one to each sixth of the lane, 500 to 900 m to either side of
  its middle in turn, 1.1 km apart, each leaning across the lane, the same every
  visit (their own seed). The ore rocks under a cliff and down its fall zone go,
  so the zone is bare ground until the cliff falls.
- **The fall zone:** from the cliff's middle 520 m out past its face
  (`cliff_reach`), as wide as the cliff at its foot and 130 m wider each
  side at its far end (`cliff_spread`); drawn faint, warmer with a raider
  under it, red while it rumbles and falls.
- **Hull:** 180 × the mode's raider hull × (1 + its growth × step)
  (`cliff_hull`): 351 at NORMAL's third step, 2.3 s of two cannons, 4.7 s
  of the first gun; CHILL 216 to 238. A bar over it once hit, orange once it
  is **primed** (a quarter left, `cliff_primed`). Your shots, the pulse and
  your missiles wear it down to primed; the last quarter gives only to the
  guns while they aim at its crack. Raiders' shots stop on it and do not wear
  it (Dustfall's `solid` rule wears its ore rocks only).
- **The guns aim at a crack** within 600 m of its face (`cliff_aim_reach`)
  when two raiders are under it (`cliff_aim_least`), or one once it is
  primed, and you are out of its zone (60 m to spare); or when you point at
  the cliff. With nothing else near they wear a cliff down to primed, as
  they shoot rocks.
- **The fall:** broken, it rumbles 0.6 s (`cliff_rumble`, a red ring and
  ROCKFALL), then the fall runs down the zone at 2 km/s (`cliff_fall_pace`)
  and each hull it reaches loses 1.6 × its hull and shield together (dead,
  its armour aside: `cliff_crush`), a tank, bulwark, carrier or elite 0.9 ×
  (left with a sliver: `cliff_crush_heavy`), a flagship 0.15 ×
  (`cliff_crush_flagship`). You lose 40 (`cliff_hit`, a blast: a dash does
  not cover it). Eight rubble rocks of 26 to 42 m (`cliff_rubble`) land in
  the zone as the fall passes them (ore rocks: your shots break them, with
  their salvage), and where the cliff stood is open.
- **The pay:** the crushed raiders' kills (the combo counting up through
  them), 60 × n × n score on top (`cliff_points`), and 2 + n pieces of a
  rock's salvage in the zone (`cliff_salvage`): a toast CRUSHED ×n.
- The world's arrival says it once: CLIFFS · SHOOT A CLIFF'S CRACK · THE ROCK
  FALLS ON WHAT IS UNDER IT.
- Measured while Free had them too (`bin/playtest`'s bot, NORMAL, seeds 1 to 4,
  Dustfall third): the bot does not seek the cliffs, its guns felled 2 to 5 a
  run, each with raiders under it, and crushed 6 to 10 raiders a run (up to 6 at
  once); no fall caught the bot. With the last quarter open to any shot (the
  first try), 14 falls of 21 came down on no raider, shot through by fire at
  raiders round them, and two caught the bot (30 each).

## Ion Reach's arc pylons and charge fields

Ion Reach's own trick, in the campaign and on the arcade's Scroll lane
(`src/js/ion_pylons.js`; none in the Races mode, and none in the arcade's Free
kind, whose [web of pylons](#ion-reachs-web-of-pylons) is another thing). The
world rules' summary and the lane's route card say it (Arc pylons), and the
lane's arrival says it once: ARC PYLONS · THEY STRIKE A SHIP INSIDE THEIR
RING · VIOLET FIELDS FILL YOUR PULSE.

- **Where:** 8 pylons round the campaign's station 2.6 to 4.4 km out
  (`pylon_round`); on a Scroll lane one every 1.7 km (`pylon_lane_gap`) from 1.8 km along to 1.2 km before its end,
  150 to 300 m either side of its middle in turn (`pylon_lane_across`), 6 on
  Ion Reach's 13 km. Out of the shelter, every range, pull and storm
  ([placement.md](placement.md#round-them)); two pylons' rings 400 m apart.
- **A pylon:** reach 230 m (`pylon_reach`). A ship inside sets it charging
  for 1.1 s (`pylon_charge`: a gold ring closes on it, a dashed line runs to
  the ship, the status line counts down); then the bolt strikes a ship still
  inside for 18 (`pylon_damage`, the shield first, cause `lightning`; ×0.65
  CHILL, ×1.2 OVERLOAD, less the armour), else the empty rim. It rests 2.4 s
  (`pylon_rest`). A careless pass costs one strike: a Wisp Scout's whole
  shield (15) and 3 hull; a ship that stays in a ring loses 18 every 3.5 s.
  A dash's grace and the pulse's moment cover it, as they cover a shot.
- **A charge field:** 170 m (`charge_field_r`), the pulse +12 a second
  (`charge_field_rate`), ready from empty in about 8 s; a storm's discharge
  gives 14 a second, 4 s in 16, for 12 shield a second. Two pylons of three
  have one 150 m off their middle (`charge_field_beside`), all of it in the
  ring but a crescent 90 m wide at its far rim; one field in six pylons' worth
  lies alone. It fills the pulse, not the shield: the shield is what a strike
  takes first, so a field that filled it would cancel its own risk.
- Raiders are neither struck nor charged.
- Measured (`bin/playtest`'s bot, NORMAL, Ion Reach its fourth world, no
  Ion Reach death in any run before or after; Free had them then, 6 round its
  depot). The bot as it was, blind to
  the pylons: struck for 13 to 25 in Free (seeds 1 to 3) and 38 to 63 on a
  Scroll lane (seeds 1, 2) a world, out of 199 to 450 taken there. Steering
  out of a ring as it steers out of a pull (as now): Free seeds 1 to 9 no
  strike, Ion Reach's hull lost a mean of 194 against 169 before (all damage
  352 against 314; seeds 8 and 9 met no pylon and ran the same), within the
  seeds' spread of 0 to 576; Scroll seeds 1 and 2 hull 45 and 52 against 21
  and 95, one strike in two runs. The bot does not seek the fields; a pilot
  who does trades a strike now and then for a pulse every 8 s.

## Obsidian's magnetic spires

Obsidian's own trick, in the campaign and on the arcade's Scroll lane
(`src/js/obsidian_spires.js`; none in the Races mode, and none in the arcade's Free
kind, where the magnet is [your ball's](#obsidians-wrecking-ball)). The world rules'
summary and the lane's route card say it (Magnetic spires), and the lane's
arrival says it once: MAGNETIC SPIRES · THEY PULL SHIPS AND DRAW SHOTS IN ·
KEEP ONE BETWEEN YOU AND THE GUNS. It harms no one by itself: it is cover, for
both sides, and a pull to fly against.

- **Where:** 7 spires round the campaign's station 2.4 to 4.4 km out
  (`spire_rings`); on a Scroll lane one
  every 1.6 km (`spire_lane_gap`) from 1.6 km along to 1.2 km before its end,
  120 to 260 m either side of its middle in turn (`spire_lane_across`), 8 on
  Obsidian's 16 km. Out of the shelter, every range, pull and storm, off the
  rock fields ([placement.md](placement.md#round-them)); two fields 300 m
  apart (`spire_apart`).
- **The spire:** solid, 40 m (`spire_r`), never damaged. A crash costs what
  a rock's does: above 110 m/s, (speed − 80) × 0.055 up to 24, past the
  shield (cause `rock`).
- **The field:** 280 m (`spire_reach`). It draws ships in at 30 m/s at the
  spire's foot, nothing at the rim (`spire_pull`; yours over the hull's
  traction, as the planet's pull, and not while braking; a raider's slowed by
  stasis; a flagship and an anchored raider hold their place). A Wisp Scout
  cruises at 228 m/s here. It bends a shot's way by `spire_bend` (0.012) ×
  the share of the way across the line to the spire × (1 − d/280)², radians a
  metre, the same curve at any speed: a shot whose line passes within about
  70 m of the middle curves into the spire and stops, at 100 to 130 m it is
  whipped round 85 to 100°, at 160 m 47°, at 200 m 14°, at 250 m 1°. A
  flagship's and a marksman's shots keep their line (their tell) and still
  stop on it; missiles steer themselves.
- Measured while Free had them too (`bin/playtest`'s bot, NORMAL, seeds 1 to 6,
  Obsidian its fifth world). Before the spires: Free hull lost a mean of 434 there (all damage
  613), no death, 82 s; Scroll 1098 (1452), 5 deaths in 6 runs, 298 s. The
  bot flying off a spire's body only: Free 351 (589), no death, 111 s; Scroll
  1079 (1474), 3 deaths, 349 s, 30 hull in crashes on spires over 6 runs. The
  bot keeping out of the fields, as now (its fire bends there): Free 276
  (518), no death, 110 s; Scroll 1089 (1504), 4 deaths, 331 s, no crash. The
  hull lost is no higher; the waves take longer (Free waves 1 and 2 about
  20 s more, the shots of both sides drawn into spires), and in one Free run
  of six the flagship's duel ran 115 s against 41.

## Haven's great train

Haven's task in the arcade's Free kind (`src/js/arcade_train.js`; none on a
Scroll lane, none in the campaign) takes the place of the waves: shoot a wagon
of a train, and the train runs into what comes loose behind it. The world's
arrival says it: CHASE THE GREAT TRAIN · SHOOT A WAGON · ALL BEHIND IT COMES
LOOSE · THE TRAIN COMES ROUND INTO IT. Three values in a row are CHILL, NORMAL
and OVERLOAD, four the stages: the mail, the crossing, two rings, the Crescent.

| What | Value | Where |
|---|---|---|
| the rails | a board of 4.6 × 3 km, the station at its west end; an oval of 1.96 × 1.18 km in the first stage and the last, an eight of 2.12 × 1 km (larger for longer trains), two rings of 2.24 × 1.36 km and half of that; shaken by the run's dice | `train_shape`, `train_oval`, `train_eight`, `train_rings`, `train_inner`, `train_lay` |
| the trains | 8 wagons, then 12; two of 8; 5 and 4, then two of 9; the Crescent's 10, then 6 as it couples more, 8 in its second half; in the first three stages one more on each a step of the run | `train_strings`, `train_boss_strings` |
| when the later ones come | 26 s after the first in the first stage, 34 s in the third, or once those have two wagons left; and only with room at the gate for the whole of them, so two that nobody has cut never meet | `train_second` |
| their pace | 150, 172, 188 m/s, up to 55% more with nothing left behind the engine (a Scout cruises at 285, a Cruiser at 222) | `train_paces`, `train_light` |
| a wagon's hull | so long under the whole kit's fire: a tanker 1 s, cargo 1.35, a gun, a dome or fighters 1.9; × 3 plated, which the half next to the engine is; × the mode's raider hull (1, 1.5, 1.8) and a card's | `train_kinds`, `train_plated`, `train_hull` |
| from the cut to the crash | a train cut in its middle: 23, 20, 19 s in the first stage; 6 in the second, by the other train; 27, 24, 22 on the third's outer ring | |
| a crash | one for one: the wagons that stood there, those within 150 m of them in turn, and as many from behind the engine; 0.12 s apart, all within 1.5 s; the train stands for 2.4 s, closes up and has lost its plates | `train_crash`, `train_beside`, `train_blow_gap`, `train_blow_most`, `train_stall` |
| a wagon's blast | 175 m, 70 to a raider, 35% more a step, 11 to you in its middle × the mode's blast; a tanker's and an engine's half as much again | `train_blast` |
| two trains | a front into the other's side or tail wrecks one for one with what hung there; front to front both go, engines too | `train_meet_update`, `train_head_on` |
| the switches | thrown from within 85 m, for 12 s, one at a time; the trains meet 4 s after the outer ring's sends one across, 13 s after the inner's | `train_switch_reach`, `train_switch_time` |
| the tugs | the first 6 s after wagons came loose, the next no sooner than 4.5 s after it; at once 1, 1, 1, 1; 1, 2, 2, 1; 2, 2, 3, 2; each has a hull of 0.7 s of the kit's fire and jumps away with its wagon after 5.5, 4.5, 3.8 s | `train_tug_first`, `train_tug_gap`, `train_tugs`, `train_tug_burn`, `train_tug_times` |
| a gun wagon | three shots at you within 720 m, shown 0.55 s before, then 3.6, 2.7, 2.3 s of rest | `train_gun_reach`, `train_gun_tell`, `train_gun_rests` |
| a dome | 200 m round; an EMP has domes and guns out for 7 s and breaks nothing; the pulse does half its damage to a wagon | `train_dome`, `train_emp_off`, `train_wave` |
| the fighters | about at once 2, 3, 3, 1; 4, 5, 5, 2; 5, 6, 6, 3; in all 6, 9, 9, 6; 11, 13, 13, 8; 13, 16, 16, 10; one more of each a step | `train_fighters`, `train_fighters_all` |
| a train that runs over you | 14 of your hull, the engine 22, 2 more a step; it throws you aside at 430 m/s, and no part of it hurts you again for 1.1 s | `train_rams`, `train_throw` |
| what gets away | a train leaves by its gate after 4, 5, 6 laps, once nothing stands on its rails; for every three wagons gone, by tug or by gate, one gun more hangs on the Crescent's first train, four at the most | `train_laps`, `train_boss_more` |
| the push wave | rolls loose wagons at 260 m/s from close by, half that from its rim | `train_push` |
| the Crescent | 1.5 of a flagship's hull; running into its own wagons takes 8% of it and 1.8% more for each in the crash, 30% at the most, and opens it to your guns for 6.5 s; at its half it drops a repair kit | the task's `duel`, `train_boss_share`, `train_boss_open` |
| what it pays | a crash of n wagons n × (n − 1) × 30 points and n × n ◆, a quarter more a step: 64 ◆ for eight, 256 for sixteen; a wagon your guns break three pieces of 3 ◆, 1.5 more a step | `train_crash_points`, `train_crash_pay`, `train_loot` |
| the world's end | 60 points a wagon wrecked | `train_points_end` |
| its mark for the rank | the most wagons in one crash, 12, two more a step | `train_rank_mark` |

Flown by scripted pilots faster than real time, six flights each: as the run's
first world in the first ship, later with the kit the bot's won run brought
into its world of that step (`arcade_trial_kits`). The first steers anew every
frame, the slow one three times a second; both cut the train where the card
says, and hold the tugs off. How many cleared the world, with the lives all six
lost, and the middle one's seconds. Haven comes in the first three worlds of a
run or not at all:

| The run's world | NORMAL | s | NORMAL, slow | s | OVERLOAD | OVERLOAD, slow | CHILL, slow |
|---|---|---|---|---|---|---|---|
| first | 6 of 6 | 271 | 6 of 6 | 248 | 4 of 6, 5 lives | 0 of 6, 12 lives | 6 of 6 |
| second | 6 of 6 | 219 | 6 of 6 | 208 | 6 of 6 | 6 of 6 | 6 of 6 |
| third | 6 of 6 | 247 | 6 of 6 | 255 | 5 of 6, 4 lives | 6 of 6, 1 life | 6 of 6 |

The largest crash grew from 17 wagons in the first world to 22 in the third,
the salvage from 900 to 1 870. Ten wagons got away in all 90 flights.

A third pilot stands for a newcomer: it flies only where the card's arrow
points, dodges nothing and uses no pulse. As the run's first world it cleared
CHILL 6 times of 6 without losing a life, in 264 s, and NORMAL 6 of 6 with
three lives lost, in 324 s: the train comes round by itself, so whoever shoots a
wagon and waits sees the crash.

Then by `bin/playtest`'s bot, whole NORMAL runs in Free, four each: Haven as the
run's first world and as its second (begun in Ion Reach), with the five haulers
it had over its waves (version 0.22.0) and with its train.

| | haulers, first | the train, first | haulers, second | the train, second |
|---|---|---|---|---|
| seconds in the world | 296 (272 to 354) | 252 (220 to 267) | 366 (353 to 393) | 223 (197 to 235) |
| deaths | 0 | 0 | 0 | 0 |
| raiders and wagons down by your guns | 263 | 78 | 508 | 76 |
| salvage earned | 1098 | 860 | 1572 | 1472 |
| things new to the run | 14 | 18 | 13 | 18 |
| the longest stretch with none, s | 69 (61 to 82) | 56 (49 to 62) | 82 (74 to 95) | 46 (40 to 57) |
| tension's peaks in five minutes | 6.6 | 4.2 | 2.6 | 2.0 |
| the longest lull, s | 22 | 22 | 32 | 36 |
| seconds with no raider within 900 m | 20% | 16% | 20% | 25% |
| interest | 66 | 75 | 51 | 68 |

It wrecked 80 wagons as the first world and 81 as the second, 20 in the largest
crash, and 0.2 a world got away. What the interest counts there is in
[interest.md](interest.md#the-measures). On OVERLOAD, begun in Haven, two runs of
three were won, with two deaths there and two in Eclipse.

## Verdant's swarm

Verdant's task in the arcade's Free kind (`src/js/arcade_swarm.js`; none on a
Scroll lane, none in the campaign) takes the place of the waves: a swarm of a
hundred and more flies as one body, one lights the next, and only the fire of
its own swarm burns a hive. The world's arrival says it: LIGHT UP THE SWARM ·
TURBO THROUGH IT WHEN IT GLOWS GOLD · LIGHT IT OVER ITS HIVE. Three values in a
row are CHILL, NORMAL and OVERLOAD, four the stages: the first hive, two at
once, the mist, the Thorn Beetle.

| What | Value | Where |
|---|---|---|
| the ground | a board of 4.6 × 3 km, the station at its west end, 7 blossoms round the middle and the hives 410 to 900 m from it, laid by the run's dice | `swarm_ground`, `swarm_board`, `swarm_blossom`, `swarm_hive_out`, `swarm_hives_lay` |
| the hives | a cloud of 80 thornlings and, after 32 s, snakes of 110; a cloud of 80, rings of 130 after 5 s, snakes of 110 after 26 s; snakes of 100 and rings of 130 after 20 s, a mist warden in each; or sooner, as the last one awake burns | `swarm_stages` |
| a swarm's size | 8% more a step of the run, × 0.8, 1, 1.15 | `swarm_more`, `swarm_count` |
| what lights a thornling | the turbo's flame, 48 m to either side of your way and 30 m of where you were in the last 0.45 s; the pulse, within 150 m; a hive's blast within 320 m, a ripe blossom's within 210 m; a raider that blows up beside it. No gun, no missile | `swarm_flame_reach`, `swarm_flame_time`, `swarm_flame_behind`, `swarm_pulse_reach`, `swarm_hive`, `swarm_blossom` |
| the fire | lit, it bursts after 0.09 to 0.23 s, half that once 45 have, and lights every other within 40 m | `swarm_burn`, `swarm_burn_half`, `swarm_reach` |
| the glow | a group that a spark would take whole, of 55% of its swarm and at least 24 | `swarm_gold_from` |
| how they fly | a cloud keeps to its hive, gathers beside you for 1.9, 1.5, 1.25 s and strikes at 470 m/s; a snake at 285 m/s, a wave in its way; a ring stands round you at 440 m and closes in five steps, 1.1, 0.85, 0.65 s at each; 15% slower on CHILL, 12% faster on OVERLOAD (a Scout cruises at 285) | `swarm_speeds`, `swarm_gather_time`, `swarm_ring`, `swarm_paces` |
| a sting | 3.5% of your hull and 0.7% more for each that touches you, 13% at the most, once in 0.85 s; past your shield; none while the turbo burns | `swarm_sting`, `damage_crashes` |
| a hive | burns with the thornlings that burst within 165 m of it: ¾ of one swarm, half of a snake; five swarms in it, the next 2.6 s after the last, wet for its first 2 s; it withers with the fifth | `swarm_hive`, `swarm_ways` |
| its thorns | a fan of four within 620 m, shown 0.6 s before, every 7, 5, 3.8 s; each 2.2 of a raider's shot, 1.5 in a run's first world | `swarm_thorns` |
| a hive burnt | a blast of 340 m, 90 to a raider at its middle, 12 to you × the mode's blast; 900 points, six pieces of 4 ◆ and one more a step | `swarm_hive` |
| what a fire leaves | of a swarm, when less than 60% of it: it flies home bunched up, and the hive swallows it in 1.8 s | `swarm_home` |
| a mist warden | 2.6 s of the whole kit's fire; nothing burns within 165 m of it | `swarm_warden` |
| the raiders | at once 1, 2, 2, 1; 2, 2, 3, 1; 3, 4, 5, 2; in all 4, 5, 5, 3; 6, 7, 8, 4; 9, 10, 12, 7; one more of each a step; in a run's first world 0.6 of them | `swarm_raiders`, `swarm_raiders_all`, `swarm_raiders_first` |
| the great moth | 210 thornlings (8% more a step), 2.6 s after the third stage's last hive; a beat of its wings 3.7, 3.2, 2.7 s, folded for 47% of it; folded, it stays 0.45 s and darts at 1.6 times your distance a second, 320 to 720 m/s; wet until it has darted twice; under 30% of it burns out; 1200 points, eight pieces of 4 ◆ and one more a step | `swarm_moth` |
| the Thorn Beetle | 2.6 of a flagship's hull; its swarm 130, in its second half two of 105; 3.2 s as its shell, where none burns, then 15 s of hunting; once a quarter of it has burst within 160 m of the Beetle that takes 8% of its hull and 0.11% more for each, 30% at the most, and opens it to your guns for 5 s; at 62 m/s it crawls after you | the task's `duel`, `swarm_beetle` |
| flying into it | 16% of your hull, 35 at the most (any other flagship's ram: 35) | `swarm_ram` |
| what it pays | a fire of n n × (n − 1) × 0.09 points and n × n / 700 ◆, a tenth more a step: 14 ◆ for a hundred, 57 for two hundred | `swarm_points`, `swarm_pay` |
| the world's end | 2 points a thornling burnt | `swarm_points_end` |
| its mark for the rank | the most in one fire, 110, eight more a step | `swarm_rank_mark` |

Two swarms in one fire pay twice what two fires do, so there is a reason to wait
for the second. How large a swarm is matters less than how it flies: at 33 m of
spread in a cloud's middle a fire goes out after a few, at 11 m it runs through
all of it (`swarm_wide`), and a group glows by what a spark would really take,
counted twelve times a second.

Flown by scripted pilots faster than real time, as a run's first world in the
first ship, later with the kit the bot's won run brought into its world of that
step (`arcade_trial_kits`). The first steers anew every frame, the slow one three
times a second; both wait by a hive until the swarm over it glows, then turbo
through. How many cleared the world, with the lives all of them lost, and the
middle one's seconds:

| The run's world | NORMAL | s | NORMAL, slow | s | OVERLOAD | OVERLOAD, slow | CHILL, slow |
|---|---|---|---|---|---|---|---|
| first | 6 of 6 | 278 | 6 of 6 | 262 | 5 of 6, 7 lives | 2 of 6, 9 lives | 3 of 3 |
| second | 4 of 4 | 213 | 3 of 3 | 233 | 3 of 3 | 2 of 2 | 2 of 2 |
| third, fourth | 8 of 8 | 230 | 6 of 6 | 280 | 6 of 6 | 4 of 4 | 2 of 2 |
| fifth to seventh | 12 of 12 | 206 | 9 of 9 | 248 | 3 of 3 | 2 of 2 | 2 of 2 |

The salvage grew from 1 050 in the first world to 3 280 in the seventh, and the
largest fire was of 364. A ship that nobody flies is dead after a minute.

A third pilot stands for a newcomer: it flies only where the card's arrow
points, dodges nothing and uses no pulse. It cleared CHILL 9 times of 9 and
NORMAL 18 of 18, with three lives lost as the run's first world and one as its
fourth.

With the full crowd of raiders and the Beetle's ram at 35 of the first ship's 100
hull, the first world was too hard: that newcomer cleared NORMAL 3 times of 6 with
nine lives lost, and nobody OVERLOAD in twelve flights. Fewer raiders there,
softer thorns and a ram that is a share of the hull cut what the three take in a
flight by a third, from 253 hull to 169.

Then by `bin/playtest`'s bot, whole NORMAL runs in Free, four each: Verdant as the
run's second world (begun in Haven) and as its third (begun in Ion Reach), with
the five brood nests it had over its waves (version 0.23.0) and with its swarm;
and as its first.

| | nests, second | the swarm, second | nests, third | the swarm, third | the swarm, first |
|---|---|---|---|---|---|
| seconds in the world | 291 (279 to 314) | 225 (200 to 241) | 360 (328 to 385) | 233 (198 to 267) | 258 (245 to 274) |
| deaths | 0 | 0 | 0 | 0 | 0 |
| raiders down | 632 | 52 | 676 | 57 | 27 |
| salvage earned | 1015 | 1246 | 1172 | 1538 | 1062 |
| things new to the run | 17 | 24 | 15 | 22 | 26 |
| the longest stretch with none, s | 62 (53 to 77) | 48 (43 to 52) | 84 (65 to 100) | 52 (42 to 73) | 53 (50 to 57) |
| tension's peaks in five minutes | 1.3 | 5.0 | 3.7 | 5.9 | 6.7 |
| the longest lull, s | 26 | 6 | 30 | 8 | 6 |
| seconds with nobody within 900 m | 23% | 21% | 22% | 17% | 17% |
| interest | 60 | 72 | 60 | 74 | 74 |

It burnt 2 900 thornlings a world, 230 to 300 in its largest fire, and all seven
hives in eleven worlds of twelve. What the interest counts there is in
[interest.md](interest.md#the-measures). On OVERLOAD it never died in Verdant as
the second world, and once in each of three runs as the first; two runs of three
were won either way, as with the nests.

## Dustfall's worm

Dustfall's task in the arcade's Free kind (`src/js/arcade_worm.js`; none on a
Scroll lane, none in the campaign) takes the place of the waves: a great worm
hunts your engine along the way you flew, and swallows all that is on it. No gun
marks the Marauders' plates. The world's arrival says it: WAKE THE WORM · IT
HUNTS YOUR ENGINE · IT SWALLOWS ALL THAT IS ON YOUR LINE. Three values in a row
are CHILL, NORMAL and OVERLOAD, four the stages: the first bite, the harpooners,
the harvester, the Sawtooth.

| What | Value | Where |
|---|---|---|
| the ground | a desert of 4.8 × 3.2 km, the station at its west end; its life keeps to 3.3 × 2.4 km round the middle, with five mesas of 74 to 120 m laid by the run's dice | `worm_ground`, `worm_board`, `worm_mesas` |
| your line | a point each 14 m while your engine burns; none within 110 m of a mesa: stone carries no sound | `worm_line_step`, `worm_stone_quiet` |
| the worm | 15 rings, one more for three it swallows, 58 at most; 33 m a ring, 92 m wide, a third wider at its longest | `worm_body` |
| how close it follows | 470, 390, 320 m, at your own pace, faster when it falls behind | `worm_follow`, `worm_pace` |
| silence | after 0.4 s with no engine it dives, runs under the sand at 1.9 of your cruise to where the noise ended, and 0.55 s later comes up round all within 150 m, up to a third more as it grows; you only within 62% of that | `worm_silent_after`, `worm_rise` |
| the lunge | from 170 to 640 m behind you, every 10, 7.5, 5.5 s: it rears for 1.05, 0.85, 0.7 s, its way fixed for the last 0.26, then goes 260 m past where you were at 1 020 m/s, and what is in its way goes down whole | `worm_lunge` |
| swallowed yourself | 7, 10, 16% of your hull, and out ahead of it; along its body 3%, once in 0.9 s; past your shield | `worm_harm`, `damage_crashes` |
| the columns | four to seven, one more every third step of the run, 84 m apart, 52 m/s; two columns at a time, one in the last two stages; a tanker among them; the first one armed, a shot every 5, 4, 2.8 s within 460 m | `worm_column`, `worm_prey` |
| a hauler | counts as four, armed; three bites in passing, whole in a lunge or from below | `worm_prey` |
| swallowed fuel | 4.5 s of fire, 250 m ahead of its mouth; a tanker that burns takes those beside it along | `worm_fire` |
| the runners | 2, 3, 3, 2; 3, 4, 4, 3; 4, 5, 6, 4 at once, the first after 16 s, more every 7 s; on your line 175 m behind you, no gun; running into one takes 5 | `worm_runner` |
| the harpooners | in the second stage 2, 3, 4 at once, the first after 13 s, more every 18 s; each line slows the worm by 40%, two hold it for 13 s, unless your guns take one | `worm_harpoon` |
| the harvester | four tracks of 2, 3, 4 bites, two at once in a lunge, a whole track from below; standing, its hull 2, 3, 4 more, or all of it from below or in a lunge; counts as 12 | `worm_harvester` |
| a stage's end | 18, 24, 30 swallowed; 26, 36, 46; the harvester; the Sawtooth; 8% more a step of the run | `worm_quotas`, `worm_quota_more` |
| the raiders your guns are for | at once 1 in each stage; 1, 1, 2, 1; 2, 2, 3, 2, one more every second step; in all 2, 2, 3, 1; 3, 3, 4, 2; 6, 7, 9, 4, one more a step | `worm_raiders`, `worm_raiders_all` |
| the Sawtooth | 2.2 of a flagship's hull, no gun marks it while its saw turns; its charge ends with the saw stuck for 8, 6.6, 5.2 s. A bite then takes 10% of its hull and 0.44% more for each ring, 34% at most; your guns do 0.6 of a hit; its saw takes 14% of the worm's rings where that lies in its lane, once in 11 s | the task's `duel`, `worm_saw` |
| flying into it | 20 of your hull (any other flagship's ram: 35); you fly over it while it is stuck | `worm_saw`, `worm_low` |
| the ride | 19, 17, 15 s at 1.12 of your cruise or on turbo, its mouth half as wide again; all goes down whole, mesas too, and a second harvester after 7 s in one bite; nothing harms you | `worm_ride` |
| what it pays | the n-th of a meal 30 × n points and n ◆, from the fourteenth on as the fourteenth; a meal ends 2.6 s after its last; from ten on it leaves a repair kit; from the worm's back 90 points and 2 ◆ each; the harvester eight pieces of 14 ◆ and three more a step besides | `worm_meal`, `worm_ride` |
| the world's end | 30 points for each swallowed | `worm_meal` |
| its mark for the rank | the largest meal, 14, one more a step | `worm_rank_mark` |

Five in one meal pay 15 ◆ and ten pay 55, so there is a reason to draw one line
through two columns. The worm is as fast as you are, so it never falls out of the
fight and never simply catches you: what gets you is a lunge you did not step
aside of, or your own silence.

Flown by scripted pilots faster than real time, as a run's first world in the
first ship, later with the kit the bot's won run brought into its world of that
step (`arcade_trial_kits`). The first steers anew every frame, the slow one three
times a second; both fly through the nearest column, cut the engine over a hauler
and step aside of a lunge. How many cleared the world, with the lives all of them
lost, and the middle one's seconds:

| The run's world | NORMAL | s | NORMAL, slow | s | OVERLOAD | OVERLOAD, slow | CHILL, slow |
|---|---|---|---|---|---|---|---|
| first | 6 of 6 | 247 | 6 of 6 | 237 | 6 of 6, 6 lives | 5 of 6, 4 lives | 3 of 3 |
| second | 4 of 4 | 223 | 3 of 3 | 224 | 3 of 3 | 2 of 2 | 2 of 2 |
| third, fourth | 8 of 8 | 244 | 6 of 6 | 246 | 6 of 6 | 4 of 4 | 2 of 2 |
| fifth to seventh | 12 of 12 | 268 | 9 of 9 | 234 | 3 of 3 | 3 of 3 | 2 of 2 |

The salvage grew from 880 in the first world to 1 860 in the seventh, 170 to 260
were swallowed a world, and the largest meal before the ride was of 51. The worm
swallowed the pilots too, three to seven times a world. A ship that nobody flies
is dead after 105 s.

A third pilot stands for a newcomer: it flies only where the card's arrow points,
dodges nothing and uses no pulse. It cleared CHILL 9 times of 9 and NORMAL 18 of
18, and lost no life.

Then by `bin/playtest`'s bot, whole runs in Free: Dustfall as the run's third
world, with the five juggernauts it had over its waves (version 0.24.0; eight
NORMAL runs, six OVERLOAD) and with its worm (four); and with the worm as its
first (four NORMAL, three OVERLOAD).

| | juggernauts, third | the worm, third | the worm, first | juggernauts, third, OVERLOAD | the worm, first, OVERLOAD |
|---|---|---|---|---|---|
| seconds in the world | 317 (249 to 361) | 202 (187 to 216) | 232 (185 to 293) | 356 (284 to 393) | 236 (221 to 249) |
| lives lost in it | 0 | 0 | 0 | 0 | 1 in three runs |
| hull lost | 109 | 125 | 107 | 231 | 330 |
| raiders down | 273 | 22 | 15 | 298 | 20 |
| salvage earned | 1910 | 1554 | 1168 | 1855 | 1739 |
| things new to the run | 13 | 22 | 25 | 14 | 27 |
| the longest stretch with none, s | 70 (50 to 90) | 32 (21 to 46) | 43 (24 to 67) | 68 (53 to 76) | 44 (36 to 56) |
| tension's peaks in five minutes | 2.0 | 2.9 | 4.3 | 3.5 | 6.0 |
| the longest lull, s | 30 | 7 | 6 | 28 | 6 |
| seconds with nobody within 900 m | 24% | 6% | 6% | 26% | 3% |
| interest | 51 | 65 | 67 | 51 | 71 |

It fed the worm some 240 a world, 18 to 38 in the largest meal, 55 to 123 of them
from its back. What the interest counts there is in
[interest.md](interest.md#the-measures). All lives lost in the NORMAL runs with
the worm were lost at Eclipse; they won 7 of 8, those with the juggernauts 5 of 8.
With a third more for a meal and half as much again for a ride, Dustfall as the
first world paid the bot 1 460, where the other worlds pay 730 to 1 060 there.

## Obsidian's wrecking ball

Obsidian's task in the arcade's Free kind (`src/js/arcade_ball.js`; none on a
Scroll lane, none in the campaign) takes the place of the waves: a ball of iron on
a tether to your ship, and an army in step for it to go through. No gun marks the
army's shields. The world's arrival says it: SWING THE WRECKING BALL · IT HITS AS
HARD AS IT IS FAST · TURN, AND IT SWINGS OUT. Three values in a row are CHILL,
NORMAL and OVERLOAD, four the stages: the parade, the ring, the executioner, the
Iron Stair.

| What | Value | Where |
|---|---|---|
| the ground | a plain of 4.8 × 3.2 km, the station at its west end; its life keeps to 3.3 × 2.5 km round the keep, 205 m in radius; the same every run | `ball_ground`, `ball_board`, `ball_keep` |
| the ball | 54 m in radius, on a tether of 190 m, never nearer than 84 m; past its length the tether draws it in; your turning throws it outward by up to 520 m/s² (all of it from 2.4 rad/s on); 1,000 m/s at the most | `ball_rope`, `ball_sizes_now` |
| fast enough to break | 1.4 of your cruise, 304 m/s for the first ship; slower it pushes a man over, who lies for 0.9 s | `ball_hot`, `ball_man` |
| the whirl | 178 m from you, up to 6.2 rad/s; it takes 32% of the pulse's bar a second and 12% at the least to begin, and leaves you 62% of your speed; 9% a second come back on the tether, 4% with each one broken; no shot goes through its ring | `ball_whirl` |
| the throw | 1,180 m/s at what is within 0.75 rad of where you point and 950 m, 260 m past it, 980 m at the most; back at 1,320 m/s; 0.25 s of rest | `ball_throw` |
| one who flies | sent off at 520 to 980 m/s, down after 1.1 s at the most; over 270 m/s he breaks those he meets, who go off at 0.72 of his speed, and he keeps 0.45 of it | `ball_fly` |
| a powder cart | throws all within 195 m at 760 m/s; takes 12 of your hull within 105 m | `ball_cart` |
| the guard | in blocks of 7 to 15; 96 m/s in step, 176 far from you; no nearer than 340 m; 3, 3, 1, 2 blocks at once by the stage, 4, 4, 2, 2 and 5, 5, 3, 3, one more every second step of the run, 3 s between two | `ball_drills`, `ball_man`, `ball_blocks_most`, `ball_sortie_gap` |
| a volley | the front rank, within 560 m of you: 1.1 s of aiming along lines that are shown, fixed for the last 0.45; 17 a shot, of which a crowd's share lands ([Your ship](#your-ship), Crowds): 1.6, 3.4, 4.8 in the first world, 6 in the sixth; 1, 2, 3 blocks at a time, one more every second step; 3.6, 2.7, 2 s to a block's next | `ball_volley` |
| a block left alone | after 8 s before you with none of its men lost it comes on, 160 m/s on average, and throws you back for 8 of your hull, past your shield; a blow stops it, or 640 m between you | `ball_press` |
| the riders | 1, 2, 3 wedges of ten, one more every fourth step: 1 s of aiming, fixed for the last 0.35, then 480 m/s to 480 m past you; 10 each, once in 0.45 s, past your shield | `ball_ride`, `ball_acts` |
| the whole guard | 4, 5, 6 blocks side by side, 330 m apart, one more every third step; the stage is over with 70% of them broken | `ball_guard`, `ball_acts` |
| the stones | twelve beside the way to the gate; 20 in a ring 580 m from the keep, 32 at 900 m, with four gates each; 205 m high, down in 0.8 s: those under one are broken, those within 90 m beside it sent off | `ball_avenue`, `ball_rings`, `ball_stone` |
| a stone's eye | every 2.4, 1.5, 0.9 s one within 820 m of you aims for 0.95 s; 16 a shot, of which a crowd's share lands | `ball_eye` |
| the long row | once 24, 30, 38 stones are down: one spiral of some 40, 1,110 to 380 m from the keep; over with three quarters of them down | `ball_row`, `ball_rings_quota` |
| the executioner | 9, 12, 15 plates, two more every third step; a blow takes one, two while his ball is away from him or he lies; within 350 m he whirls it out to 205 m, farther off he aims 1.1 s and throws it 820 m at 960 m/s; 22 of your hull, past your shield; a ball of his met by yours lays him down for 2.8 s; from two thirds of his plates on he has two, from one third on he comes at you spinning | `ball_giant` |
| the Iron Stair | 2.2 of a flagship's hull, and no gun marks it: a blow takes 8.75% of it, one of its eight steps, and sends it off at 1,050 m/s; into a stone or its keep is one more, once a flight; with five left it is back up on its keep, until three hard blows bring that down, or 24 s | `ball_stair`, `ball_perch`, the task's `duel` |
| its guard | four rows of seven close round it as it comes and with four steps left; a row throws your ball back once, and is gone | `ball_stair`, `ball_drills` |
| flying into it | 9 of your hull (any other flagship's ram: 35), and you are thrown off to a side | `ball_ram`, `ball_thrown_off` |
| all the iron | with its last step gone, 3 s to come, then 17, 15, 13 s: a ball of 205 m in radius on a tether of 372 m, up to 1,240 m/s; nine blocks at a time to swing it through; the last throw finds the Stair | `ball_storm` |
| a run's later steps | 30% more harm a step, 6% less rest between volleys, eyes and throws | `ball_later` |
| the raiders your guns are for | at once 1 in each stage; 1, 2, 1, 1; 2, 3, 2, 2, one more every second step; in all 2, 2, 1, 1; 3, 4, 2, 2; 5, 7, 4, 4, one more a step | `ball_raiders`, `ball_raiders_all` |
| what it pays | the n-th of a blow 20 × n points and 0.145 × n ◆, from the fifteenth on as the fifteenth; a blow ends 0.9 s after its last; one of 16 and more leaves a repair kit, once in 22 s; with all the iron 60 points and 0.42 ◆ each | `ball_blow`, `ball_storm` |
| the world's end | 12 points for each broken | `ball_blow` |
| its mark for the rank | the largest blow, 70, three more a step | `ball_blow`, `ball_rank_mark` |

Ten at one blow pay 8 ◆, twenty 28 and forty 72, so the ball is worth aiming along a
rank and not across it. A turn costs nothing and the whirl costs the bar, so who only
holds Space runs dry in three seconds, and who never turns only shoves.

Flown by scripted pilots faster than real time, as a run's first world in the
first ship, later with the kit the bot's won run brought into its world of that
step (`arcade_trial_kits`). The first steers anew every frame, the slow one three
times a second; both fly past a block and turn, hold Space with several blocks
near, let the ball go at a cart or at who is far off, and step out of the sights.
How many cleared the world, with the lives all of them lost, and the middle one's
seconds:

| The run's world | NORMAL | s | NORMAL, slow | s | OVERLOAD | OVERLOAD, slow | CHILL, slow |
|---|---|---|---|---|---|---|---|
| first | 6 of 6 | 168 | 6 of 6 | 179 | 6 of 6, 1 life | 6 of 6 | 3 of 3 |
| second | 4 of 4 | 154 | 3 of 3 | 159 | 3 of 3 | 2 of 2 | 2 of 2 |
| third, fourth | 8 of 8 | 156 | 6 of 6 | 184 | 6 of 6 | 4 of 4 | 2 of 2 |
| fifth to seventh | 12 of 12 | 170 | 9 of 9 | 181 | 3 of 3 | 3 of 3 | 2 of 2 |

The salvage grew from 1 010 in the first world to 1 620 in the seventh, 570 to
1 110 were broken a world, 40 to 210 of them with all the iron, and the largest
blow was of 134. A ship that nobody flies is dead after 51 to 60 s, on CHILL after
120, on OVERLOAD after 23: before the blocks came on by themselves it stood before
three of them for five minutes and lived, for most of a volley's shots pass a ship
at rest and its shield came back between two.

A third pilot stands for a newcomer: it flies only where the card's arrow points,
never holds Space and dodges nothing but the executioner's throw, when the card
says so. It cleared CHILL 9 times of 9 without losing a life, in 268 s, and NORMAL
18 of 18 with three lives lost, in 303 s.

Then by `bin/playtest`'s bot, whole runs in Free: Obsidian as the run's fifth
world, with the waves it had (version 0.25.0; nine NORMAL runs, three OVERLOAD) and
with its ball (three); and with the ball as its first (four NORMAL, three
OVERLOAD).

| | waves, fifth | the ball, fifth | the ball, first | waves, fifth, OVERLOAD | the ball, first, OVERLOAD |
|---|---|---|---|---|---|
| seconds in the world | 285 (259 to 357) | 188 (167 to 202) | 178 (161 to 212) | 304 (281 to 325) | 209 (181 to 232) |
| lives lost in it | 0 | 0 | 0 | 0 | 0 |
| hull lost | 258 | 185 | 168 | 319 | 321 |
| raiders down | 545 | 26 | 10 | 553 | 18 |
| salvage earned | 1208 | 1439 | 1070 | 1277 | 1236 |
| things new to the run | 13 | 28 | 33 | 12 | 34 |
| the longest stretch with none, s | 56 (45 to 86) | 28 (24 to 32) | 28 (23 to 43) | 57 (48 to 63) | 36 (22 to 53) |
| tension's peaks in five minutes | 3.1 | 2.7 | 2.5 | 4.7 | 4.4 |
| the longest lull, s | 19 | 13 | 18 | 16 | 13 |
| seconds with nobody within 900 m | 19% | 7% | 7% | 26% | 6% |
| interest | 69 | 68 | 68 | 62 | 78 |

It broke 630 to 939 a world, 106 to 187 of them with all the iron, and 58 to 102 at
its largest blow. What the interest counts there is in
[interest.md](interest.md#the-measures). Every life lost in these runs was lost at
Eclipse: those with the ball first won 7 of 7, those with it fifth 1 of 3, those
with the waves 10 of 12.

## Cryosphere's stopped clock

Cryosphere's task in the arcade's Free kind (`src/js/arcade_frost.js`; none on a
Scroll lane, none in the campaign) takes the place of the waves: a lake of ice with
a clock's face under it, time that runs only while you steer, and figures of
Sentinels who shoot at the place where you stop. No gun marks them; they are to hit
each other. The world's arrival says it: TIME MOVES ONLY WHEN YOU DO · STEER: GET
OUT OF THEIR LINES, AND LET THEM HIT EACH OTHER. Three values in a row are CHILL,
NORMAL and OVERLOAD, four the stages: the heart, the great clock, the mirror, the
Frost Crystal.

| What | Value | Where |
|---|---|---|
| the ground | a lake of 4.8 × 3.2 km, the station in its north-west corner, the clock's face in its middle, 780 m in radius; no rocks; the same every run but for the columns of the third stage | `frost_ground`, `frost_face` |
| your flight | a firm grip in place of the world's long drift (response 12, thrust 1,000), to be out of twelve lines in half a second | the task's `flight` |
| time | runs while you steer: a key, a finger, the mouse held, a click until you are there; else it stands (at 1.5%; before you first steer it comes to rest, so the first icicles wait), and who is loaded fixes his line on you; as you go on they all fire within 0.07 s | `frost_time`, `frost_stops`, `frost_goes` |
| the card's calls | LET GO within 60 m of a figure's heart, and in every stage wherever a third of all who aim, two to seven of them, would hit their own, if that is 60% of the lines or more; it stays for 0.45 s. GO as long as anything is in the air or on you while time stands | `frost_call`, `frost_call_title` |
| the cold | comes in after 6, 4.5, 3.5 s of standing, 1.6 times that until it has bitten once; 3 s later it bites, 4 every 0.6 s | `frost_cold` |
| time run back (Space) | 0.75 s, for 50 of the pulse's bar: every icicle in the air flies home, and may hit on its way; your hull is what it was 3 s ago | `frost_back` |
| the turbo | the world stands while it burns, 2.3 times as fast as elsewhere; whom you pass within 46 m costs 0.55 s more and breaks as time runs on, 0.055 s after the one before | `frost_cut` |
| a Sentinel | loads for 1.6 to 2.6 s, 5% less a step of the run; loaded he waits for your stop for 3.4 to 6 s, then fires by himself; shoots from up to 1,000 m; from the third figure on, or from the first in a run's third world and later, one in three fires three at once, 15° apart | `frost_man`, `frost_fan` |
| an icicle | 440 m/s; 11 a hit, of which a crowd's share lands ([Your ship](#your-ship), Crowds): 2.3, 3.5, 3.0 in the first world, 5.6, 8.7, 7.4 in the sixth; a line that passes one of them within 28 m meets him | `frost_dart` |
| who breaks | throws four splinters on, the way he was hit, 165 m far | `frost_shard` |
| an ice star | bursts into 16 splinters all round, 200 m far | `frost_star` |
| flying into one | 7 of your hull, a star 9, past your shield; both break | `frost_man`, `frost_star` |
| your guns' shots, and the raiders' | stop on a Sentinel, an hour and its stump, a column and the Crystal, and do them no harm; an ice star bursts | `frost_shots_stop` |
| the figures | a ring of 12; a star of 18 with an ice star; two ranks of eight; a spiral of 16 with two; a flake of 30 with three; an eight | `frost_figures`, `frost_slots` |
| the first stage | ring, star, spiral, flake; ring, star, ranks, spiral, flake; ring, star, ranks, flake, spiral, flake; from the run's third world on one of the first is left out and a star comes last, from its fifth on two, and a star and a flake; the next one rises with four left, or after 20 s | `frost_acts`, `frost_acts_more`, `frost_act_next` |
| the clock's hours | twelve, 640 m from the middle, of 2, 3, 3 hits; as the hand passes, one fires 5, 5, 7 icicles at you, 15° apart: where the middle one meets an hour, the others do too | `frost_hour` |
| its hand | 585 m long, 0.3, 0.36, 0.44 rad/s, 1.7 times that with four hours left; 12 of your hull, past your shield, and it sweeps you on | `frost_hand`, `damage_crashes` |
| the mirror | one reflection of you, then five, then eleven; 13, 15, 17 columns of ice, then 11, 14, 17 more, then 18, 23, 30; it breaks once 5, 6, 7 columns are gone, and again at 17, 20, 24; a reflection that meets a column breaks it, and forms again in 0.35 s more | `frost_mirrors`, `frost_copy` |
| a column | 210 to 740 m from the middle, two of them 144 m apart at the least; counts for two | `frost_column` |
| the Frost Crystal | six arms of 3, 4, 5 hits each, then a heart of 16, 22, 28; only an icicle, a splinter or an ice star marks it | `frost_crystal` |
| its wreath | 20, 26, 32 icicles fly out and hang round it 430 m off, aim at you as you stop, and go by themselves after 3.4 s; 4.4, 3.4, 2.6 s to the next | `frost_wreath` |
| its hands | 2, 3, 3 of them, 620 m long, 0.42 rad/s, once its arms are off | `frost_crystal_hands` |
| the end | its last hit calls an army of 174 and stops time for all but you, for 11, 9, 8 s: you fly at 2.05 times your speed, eleven reflections with you, and each of you cuts what it passes within 50 m; then all who were cut break, one after another in 3 s, and the Crystal last | `frost_end` |
| a run's later steps | 30% more harm a step, 8% more salvage | `frost_later` |
| the raiders your guns are for | at once 1, 2, 3, one more every third step; in all 2, 3, 2, 3; 3, 5, 4, 5; 5, 8, 6, 8 by the stage, one more a step; an icicle takes 70 of one's hull | `frost_raiders`, `frost_raiders_all` |
| what it pays | the n-th that breaks after one stop 20 × n points and 0.145 × n ◆, from the fifteenth on as the fifteenth; it ends 0.9 s after its last; one of 14 and more leaves a repair kit, once in 24 s; at the end 60 points and 0.42 ◆ each | `frost_chain`, `frost_end` |
| the world's end | 12 points for each broken | `frost_chain` |
| its mark for the rank | the most at one stop, 60, five more a step | `frost_chain`, `frost_rank_mark` |

What counts is where you stop. In the heart of a figure that is the same both ways
each line goes through you and ends in the one across: gold. Beside it most end in
nobody: pink. The dial round your ship has a stroke for each line that is ready,
gold for each that would hit one of them if you stopped now. Ten at one stop pay
8 ◆, twenty 28 and forty 72, so a full figure is worth the wait until all of it is
loaded, and the wait is paid for in icicles from those who do not wait. The first
stop of a newcomer pays too: twelve stand round the ship as the world begins, their
icicles already in the air.

Flown by scripted pilots faster than real time, as a run's first world in the
first ship, later with the kit the bot's won run brought into its world of that
step (`arcade_trial_kits`). The first steers anew every frame, the slow one three
times a second; both fly to where the most lines are gold, let go for 0.22 s, go out
where there is the most room between them, take the turbo when there is none, and run
time back when they are hit hard. How many cleared the world, with the lives all of
them lost, and the middle one's seconds:

| The run's world | NORMAL | s | NORMAL, slow | s | OVERLOAD | OVERLOAD, slow | CHILL, slow |
|---|---|---|---|---|---|---|---|
| first | 6 of 6 | 175 | 6 of 6 | 216 | 6 of 6, 1 life | 6 of 6 | 3 of 3 |
| second | 4 of 4 | 179 | 3 of 3 | 202 | 3 of 3 | 2 of 2 | 2 of 2 |
| third, fourth | 8 of 8 | 182 | 6 of 6 | 203 | 6 of 6 | 4 of 4 | 2 of 2 |
| fifth to seventh | 12 of 12 | 197 | 9 of 9 | 191 | 3 of 3 | 3 of 3 | 2 of 2 |

The salvage grew from 970 in the first world to 1 850 in the seventh, 570 to 890 were
broken a world, some 175 of them at the end, and time stood for 6 to 11 s of it, in
26 to 32 stops. The longest chain was of 181: eleven reflections in the third stage
that never let it end.

A third pilot stands for a newcomer: it does what the card says and no more. It flies
where the arrow points, stops where the card says so, looks for 0.8 s and goes out
where there is the most room; it never takes the turbo or runs time back. It cleared
CHILL 9 times of 9, in 189 s, and NORMAL 18 of 18, in 207 s, without losing a life,
and OVERLOAD as a run's first world 4 times of 6, with 5 lives lost. A hand is later
than that: with real keys in a browser, a quarter of a second behind what it reads
and with eyes for nothing but the card, it makes six to ten stops a minute in the
first stage. It made one or two while the card said to let go only within 45 m of a
heart, which a ship crosses in 0.3 s.

A ship that nobody steers is not harmed for as long as it is left alone: time has not
begun. One that is steered for a second and then left is dead after 40, 28, 24 s, of
the cold.

Then by `bin/playtest`'s bot, whole runs in Free: Cryosphere as the run's sixth
world, with the waves it had (version 0.26.0; seven NORMAL runs, three OVERLOAD) and
with its clock (three); and with the clock as its first (four NORMAL, three
OVERLOAD).

| | waves, sixth | the clock, sixth | the clock, first | waves, sixth, OVERLOAD | the clock, first, OVERLOAD |
|---|---|---|---|---|---|
| seconds in the world | 318 (300 to 361) | 182 (173 to 191) | 184 (162 to 226) | 290 (270 to 300) | 180 (168 to 190) |
| lives lost in it | 0 | 0 | 0 | 0 | 0 |
| hull lost | 55 | 210 | 190 | 14 | 348 |
| raiders down | 542 | 37 | 17 | 529 | 28 |
| salvage earned | 1637 | 1670 | 1006 | 1590 | 1135 |
| things new to the run | 11 | 30 | 36 | 11 | 36 |
| the longest stretch with none, s | 68 (59 to 89) | 25 (23 to 27) | 24 (15 to 40) | 59 (56 to 63) | 22 (21 to 22) |
| tension's peaks in five minutes | 1.3 | 1.1 | 2.6 | 0.7 | 4.9 |
| the longest lull, s | 40 | 11 | 11 | 18 | 11 |
| seconds with nobody within 900 m | 21% | 16% | 14% | 20% | 16% |
| interest | 57 | 68 | 74 | 58 | 79 |

It broke 666 to 814 a world, 144 to 177 of them at the end, and 52 to 116 at its best
stop. What the interest counts there is in [interest.md](interest.md#the-measures).
Every life lost in these runs was lost at Eclipse: those with the clock first won 5 of
7, those with it sixth 2 of 3, those with the waves 8 of 10.

## Eclipse's stolen sun

Eclipse's task in the arcade's Free kind (`src/js/arcade_sun.js`; none on a Scroll lane,
none in the campaign) takes the place of the waves and of the black hole: a dark floor, a
light you carry, and shades that keep to its rim until it falls on them. No gun marks
them. The world's arrival says it: STEAL THE SUN BACK · ITS PIECES BURN IN THEIR LAMPS:
COME AT ONE FROM BEHIND. Three values in a row are CHILL, NORMAL and OVERLOAD, four the
stages: in the dark, the lantern, the great glass, the Eclipse Eye. It is always a run's
last world.

| What | Value | Where |
|---|---|---|
| the ground | 4.8 × 3.2 km, the station in its north-west corner, the Black Crown in its middle, 205 m in radius; 29 standing stones: ten 640 m out, five at 352 m, fourteen further out; the same every visit | `sun_ground`, `sun_crown`, `sun_stones_lay` |
| your flight | a firm grip in place of the world's drift (response 12, thrust 1,000), no pull, nothing that drains the pulse | the task's `flight` |
| your light | reaches 105, 230, 275, 320, 370, 425, 480 m with none to six pieces; right after a flare 0.45 of that; 26% of what is missing comes back a second, 2% with each shade burnt | `sun_reaches`, `sun_dim`, `sun_glow` |
| a flare (Space) | 45 of the pulse's bar; 2.1 times as far as your light, 440 m at the least, 0.6 of that right after another; its front runs at 1,500 m/s, it stands for 0.7 s; a piece that comes home flares at no cost | `sun_flare` |
| what light does | burns 2.1 of what a shade can take a second in your light, 9 in a flare; in the dark it cools by 0.4 | `sun_burn` |
| one that burns | lights up those within 128 m, 1.15 of what they can take beside it, less with distance, in 0.14 s | `sun_flash` |
| a shade | lurks at 190 m/s, 36 to 190 m outside your light, runs from it at 320, comes from afar at 400; hides behind a stone within 460 m | `sun_shade`, `sun_hide_far` |
| its leap | at 660 m/s from up to 640 m, for 1.05 s; its eyes flare up 0.55 s before | `sun_leap` |
| how often | a pack of up to 2, 3, 5, 0.22 s apart, every 3.4, 3, 3, 2.8 s by stage; 3, 2.3, 2.3, 2.2; 2.4, 1.8, 1.8, 1.6; the fewer are near the later, and up to 2.4 times as soon while your light is small | `sun_leap`, `sun_leaps_update` |
| its bite | 8, 18, 28 of your hull, past your shield | `sun_leap`, `damage_crashes` |
| a search lamp | one, two, three lights, 660 m long, 32° wide, turning at 0.6 rad/s, 1.7 after you; sees you after 0.7, 0.45, 0.35 s in it, loses you after 0.9 s out of it; then every 1.5 s a rail along it for 13, seen 0.5 s before; nobody sees you before you first steer | `sun_lamp`, `sun_rail`, `sun_still` |
| the sleepers | 114 in five blocks, 48 m from one to the next; a lamp taken wakes those within 900 m and calls 14, 18, 30; 18, 24, 40; 24, 32, 54 more | `sun_sleepers`, `sun_theft` |
| the lantern | a crowd of 50 all round; 26 from one side and a shroud with 26; a column of 26 ranks; 56 from two sides; 22 and two shrouds with 24 each; 20 and the great shroud with 52; 0.75, 1, 1.3 of that; the next with 18 left, or after 11 s; over with 9 left | `sun_acts`, `sun_act` |
| a shroud | a dome of 150 m, the great one 215, that no light goes into from outside; comes at 78 m/s to 250 m from you; 0.7, 1, 1.3 of a tank's hull | `sun_shroud` |
| a column | three files, 44 m from rank to rank, 800 m out, at 105 m/s, for 17 s | `sun_column` |
| the great glass | takes your light from 46 to 640 m off; the ray goes 1,500 m, and bends to a Night within 0.2 rad of its way | `sun_glass` |
| a Night | five, 800 m out; bursts after 1.2, 1.7, 2.1 s of the ray, cools by 0.16 a second; at 0.3 it calls 2, 4, 6 to leap; lights up all within 330 m; the third and the fifth give a piece; the last two go round at 0.085 rad/s | `sun_night`, `sun_night_burst` |
| what they let out | 20, 32, 40 at first, then three every 4.4, 3.4, 2.6 s from each, sooner the fewer are left, up to 44, 64, 84 at once | `sun_glass_crowd`, `sun_breath` |
| the Eclipse Eye | its gaze 1,150 m long, 34° wide, turning at 0.42 rad/s; in it your light goes out in a quarter of a second, and after 0.9 s a rail comes every 1.7 s for 17 | `sun_eye`, `sun_eye_rail` |
| its hull | 85, 120, 155 shades burnt within 330 m of it; 32, 44, 58 stand round it, seven a second come again after 2.2 s | `sun_eye_hits`, `sun_storm` |
| the eclipse | at half its hull; six pieces 430 to 790 m from the middle, your bar at nothing; 44, 60, 80 shades, 6, 10, 14 more with each piece, and most of that every 3.2 s without one; nobody leaps for 3.4 s | `sun_eclipse` |
| you as the sun | 640 m of light, 1.35 times your speed, nothing harms you; 2.3 s of it on the Eye, which runs from you at 140 m/s, and it is out | `sun_as_sun` |
| the dawn | 1.1 s later, over the whole floor at 950 m/s, 70, 90, 120 more in its way | `sun_dawn` |
| the raiders your guns are for | at once 1, 2, 3 in the second and the third stage, in all 3, 5, 8 in each, 7 s apart | `sun_raiders`, `sun_raiders_all` |
| what it pays | the n-th that burns from one light 20 × n points and 0.145 × n ◆, from the fifteenth on as the fifteenth, over 0.7 s after its last; one of 14 and more leaves a repair kit, once in 24, 24, 40 s; a Night counts for five | `sun_chain` |
| a run's steps | 12% more harm a step, 8% more salvage: at its eighth ×1.84 and ×1.56 | `sun_later` |
| the world's end | 12 points for each burnt | `sun_chain` |
| its mark for the rank | the most from one light, 60, five more a step | `sun_chain`, `sun_rank_mark` |

A flare spends more than the bar: for the four seconds in which your light comes back it
reaches half as far and they leap more than twice as often. So it is let go when it burns
many. The ring round your ship has a stroke for each shade near you, gold for each that a
flare would light now, and the card says NOW as it would burn most of them. Ten from one
light pay 8 ◆, twenty 28, forty 72, before the step's share.

Flown by scripted pilots faster than real time, in the ship a run brings there
(`arcade_trial_kits`). The first does what the card says a quarter of a second late, and no
more; the second steers anew every frame, the slow one three times a second; both keep out
of the lamps and step aside from a leap. The middle one of each kind's flights:

| | flights to the end | seconds | hull at the least | repair kits used | burnt | the most from one light | salvage |
|---|---|---|---|---|---|---|---|
| CHILL, by the card | 6 of 6 | 151 (140 to 166) | 88% | 0 | 838 | 62 | 2,126 |
| CHILL, every frame | 4 of 4 | 142 (136 to 145) | 86% | 0 | 821 | 64 | 2,018 |
| CHILL, slow | 4 of 4 | 160 (149 to 167) | 86% | 0 | 830 | 64 | 2,045 |
| NORMAL, by the card | 14 of 14 | 164 (151 to 179) | 41% | 2.5 | 1,113 | 80 | 2,932 |
| NORMAL, every frame | 10 of 10 | 154 (148 to 170) | 76% | 0.6 | 1,124 | 81 | 2,856 |
| NORMAL, slow | 10 of 10 | 176 (160 to 203) | 40% | 2.4 | 1,146 | 83 | 2,932 |
| OVERLOAD, by the card | 10 of 10 | 170 (165 to 189) | 35% | 9.7 | 1,460 | 102 | 4,034 |
| OVERLOAD, every frame | 9 of 9 | 166 (154 to 200) | 37% | 5.3 | 1,461 | 105 | 3,859 |
| OVERLOAD, slow | 9 of 9 | 206 (160 to 271) | 37% | 6.6 | 1,488 | 108 | 4,000 |

None lost a life; they take a repair kit under 40% of their hull. The four stages last 28,
38, 34 and 58 s.

Then in real browsers by real keys, a quarter of a second late, doing only what the
card says: seven of seven on NORMAL came to the end with no life lost, in 149 to 160 s, their
hull at 36 to 64% at the least; on OVERLOAD six of seven, the seventh with one life lost. A
ship that nobody steers is not harmed for as long as it is left alone.

Then by `bin/playtest`'s bot, whole runs in Free, Eclipse as the eighth world: with the waves
it had (version 0.27.0; seven NORMAL runs, three OVERLOAD) and with its stolen sun
(five NORMAL, three OVERLOAD, two CHILL).

| | waves | the sun | waves, OVERLOAD | the sun, OVERLOAD | the sun, CHILL |
|---|---|---|---|---|---|
| seconds in the world | 609 (269 to 871) | 179 (165 to 203) | 422 (270 to 720) | 174 (165 to 185) | 143 (138 to 148) |
| lives lost in it | 1.6 | 0 | 1.0 | 0 | 0 |
| hull lost | 2111 | 302 | 1117 | 384 | 57 |
| raiders down | 959 | 16 | 868 | 22 | 12 |
| salvage earned | 2463 | 2846 | 1889 | 3745 | 2006 |
| things new to the run | 10 | 19 | 10 | 19 | 19 |
| the longest stretch with none, s | 288 (62 to 558) | 35 (29 to 50) | 193 (63 to 452) | 31 (27 to 34) | 24 (21 to 27) |
| tension's peaks in five minutes | 5.2 | 1.7 | 4.9 | 3.4 | 0 |
| the longest lull, s | 24 | 13 | 18 | 11 | 16 |
| seconds with nobody within 900 m | 15% | 17% | 16% | 18% | 21% |
| interest | 66 | 71 | 71 | 75 | 59 |

With the waves every life a run lost was lost here: 11 in seven NORMAL runs, two of them
lost for good, 3 in three on OVERLOAD. All ten runs with the sun were won, the lives lost
on OVERLOAD, two, in other worlds. The wall at the run's end is gone, and its length with it.

What the interest counts there is in [interest.md](interest.md#the-measures).

## Nova Forge's star

Nova Forge's task in the arcade's Free kind (`src/js/arcade_escape.js`; none
on a Scroll lane, none in the campaign) takes the place of the waves: fly
21 km east through four doors with the star's fire behind you. The world's
arrival says it: THE STAR HAS BURST · ITS FIRE IS BEHIND YOU · FLY EAST TO THE
DOOR. Three values in a row are CHILL, NORMAL and OVERLOAD.

| What | Value | Where |
|---|---|---|
| the way | 21.6 × 3.6 km; the station 0.8 km in, you 1.25 km in; doors at 5.2, 9.3, 13.5 and 17.2 km, the end at 21.25 km | `escape_shape`, `escape_start_x`, `escape_door_plans`, `escape_out_x` |
| the fire's start | 0.8 s after you arrive, at 370 m/s for 2.3 s: over the station and into sight | `escape_start_wait`, `escape_start_burst` |
| its pace, the same for every ship (a Scout cruises at 285 m/s, a Courier at 342, a Gunship at 251, a Cruiser at 222) | on the first four legs 56, 62, 66, 44 m/s; 70, 78, 84, 54; 80, 90, 96, 62. Left more than 650 m behind it comes on faster, up to 215, 255, 275 m/s from 2.6 km | `escape_paces`, `escape_far`, `escape_paces_far` |
| its pace with you at a door | what brings it there so many seconds after you, by leg: 30, 38, 52, 65; 24, 31, 44, 52; 19, 26, 36, 45; never under 0.42, 0.42, 0.55 of its pace | `escape_door_clocks`, `escape_door_least` |
| a door's relays | 1, 2, 3 and 2; a pulse lights those it reaches (480 m, 80 more a level), and within 340 m of an unlit one the pulse charges 26 a second | `escape_door_plans`, `escape_relay_near`, `escape_relay_charge` |
| a door's lock | 20 s from the last relay lit, 3 less for each crew of its leg aboard, 5 at the least; the last gate's 1 less for each crew of all; then 1.3 s to open | `escape_door_wait`, `escape_door_time` |
| a door behind you | shuts once you are 140 m past; the fire is at it within 3.5 s and is held 15, 11, 9 s, then runs on at 230 m/s for 1.6 s | `escape_door_past`, `escape_reach_time`, `escape_holds`, `escape_surge_pace` |
| the crews | 15, five on each of the first three legs, one in each fifth of a leg, each in another lane; taken within 70 m | `escape_pods_a_leg`, `escape_pod_reach` |
| what a crew brings | the turbo full, 40 of the pulse, 14 ◆ (4 more a step of the run), 250 points × the combo | `escape_pod_pulse`, `escape_pod_salvage`, `escape_pod_points` |
| in the fire | 15% of your hull every 0.3 s, whatever the ship: two seconds from whole to lost; it throws you on. A raider loses 140% of its hull a second, a flagship 5% | `escape_burn`, `escape_burn_gap`, `escape_burn_raider`, `escape_burn_boss` |
| near the fire | within 420 m your guns heat, 36 a second at the front itself; within 900 m a tongue strikes every 4.5 to 7.5 s, 560 m out, 1.1 s after it shows | `escape_heat_reach`, `escape_heat`, `escape_tongue_range`, `escape_tongue_gap`, `escape_tongue_reach`, `escape_tongue_tell` |
| the slag rivers | at 6.5 and 7.9 km, 170 m wide, two fords of 380 m in each; the slag takes 12% of your hull every 0.4 s, 30% of a raider's a second | `escape_river_xs`, `escape_river_wide`, `escape_ford_half`, `escape_slag_hit`, `escape_slag_raider` |
| the flashes | on the third leg every 15 s, the first after 12; at the last gate every 18, the first after 16; 4 s of warning; 22%, 28%, 36% of your hull in the open, half of a raider's. With no rock to hide behind within 900 m the star holds it back | `escape_flash_gaps`, `escape_flash_first`, `escape_flash_tell`, `escape_flash_hit`, `escape_flash_raider`, `escape_flash_cover` |
| a rock's shadow | 5.4 times its radius long, 520 m at most; rocks under 26 m throw none | `escape_shade_long`, `escape_shade_most`, `escape_shade_r` |
| the run out | five bulkheads from 850 m behind the gate, 690 m apart, their openings 350 m wide falling to 250, each 170 to 330 m aside of the one before | `escape_walls_plan` |
| the fire on the run out | 340 m behind you it runs at 195, 230, 252 m/s, and 0.9 faster for every metre more | `escape_run_near`, `escape_run_paces`, `escape_run_catch` |
| a close call | a door passed with the fire within 300 m: 1 000 points × the combo | `escape_close`, `escape_close_points` |
| its raiders | three squadrons in four come from ahead; none nearer the fire than 340 m. As the run's first world they carry plain guns, later the world's missiles | `escape_ahead`, `escape_fit_fire`, `escape_missiles_from` |
| the Furnace | 1.3 of its hull, 430 m before the last gate, 300 m round that place at most; it takes you on from 1 250 m; a flash opens its core for 4 s | `escape_post_off`, `escape_post_leash`, `escape_post_reach`, `escape_flash_open` |
| the world's end | 150 points a crew, 2 500 more for all fifteen (4 750) | `escape_pod_points_end`, `escape_pod_points_all` |

Measured (2026-12-22), first by two scripted pilots with one life each, who
bring the crews and light the relays: as the run's first world in the first
ship, later with the kit the bot's won run brought into its world of that
step (`arcade_trial_kits`). The first turns back for a crew while the fire is
700 m behind, the slow one until it is 350 m. How many got out:

| The run's world | NORMAL | s | NORMAL, slow | OVERLOAD | CHILL, slow |
|---|---|---|---|---|---|
| first | 5 of 6 | 169 | 3 of 6 | 2 of 6 | 6 of 6 |
| second | 4 of 4 | 136 | 4 of 4 | 4 of 4 | 4 of 4 |
| third | 4 of 4 | 144 | 4 of 4 | 3 of 4 | 4 of 4 |
| fourth | 4 of 4 | 154 | 2 of 4 | 4 of 4 | 4 of 4 |
| sixth | 4 of 4 | 175 | 2 of 4 | 3 of 4 | 2 of 4 |
| seventh | 4 of 4 | 192 | 0 of 4 | 2 of 4 | 3 of 4 |

A run has three lives, and a death starts again at the last door. The later
steps are harder by the raiders' missiles and by the ship: the Courier of the
second and third outruns the fire by more than the Cruiser of the seventh, so
the route's card says that a fast ship fares better.

Then by `bin/playtest`'s bot, whole NORMAL runs in Free, four each: Nova Forge
as the seventh world with its six waves (version 0.20.2) and with the star,
and as the run's first world.

| | six waves | the star | the star, first |
|---|---|---|---|
| seconds in the world | 373 (348 to 441) | 162 (150 to 171) | 137 (126 to 146) |
| deaths | 0 | 0 | 0 |
| raiders down | 458 | 118 | 68 |
| things new to the run | 3 | 10 | 17 |
| the longest stretch with none, s | 218 (189 to 278) | 50 (44 to 57) | 32 (24 to 40) |
| tension's peaks in five minutes | 1.0 | 2.3 | 2.8 |
| seconds with no raider within 900 m | 20% | 28% | 42% |
| interest | 48 | 57 | 65 |

The bot saved all fifteen crews in each. What the interest counts there is in
[interest.md](interest.md#the-measures). On OVERLOAD, begun in Nova Forge,
three runs of three were won, with two deaths there.

## Ion Reach's web of pylons

Ion Reach's task in the arcade's Free kind (`src/js/arcade_circuit.js`; none
on a Scroll lane, none in the campaign) takes the place of the waves: tie a
live wire from pylon to pylon and close it round the raiders, whose storm
shields stop everything else. The world's arrival says it: CATCH THEM IN
LIGHTNING · THEIR SHIELDS STOP YOUR GUNS · FLY PYLON TO PYLON · CLOSE THE LOOP
ROUND THEM. Three values in a row are CHILL, NORMAL and OVERLOAD.

| What | Value | Where |
|---|---|---|
| the board | 4.6 × 2.8 km, the station at its west end; thirteen pylons in rows of four, five and four, each 540 m from those beside it and shaken up to 34 m each way by the run's dice: fourteen triangles, about 6 s to fly round one | `circuit_shape`, `circuit_rows`, `circuit_step`, `circuit_shaken` |
| the wire | taken or tied within 95 m of a pylon; it snaps past 1 150 m; what it or a link crosses stands still 0.9 s, and again no sooner than 1.9 s after it was caught | `circuit_touch`, `circuit_wire_most`, `circuit_hold`, `circuit_hold_again` |
| a loop | burns what is inside it and within 70 m of its links, the nearest to you first, 0.055 s apart, all within 0.8 s; its pylons rest 5 s | `circuit_side`, `circuit_burn_gap`, `circuit_burn_most`, `circuit_rest` |
| the raiders to catch, by stage | 8, 18, 20, 22; 10, 24, 26, 28; 11, 26, 28, 30; 4.5% more a step of the run; then the Storm Wheel | `circuit_quotas`, `circuit_quota_more` |
| the crowd about at once | as a stage begins and 30 s into it: CHILL 6 to 7, 8 to 11, 8 to 11, 8 to 12, with the Wheel 5 to 7; NORMAL 7 to 9, 9 to 14, 9 to 14, 10 to 15, 6 to 8; OVERLOAD 7 to 9, 10 to 14, 10 to 14, 11 to 15, 5 to 7; and 0.6, 0.9, 1.4 more a step | `circuit_crowds`, `circuit_grow`, `circuit_more` |
| its pace | 105, 128, 136 m/s, 5, 9, 9 more a step, each raider within 12% of it (a Scout cruises at 285, a Cruiser at 222) | `circuit_paces` |
| its rams | 8, 11, 12 of your hull, 1, 2.5, 2.5 more a step; elsewhere a ram takes 16, but here there are many | `circuit_rams` |
| gunners and tanks | one gunner at a time from the second stage; past the run's first world two in the fourth on NORMAL, in the third and fourth on OVERLOAD, and one more in each from the run's fourth world on; one tank in the third and fourth | `circuit_gunners`, `circuit_gunners_wanted`, `circuit_tanks` |
| a tank | a loop takes 55% of its hull, a gold one all of it; its shield is down 6 s after | `circuit_tank_share`, `circuit_shield_down` |
| a gold pylon | the storm strikes one every 6 s in the third stage, 11 in the fourth, 9 with the Wheel, 1.6 s after it shows; gold for 11 s; a loop with it strikes 380 m outside itself. The bolt burns raiders within 140 m, and takes 18 off you | `circuit_gold_gaps`, `circuit_gold_tell`, `circuit_gold_time`, `circuit_gold_side`, `circuit_bolt_reach`, `circuit_bolt_hit` |
| the cutters | 1, 2, 3 in the fourth stage, one with the Wheel on OVERLOAD; no shield; 150, 185, 205 m/s to a place 240 m off a link, 0.8 s of warning, then a dash at 640 m/s | `circuit_cutters`, `circuit_cutter_paces`, `circuit_cutter_off`, `circuit_cutter_tell`, `circuit_cutter_cut` |
| your other tools on a storm shield | a shot pushes its raider by its damage in m/s, up to 95; the pulse holds it 1.6 s; the EMP takes the shield down for 7 s; the push wave throws it, as anywhere | `circuit_push`, `circuit_push_most`, `circuit_pulse_hold`, `circuit_emp_down` |
| a stage's end | the whole web discharges, a front of 2.2 km/s from you for 1.5 s, the salvage flies to you, and 3.5 s pass before the next | `circuit_web_speed`, `circuit_web_time`, `circuit_breather` |
| the Storm Wheel | 16 of a flagship's hull, the part your guns meet (a loop takes its share of any hull): in the seconds it stands open they take 5 to 20% of it, so two to four loops do instead of five; rolls at 125 m/s from triangle to triangle, a quarter faster in its second half, stays 6.5, 5.6, 5.2 s in each, 5, 4.2, 3.8 in its second half, and shows its way 1.6 s ahead; its volleys come every 2.6 s, 3.8 on OVERLOAD | `circuit_wheel_pace`, `circuit_wheel_stay`, `circuit_wheel_tell`, `circuit_wheel_gaps`, the task's `duel` |
| a loop round the Wheel | takes 20% of its hull, a gold one 40%, and opens it to your guns for 6 s; at its half it drops a repair kit | `circuit_wheel_share`, `circuit_wheel_open` |
| what a loop pays | n raiders at once: n × (n − 2) × 60 points, and n × n × 0.3 ◆: 3 for three, 30 for ten, 68 for fifteen | `circuit_loop_points`, `circuit_loop_pay` |
| the world's end | 40 points a raider caught | `circuit_points_end` |
| its mark for the rank | a whole crowd in one loop: 12, 15, 15 raiders, 0.6, 0.9, 1.4 more a step | `circuit_crowd_most` |

Measured (2026-12-22), first by two scripted pilots with a run's three lives:
as the run's first world in the first ship, later with the kit the bot's won
run brought into its world of that step (`arcade_trial_kits`). The first
steers anew every frame; the slow one three times a second, and it never uses
its turbo. How many cleared the world, with the lives all six lost:

| The run's world | NORMAL | s | NORMAL, slow | s | OVERLOAD | OVERLOAD, slow | CHILL, slow |
|---|---|---|---|---|---|---|---|
| first | 6 of 6, 3 lives | 196 | 6 of 6, 4 lives | 225 | 4 of 6, 12 lives | 0 of 6, 18 lives | 6 of 6 |
| second | 6 of 6 | 169 | 6 of 6 | 169 | 6 of 6 | 6 of 6 | 6 of 6 |
| third | 6 of 6 | 173 | 6 of 6 | 187 | 6 of 6, 1 life | 6 of 6, 1 life | 6 of 6 |
| fourth | 6 of 6 | 198 | 6 of 6 | 250 | 6 of 6 | 6 of 6, 1 life | 6 of 6 |
| sixth | 6 of 6 | 184 | 6 of 6 | 243 | 6 of 6, 2 lives | 5 of 6, 4 lives | 6 of 6 |
| seventh | 6 of 6 | 264 | 6 of 6 | 268 | 6 of 6 | 5 of 6, 2 lives | 6 of 6 |

Two flights of the slow pilot on OVERLOAD, one in the sixth world and one in
the seventh, were stopped after eight minutes, alive and at the Wheel; they
count as not cleared.

A loop's best grew from 16 raiders in the first world to 23 in the seventh,
the salvage from 680 to 1 870. The first world is the hardest, for its ship has
one gun, 100 hull and one repair kit. With the first world's crowd at every
step (tried first) 180 flights of the later steps cost three lives in all, and
on NORMAL, from the fourth on, the middle flight of six kept 78% of its hull or
more: so the crowd, its pace and its rams grow with the step. The pay in
salvage came last: without it the world paid half of what it paid with its six
waves, and a run begun there had 300 ◆ for its first depot.

A third pilot stands for a newcomer: it flies only where the card's arrow
points, dodges nothing, uses no pulse and keeps 260 m off the Wheel. As the
run's first world it cleared CHILL 12 times of 12 without losing a life, and
NORMAL 2 of 12, where who does not dodge falls in the last two stages. With no
raider about, the arrow alone leads to a loop round the Wheel in 12 to 24 s
(90 layouts, all three difficulties).

Then by `bin/playtest`'s bot, whole NORMAL runs in Free, four each: Ion Reach
as the fourth world with its six waves (version 0.20.2) and with its web of
pylons, and as the run's first world.

| | six waves | the web | the web, first |
|---|---|---|---|
| seconds in the world | 323 (311 to 340) | 205 (191 to 228) | 206 (193 to 220) |
| deaths | 0 | 0 | 0 |
| raiders down | 568 | 198 | 177 |
| salvage earned | 1370 | 1286 | 698 |
| things new to the run | 4 | 8 | 12 |
| the longest stretch with none, s | 156 (153 to 165) | 67 (49 to 88) | 48 (46 to 52) |
| tension's peaks in five minutes | 1.6 | 5.5 | 8.7 |
| seconds with no raider within 900 m | 19% | 15% | 14% |
| interest | 54 | 70 | 80 |

As the fourth world it caught 154 raiders in 16 loops, as the first 134 in
18; the largest loop held 21. What the interest counts there is in
[interest.md](interest.md#the-measures). On OVERLOAD, begun in Ion Reach, three
runs of three were won, with one death there and none elsewhere.

## The arcade's pace

Where raiders come in squadrons in a Free world, a director calls them
(`src/js/arcade_pace.js`): over the first three legs of
[Nova Forge's star](#nova-forges-star), each a build-up and, at its door, a
crest. The other Free worlds have a pace of their own (their sections above), and
a Scroll lane goes by the distance flown. Why a build-up and a peak, and how the
bot measures them: [interest.md](interest.md).

| What | Value | Where |
|---|---|---|
| the build-up | grows for 36 s, then holds until you are at the door | `pace_build` |
| raiders the director wants in play | 1.5 at its start, 4 once it has grown; ×0.6 on OVERLOAD | `pace_press`, `arcade_modes`' press |
| between two of its squadrons | 1.6 s at least, 14 s at most | `pace_gap_least`, `pace_gap_most` |
| the crest | 15%, 17%, 20% of two waves' raiders (legs 1 to 3), at most 1.5 full squadrons; from the mode's first elite world on an elite leads the first | `pace_crest_shares`, `pace_crest_waves`, `pace_crest_most` |

What a Scroll lane shows that is new on its way (`src/js/arcade_news.js`), and what
there is to play for, there and in every Free world (`src/js/arcade_stakes.js`):

| What | Value | Where |
|---|---|---|
| a lane's headlines | at 30% of its length a lieutenant (an elite of the newest raider kind open, its hull ×2, 6 pieces of 8 + 2 a world past Haven), at 55% a swarm (8 drones + 1 a world past Haven, on a ring of 520 m), at 80% two hunters (elite interceptors); in the run's last world only the first | `news_lane` |
| a lane's prize | an ace at 25% of its length, besides the event of its second half; none in the run's last world | `stakes_lane_at` |
| the last stand | under 35% hull your shots hit ×1.5; a kill drops a repair kit, one in 20 s at most | `stakes_low`, `stakes_last_stand`, `stakes_kit_gap` |

They came on 2026-10-31. A Free world was six waves then, the first five each a
build-up, a crest and a rest of 6 s, with the headlines and the prizes in waves 3
to 5, until each became a game of its own.
What the bot measured, before (2026-10-30) and after, a run's mean
interest (0 to 100) and the runs won:

| | before | after |
|---|---|---|
| NORMAL, Free, 4 runs | 39, 4 won, 3 deaths | 63, 4 won, 1 death |
| NORMAL, Scroll, 4 runs | 50, 4 won, 3 deaths | 61, 3 won, 4 deaths |
| CHILL, Free, 2 runs | 33, 2 won, no death | 52, 2 won, no death |
| OVERLOAD, Free, 6 runs | 51, 3 won, 10 deaths | 66, 5 won, 8 deaths |

What was tried with a director over those six waves, the bot's runs on NORMAL:

- waves as they were with a director only for idle stretches (3 s with no
  raider near, the next squadron at once): 45, but still 40% of seconds
  empty and worlds of 4 to 5 minutes;
- a director that keeps raiders within 900 m, 2 to 6 of them, crests of 30%
  to 45%: 50, every run lost by Obsidian; one that counts every raider
  alive, crests capped, eased in the rail worlds: 49, every run lost in
  Eclipse, the bot losing 1.4 to 2.3 times the hull a minute;
- crowds' hits ×0.6 under the director: 59, every run won; then stragglers
  warped in (a crest's lancers waiting in far rocks had kept a wave 50 s with
  nothing to fly at) and hits ×0.7: 62, 8 of 8 won;
- OVERLOAD, hits ×0.7, then ×0.5: every run of 6 lost both times, most in
  Haven (its squadrons are two bigger, so each call of the director landed 5
  to 7 at once); with the director wanting 0.6 as many: 5 of 6 won.

## The arcade's streak, rival and rank

The arcade's reasons for one more go, Free and Scroll (2026-11-01, the author:
"make the slide mode more addictive", then "make the arcade mode more
addictive"; `src/js/arcade_streak.js`, `src/js/arcade_rank.js`). Measured with
the bot, NORMAL: Scroll seeds 1–8, Free seeds 1–8 twice and 9–16, against the same
seeds before:

| In an arcade run | Value | Why |
|---|---|---|
| The combo past ×8 | one more × every 10 kills of the streak, no ceiling; its time stands still while something of the world's own is on its way (a train to loose wagons, a fire, a meal, a loop: `streak_held`) | before, the bot held ×8 only 3% to 30% of a world's seconds on a lane (in Free 1% to 25%, 9% the median) and nothing grew past it; its longest streak a world now 22 on a lane, 21 in Free (medians), 67 at most |
| A streak's mark | every 25 kills: a banner and 60 points a kill of the streak (25: 1 500) | |
| A streak lost | said from 10 kills on | the loss is what makes it worth keeping |
| A graze | a shot passing within 26 m of what it would hit: 10 × the combo, the combo's time held at 2 s at least; its sparks on the effects' own random | the bot grazes about 12 a world on a lane, 26 in Free (medians); worlds whose raiders fire missiles or beams give few |
| The rank's marks | a streak of 30, at most 25% of the hull lost, and on a lane at most 10% of the raiders let through, in Free the flagship down in 30 s | S all three, C none; the bot's streak reaches 30 in 17% of its Free worlds; its Free flagships fall in 19 s (the median, 10 to 97) |
| Your best run as a rival | its score at ten points of each world, step by step of the run: each tenth of a lane, each stage in Free | kept by the run that sets a best of its kind; a best from before has no notes until it is beaten |
| Eclipse's hole on its lane | 300 m of pull, not 560 | the duel is fought 1 to 1.8 times that from its middle, and the held view shows 360 m to each side: at 560 the bot crossed the horizon at full hull 13 times in 8 runs, 3 runs lost; at 300, 8 of 8 won twice, the duel 44 to 51 s, the world 258 to 264 s (it took up to 733 with the deaths) |

Interest, the bot's mean: Scroll 57.8 before, 59.8 after (Eclipse 24 to 48
before, 41 to 55 after); Free 63.3 before, 62.4 after (24 runs each). The
streak, the rival and the rank change nothing the bot feels: it counts what
they are made of, not the pull. Free's runs lost stay where they were, all in
Eclipse's waves 4 to 6: 4 of 24 before (19 deaths), 3 of 24 after (24 deaths);
the same build gave 2 and 11 deaths on two sets of 8 seeds, the bot's spread.

## The arcade's route and cards

At each break between two worlds (after the cleared screen, before the
depot: `src/js/arcade_break.js`) the player takes one of three cards, then
chooses the next world of two.

- **The route** (`src/js/arcade_route.js`): Haven or, in Free, any other world but
  Eclipse first, as you choose when the run begins
  (`arcade_route_firsts`; Scroll begins in Haven), Eclipse last. A run not begun in Haven is
  offered it each time, until you take it. The offer is the lowest world left on the map's
  order and one more of those at most a step past the next one (its tier at
  most the next step + 1; `arcade_route_steps`), drawn by the run's dice
  (`arcade.seed`, kept in the save with the route and the cards); after the
  seventh world only Eclipse. Taking the first (lower) one every time flies
  the map's order with the numbers of before. On Scroll Obsidian comes only at its own
  step, the fifth world: it is tuned to that step's hull. While that held in Free too, bin/playtest's bot
  (NORMAL) lost the run there 6 times in 9 when it came fourth, 6 in 9 when
  it came sixth or seventh (the shop's ×2.2 and ×2.8 raider hull), and 2 in
  12 in its place, both with two guns. So the first three worlds after Haven
  are Verdant, Dustfall and Ion Reach in an order of yours (VDI, VID, DVI,
  DIV), and Cryosphere and Nova Forge come after Obsidian in either order:
  eight routes on Scroll. In Free the seven worlds before Eclipse may
  come at any step but the last (their tasks' `steps`: the star's fire is the
  same danger to any kit; lightning, the swarm's own fire, the worm, the train, the
  wrecking ball and the Sentinels' own icicles take what no gun does; and their raiders
  go by the step), so there are 5,040.
- **What goes by the step**, whichever world it is: the raiders' hull, armour
  and shield, their threat level (hull, speed, the shooters' bolts and
  reload, the flagship's pattern speed: `threat_wave`), their hits, the wave
  and squadron sizes and gap, the elites' shield, the flagship's hull with
  the design factor of the step's world (so Ion Reach flown third has
  Dustfall's 5 940, not 26 730), the world bonus, an event's pay,
  your EMP, what a kill drops, what the depot opens (`Opens at world 5`) and
  the free gun tier. **What stays the world's:** its map (rocks, black holes,
  storms), its rules, its raiders' gun and type mix, its marksmen and flank
  arc, its events, its flagship's attacks and its elites' trick.
- **The cards** (`arcade_card_pool` in `src/js/arcade_cards.js`): one of each
  kind a break, by the run's dice; a kind with none left gives its place to
  another. Free and Scroll each draw gambles of their own, but for the
  wager: a lane is waves of raiders, so its gambles are on them; in Free every
  world is another game and most of its raiders care for no gun, so there a
  gamble is on what all eight have (your hull, the kits, the lives, the time).
  A gamble lasts the next world and pays its prize when that world
  is cleared (in Eclipse, where the run ends, 25 000 score instead); a
  trade-off lasts the rest of the run and is taken once; a boon is given at
  once, or lasts the run. What is in force shows as chips over the gauges.

  | Card | Kind | What it does |
  |---|---|---|
  | Flagship wager | gamble | flagship hull ×1.6, and a world's own blow on it takes as much less of it, so 60% more of them; prize a module level the depot does not sell yet |
  | Thin skin | gamble, Free | hits on you ×1.4; prize +20% hull |
  | No repairs | gamble, Free | no repair kits on the map and none dropped, those you bring work; prize every gun a tier past the depot's |
  | One life | gamble, Free | a death in that world ends the run (not offered on the last life); prize +15% hull and +15% damage |
  | Full tilt | gamble, Free | the game's time ×1.15, yours too; prize your guns 15% faster |
  | Bounty contract | gamble, Scroll | ×1.5 raiders: a lane's waves, squadrons, crowd and floor; prize +15% damage |
  | Armoured raiders | gamble, Scroll | raider hull ×1.4; prize every gun a tier past the depot's |
  | Elite hunt | gamble, Scroll | an elite leads every squadron from wave 2; prize +20% hull |
  | Hot zone | gamble, Scroll | raiders reload ×0.77 (30% faster); prize your guns 15% faster |
  | Afterburners | trade-off | speed +20%, hull −15% |
  | Glass cannon | trade-off | damage +30%, damage taken +25% |
  | Heavy plating | trade-off | hull +35%, speed −12% |
  | Overclocked guns | trade-off | fire rate +25%, hull −20% |
  | Shield over hull | trade-off | shield +60%, hull −20% (with 25 shield or more) |
  | Field upgrade | boon | a module level on sale now, free |
  | Prototype | boon | a module level not on sale yet, for twice its price |
  | Second wind | boon | once a world, a hit that would destroy you leaves 30% hull |
  | Supply cache | boon | +2 repair kits, +1 EMP, +1 stasis cell |
  | Tuned guns | boon | +12% damage |
  | Black-market tier | boon | every gun a tier past the depot's, for 400 |

- Measured (`bin/playtest --pick=... --route=...`, NORMAL): the old order
  with no card (`--pick=none --route=low`) won 5 of seeds 1–6 (the game
  before: 2 of seeds 1–3); a card and a world at random won 5 of 6, always
  the gamble and the later world 3 of 3, and CHILL with the later world 3 of
  3 with no death. The two runs lost ended in Obsidian (with two guns, at its
  own step) and in Eclipse. Before Obsidian kept its step, runs that took it
  early or late ended there more often than not (above), and before the
  flagship's hull went by the step, Ion Reach flown third had a flagship of
  26 730 and ended three runs of eight.
- **Free's own gambles, measured** (NORMAL, six runs with each always taken
  against six with no card, the run's first world left out): under Thin skin a
  world took 424 of hull and shield, against 298; a Flagship wager made the
  flagship last 67 s, against 45; under No repairs the hull stood below half
  for 7.4 s a world, against 0.4; under Full tilt the bot, which needs no time
  to react, lost no more than without it. All 36 runs were won, with one or two
  deaths in each six.

## The arcade's Scroll kind

The Scroll of before, until 2026-10-21: since then Scroll is what the Base kind
below built up from its base, and the tricks, events and duels here wait for
their layer. The notes stay for the numbers they found.

The arcade's second kind (`src/js/arcade_scroll.js`) flies the same run on a
screen that moves on by itself, up, down, left or right by the world (two
worlds each), along a lane 16 to 19 km long: the world stretched along it, its
rocks, caches, Dustfall's cliffs and the storms and flares spread along the way.
The screen keeps one speed and stops only where the lane ends, for the
flagship; the waves come by distance, squadron by squadron. Its own numbers,
each measured with the bot (`bin/playtest --kind=scroll`, NORMAL, seeds 1–12):

| On a lane | Value | In Free | Why |
|---|---|---|---|
| The screen's pace | 72 m/s, all the way | - | one speed (the author: "it should always be the same"); it stops only at the lane's end; at 54 m/s a world took 6 min ("feels very boring") |
| A lane | 16 to 19 km (`scroll` in `arcade_shapes`) | - | 3.7 to 4.4 min, about 5 with the flagship (the author, 2026-10-21: five minutes a world; 12 to 16 km took 3 to 4); at 4.3 km it was over in a minute and a half ("about nothing", the author) |
| A wave of a lane's half | Free's wave × the half's length / 3.1 km, ×1.5 from the second world to the seventh | - | its squadrons spread over the half, one as the screen gets far enough along for what is left; the middle worlds busier (the author's run: a kill every 3 to 4 s, no hull lost in Dustfall), not Haven's first ship nor Eclipse |
| Raiders alive before the next squadron waits | 12, 16 in the middle worlds | 14 | |
| Raider reload | ×1.1 | ×1 | |
| Raiders kept in play | 3 in wave 1, 4 in wave 2: the wave's next squadron at once (at most 2 s after the last), topping the lane up to two past it; once wave 1 has sent all its own, wave 2 comes on early; the lane's raiders as many as before; not wave 2 of the run's last world | - | the view never empties (the author: "as if I went out for a walk", "when there are none it is boring", a screenshot of an empty lane between waves); a fixed number (the author: not "the faster you work, the more work you are given") |
| The back edge | lets go: a raider 60 m behind is gone, unkilled; salvage passed is lost | - | the author: they piled up under the panel |
| Nothing left to fight | the screen goes on at its one pace (it rushed on ×6 until 2026-10-20) | - | the author: "the map must always move the same way, at the same speed" |
| Formations | 6 squadrons of 10: a line sweeping across the screen (170 m/s) or a V flying down it (150 m/s) | - | firing as they pass, gone once out of the view, no points |
| The Eclipse Eye's hull | ×0.7 | ×1 | it fights round a ring at the lane's end, with no hole swallowing the raiders round it |
| A bulwark's shield turn | ×0.6 | ×1 | the view's edges cut the circle round it short; a slow ship never got round, its wave held for hours of game time |
| Rocks and caches along a lane | a field every 2.7 km, a cache every 2.4 km | 12 fields, 22 caches a world | a run earns about what it does in Free; as many a lane as on the shorter lanes |
| The radiation lining | refilled every 2.2 km (about 40 s) | at the station | no shelter to fly back to |

The long lanes came out too easy or too hard by whole steps: with the short
lanes' numbers (8 alive, reload ×1.35, a wave a 2.15 km, rocks and caches every
700 and 400 m) the bot earned 2.5 times Free's and won 11 runs of 12, then all
12 once its income was Free's; with Free's own (14, ×1) 2 of 12, all its deaths
in Eclipse, whose raiders are the run's strongest. The numbers above win 6 of
12, Eclipse still the hardest world, as in Free (8 of 12). With the faster screen, the formations and the busier
middle (kills a minute 37 to 50 there, from 28 to 39) the bot wins 6 of 12 too.

The view kept in play (2026-10-19, seeds 1–4 before, 1–8 after; `quiet` is
the seconds of waves 1 and 2 with under 3 raiders in play, `crowd` how many
are in play on average, both new columns of `bin/playtest`):

| World | quiet before | after | crowd before | after | hull lost before | after |
|---|---|---|---|---|---|---|
| Haven | 96 s | 13 s | 1.9 | 3.8 | 93 | 206 |
| Verdant | 118 s | 42 s | 2.3 | 3.0 | 87 | 135 |
| Dustfall | 111 s | 28 s | 2.4 | 3.5 | 284 | 327 |
| Ion Reach | 107 s | 33 s | 2.2 | 3.3 | 36 | 186 |
| Obsidian | 130 s | 42 s | 2.4 | 3.6 | 235 | 769 |
| Cryosphere | 123 s | 28 s | 2.5 | 3.7 | 115 | 251 |
| Nova Forge | 58 s | 18 s | 4.6 | 4.0 | 125 | 185 |
| Eclipse | 160 s | 30 s | 3.5 | 4.4 | 1392 | 1590 |

Runs won: 3 of 4 before, 6 of 8 after, Eclipse the hardest world as before.
The tries on the way: 5 kept in play and 2 more in wave 2, full squadrons, 7
in play on average and the bot fell in Haven; one more every two steps of the
run, 6 to 9 in play from Obsidian on and every run lost; reinforcements once a
wave's own were out (the faster you kill, the more come), turned down by the
author; Eclipse's second wave brought on early, before its hole, every run of 8
lost there. An idle ship (`--idle`, no key pressed) dies in every world on a
lane, before and after: the lanes were never a walk for a ship left alone,
but for one that flies they were, between squadrons.

Eclipse's hole stands beside its lane, 1.2 km off it, three quarters of the way
along (the author: holes beside a lane, not across its end): passed during wave
2, it bends shots and takes raiders. Its lane is 12 km, the shortest: at 15 km
its second wave was 78 of the run's strongest raiders. Its flagship's dome opens
at the edge of a ring in the middle of the standing screen, as large as the
view lets it be, since the hole is behind by then. A raider inside a hole's
reach is left to the hole, not held in the view: held at its edge, it could
neither fall in nor be reached.

The back edge lets go (2026-10-19, the author: raiders and salvage piled up
under the panel): a raider it leaves 60 m behind is gone, unkilled, and
salvage it passes is lost. Alone, it cost the bot little (8 runs of 8 won).
With nothing left to fight before the next wave (no raider in play, the
wave's own all sent), the screen rushes on at 6 times its pace to it, once
no salvage lies in the view or after 4 s, drawing what comes into the view to
you (the author: "a couple of seconds on an empty screen" before the
flagship). Measured (seeds 1–8): a world takes 25–35% less time (Haven 201 s
to 140 s, Eclipse 257 s to 153 s); the bot comes to its first depots with
10–25% less salvage (the rocks it no longer passes slowly) and wins 5 runs of
8 (6 of 8 before both changes). Without drawing the salvage in, it came with a
quarter less and won 1 of 8; with 30% more raiders a lane instead, 1 of 8.

The rush is gone (2026-10-20, the author: "toward the end of every level the
scroll goes very fast and you crash into rocks, into everything, because you
can't react in time"; and "in this mode the map must always move the same
way, at the same speed"). At ×6 the screen went 432 m/s and the back edge
pushed the ship into whatever lay ahead. Without it (seeds 1–6, Standard) the
bot won as often, 6 runs of 6, and picked up about as much salvage over a
run (9105 against 9537 on the same seeds); a run took
1680–1725 s, not 1130–1220, about 65 s more a world. A jump over the empty
stretch instead (0.6 s of dark, landing 3 s short of the next fight) kept the
pace on screen, but it is a speed-up too, and cost the bot a fifth of its
salvage and 5 runs of 12. What fills the stretch is the lane's raiders, not
the screen's speed.

## The arcade's Base kind

Scroll since 2026-10-21 (the author: "there is only one mode, Scroll"; the
menu's Base button went, Base's best is Scroll's). Scroll pared to its base, to
build the run up again from it a layer at a
time (2026-10-20, the author: "the map must always move the same way, at the
same speed ... raiders that chase me, others that just fly past and fire if
I am in their range ... this will be the base, and then lay something else
on it"); `src/js/arcade_base.js`.

| What | Value | Where |
|---|---|---|
| The screen | 72 m/s from a world's start to its end; the world ends there, its bonus paid, the guns a tier up, and the depot opens before the next | `arcade_base_world_end` |
| Raiders | chasers in a line from ahead; passers as a sweep or a V through the view, half the squadrons each | `arcade_base_passers` |
| A chaser fires | only within 340 m | `arcade_base_chaser_range` |
| A passer fires | only within 460 m, its ring drawn: gold, red with you inside | `arcade_base_passer_range` |
| Their gun | plasma | `arcade_base_squad` |
| Their tier | Haven's in every world: armour, shield and guns of step 1 | `raider_tier` |
| Their hull (layer 3) | the mode's × (your guns' damage a second ÷ the start kit's)^0.6 | `arcade_base_hull_k`, `arcade_hull_scale` |
| Their hits (layer 3) | × ((hull + shield) ÷ (1 − armour's cut), yours ÷ the start kit's)^0.6 | `arcade_base_hit_k`, `raider_hit_scale` |
| What grows world by world | how many come at once (as on a Scroll lane), and their reload, 6% shorter a step, 60% at the shortest | `arcade_base_reload` |
| How they come | a wave's squadrons never run out: they keep coming at its pace to the lane's end (once spent, Haven's lane went empty to its end in the author's run) | `arcade_base_update` |
| Elites | lead every other squadron from the mode's elite world on, from wave 2, as in Free | `arcade_base_squad` |
| The flagship | comes where the lane ends, the screen standing still (until 2026-10-21: 75 s of the screen's pace before the end, fought with the screen moving on, getting away at the end); 0.3 of a flagship's hull built against your kit, 0.4 of its hits, no duel; the squadrons wait while it flies (its escorts come); the world ends once it is down | `arcade_base_update`, `arcade_base_flagship_hull` |
| Layer 1 | salvage, and the whole depot between worlds (and before a retry): repairs, supplies, guns, ships, modules, Reactor tuning | `arcade_base_world_end` |
| Layer 2 | the raiders with jobs (interceptor, carrier, bulwark, sniper, mine-layer), one more kind each world from Haven to Obsidian, in a chasers' line's places, each hunting on its own, no pack; a passers' formation keeps its places | `raider_squad_after` |
| Left out | cards, the flagships' duels, tanks, splitters, lancers, missiles, world tricks | - |

The bot's first runs (seeds 1–4): Chill won 4 of 4, no deaths; Standard 0
of 4, its last life lost in Ion Reach, Cryosphere, Nova Forge and Eclipse,
with the start ship and gun against growing squadrons; Overload 0 of 4, all
in Verdant. The bot does not dash at shots, so these say little of a player; the
curve is the next layer, set by the author's runs.

Layer 1, salvage and the depot, tried three ways (seeds 1–4 or 1–3, every
difficulty):

| Depot | Raiders | Chill | Standard | Overload | Salvage left |
|---|---|---|---|---|---|
| no modules | Haven's in every world | 3 of 3 | 3 of 3 | 3 of 3 | 2400–3200 |
| no modules | grow as on Scroll | 3 of 3 | 0 of 3 | 0 of 3 | 460–2160 |
| whole | grow as on Scroll (kept) | 4 of 4 | 4 of 4 | 4 of 4 | 600–1750 |

Without modules the salvage piles up with nothing to buy, and the kit
either outgrows Haven's raiders or falls behind growing ones. With the
whole depot the salvage is spent and the bot wins every run, Overload with
one death in 4: chasers and passers alone do not push back against a full
kit. The layers still to come (the other raiders, elites, flagships) are
what make the late worlds hard.

Layer 2, the raiders with jobs (seeds 1–4): Chill 4 of 4, Standard 4 of
4, Overload 4 of 4 with two deaths in all, both in Haven. They come and
hit (mines, bulwarks, snipers most), but from Verdant on the bot loses
almost no hull, and its salvage at a depot reaches 3577 by Cryosphere: the
kit still outgrows what the worlds bring.

Layer 3, the raiders built against your kit, by how far they follow its
growth (seeds 1–4, bot runs won):

| Follow | Chill | Standard | Overload, worlds reached |
|---|---|---|---|
| none (layer 2, the step's growth) | 4 of 4 | 4 of 4 | 4 of 4 |
| 0.5 | 4 of 4 | 4 of 4 | 2 of 4 (5, 8, 8, 7) |
| **0.6 (kept)** | 4 of 4 | 4 of 4, one death | 0 of 4 (3, 3, 4, 3) |
| 0.75 | 4 of 4 | 1 of 4 | 0 of 4 (3 each) |

At 0.6 the hull lost climbs to the run's end on Standard (Obsidian and
Eclipse cost most) instead of peaking in Haven; Overload is past the bot,
which never dashes, and is left to a player who does.

The squadrons never running out, with elites (seeds 1–4): the bot kills
2.2 to 2.8 times as many raiders a minute in every world; Chill 4 of 4,
Standard 4 of 4 (five deaths in all), Overload 0 of 4. A flagship a minute
before the lane's end, fought on the moving screen, was tried and left
out: Standard fell to 0 of 4, most of the hull lost to it, and it got
away from Ion Reach on; it waits for a layer of its own.

The flagship, with the generator (seeds 1–6, every difficulty), by its hull,
its hits and its time:

| Hull, hits, time | Chill | Standard | Got away (Standard) |
|---|---|---|---|
| 0.5, 0.4, 75 s | 6 of 6 | 5 of 6 | 22 of 47 |
| 0.5, 0.6, 75 s | 6 of 6 | 4 of 6 | 23 of 47 |
| 0.5, 0.4, 110 s | 6 of 6 | 4 of 6 | 21 of 48 |
| **0.3, 0.4, 75 s (kept)** | 6 of 6, none got away | 6 of 6, one death | 13 of 48 |
| 0.3, 0.6, 75 s | 6 of 6 | 5 of 6 | 14 of 48 |

Overload is 0 of 6 in every one, as it was without the flagship. The bot
does not chase the flagship; a quarter of them get away from it.

At the lane's end (2026-10-21, the author: "strange that the boss came in the
middle, it must come at the end"; 75 s before the end was 5.4 km, the middle of
Haven's lane): the screen stands, the flagship cannot get away, the world ends
once it is down. The bot, seeds 1–3, with layer 6: Chill won 3 of 3 with no
deaths, Standard 3 of 3 with 1, 0 and 0. A flagship takes it 3–15 s in Haven,
15–40 s in Verdant and Dustfall, 50–140 s from Ion Reach on (Obsidian once 399
s, on Standard); a run 1840–2330 s, against 1528 s.

### Layer 6: each world's own raiders (2026-10-21)

The squadrons that are not passers come by the world's mix, its shooters left
out (`arcade_base_line_type`): Haven's all chasers, Verdant's 46% splitters,
Obsidian's 71% tanks; three tanks or more come as a wall or a convoy, lancers
lie in wait by the rocks ahead. The bot, seeds 1–3: Chill won 3 of 3 with no
deaths (before it, the same); Standard won 3 of 3 with no deaths (before it, 0,
1 and 2 deaths). Fewer raiders with jobs come: a tank's escorts and a lurking
lancer keep their places (`raider_squad_after`), so the bulwark, the biggest
damage on a lane, hurt the bot less (Ion Reach 375 hull against 511, Eclipse 344
against 990, seed 1).

### Layer 7: each world's own guns (2026-10-21)

A lane's raiders keep their world's gun instead of plasma: Verdant's and
Cryosphere's scatter, Dustfall's and Nova Forge's missiles, Ion Reach's ion
bolts, Obsidian's and Eclipse's rail guns; every second passer carries a
missile from the run's second world, as in Free. The bot, seeds 1–3: Chill won
3 of 3 with no deaths; Standard 3 of 3 with 2, 0 and 2 deaths (before it 1, 0
and 0), the deaths in Ion Reach and Eclipse; missiles hurt it 2318 hull over
the three Standard runs, against 503; Overload lost 3 of 3, as before.

### Layer 8: the flagships' duels (2026-10-21)

Each world's flagship fights its duel at the lane's end (`boss_duel_design`),
its hull times the duel's factor as in Free; Haven's Crescent runs for a gate
just past the front edge, Eclipse's Eye keeps to a ring with 0.7 of its hull.
With the lane's raiders still there, the bot lost 1 Standard run of 3, all its
deaths at Eclipse's flagship (1367 hull in 106 s, the flagship's own hits 300
of it); 0.45 of Eclipse's hull lost 4 of 6. With the lane's raiders warping
out as the flagship comes, seeds 1–6: Standard won 5 of 6 (deaths 0, 0, 2, 1,
3, 1, all but one at Eclipse); Chill won 3 of 3 with no deaths. A flagship
takes the bot 3–11 s in Haven, 40–80 s in Nova Forge, 70–150 s at Eclipse, and
260–580 s at Obsidian's siege, for little hull.

### Layer 9: each world's trick on its lane (2026-10-21)

Dustfall's cliffs, Ion Reach's pylons and charge fields, Obsidian's spires,
the storms of Ion Reach and Nova Forge and Eclipse's black hole (beside its lane,
three quarters along, then; at its end now) are back on the lanes, placed as the Scroll of before
placed them. The bot, seeds 1–6: Standard won 4 of 6 (deaths 1, 0, 3, 0, 2, 3),
the deaths at Eclipse but one; Chill 3 of 3 with no deaths. Eclipse's damage is
its bulwarks' (1310–1434 hull a run, as without the hole, 1497): the next thing
for the balance pass. Frames on the lanes with tricks: p95 7.6–8.5 ms.

### The flagship as the author played it (2026-10-21)

The author, in Haven: the raiders vanished and the flagship appeared at once,
"I must come up to it smoothly, no jumps", the raiders left "let them stay";
the flagship "stands like a statue" (the Crescent's chase crawled to a gate a
few hundred metres off, over 46 s); at the boss the ships "should guard the
boss, try to kill me". Now the flagship comes past the front edge as the screen
nears the end and the screen stops with it half the view ahead; the lane's
raiders stay; Haven's flagship fights without its chase on a lane; its escorts
come as guards in a ring round it, turning on you within 300 m, two with it in
Haven, four in Eclipse. The bot, seeds 1–6: Standard won 2 of 6, every loss at
Eclipse's flagship (the lane's raiders warping out had won 5 of 6; six guards
on arrival 2 of 6; the lane's raiders rallying round it 1 of 6, Eclipse's duel
taking you to its edge among them); Chill 3 of 3 with no deaths. Eclipse, its
bulwarks' rail guns above all, is the balance pass's first.

### Eclipse on Standard: the bulwarks' range (2026-10-21)

A raider with a job is made after its squadron's fire range is set
(raider_squad_after), so a bulwark or an interceptor on a lane fired its
world's gun from anywhere in the view, up to 900 m: at Eclipse, a rail gun
from behind a shield, 1300–1500 hull a run. Now they fire from a chaser's
range, 340 m, as the lane's raiders do; a sniper's long shot is its job. The
bot, seeds 1–9: Standard won 5 of 9 (2 of 6 before), the losses at Eclipse's
flagship, its guards' tanks (rail guns) now the most of it; Chill 3 of 3 with
no deaths. Fewer escorts at the flagship's calls on a lane (two to four, as its
guards) lost 8 of 9, unexplained: not kept.

### Eclipse's flagship on a lane: 0.45 of its hull (2026-10-21)

The bot's runs vary more with any change than nine seeds can tell apart, so
from here each variant is 18 Standard seeds. With the bulwarks' range: 9 of 18
won, the losses at Eclipse's flagship. Eclipse's Eye on a lane at 0.45 of its
duel hull (was 0.7): 13 of 18, kept. Its guards drawn without tanks (a tank's
place a chaser): 7 of 18, not kept.

### Haven's and Obsidian's flagships on a lane (2026-10-21)

A lane's flagship hull by its world's duel (`arcade_scroll_flagship_hull`):
Haven's Crescent, without its chase, 3.5 times; Obsidian's Stair, its weak
point on a side the view's edges keep you from, 0.4; Eclipse's Eye 0.45, as
before. The bot, 18 Standard seeds, a flagship's fight median (before → now):
Haven 10 → 35 s, Obsidian 275 → 116 s; Verdant 42, Dustfall 51, Ion Reach
118, Cryosphere 90, Nova Forge 76, Eclipse 82 s. Standard won 13 of 18, as
before, 29 of its 31 deaths at Eclipse; Chill 3 of 3 with no deaths.

### Cards on Scroll (2026-10-21)

A Scroll world's cleared screen leads to the break, as in Free: a card, then
the next world of the two the route offers, then the depot. On a lane three
cards did nothing till now and do their part: Armoured raiders (a lane's raider
hull is built against your kit; the card's factor on it), Flagship wager (the
flagship's), Elite hunt (an elite leads every squadron). A gamble won pays when
its world ends, the last world's in score. The bot, 18 Standard seeds: 15 won
(13 before); Chill 3 of 3 with no deaths.

The Bounty contract did nothing on a lane until 2026-12-23: a lane fills its
waves up again for ever, so a larger wave changed nothing. Its factor is now on
the squadrons, the crowd and its floor: 175 raiders a minute against 120, each
taken out as it comes. Three Standard runs with it always taken had three deaths
and one loss; the same three with no card, none.

### Wave-2 events on Scroll (2026-10-21)

With a lane's second half a world draws its event, as in Free, placed for a
lane: the freighter crosses the screen's front half as a slow passer and
escapes if it leaves the view uncaught; the ace and the jammer come past the
front edge; a heat surge's vents run across the lane ahead. The bot, 18
Standard seeds: with an event in every world 7 won (15 before), every loss at
Eclipse, its second half costing 203 hull a run against 49 and its flagship
1576 against 1304; with none in the run's last world, 13 won. Chill 3 of 3
with no deaths.

## The arcade's world shapes

Each arcade world has its own size, station and rock pattern
(`src/js/arcade_shapes.js`). What a run earns must not hang on the shape, so:

- **Twelve rock fields in every world**, as on the old 7.2 × 5.6 km map:
  closer together in a small world, farther apart in a large one, in Nova
  Forge along its way out. Kept to each world's area and on a wide ring round
  Ion Reach's station, the rocks your guns mine paid a quarter less from Ion
  Reach on. In Free the worlds that are games of their own keep
  those their ground leaves room for; Obsidian's plain, Cryosphere's lake and
  Eclipse's floor have none.
- **The caches round the station**, as far out as on the old map (to 2.6 km),
  whether the station is in the middle, at an end or on a rim.
- **Eclipse's hole 3.1 km from its station and 1 km from the map's edge** in a map
  file, as before: far from where the fights are, few raiders fell in.

With those, the bot reached Eclipse in the cruiser in 10 runs of 12 (Free)
and won 9 of 12 in Free (8 on the old map) and 6 of 12 on a Scroll lane (6).

## The arcade's flagships against the author's runs

The bot flies a flagship's duel as its pilot says (`boss_duel_pilot`) and so
meets each about as well; it does not stand for a person. The author's play
logs do: on 2026-10-18 (Overload) and 2026-10-19 (Standard), 4 of the 7
deaths were to Ion Reach's Storm Wheel, met at the run's third or fourth step
with twice Verdant's hull and its shell letting shots through the gaps only.
Its hull factor came down from 3.2 to 2.6 and its arcs from 16 to 12 a hit;
the bot's runs held (Free 8 of 12, Scroll 7 of 12, as before), the hull it
lost to it about halved.

Nova Forge's Furnace is light for its step on purpose (1.5; 1.3 at its last
gate in Free, where the star's fire comes on): its ring closes in
as the fight goes on, so a longer fight burns a slower pilot. At 2.6 the bot
won 2 runs of 12, not 9. A full guns kit (the author's cruiser of four cannons)
still takes it in seconds: what would slow that kit down without burning a
weaker pilot is still open.

## Campaign pace

- Patrols: every 11 s in Haven, elsewhere every max(4.5, 10 − 0.6 × tier)
  s, 1 + min(9, tier) / 3 raiders (the tier is the world's index, or the
  story's front past it, above), while you are outside the station's
  shelter and fewer than 12 are out (`src/js/navigation.js`). While you hold
  a hunt, growing waves come instead (see [goals.md](goals.md)).
- A death (campaign): a tug brings the ship to the world's station, docked
  and repaired, for 10% of the salvage saved; the cargo aboard is lost, the
  contracts keep their progress, a flagship its damage (`tow_to_station` in
  `src/js/checkpoint.js`).
  Before, the flight resumed at the last autosave with the hull and the
  radiation dose saved there, which could die again at once, over and over.
- Ranks license ships and guns: a ship or gun needs its rank's XP. XP is
  the hull of every raider you destroy (Raiders, above), so it comes from
  fights, a heavy raider and a far world's counting for more, and a
  contract's pay on top, as much XP as salvage (`guide_base_claim_contract`
  in `src/js/operations.js`). The HANGAR, the ARSENAL and the guide name
  the rank a locked ship or gun needs, its XP and yours ("Vanguard · 30 000
  XP · you 8 400"); the GOALS tab names the next licences and how far they
  are.

| Rank | Cadet | Courier | Pathfinder | Vanguard | Ace | Commander | Admiral | Legend |
|---|---|---|---|---|---|---|---|---|
| XP | 0 | 1 000 | 6 000 | 30 000 | 95 000 | 220 000 | 600 000 | 1 200 000 |
| Licenses | Wisp Scout, Pulse cannon | Kestrel Courier, Shard shotgun | Viper Interceptor, Mule Prospector, Ion disruptor | Bastion Gunship, Lance railgun, Seeker launcher | Flux beam | Aurora Cruiser | | |

- Where: `rank_thresholds`, `rank_names` in `src/js/fleet.js`. The world
  that opens a ship or gun is a second condition (What each world opens,
  above); in the story both come together.
- Before a kill counted its hull (2 to 6 XP a kill, a flagship 60; a
  contract 28% of its pay + 18 a stage) the thresholds were 120, 420, 1100,
  2400, 4200, 7000 and 10 500. A save from then keeps its rank: its XP is
  taken along the old thresholds to the new ones, the same share of the way
  between the same two ranks (`career_xp_rescale`).
- The licences follow the story. A story pilot (the campaign bot, below)
  reaches Courier with chapter 1, Pathfinder with chapter 2, Vanguard
  (gunship, Lance railgun, Seeker) with chapter 4, before Obsidian's 50%
  armour asks for a heavy gun, Ace (Flux beam) with
  chapter 6 and Commander (Aurora Cruiser) with chapter 8, as act I ends.
  Before (120 / 380 / 800 / 1450 / 2500), Commander came with chapter 6 and
  nothing was left to license for the last ten chapters.
- Measured (2026-10-19, the hull XP and these thresholds; a campaign bot
  rebuilt for it, since the one of 2026-10-12 was not kept: it follows the
  chapters with the game's guided flight, fights what comes within 700 m,
  docks for repairs below 30% hull or 80% of its radiation lining, buys what
  the gates ask, takes a local side contract when it cannot pay, and spends
  the rest on a sturdier ship, a better gun, tiers and modules; NORMAL, seeds
  1 to 3, 160 game minutes). Chapters 1 to 7 take 33 to 36 minutes, chapter 8
  about 15. The XP at the end of each chapter, much the same in the three
  runs: 1 300, 10 000, 17 000, 53 000, 78 000, 117 000, 162 000, then 270 000
  to 360 000 after the Void Dreadnought (19 000 of it) and the interceptions
  home; act II adds 20 000 (chapter 9) to 400 000 a chapter. Kills are 97% of
  act I's XP (the Ember flagship and the Dreadnought 29 500 of it), contracts
  3%; before, 51 to 56% kills and the rest contracts. The ranks came with
  chapters 1, 2, 4, 6 and 8 in all three runs, Admiral with chapter 11 or 12
  and Legend with 14 (one run stuck in chapter 11; the bot's chapter
  14 took 28 to 42 minutes, so a pilot quicker there gets Legend with 15 or
  16). The same bot under the old XP (the kills and contracts of its runs
  replayed) reached Ace with chapter 5,
  Commander with 7, Admiral with 8 to 10 and Legend with 11 or 12: a chapter
  earlier than the bot of 2026-10-12, which was faster. With 30% fewer kills
  every rank of act I but Ace still comes with its chapter (Ace with 7);
  with 30% more, Ace comes with 5. Commander comes with chapter 8 either
  way: 220 000 is past what chapters 1 to 7 give and short of what chapter 8
  adds.
- Measured (2026-10-12, a bot playing the campaign as a story pilot on a
  virtual clock with the game's own guided flight: it follows the chapters,
  buys what the gates ask, takes side contracts when it cannot pay, and
  spends the rest on a sturdier ship, a better gun and its tier). Before:
  chapters 1 to 7 took 33 to 41 game minutes, 1.4 to 6 minutes a chapter;
  the gates never stopped it; it died 18 times in Obsidian with a shotgun
  and 25 times at the Ember flagship with a tier-1 beam; a death resumed at
  the autosave and could die again at once (205 deaths in a row once, from a
  burnt-out radiation shield). Act II from a chapter-8 kit (the cruiser, the
  Seeker at tier 5): all eight chapters in 49 minutes, no hull lost outside
  Nova Forge, no death, and 58 000 salvage left unspent. After: chapters 1 to
  4 as before (12 to 13 minutes); the Obsidian gate asks for a gun that
  bites, the bot earns it with two Commander bounties in Verdant (7 to 8
  minutes) and clears Obsidian with no death; in act II, Obsidian cost 710
  hull and a death where it cost none, and chapter 11 took 10.9 minutes
  instead of 4.7 (the bot's runs ended at chapter 12, the machine being
  slow that night).
- Measured again (2026-10-12, second round, the same bot). A full campaign
  from chapter 1: chapters 1 to 7 in 31.5 minutes; the pilot owns every
  module by minute 28, two Lance railguns at tier 5 by minute 31 and the
  Aurora Cruiser after chapter 8. Chapter 8 took 15.1 minutes and 5 deaths,
  all at the Void Dreadnought, which came back whole after each tow. Act
  II from that kit (two railguns at tier 5, two shotguns, every module):
  chapters 9 to 15 take 1.9 to 4.3 minutes each (chapter 14, with its
  100-second relay, 11) with no hull lost and no death; 10 000 to 37 000
  salvage pile up with nothing left to buy. Chapter 16 was a wall: the
  reborn dreadnought, back whole after each death, killed the pilot ten
  times in 13 minutes. After the flagship kept its damage, chapter 16
  takes 14 minutes and 3 deaths (two at the dreadnought), and chapter 8
  with the same kit 10.2 minutes and a death.

## Scoring

- A kill scores its type's points (table above) × the combo. The combo grows
  by one for each kill within 4 s of the last, up to ×8, and a hit on you
  resets it.
- An artifact picked up scores 25.
- Arcade Nova Forge: a crew saved scores 250 × the combo, a door passed with
  the fire within 300 m 1 000 × the combo
  ([Nova Forge's star](#nova-forges-star)).
- Arcade Ion Reach: a loop closed on n raiders scores their kills and
  n × (n − 2) × 60 on top: 900 for five, 4 800 for ten, 11 700 for fifteen
  ([Ion Reach's web of pylons](#ion-reachs-web-of-pylons)).
- Arcade Dustfall: what the worm swallows scores 30, 60, 90 and so on through
  one meal, 420 each from the fourteenth on: 450 for five, 1 650 for ten
  ([Dustfall's worm](#dustfalls-worm)). On its Scroll lane raiders crushed by
  one cliff's fall score their kills (the combo counting up through them) and
  60 × n × n on top: 240 for two, 960 for four (`cliff_points`).
- Arcade Obsidian: what one blow of the ball breaks scores 20, 40, 60 and so on,
  300 each from the fifteenth on: 1 100 for ten, 3 900 for twenty, 9 900 for
  forty; with all the iron 60 each ([Obsidian's wrecking
  ball](#obsidians-wrecking-ball)).
- Arcade Cryosphere: what one stop breaks scores the same, by its number; at the
  end each one cut 60 and 60 again as it breaks, a second to spare 600
  ([Cryosphere's stopped clock](#cryospheres-stopped-clock)).
- Arcade Eclipse: what burns from one light scores the same, by its number
  ([Eclipse's stolen sun](#eclipses-stolen-sun)).
- Arcade: salvage left at the end scores 10 each.
- Campaign: a claimed contract scores 10 × its reward
  (`expedition_base_guide_base_claim_contract` in `src/js/station.js`).
- A best score is kept for each kind of game: the arcade's Free runs
  (`pulse_drift_best`), its Scroll runs (`pulse_drift_best_scroll`,
  `arcade_best_key` in `src/js/arcade_scroll.js`) and the campaign
  (`pulse_drift_best_campaign`, `campaign_best_save` in
  `src/js/controls.js`); a campaign's score never stands as the arcade's.

## Leftovers

- `sectors` in `src/js/worlds.js` (fifteen sectors of an older run) is still
  read for a few HUD lines and the background colour; its `mix` and `color`
  are overwritten by the current world's (`visual_base_generate_map` in
  `src/js/campaign.js`). `choose_upgrade` in `src/js/upgrades.js` (a free
  module after each sector) is no longer called.
