# World Explorer: documentation

What the game is built on, how it is balanced, and what it asks of the
player. Each file names the code it describes, so a change knows where to
look.

## Inspiration

The game's inspiration is Microsoft's *Freelancer* (2003): a pilot who docks
at stations, takes contracts, trades between worlds and jumps through gates.
To see it played: [Freelancer, how does it look in 2023](https://www.youtube.com/watch?v=xo4lt_-oUgk)
(a gameplay video by Gaming in a Daydream, YouTube).

## Pages

- [worlds/](worlds/README.md): the eight worlds for a player, a page each in
  its world's own colours, with pictures from the game: [Haven](worlds/haven.md),
  [Verdant](worlds/verdant.md), [Dustfall](worlds/dustfall.md),
  [Ion Reach](worlds/ion-reach.md), [Obsidian](worlds/obsidian.md),
  [Cryosphere](worlds/cryosphere.md), [Nova Forge](worlds/nova-forge.md),
  [Eclipse](worlds/eclipse.md). `bin/world-pictures` takes the pictures again.
- [modes.md](modes.md): the three modes in detail: the arcade's raiders,
  flagships, depot and reactor, Free and Scroll; the races; the campaign.
- [principles.md](principles.md): the rules the game keeps everywhere (what
  is solid, keys and buttons, seeded maps, the arcade apart from the
  campaign, the middle of the screen kept clear). A change that breaks one changes this file first.
- [balance.md](balance.md): every number that sets difficulty and economy,
  arcade and campaign: worlds, raiders, ships, weapons, modules, salvage,
  prices, elites, flagships, scoring, and where each lives.
- [play-log.md](play-log.md): the log the game keeps as you play (sessions,
  worlds, salvage in and out, kit, combat, deaths, frame rate), kept on the
  device until Download in the pause panel; its file format and `bin/play-log`.
- [goals.md](goals.md): contracts and their stages, story chapters, side
  contracts, goals; how they are offered and what they pay.
- [objects.md](objects.md): every kind of object in space and its purpose,
  with the ones that have none yet.
- [placement.md](placement.md): where the station, gates and portals stand,
  and why; `bin/map-check` holds every world to it.
- [scenario/](scenario/README.md): the story, its acts and chapters
  ([chapters.md](scenario/chapters.md)), and the planned career lines,
  reputation and world guards.
- [agent/](agent/README.md): the instructions for a coding agent that plays
  the campaign as your rival.
- [interest.md](interest.md): what makes the arcade interesting, from game
  design, and how `bin/playtest` measures it in every world; the arcade
  before and after its pace, headlines and stakes.
- [playtest-2026-10-05.md](playtest-2026-10-05.md): the arcade played by bots, judged, problems ranked.
- [performance-2026-10-05.md](performance-2026-10-05.md): where a frame's time goes in every world, what was made faster, before and after; the adaptive resolution.
- [designer/missiles.md](designer/missiles.md): the designer's brief for the
  homing missiles, their motors and module icons.
- [designer/guns.md](designer/guns.md): what a gun's drawing is made of: the
  layers the game moves as it fires, reloads and heats.
- [designer/hulls.md](designer/hulls.md): the parts of your ships that move
  with the flight, and how a hull's drawing says what each does.
- [designer/skies.md](designer/skies.md): the sky each world has, how it moves,
  what a painter of one keeps to, and what it costs.
- [designer/planets.md](designer/planets.md): the planet each world has, what a
  painter of one keeps to, and what it costs.
- [designer/sound.md](designer/sound.md): every sound the game plays (the mix,
  each effect, the steady sounds of flight, the music) and each world's
  character, with what the author has said of them: the brief for new sounds.
