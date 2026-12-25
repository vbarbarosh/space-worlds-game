<p>
<a href="https://github.com/vbarbarosh/space-worlds-game"><img src="https://img.shields.io/github/stars/vbarbarosh/space-worlds-game?style=flat"></a>
<a href="LICENSE"><img src="https://img.shields.io/github/license/vbarbarosh/space-worlds-game"></a>
<a href="https://github.com/vbarbarosh/space-worlds-game/actions/workflows/docs.yml"><img src="https://github.com/vbarbarosh/space-worlds-game/actions/workflows/docs.yml/badge.svg"></a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="img/cover-dark.png">
  <img alt="World Explorer" src="img/cover.png">
</picture>

# World Explorer

A space flight, trade and exploration game: eight worlds, six ship classes, story chapters and frontier expeditions, offline, with no server.

[Website](https://vbarbarosh.github.io/space-worlds-game/)

## Quick start

    bin/configure
    bin/run

## Documentation

[The full documentation](https://vbarbarosh.github.io/space-worlds-game/),
built from [docs/](docs/README.md) (Settings → Pages → Source: GitHub Actions
turns it on). The rules the game keeps everywhere (what is solid, and the
like) are in [docs/principles.md](docs/principles.md).

Three modes ([docs/modes.md](docs/modes.md) has each in detail):

- **Arcade**: one run through the eight worlds, three to five minutes each.
  Every world is a game of its own, with a flagship to be won in a way of its
  own, and a run begins in the one you choose and ends in Eclipse. In Haven a
  great train runs on rails of light: shoot a
  wagon, all behind it comes loose, and the train comes round and wrecks
  itself on its own wagons. In Verdant a swarm of a hundred and more flies as
  one body, full of pollen: let it close in on you over its hive, light it with
  your turbo, and one lights the next. In Dustfall a great worm sleeps under the
  dunes and hunts the sound of your engine: draw your line through the plated
  columns, and it swallows all that is on it, until at the end you ride it. In
  Ion Reach the raiders' shields stop your guns: you fly from pylon to pylon with
  a live wire behind you, and all that is inside the loop you close burns at
  once. In Obsidian an army marches in step on an iron plain, and a wrecking ball
  hangs on your ship: swing it by how you turn, and each one it sends flying
  takes the next with him. In Cryosphere time moves only when you do: let go,
  and it stands, and all round you aim at the place where you stopped; go on,
  and they hit each other. In Nova Forge the star has burst, and you outrun its
  fire through four doors, picking up the crews left behind. And in Eclipse the
  sun is broken: you steal its pieces out of search lamps, the dark that is full
  of them comes to the edge of your light, and you let it shine; one that burns
  lights the next, until you are the sun yourself.
  Salvage buys weapons, ships and modules at the depot between worlds, as
  many as the ship's reactor can power. Three lives, a score and a best; no
  stations or contracts. Two kinds: **Free**, the world open around you,
  as above, and **Scroll**, the same run along a lane that moves on by itself,
  with waves of raiders and the world's flagship at its end.
- **Races**: ring races alone, course after course through the eight
  worlds, at Easy, Normal or Hard: Steer, flown by hand, or Turbo, where
  the ship rides the track and you work only the turbo.
- **Campaign**: the stations, contracts, trading and story chapters
  ([docs/scenario/](docs/scenario/README.md)); ranks earned in fights
  license ships and guns, and each world reached opens more.

## Commands

    bin/configure    install dependencies and build
    bin/run          build and open build/index.html in the browser
    bin/build        write build/index.html, build/dev.html and build/agent.html,
                     then run bin/self-check; exit 1 when it fails
    bin/self-check   the build's own check, a probe a line: every file of
                     src/css, src/html and src/js named by an include and by
                     no page twice, no function declared at the top of two
                     scripts (they share one scope), each built page with
                     nothing of its template left unread and scripts that
                     compile and, where Playwright's Chromium is installed,
                     opened with no page error; exit 1 on a failure
    bin/captain      the agent's game window and its commands (see below)
    bin/captain-check
                     what bin/captain lets through to its window, on a
                     headless one of its own: every command answers, the
                     socket refuses all that is no command of the captain's,
                     the browser has no debugging port, and stop leaves
                     nothing running; exit 1 on a failure
    bin/layout-check every screen at twelve window sizes, the menu, the
                     station, the flight HUD and the arcade's cleared
                     screens at three phone sizes too (two upright, one on
                     its side): no HUD
                     block over another, no button off the window or over
                     another, no text cut, no page error; a screen that
                     does not open fails alone and the run goes on; shots
                     and report.json in data/layout-check/, exit 1 on a
                     failure
    bin/build-docs   docs/ as a website in build/docs, with the game from
                     bin/build in play/; published to GitHub Pages on every
                     push to main (.github/workflows/docs.yml)
    bin/world-pictures
                     the pictures of the worlds' pages (docs/worlds/), taken
                     from build/dev.html with no HUD: each world in a fight,
                     its station, its raiders, its flagship, its special
                     thing; and its sprites copied beside them; and the two
                     that show the whole game: `cover`, this page's cover
                     (img/), and `hero`, the picture over the docs' front
                     page
    bin/world-music  a world's five-minute track for its page, docs/worlds/
                     <world>/music.mp3 and its waveform music.json: the
                     world's calm theme with an ending, composed with the
                     game's own music and instruments (bin/world-music haven);
                     needs Playwright's Chromium and ffmpeg
    bin/perf         frame times, garbage and drawing costs over 58 scenes
                     (every world calm and in a fight, zoom 100% and 50%,
                     the arcade in every world, Haven beside the Crescent
                     as it runs into its wagons, Verdant with a fire in one
                     of the Beetle's two swarms, Dustfall with its worm
                     at its longest and the Sawtooth, Ion Reach with a
                     loop closed on the Storm Wheel, Obsidian with your
                     ball thrown into the blocks round the Iron Stair,
                     Cryosphere with its last army breaking round you,
                     Nova Forge at its last gate with the fire close behind,
                     Eclipse with you as the sun among the shades,
                     Scroll lanes in Dustfall, Obsidian, Nova Forge and
                     Eclipse, a ring race and drifting debris close by in
                     Haven and Eclipse), at any window size, pixel ratio
                     and difficulty; see docs/performance-2026-10-05.md
    bin/playtest     a bot plays arcade runs on a virtual clock (the same
                     seed flies the same run, to the last number) and
                     counts per world and wave the hull
                     lost, kills off the screen, salvage left and, for
                     waves 1 and 2, the seconds with under 3 raiders in
                     play and how many are in play, flying
                     a build of modules (--build=mixed, guns, tank or
                     evasion), Free or Scroll runs (--kind=scroll), begun in
                     Haven, Verdant, Dustfall, Ion Reach, Obsidian,
                     Cryosphere or Nova Forge (--first=ion-reach),
                     or idle, no key pressed (--idle, in
                     data/playtest/<mode>-idle/); and each world's
                     interest, 0 to 100: how the fight builds and lets
                     go, how long nothing happens or nothing new comes,
                     the prizes on offer (docs/interest.md); tables and
                     JSON in data/playtest/
    bin/play-log     a play log saved from the pause panel (Download play log)
                     as a report: time, income and spending per world, the
                     kit as it changed, when the shop ran out, deaths, frame
                     rate; --charts=dir draws its charts as PNGs; the format
                     is in docs/play-log.md
    bin/sound-render the game's sound recorded as it plays: every effect in a
                     row, each world's calm theme, each world's arcade
                     music, an arcade fight and a flagship fight, as WebM
                     files with their peak and mean levels (ffmpeg), in
                     data/sound/<label>/; --page records a build kept from
                     before a change, for before and after
    bin/sound-pack   the music as files (WAV, MP3 and Ogg): each world's
                     calm, campaign fight, arcade and boss music as loops,
                     and the stinger its boss arrives with; --label=name
                     writes data/sound/<name>/ with a playlist and manifest;
                     needs Playwright's Chromium and ffmpeg; see
                     docs/designer/sound.md
    bin/lint         the rulebook's linter over src/, docs/assets/ and bin/;
                     see AGENTS.md
    bin/map-check    every world's map, campaign and arcade, against
                     docs/placement.md: no two things R acts on within reach
                     of each other, gates and portals where the rules put
                     them, race courses clear of all of it, Ion Reach's
                     pylons and charge fields and Obsidian's spires out of
                     every range, and arcade Haven's rails, Verdant's hives
                     and blossoms, Ion Reach's web of pylons, Cryosphere's
                     columns of ice and Nova Forge's way out clear over 40
                     throws of their dice and more;
                     exit 1 on a failure
    bin/play-check   the game's rules played through its own functions, in
                     build/index.html and build/dev.html: what a run keeps
                     and what it must not, the save, the keys; a page error
                     fails a case; exit 1 on a failure
    bin/resolution-check
                     the adaptive resolution in real time (about seven
                     minutes): the canvas's pixel ratio holds when frames
                     keep up, steps down under a stand-in for a slow
                     graphics card and holds where they keep up, starts
                     there in a new run and after a reload, steps up once
                     after three minutes of keeping up, also after a
                     faster screen was left; Sharp, a forced ratio, a page
                     held to 30 fps, a fight after a light scene, a page at
                     3 fps, a screen of another ratio; exit 1 on a failure

The main menu's top right corner holds a developers' panel, **Try a world** (src/js/arcade_trial.js): a click on a
planet starts an arcade run straight in that world, of the kind and level the Arcade row has, at its step, with the
kit a bot's won run brought into it (bin/playtest records it per world as `kit`); it keeps no best, and hides in a
window under 980 px wide.

`build/dev.html` is the developer mode: the game with a dev panel. It starts
straight into any world, ship and weapon, and has time controls, cheats,
enemy and target-dummy spawning, live upgrade levels, a sound board and a
sound maker. The main menu's Developer button (D) opens it; its Screens tab
opens every screen below, the map editor and the sound maker first, in the
world, ship, difficulty and arcade kind chosen under Scenario, so no URL needs
remembering. The
scene lives in the URL, e.g. `dev.html?world=3&ship=gunship&weapon=rail`; a world goes by number or file name (`world=ion-reach`).
`&screen=station-arsenal` (or flight, combat, arcade, crowded, pause, settings, menu,
map-plan, ...; the list is in src/js/dev/screen.js) opens that screen with the
panel folded; with `&screen=arcade`, `&wave=2` starts the world at that wave
(e.g. `dev.html?world=dustfall&screen=arcade&wave=2`), `&kind=scroll` makes it a Scroll run, on the world's lane, and
`&raiders=sniper,bulwark` brings a pack of three chasers and one raider of each kind named (interceptor,
carrier, bulwark, sniper, minelayer) 640 m ahead.
`&card_hud=1` puts cards in force over the gauges (`&card_hud=one_life,wager` those).
With Ion Reach (`world=ion-reach`, flight, or arcade with `&kind=scroll`), `&pylon=calm|charge|strike|field` puts your
ship by an arc pylon at that moment (`&speed=0.1` to watch it, `&god=0` for the strike to land).
With Obsidian (`world=obsidian`, flight, or arcade with `&kind=scroll`), `&spire=near|pull|cover|bend` puts your ship by a magnetic spire:
outside its field, inside it drawn in, behind it with three shooters held beyond it, or firing past it at a tank.
In Verdant's Free world (`world=verdant&screen=arcade`) the waves are the stages of its swarm: `&wave=2` two hives at
once, `3` the mist and the great moth, `4` the Thorn Beetle; `&swarm=gold` has a swarm bunched up over its hive, all of
it to burn, `&swarm=fire` the fire half way through it, `&swarm=hive` the hive going up with it, `&swarm=snake` the fire
in a snake, `&swarm=warden` one in its mist (wave 3), `&swarm=moth` the great moth with its wings open and `folded` as it
folds them (wave 3), `&swarm=shell` the Beetle in its shell and `open` with its hull bare (`&wave=flagship`).
In Haven's Free world (`world=haven&screen=arcade`) the waves are the lines of its train: `&wave=2` the crossing, `3` the
two rings, `4` the Crescent; `&train=cut` has wagons cut loose and the train on its way to them, `&train=tug` a tug that
has hold of one, `&train=crash` the crash, `&train=dome` you under a dome (wave 2), `&train=head` two trains about to
meet head on (wave 3), `&train=open` the Crescent open in its own wreck (`&wave=flagship`).
In Dustfall's Free world (`world=dustfall&screen=arcade`) the waves are the stages of its worm: `&wave=2` the
harpooners, `3` the harvester, `4` the Sawtooth; `&worm=column` has your line through a column and the worm on it,
`&worm=rear` and `lunge` its lunge at you, `&worm=maw` its mouth where your engine fell silent, `&worm=throat` you in it,
`&worm=fire` its breath, `&worm=tied` two harpooners holding it (wave 2), `&worm=harvester` a track of that gone and
`stands` all four (wave 3), `&worm=saw` the Sawtooth in its charge, `stuck` at the end of it and `jaws` in the worm's
(`&wave=flagship`), `&worm=mount`, `ride`, `leap` and `dives` the ride; `&rings=n` how long the worm is.
In Obsidian's Free world (`world=obsidian&screen=arcade`) the waves are the stages of its army: `&wave=2` the rings of
stones, `3` the executioner, `4` the Iron Stair; `&ball=opening` has the ball coming from behind you, `&ball=swing` you
turning with it through a block, `&ball=whirl` it whirled round you, `&ball=throw` it let go at a block, `&ball=aim` two
blocks aiming, `press` one coming on with its shields, `&ball=powder` it at a cart, `&ball=riders` a wedge of riders and
`guard` the whole guard abreast, `&ball=ring` a stone falling on the next and `row` the long row (wave 2), `&ball=giant`
the executioner at his whirl, `sent` with his hands empty and `lies` on the ground (wave 3), `&ball=stair` the Stair and
its squares, `flies` as a blow sends it off, `square` its guard closed round it, `keep` it on its keep, `iron` all the
iron on its way to you and `storm` you in it (`&wave=flagship`).
In Cryosphere's Free world (`world=cryosphere&screen=arcade`) the waves are the stages of its clock, and as no key is held
time stands in each moment until you steer: `&wave=2` the great clock, `3` the mirror, `4` the Frost Crystal;
`&frost=lines` has you stopped in the midst of a star, all of it aiming, `&frost=fire` its icicles in the air,
`&frost=chain` a figure breaking, `&frost=burst` an ice star going up in it, `&frost=turbo` you across a rank,
`&frost=back` time running back, `&frost=lesson` what you are told as icicles come near, `&frost=cold` you standing too
long, `&frost=clock` an hour striking and `last` the last one left (wave 2), `&frost=mirror` your reflection, `five` and
`eleven` of them (wave 3), `&frost=crystal` its icicles hung round it, `heart` its arms off, `army` all of them called,
`cuts` only you going on and `breaks` time going on (`&wave=flagship`; `&speed=0.1` makes the last three last).
In Eclipse's Free world (`world=eclipse&screen=arcade`) the waves are the stages of its stolen sun: `&wave=2` the lantern,
`3` the great glass, `4` the Eclipse Eye; `&sun=lamp` has you coming at a search lamp from behind, `&sun=seen` in its
light as it fires, `&sun=theft` with its piece just yours, `&sun=dark` in the midst of a crowd at the rim of your light,
`flare` as it flares, `column` a column burning from its end, `shroud` one with its crowd under it and `great` the great
one (wave 2), `&sun=glass` your light through the glass on to a Night and `burst` one bursting (wave 3), `&sun=eye` them
burning beside the Eye, `gaze` your light out in its gaze, `eclipse` the six pieces lying about, `three` with half of
them, `risen` you as the sun and `dawn` the sun coming back (`&wave=flagship`; `&speed=0.1` makes a moment last).
In Nova Forge's Free world (`world=nova-forge&screen=arcade`) the waves are the legs of its way out: `&wave=2` the slag
rivers, `3` the flashes, `4` the last gate and its flagship, `5` the run out; `&star=door` lights the leg's relays, so
its door is unlocking, `&star=flash` has the star about to flash (legs 3 and 4), `&star=fire` puts the front 260 m
behind you, each with the crews of the legs before aboard.
In Ion Reach's Free world (`world=ion-reach&screen=arcade`) the waves are the stages of its hunt: `&wave=2` the swarm, `3`
the overcharge, `4` the cutters, `5` the Storm Wheel; `&circuit=loop` has you closing a loop round the crowd,
`&circuit=gold` one with a gold pylon in it, `&circuit=cutter` two cutters at your links, `&circuit=snap` the wire about
to snap, `&circuit=web` the whole web discharging.
`&step=1` to `8` flies an arcade world as that step of a run (`&world=nova-forge&step=1` as its first world, with the
first ship), and `&wave=flagship` at the wave its flagship comes in. `&screen=arcade-first` opens the question a Free run
begins with.
`&screen=arcade-lost` shows a death on the world's last wave with two lives left, with Retry for that world
(`&lives=1` the last one left), `arcade-over` the last life lost, the run over; `&long=1` gives either a very long
world name and a huge score. With `&screen=arcade`, `&lives=n` sets the HUD's lives (0 to 3), the lost ones blinking;
`&rival=ahead` or `&rival=behind` fills the HUD as it is at its fullest (a streak of 123 and the Best box against your
best run), Free or Scroll. `&screen=arcade-world-cleared&long=1` (Free or Scroll) gives a world's rank its widest
numbers.
`&screen=arcade-depot` opens the depot before the next world (`&modules=damage:3,armor:2` owned and installed in that
order while the reactor's power lasts, `&ship=gunship` the ship flown, `&swap=scout` a ship taken there, its smaller
reactor taking out the newest levels, `&taken=one_life,no_repairs` the gambles taken for the world ahead, `&long=1`
its header at its widest).
`&screen=arcade-pick` opens the break after the world at its three cards,
`arcade-route` at the next world of two (`&cards=wager,overclock,prototype`
draws those, `&cards=long` the longest texts, `&salvage=n`, `&route=0,2,1` a
route flown, `&won=1` a gamble won; the list is in src/js/dev/arcade_break.js). `&screen=race` starts a ring race at its start line
(`race-mid` mid-race, `race-finish` over the line; `&race_place=1|2|3|last`,
`&race_long=1`, `&race_left=1`, `&race_raiders=1` for its edge states), e.g.
`dev.html?world=0&screen=race`; `&screen=race-results` shows the Races mode's
results (`&race_level=easy|normal|hard`, `&race_place=1|last`,
`&race_end=wrecked|forfeit`, `&race_crashes=n`, `&race_kind=turbo`);
`&screen=races-turbo` lines up a Turbo race, `races-turbo-mid` puts you on
the turbo two seconds before its tightest bend. `&screen=menu` shows the menu with the scene's
game to continue; `&row=arcade` (or `races`, `load`, `settings`, `controls`) opens that
row, `&slots=1` adds six saved slots (the Load row, and its scene with
`&row=load`), `&save=none` a first launch with no game to continue.
`&kit=start` leaves you only the start ship and gun (and the ones in the
URL), so the HANGAR and ARSENAL show what a later world opens. It keeps
its own storage and never touches the game's save. `&xp=8400` sets the
pilot's experience (else a Legend's, every licence held), so the HANGAR and
ARSENAL show the licences a rank still holds back, with the XP each needs.
`&contracts=full` crowds the station's CONTRACTS (three taken, among them a very long title, and the
longest board offered) and `&cargo=all` puts all twelve goods in the hold for
the CARGO MARKET; `&rep=-6` sets the world's reputation and `&rep=haven:-6,verdant:9` each world's, those worlds
visited, for the tiers' prices, docking and fines (`&screen=station-career` shows the bars), and `&story=8` the
chapters behind you (act II's first next, locked until Established in Haven), `&careers=all` every career line's
seat (`careers=hunter:3,escort:1` each line's chapters done); `&station=full` puts the station's header and NEXT strip at
their longest (a very long station name, the hold full, salvage in the
millions, the guide's longest step); `&screen=station-intel` opens TRADE INTEL.
`&screen=map-editor` is the map editor: the world's campaign map from above (`&kind=free` or `scroll` its
arcade map), its things to move, add and delete, the rules of docs/placement.md checked as you go; Play flies the edit,
Export downloads the file to put in src/maps/ ([src/maps/README.md](src/maps/README.md)).
`&screen=sound-maker` is the sound maker (`&sound=blast` opens that one; the Sounds tab's Make does too): a sound
effect as its layers, tones and noises, a row of sliders each, played through the game's own mix, with its picture and
peak; it starts from one of 28 made of tones, from one tone or from a copy. Fly with it is an arcade run with this
browser's changed sounds in place of the recordings (`&sounds=made`), Copy gives the sound as a recipe
(src/js/dev/sound_recipes.js), WAV downloads it, a take for src/sounds/
([docs/designer/sound.md](docs/designer/sound.md)). The Sounds tab plays every sound of the game, and each world's
background: its bed and its calls from the distance; each takes a mark (no, maybe, yes) and a word, and Copy the notes
gives them as text.
`&dpr=1.3` draws the canvas at that pixel ratio, whatever Settings → Resolution
says; `&slow=20` stands in for a slow graphics card, each frame waiting 20 ms
for every million pixels of the canvas, so Auto steps down;
`&stall=30` waits 30 ms a frame whatever the canvas's size. The frame rate at
the left edge shows the ratio in use (`×1.50`). `&sky=moves` moves the sky in a
browser that draws without a graphics card too, `&sky=still` holds it, and
`&sky_slow=25` makes each frame in which it moves 25 ms longer.

The interface is the designer's UI kit (src/css/ui-kit.css): one root,
`.ui-screen`, is a size container, so every layout rule is an `@container`
query and a small window and browser zoom behave the same. Run
bin/layout-check after any change to it.

## An agent as a player

A coding agent such as Claude Code or Codex can play the campaign as your
rival, in its own world and its own window. Open the window on your machine,
then start the agent, inside ai-box or anywhere else that shares this folder:

    bin/captain start
    claude "Read docs/agent/README.md and play World Explorer."

The agent's commands reach the window through `data/agent/captain.sock`, a
socket in this folder. It takes the commands of `bin/captain` and nothing else,
never an address, a file or code: whoever reaches it can play the game, and has
neither the browser nor the files of your machine. No port is opened, not to
the network and not on the machine. Chromium runs with its sandbox; where the
system does not let it have one, `start` says so and opens the window without.

`bin/captain` shows the agent the screen as text and presses buttons and keys
for it; `docs/agent/README.md` is its instructions. The agent keeps a diary of
its decisions in `data/agent/diary.md`; its window and save are its own.

## Layout

The game is one page with one script scope. `bin/build` reads
`src/index.html` and replaces each `<!-- include path -->` line with that
file of `src/`, so the include list there is the load order. A
`<!-- slot name -->` line is empty in the game; `src/dev.html` fills the slots
for the dev page.

    src/index.html   the page shell and the include list
    src/css/         styles, in their original order
    src/html/        body markup: the HUD and one file per overlay
    src/js/          game code, one file per part of the game
    src/js/worlds/   one file per world: map, look, flight rules, expedition, music (its
                     calm theme, and the drive the arcade and a flagship fight
                     play it with, src/js/music_drive.js)
    src/js/ships/    one file per ship class: catalog entry and hull profile
    src/js/sfx/      one file per sound effect: how many takes it has and how they
                     play (docs/designer/sound.md)
    src/sounds/      the takes, recordings (src/js/sound_track.js plays them), packed
                     into the page; their sources and licences in its README
    src/maps/        map files: a world's map as the map editor left it, packed into the page
    src/sprites/     drawings (SVG): ships in 3d/ (the shaded set), weapons, pickups, worlds/<world>; a
                     `<!-- svgs sprites as sprite_svgs -->` line packs them
                     into the page; a gun's barrels, lights and glow are layers the game
                     moves (docs/designer/guns.md), and so are a hull's wings, brakes and
                     bells (docs/designer/hulls.md)
    src/dev.html     what the dev page adds into the slots of src/index.html
    src/js/dev/      the dev panel: time, cheats, scenario, one file per tab
    src/agent.html   what the agent's page adds: storage of its own, the captain hook
    src/js/agent/    the captain hook: the game state as JSON and the news

Earlier prototypes are kept as they were in `prototypes/`, one HTML file
each, listed in [prototypes/README.md](prototypes/README.md).

Code: [vbarbarosh/rules](https://github.com/vbarbarosh/rules).

## License

[MIT](LICENSE). The two fonts the game and the website carry, Inter and
JetBrains Mono, are under the SIL Open Font License 1.1:
[Inter](docs/assets/fonts/OFL-Inter.txt),
[JetBrains Mono](docs/assets/fonts/OFL-JetBrainsMono.txt).
