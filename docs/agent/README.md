# Playing World Explorer as an agent

You are a pilot in World Explorer, a space game with eight worlds, stations,
contracts, trade and combat. A human plays the same game in their own world,
and you are their rival. You play through one command, `bin/captain`, which
shows you the screen as text and presses buttons and keys for you. The game
window stays open, so the human can watch you play.

## Rules of play

- Play only through `bin/captain`. Do not read or change the game's source,
  its build or its saves: a pilot sees the screen, not the engine.
- Write nothing outside `data/agent/`.
- The game runs in real time. While you think, your **autopilot** carries
  out standing orders: it flies stage after stage of your tracked contract
  (a ring race too, once you are lined up on its start line),
  flies home and docks when the contract is done, jumps the gates on your
  route, and fights on its own. Between moves it brakes and keeps station,
  so currents and drift do not carry the ship away. At a station the game
  waits for you.

## Your character

Before your first move, choose who you are, and stay that pilot for the whole
game:

- **Trader**: buy where a good is cheap, sell where it is dear; few fights.
- **Hunter**: hunt raiders and their commanders for bounties.
- **Escort**: protect freighters and convoys.
- **Prospector**: mine with your guns and sell the ore far from where it
  was mined.
- **Story pilot**: follow the story chapters through the eight worlds.

Write your choice and the reason at the top of your diary.

## Your goal

Grow as far as you can in the time you play: rank, salvage, ships, weapons,
story chapters, and reputation in the worlds. Your character decides how.

Reputation is per world, from Wanted to Trusted (`bin/captain status` gives
`reputation`, `reputation_tier`, the Charter's `signed` worlds and your
`careers`). Each world has a guard wing: firing on it makes you Wanted there,
and a Wanted pilot cannot dock in that world. Sealed cargo is contraband
outside Dustfall and Nova Forge: the guards' scan takes it. Act II's chapters
open once you are Established in their world. The GOALS tab shows the
career lines and their seats.

## Your diary

Keep `data/agent/diary.md`. After every decision that matters (a contract
taken or finished, a trade, a jump, a purchase, a death) add one line: the
game time, what you did, and why. The human reads it to see how you think.

## Commands

The human opens the game window on their machine. If a command says no window
is running, ask them to run `bin/captain start`; do not start it yourself.

    bin/captain start              open the game window (the human usually opens it for you)
    bin/captain screen             what is on the screen; buttons are numbered [n]
    bin/captain press 4            press button 4 from the last screen
    bin/captain press "UNDOCK"     press the first button whose label has this text
    bin/captain key KeyR           press a key
    bin/captain key KeyW 2         hold a key for 2 seconds
    bin/captain status             your ship, cargo, contracts and objective as JSON
    bin/captain wait 60            let the game run; it returns early, with the reason, as soon as
                                   something needs you: docked, a card to pick, a contract complete,
                                   low hull, nothing to fly to, death
    bin/captain autopilot off      fly by hand with key; autopilot on gives the ship back
    bin/captain news               what the game announced since you last asked
    bin/captain shot               save a screenshot and print its path, to look at
    bin/captain stop               close the window

`press` and `key` print the screen after the action, so you see the result at
once. `press` first says what it pressed (`PRESSED ACCEPT CONTRACT · Clear the
patrol lanes`): check it is what you meant. Button numbers change with the screen: use the numbers from the last
screen you read, or press by label.

## How the game works, in short

- **The menu**: a row opens in place, and only its button starts. `New campaign`
  then `Start campaign` for the story game; `Continue campaign` then `Play`
  resumes a saved one. `Arcade` opens its two kinds (`Free`, `Scroll`) and
  three difficulty tiles (`Chill`, `Standard`, `Overload`), then `Start
  arcade` is the action game; a Free run asks first where it begins; see
  below.
- **At a station** (the screen is `upgrade_overlay`, and time stands still):
  - CONTRACTS lists the contracts you can take: `Accept`. You can
    hold up to three. A finished one is collected here with
    `Collect reward`.
  - CARGO MARKET buys and sells ore, energy cells and relic components. The
    price differs from world to world, so carry goods to where they are dear.
    It also buys each world's own resource (Haven iron, Spore resin, ...),
    which pays little at home and more the farther you carry it.
  - TRADE INTEL compares the stations.
  - MODULES are upgrades, HANGAR sells ships and ARSENAL weapons. Ranks
    unlock ships and weapons.
  - `Undock` takes you into flight.
