# Guns: what a drawing is made of

A gun on a mount is one drawing, `src/sprites/weapons/turret-<id>.svg`. The
game turns it to the aim and moves its layers with its firing, shot by shot:
the shot leaves the end of a barrel, that barrel kicks back with the flash on
its end, lights fill as it reloads, the muzzle glows while it is hot. This
page says what each layer does, for whoever draws the next gun.

## What a player sees

| Gun | At a shot | While it reloads | Heat |
|---|---|---|---|
| Pulse cannon | one of its two barrels snaps back 20 units, the other at the next shot | the barrel slides forward | the muzzle that fired glows |
| Shard shotgun | the block of three bores back 16 | three lights fill | its wide lip glows |
| Ion disruptor | the rod and its ball back 18, through its coils | the three coils light one after another | the ball glows |
| Lance railgun | both rails back 26, and the whole ship with them | three lights fill | the rails' ends glow |
| Seeker launcher | a missile is gone from its rail | the next comes up from under the housing; three lights fill | the housing's edge glows |
| Flux beam | the emitter reaches 12 out while it fires, and goes back in | nothing | the lens burns |

Units are those of the drawing's 128 canvas, so a kick is as large as its gun
is drawn. In the frame of the shot the barrel is still whole, the flash and
the shot at its end; two frames later it is all the way back, and it eases
forward from there. It is in place before its own next shot: the whole kick
never takes more than 80% of the time to it. With Effects off the parts move
and the muzzles flash all the same; there is no glow, and a light is lit or
not.

A gun stands on the hull, so its flash and its shots are drawn over your
ship: a shot is under the other ships again once it has cleared your hull.
The flash and a rail's or a beam's streak belong to the barrel, not to the
place it was fired at: they go back with it, and a fast ship does not leave
them behind. A shot starts beside the gun's pivot and is seen from the
barrel's end on: what stands against the barrel is hit, and a shot does not
begin behind what the barrel reaches over, a flagship's plates or a dome.

## The file

- Canvas `viewBox="0 0 128 128"`, nose up, the pivot at 64, 64. The game
  draws it 36, 41 or 57 units across (a light, medium or heavy mount): at a
  fight's zoom about 30 to 45 pixels. Nothing thinner than about 4 units
  shows there, and the large shapes must read alone.
- The housing is about 40 units across behind the pivot, dark, so that it
  stands out from the light hull; the barrels are bright and reach to the top
  of the canvas, over the hull and past it.
- The file as it stands is the gun at rest: barrels in place, lights lit, no
  glow. The depot's ship and the arsenal show it as it is; the icons of the
  shop show the middle 88 units (`gun_icon_view`).
- The accent is the `accent-fill` gradient with its three stops
  (`accent-light`, `accent-base`, `accent-dark`); the game paints them with
  the gun's colour from the catalogue. Keep the file's stops at that colour
  (base, 45% to white, 40% to black), so an icon and the gun in flight match.
  Any layer may use the gradient.

The top-level groups, in the order the game draws them:

| Group | What it is | How it moves |
|---|---|---|
| `barrel-1`, `barrel-2`... | a barrel with all that rides on it, one a muzzle mark; one alone for a gun whose muzzles share a barrel | along the gun's axis. Before `base` in the file it is drawn under the body and slides into it |
| `base`, `accent` | the body: the housing, the sleeve the barrel slides into, the dark sockets of the lights | still. Any other group the game does not know stays with the body |
| `charge-1`, `charge-2`... | the reload's lights, lit; the first is the first to light | light n of N comes on once the reload is (n − 1)/N done, full at n/N; all out at the shot |
| `heat-1`, `heat-2`... or `heat` | the glow of a barrel's muzzle end (numbered, it moves with its barrel) or of the gun itself | added over the gun as light, as strong as the mount is hot. Written with `display="none"`, so the file at rest shows none |
| `anchors` | `muzzle-N` circles: the barrels' ends, where the flash stands and shots are seen from, in turn; the radius is the shot's width | never drawn |

## On a raider

A raider that fires carries its world's gun: the same drawing, in the raider's
colour, turned to whom it fires at. Its own drawing
(`src/sprites/3d/enemy-*.svg`, a 256 canvas) says where: a circle `turret-1`
in `anchors`, at the gun's pivot and as large as the gun's housing. A radius
of 25 to 28 makes a gun about three quarters as long as the hull, as on your
ships. A drawing with no such mark shows no gun.