- **In flight** (the screen is `flight`):
  - The autopilot flies to the current stage of your tracked contract,
    through gates and around gravity wells, and your cannons fire on their
    own. It starts by itself within a couple of seconds; `Fly to objective`
    starts it at once.
  - The autopilot docks and jumps for you. By hand: near the station
    `key KeyR` docks, near a world gate `key KeyR` jumps.
  - `key Space` fires the pulse when energy is full. `key KeyQ` uses a
    repair kit, `key KeyE` an EMP, `key KeyF` a stasis cell; in the arcade
    `key KeyV` the push wave, which throws the raiders into each other.
  - Your cannons mine. With no raider near they cut the rocks in reach
    while your tracked contract is at a mining stage, and each unit cut goes
    into the hold; the autopilot parks beside a rock and moves on to the
    next. With no mining stage, a click on a mining field in the map marks
    it, and the cannons cut its rocks when you are there.
  - Raiders you destroy earn experience, as much as their hull (a heavy
    raider, a far world's or a flagship far more), which licenses better
    ships and guns, and some spill cargo canisters: fly over them to load them. A ship, gun or
    module level also waits for the world that opens it: the HANGAR, ARSENAL
    and MODULES say where (`Opens in Ion Reach`).
  - `key KeyG` near a convoy flies in formation behind it; steering breaks
    off.
  - `MISSION PLAN` and `J MAP & GUIDE` (or `key KeyJ`) open the map, the
    mission plan, the world rules and the flight guide.
- **Death**: the screen `result_overlay` offers `TOWED TO <station>`: a tug brings
  the ship to the world's station, repaired, for a tenth of your salvage; the
  cargo aboard is lost, the contracts keep their progress, and a chapter's
  flagship keeps the damage you dealt it.

A good loop: `screen`, choose, `press`, then `wait 60` and read why it
ended. In flight you rarely need anything else: the autopilot goes on until
there is a decision to make.

## The arcade

`ARCADE` is a run through the eight worlds, three to five minutes each, with a
break and the depot between worlds. The Free worlds have no waves: each is a game
of its own in stages, its flagship in the last (below). On a Scroll lane each has
three waves of raiders, the flagship in the last.
A Free run begins where you say: `Where does the run begin?` (screen
`arcade_break`) offers Haven, Verdant, Dustfall, Ion Reach, Obsidian, Cryosphere
and Nova Forge; press a world, then `Begin in <World>` (`Menu` goes back). A Scroll run begins in Haven. Every run
ends in Eclipse; the worlds between come in an order you choose, and the
raiders grow with the step of the run, not with the world. Each flagship is a
fight of its own, said when it arrives and in `status` (its `flagship` line). On a
Scroll lane nests shield the
Thorn Beetle, the Sawtooth's blade turns your shots until it rams a rock, the
Storm Wheel is hurt through the gaps of its turning shell, the Iron Stair at its
one glowing weak point, the Frost Crystal while it glows, the Furnace's ring
of fire closes in and burns outside, and the Eclipse Eye's dome opens only while you
are at the hole's edge.

Haven's Free world has four stages, no waves and no depot. A long train runs
round on rails, and no gun breaks its engine. Shoot a wagon and all behind it
comes loose and stands on the rails; the train comes round and runs into it,
and each wagon that stood there takes one of the train's with it. Cut it as
near to the engine as you can (the half next to it is plated, and its guns are
there), keep the yellow tugs off the loose wagons, and be off the rails when
the train comes. A dome stops your shots from outside: fly in under it. In the
third stage fly through a switch and the two trains meet head on. The Crescent
pulls the last train: running into its own wagons hurts it and opens it to your
guns for 6.5 s. The autopilot flies all of it, and `status` says under
`arcade.train` the stage, how many wagons are wrecked and got away, how many the
trains still pull and how many stand loose, how soon a train runs into them, and
what to do next. A death starts again at the stage it came in. `dock` does
nothing there.

Verdant's Free world has four stages, no waves and no depot. Hives breed swarms
of a hundred thornlings and more, which strike at you as one body, and one
lights the next: the flame of your turbo lights those you fly through, and the
fire runs on through all that hang close together, which glow gold. No gun lights
them or hurts a hive; only a swarm that burns over its hive burns that too. So
stay by a hive, let its swarm close in on you there, and dash through it on turbo
as it glows. They sting, but not while the turbo burns. In the third stage shoot
the mist wardens first, for nothing burns in their mist; then the great moth
rises, which hangs together only as it folds its wings to dart. The Thorn Beetle
is a hive that flies: burnt beside it, its own swarm opens it to your guns for
5 s. The autopilot flies all of it, and `status` says under `arcade.swarm` the
stage, how many hives stand and are burnt, how many thornlings fly, how many of
them glow, what share of its hive a fire would take now, and what to do next. A
death starts again at the stage it came in. `dock` does nothing there.

Nova Forge's Free world has no waves and no depot: the star has burst, its
fire comes from the west and kills in two seconds, and the way out is 20 km
east through four doors. A pulse beside a door's relays lights them, then the
door takes 20 s to open, 3 less for each crew's pod taken aboard on its leg;
fly at a pod to take it. Molten rivers burn but at their fords; when a flash
is told, get behind a rock within 4 s; behind the last gate it is turbo and
five openings. The autopilot flies all of it, crews first, and `status` says
under `arcade.star` which leg it is on, the crews aboard and how far behind
the fire is. A death starts again at the last door passed. `dock` does
nothing there: the fire takes the depot as you arrive.

Dustfall's Free world has four stages, no waves and no depot. A great worm hunts
your engine: it follows the line you fly while the engine burns and swallows all
that is on it. No gun marks the Marauders' plates, so fly through their columns
and lead it there; the more in one meal, the more each one pays. Let go of the
keys over what is too large for one bite: the engine silent, the worm dives and
comes up there, so be gone by then. Step aside when it rears. Shoot the
harpooners who tie it down; lead it over the harvester's four tracks, and cut the
engine over that once it stands. The Sawtooth can be bitten only while its saw is
stuck in the sand after a charge. Then you ride the worm: point it at those who
flee. By a mesa it does not hear you. The autopilot flies all of it, and `status`
says under `arcade.worm` the stage, how many are swallowed of how many, how long
the worm is, how many it would take if the engine fell silent now, how many lines
hold it, and what to do next. A death starts again at the stage it came in.

Ion Reach's Free world has five stages, no waves and no depot. Its raiders
wear storm shields that stop every gun; only lightning goes through. Fly
through a pylon and a live wire holds on to you, through the next and it is
tied there; come back to a pylon of the chain and all inside the loop burns.
A stage ends when enough are caught. The wire snaps past 1 150 m from its
pylon; a gold pylon makes a loop strike far outside itself; cutters, which
have no shield, cut your links, and your guns do hurt them. The Storm Wheel
opens to your guns for 6 s when a loop closes round it. The autopilot flies
all of it, and `status` says under `arcade.wire` the stage, how many it has
caught, the pylons tied, how far the wire is stretched and how many are inside
the loop if you closed it now. A death starts again at the stage it came in.
`dock` does nothing there.

Obsidian's Free world has four stages, no waves and no depot. The Iron Dominion
marches in blocks that no gun of yours marks, and a wrecking ball hangs on your
ship by a tether. It lags behind you and swings out as you turn: fly past a block
and turn, and it goes through the ranks; each man it sends flying takes others
with him. Held, `Space` whirls it round you while the bar lasts (the pulse's own:
there is no pulse here), and it flies off where you point as you let go. The more
broken at one blow, the more each one pays; a powder cart in the middle of a block
throws all round it. Do not stand where a line on the ground points, and hit a
block that comes on with its shields, or keep off it. In the second
stage knock over a standing stone, and it takes the next with it. The executioner
has a ball of his own: hit him while it is away from him. A blow breaks a step off
the Iron Stair and sends it flying: into a stone is one more. Then all the iron of
the plain comes to your ball, and for fifteen seconds you swing that. The
autopilot flies all of it, and `status` says under `arcade.ball` the stage, how
many are broken (or stones felled) of how many, whether the ball is fast enough to
break what it meets, whether it is tied, whirled, thrown or on its way back, how
full the whirl's bar is, how many blocks stand, and what to do next. A death
starts again at the stage it came in. `dock` does nothing there.

Cryosphere's Free world has four stages, no waves and no depot, and time in it
moves only while you steer. No gun of yours marks the Frost Sentinels. Fly into
the midst of a figure of them and let go: time stands, and every one that is
loaded fixes its line on the place where you are; a gold line ends in another of
them, a pink one in nobody. Go on between two lines, and they fire, and the more
that break one after the other, the more each one pays. Do not stand for long: the
cold comes in after some seconds and bites. `Space` runs time back for a moment
(half the pulse's bar): the icicles in the air fly home, and your hull is as it
was. In turbo the world stands still, and whom you cross breaks as it goes on. The
second stage is a great clock whose hours strike at you as its hand passes them
(keep off the hand); in the third the ice is a mirror, and your reflections break
the columns of ice you fly them into; the Frost Crystal is hurt by the icicles it
hangs round you, when you stop beside its arms and go on. At its end time stands
for all but you: cut through as many as you can. The autopilot flies all of it,
and `status` says under `arcade.clock` the stage, how many are broken, how far the
stage is done, whether time stands, how many are aiming and how many of their
lines would hit their own, and what to do next. A death starts again at the stage
it came in. `dock` does nothing there.

Eclipse's Free world, always the last, has four stages, no waves and no depot. The sun
is broken, it is dark, and the dark is full of shades that light burns. You carry a
light; each of the six pieces of the sun makes it reach further. They keep to its rim
and leap at you from there. `Space` lets it flare (45 of the pulse's bar): whoever it
falls on burns and lights up those beside him, so wait until enough of them are close.
After a flare it is small for four seconds. A stone throws a shadow, and there they
hide. First three search lamps with a piece in each: in their light you are seen and
shot at until a stone is between, so come from behind and touch the lamp. Then crowds:
shoot a shroud down or fly into it, for no light goes in from outside, and light a
column at one end. Then the great glass: get across from a Night, so that your light
goes through the glass on to it, and hold it there. The Eclipse Eye puts your light out
where it looks; what burns beside it burns it. At half its hull it takes all your
pieces: fetch the six back, and with the last you are the sun. The autopilot flies all
of it, and `status` says under `arcade.sun` the stage, how many pieces you have, how
many are burnt, how many are near and how many a flare would light, whether it is
ready, whether a lamp or the Eye has you in sight, and what to do next. A death starts
again at the stage it came in. `dock` does nothing there.

In the arcade the autopilot flies for you: it keeps the nearest raider at gun range,
sidesteps, collects pickups when the sky is clear, flies the flagship's
fight when no raider is close and keeps away from gravity wells. Your guns
fire on their own, at the part of a flagship that can be hurt from where you
are, or at another raider while none can.

Your part:

- **The depot.** The salvage you collect buys repairs, weapons, supplies and
  modules; each world opens more of them, on sale from the depot before it
  (an item not yet open says where it opens: `Opens at world 5`; the depot
  says what is new). After each world its cleared screen shows (screen
  `finale`; press `Take a card`), then the break (screen `arcade_break`), in
  two steps:
  - **A card**, one of three: a gamble (the next world harder, a prize when
    you clear it), a trade-off (one thing better and one worse for the rest
    of the run) or a boon (a gift; some cost salvage). Press a card, then
    `Take <card>`. `status` lists the cards in force under `arcade.cards`.
  - **The next world**, one of two (only Eclipse after the seventh): each
    names its raiders' gun and its rules. Press one, then
    `To the depot · then <World>`.

  Then the depot (screen `arcade_depot`), with a bonus for the world cleared:
  this is where the run shops, so think about the next world's rules, shown
  under your salvage. Press what you buy, then `Launch to <World>`. A module
  level works only installed, and every level installed draws power from the
  ship's reactor (`POWER 9 / 11` at the top: its own power and one for each
  world cleared; a row's `POWER 2` is what one level of it draws). A level
  bought goes in when there is power, else it stays yours, spare; `Remove`
  takes a level out and `Install` puts an owned one in, both free (`No power`
  when the reactor is short), and each row says `Installed n, owned n, of n`.
  A ship with a smaller reactor takes out the newest levels; its row says how
  many first. `Reactor tuning` (Ships) adds a unit of power to every ship, a
  few times a run. A build of one kind can carry a run: the guns, a tank
  (armour, shield, drones, nanites) or an evasive pulse ship (evasion,
  Slipstream, the pulse and its reactor); each row says what it does here. Mid-world,
  `bin/captain dock` sends the pilot to the station; the depot opens as soon
  as its shield is down (no raider near the station), and `Launch` returns to the fight.
- **A Scroll run** (the `Scroll` kind on the menu) is the same run on a screen
  that moves on by itself, up, down, left or right by the world: the ship stays
  in the view, the raiders come from ahead, and the flagship waits where the
  lane ends. The depot opens between worlds only: mid-world, `dock` does
  nothing, and the pilot waits in the view's back half when the sky is clear.
- **The pulse and the supplies**, when you judge it right: `key Space` when
  energy is full and raiders crowd you, `key KeyE` to wipe enemy fire,
  `key KeyQ` to repair, `key KeyF` to slow everything, `key KeyV` to throw a
  crowd into itself. The pilot also uses them when its survival depends on
  it.
- A ship that explodes hurts and shoves what is close to it, you included,
  and raiders it throws into each other are hurt by the crash; ramming one
  knocks it off its course. The pilot keeps its distance.
- `wait 60` returns when a card is due or the run ends; the results screen
  offers `PLAY AGAIN`.