A gunner and a sniper have their barrels in the hull's own drawing: the
top-level groups `gun-1` and `gun-2`, and a mark `muzzle-1`, `muzzle-2` at the
end of each. Standing before `hull` in the file, they slide in under it as
they kick; the hull itself turns to the aim. `raider_barrels` in
`src/js/raider_guns.js` has their numbers: `kick` in units of the 256 canvas,
`back`, `flash` and `cool` as below.

The other shooters have the same marks and groups in their drawings, on
whatever canvas: `muzzle-N` at the end of each barrel, where the flash stands
and the shot is seen from, and `gun-N` for a barrel that kicks. They are
`worlds/dustfall/crawler-gun`, `worlds/haven/train-turret`,
`worlds/obsidian/guard`, `3d/guard-patrol` and `drones/orbit-drone`; the last
three have no barrel apart, and a guard and a drone are thrown back whole.
`sprite_mark_at` in `src/js/sprites.js` says where a mark is in the world.

## On a flagship

A flagship carries the guns of its attacks, the same drawings in its colour:
one at each point that a fan or a sight that tracks you starts from
(`emitters` in `boss_designs`, ahead and to the right in radii of its hull), of
the weapon it fires, and one in the middle for the shots it aims at you
between attacks (`gun`). They turn to you, or along the sight about to fire;
their lights fill as the attack winds up; the barrel that fired kicks, and the
shot is seen from its end on. Where it starts and what it hits stay as the
design says. A gun that only one half of the fight uses comes and goes with
it.

A gun is as wide as its hull's radius (`boss_gun_box` in
`src/js/boss_look.js`), unless the design has a `gun_box`. It stands on the
point itself, on whatever part is drawn there. One on an arm that swings out
needs a circle `turret-N` in `anchors`, with the arm it goes with in
`data-on`, where the gun is while the arm is in: as the attack comes the arm
has to bring it to the point, within a twentieth of a radius (3 units), and
then the gun is drawn on the arm all the way.

What has no gun leaves the rim of the hull, as before: a spiral, a ring, a row
of lanes. Missiles leave their hatches, which are lids of the drawing.

## The numbers

`turret_moves` in `src/js/turrets.js` has a line a gun: `kick` (units of the
canvas), `back` (the seconds the whole kick takes, `turret_snap` of them on
the way back), `out` (how far a barrel reaches out while
the gun fires), `load` (its barrels are missiles: from how far back the next
one comes up), `heat` (what a volley adds, of what is left to 1), `cool`
(seconds from full heat to none), `flash` (the light at the muzzle, in parts
of the drawing) and `push` (how far a shot shoves the ship's drawing back, in
game units; where the ship is does not change). A gun with no line stays
still.

## Where it lives

- `src/js/sprites.js`: `sprite_part_names` lists the groups that are layers
  of their own; `sprite_raster` makes a raster of one (`rest`, `body` or a
  group's id), `sprite_layers` gives a drawing's set.
- `src/js/turrets.js`: `turret_state` and `turret_state_fire` keep what a
  mount's gun shows (when each muzzle fired, the heat, the reload),
  `turret_draw` draws it, its flash too; `render_ship_turrets` for the ship
  in flight, `turret_push` for the shove.
- `src/js/hardpoints.js`: `gun_boxes`, the sizes; `mount_muzzle`, where a shot
  starts and where it shows; `gun_state_fire`, called by
  `fire_equipped_weapon` (`src/js/fleet.js`); the arsenal's picture and cards.
  `src/js/hangar_preview.js`: the hangar's cards.
- `src/js/render_cache.js`: `render_own_fire`, your shots over your hull;
  `render_raider_fire`, the raiders' over theirs.
- `src/js/raider_guns.js`: a raider's gun, where it points, where its shots
  leave. `src/js/boss_look.js`: a flagship's.
- `bin/play-check guns-move raider-guns world-guns` fires each gun, every
  raider's and the other shooters', and checks all of the above.
  To look: `build/dev.html?world=haven&screen=arcade&ship=gunship&weapon=rail`.
