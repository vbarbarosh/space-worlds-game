# The three modes

Arcade, Races and Campaign: what each is, in the detail the README does
not carry. Every number lives in [balance.md](balance.md); each world as a
player sees it is in [worlds/](worlds/README.md).

## Arcade

One run through the eight worlds, about five minutes each: six waves, the
world's flagship in the last (Nova Forge's and Ion Reach's Free worlds are
other games, three to five minutes long: below). No stations or contracts: a
score, a combo and a best score (salvage left at the end scores 10 points
each).

A Free run asks first where it begins: in Haven, in Ion Reach among its
pylons, or in Nova Forge ahead of its bursting star. As the question opens
the newest of them you have not begun in yet is chosen, then the one you began
in the longest ago. The run goes on from there through the worlds left, Haven
among them, and ends in Eclipse in any case (`src/js/arcade_break.js`).

### A wave's shape

Each of a Free world's first five waves builds up, peaks and lets go, as
Left 4 Dead's director paces a fight
([interest.md](interest.md) says why and how it is measured):

- **the build-up**, 36 s, its clock in the card: a director keeps raiders
  in play, more as it goes, the next squadron coming as soon as the last
  falls, so nothing waits;
- **the crest**: the wave's last squadrons all at once from round you, an
  elite leading the first, bigger wave by wave; raiders left far off warp in
  once none has been near for 5 s;
- **the breather**, 6 s, to pick up the salvage, before the next.

Something new comes in every wave from the third, some seconds in: a
**lieutenant**, an ace of the newest raider kind whose fall pays salvage; a
**swarm** of drones that ring you and dart in, which a pulse breaks; two
**hunters**, elite interceptors that burst at you.

And something to go for: besides the world's own events in waves 2 and 4,
waves 3 and 5 bring a prize, a fleeing ace and a freighter of salvage, to
chase or leave. Under 35% hull your guns hit half again as hard (a **last
stand**), and a kill drops a repair kit, one in 20 s at most.

### A world's task

Each world is to get a task of its own for its waves, one world at a time;
a world with none flies the waves above. A Scroll lane has no task. In
Haven, Verdant and Dustfall the task is flown over the waves; Nova Forge's
and Ion Reach's take their place.

Haven's is **stop the haulers**. The Rim Corsairs tow the harbour's cargo
away. As each of the five waves begins, a corsair hauler comes in at one
side of the map with three containers in tow and runs round the harbour
for the gate in a far corner, slower than you cruise; the sides and the
gates are the same every visit. The wave's squadrons are its escort: while
you are near it they come out ahead of it, on its way, else they jump
ahead to you, and raiders a chase leaves behind regroup ahead of the
hauler. Shoot
the hauler or its string: at each third of its hull a container breaks off
and bursts into salvage, thrown your way, and with the hauler down the
last one opens. A hauler that reaches its gate jumps away with what it
still tows. Either way the wave's crest comes, its escort's last squadron,
then the breather and the next hauler; after the fifth, the Crescent.
Nothing fails: a pilot who never chases flies the world as it was. The
card counts the cargo saved, of 15, and points to the hauler, the map
marks it and its gate, an arrow at the screen's edge points to it while it
is out of view, and the world's cleared screen pays for the cargo in
score.

Verdant's is **burn the nests**. Five brood nests of the Thorn Swarm stand down the valley, the
same every visit, and the world's raiders hatch from them: through a
build-up, out of the nest you are burning, else the nearest, the next
brood soon after the last is down; a nest far off sends only a few. A nest
is solid, as a rock is, and only your fire hurts
it. Its hull gone, it bursts, a blast that hurts and shoves what is round
it, and its last brood comes out round it: that is the wave's crest. The
brood down, the breather, then the next wave. The nests go in any order,
and one hurt in the breather starts its wave at once. The fifth burnt, the
Thorn Beetle comes. A pilot who keeps away from the nests for 45 s is sent
hunters. The card says how many nests are left and the way to the nearest,
the map marks them, and an arrow at the screen's edge points to the nearest
while none is in view.

Dustfall's is **bury the juggernauts**. As each of the five waves begins, a
Dune Marauder juggernaut comes in, plated all round, and comes for you,
slower than you cruise. Your guns barely mark it. Lead it under one of the
world's six cliffs and stand clear of the cliff's fall zone: the guns turn
to the crack, the cliff falls, and the juggernaut is buried at once. When it
has you lined up it stops, shows the lane of its charge and runs it; a rock
or a cliff in the lane stuns it for a few seconds, the lesson the Sawtooth
then asks for. The wave's squadrons are its escort. Buried, or ground down
by the guns the slow way, the wave's crest comes, its escort's last
squadron, then the breather and the next juggernaut; after the fifth, the
Sawtooth. Nothing fails: six cliffs stand for five juggernauts, and with
none left the guns grind one down in about a minute. While the task runs the
guns turn to a crack only for the juggernaut, or where you point, so no
cliff is spent on its escort by itself. The card counts the juggernauts
buried, of 5, and points to the nearest cliff still standing, the map marks
the juggernaut and the cliffs, and the world's cleared screen pays for the
burials in score.

Nova Forge's is **outrun the star**: no waves, no depot, one way. The star
bursts as you arrive, a wall of fire comes from the west and swallows the
station, and the world is a corridor 21.6 km long to the last gate in the
east, in five legs, each with something of its own:

- **the yards**: the first crews and a door with one relay;
- **the slag rivers**: two rivers across the way, to cross at a ford, and two
  relays far apart;
- **the flashes**: every 15 s the star burns what is in the open, 4 s after
  its warning, so the leg is flown from rock to rock, each shadow drawn on
  the ground; three relays;
- **the last gate**: the Furnace holds it, two relays beside it. Destroyed,
  the gate opens; or light the relays and leave it to the fire, for no
  bounty;
- **the run out**: five bulkheads with an opening each, the turbo, and the
  fire a few hundred metres behind.

A door unlocks once a pulse of yours has lit all its relays, and the pulse
charges by itself near one. It takes 20 s, 3 less for each crew of its leg
aboard: so the crews, five on each of the first three legs, are not only
score, they are how the door opens before the fire is there. You through, it
shuts and holds the fire some seconds, the rest of the way. The fire goes
slower than you and comes on faster the farther it is left behind, so
nobody is rid of it; near it your guns lock with heat and its tongues strike
out, and the raiders who chase you burn in it. In it you live about two
seconds.

This world can be lost: a death costs a life, as anywhere, and starts again
at the last door passed with the crews aboard then. The card says what to do
next and points there, the map shows the fire, the doors and the crews, and
the cleared screen pays for the crews in score.

Ion Reach's is **catch them in lightning**: no waves, no depot, and little use
for your guns. The raiders wear storm shields that stop every shot, blast and
pulse; only lightning goes through them, and you make it. Thirteen pylons
stand about 540 m from each other, so a loop's corners are on the screen at
once. Fly through one and its live wire holds on to you; fly through the next
and the wire is tied there and goes on with you; come back to a pylon of the
chain and the loop closes: all inside it burns at once, and its pylons rest
5 s.

So the fight is about where you fly. The crowd comes straight at you, slower
than you, and gathers inside your turn. Close the loop now on the few in it,
or go round one pylon more for twice as many, with the crowd at your heels:
each raider past the second in a loop is worth more than the one before, in
points and in salvage. The wire stops what it crosses for a moment and burns
the shots that meet it; stretched past 1 150 m it snaps, and the chain is
lost. The mark at your first pylon says how many you would catch if you closed
the loop now, and each of them wears a cyan ring. Your other tools change
their work here: the guns push a raider off, the pulse holds the crowd still,
the EMP takes the shields down for 7 s, and the push wave throws them where
you want them.

Five stages, each with something of its own, and each ends with the whole web
discharging, the field cleared and the salvage flying to you:

- **first light**: the seven pylons in the middle, a small crowd;
- **the swarm**: the other six wake, the crowd is twice as large, and gunners
  come with it;
- **the overcharge**: the storm strikes a pylon and leaves it gold, and a loop
  with a gold pylon in it strikes far outside itself too; tanks come, which
  take two loops or a gold one;
- **the cutters**: raiders with no shield that dash through your links and cut
  them, so your guns have work again;
- **the Storm Wheel**: it rolls from triangle to triangle of the web, shows
  its way before it goes, and cuts every link it crosses. No gun hurts it
  until a loop closes round it: then it stands open for 6 s, and your guns
  work on it. Five loops take it down with no gun at all, a gold one counting
  as two; with your guns on it while it is open, two to four do.

A death costs a life and starts again at the stage it came in. The map shows
the pylons, and the cleared screen pays for every raider caught. The card says
what to do next, and its arrow alone is enough to learn the world by: it leads
from pylon to pylon and back to the one that closes the loop. Round the Storm
Wheel it leaves open the side the Wheel comes in by, so the loop is laid
before the Wheel is in it, and then says to wait.

### The raiders

Raiders come in squadrons; elites lead some of them, from Haven on (from
the second world on Chill). In the middle worlds a squadron fans out round
you, and marksmen aim where you will be, a dashed line showing their aim; a
share of the squadrons fly mixed, and each world's elites have a trick of
their own. A ship that explodes hurts and shoves what is close to it, you
too, and a raider thrown into another or into a rock is hurt by the crash,
so a crowd can go up in a chain; ram a raider and it bounces off, its
course knocked off. The push wave (V, two charges that come back) deals
nothing and throws them all away from you into each other and the rocks;
the kills that follow in a row are the chain over the HUD, and each scores
more than the one before. It moves the ore rocks too: herd a field with it
and one shot sets the whole herd off, each rock on the chain.

### The flagships

Each world's flagship is a fight of its own: its own attacks, each shown
before it lands, its own way of moving, a second half below 50%, and its
own way to be won:

- the Crescent (Haven) runs for a gate and gets away if it reaches it;
- its own nests shield the Thorn Beetle (Verdant), apart from the brood
  nests of its world's task;
- the Sawtooth (Dustfall) stuns itself on a rock it charges into;
- the Storm Wheel (Ion Reach) opens to your guns when a loop of lightning
  closes round it; on a Scroll lane it is hurt through the gaps of its turning
  shell;
- the Iron Stair (Obsidian) at one weak point at a time;
- the Frost Crystal (Cryosphere) while it glows;
- the Furnace (Nova Forge) holds the last gate, and a flash of the star opens
  its core; on a Scroll lane its ring of fire closes in as it heats;
- the Eclipse Eye's dome opens only while you are at the black hole's edge
  with it.

### The worlds' tricks

Three worlds change the fight, in the arcade and the campaign alike:

- **Eclipse**, the gravity world: its black hole bends every shot, slings a
  ship that passes close, and swallows the raiders you lead into it.
- **Ion Reach**, the lightning world: an arc pylon strikes a ship that comes
  inside its ring once a gold ring has closed on it (1.1 s to get clear; 18
  damage, the shield first), and violet charge fields, most of them beside a
  pylon, fill the pulse while you stay in them. In the arcade's Free kind its
  pylons are yours instead, to tie your wire to (above).
- **Obsidian**, the magnetic world: its dark spires draw ships in within
  280 m and bend the shots that pass into themselves, yours and the raiders'
  alike, so a spire covers whoever keeps it between them and the guns; a
  spire is solid and nothing breaks it.

Each arcade world has a shape of its own: its size (up to Dustfall's 7.6 ×
6.6 km) and proportions (Verdant 9.6 × 4.4 km long, Obsidian 5.6 × 8 km
tall, Nova Forge a corridor of 21.6 × 3.6 km, Ion Reach a board of 4.6 ×
2.8 km), its station in the middle, at an end or
on a rim, and its rock fields strewn, in a band, a ring, a belt, columns or
outcrops.

### The depot and the reactor

The salvage you collect buys repairs, weapons, ships, supplies and modules
at the station's depot (R); each world opens more of them, and what is not
open yet says where it opens. A module level bought is yours for the run
but works only installed, and the ship's reactor powers only so many: its
own power (Wisp Scout 4 up to Aurora Cruiser 8) and one more for each world
cleared, so a run flies a build, not the whole shop (by Eclipse a cruiser
holds 15 of the 75 levels' 84 power). Hotter plasma, Rapid resonance and
Prism draw 2 a level, the rest 1. At the depot a level goes in or out for
free, so each world can fly its own build; a ship with a smaller reactor
takes out the newest levels and says so. A life lost can be bought back
there, dearer each time, and you carry at most 3 EMPs. Reactor tuning (600, 1200, 1800
salvage, three a run) adds a unit of power to every ship.

The same power drives the generator, 2 energy a second a unit and 5 more a
Generator level: it refills the shield first, 2 s after a hit, then the
turbo and the pulse, half each; energy cells pour into it, and kills do not
charge the pulse ([balance.md](balance.md#the-generator)). The support
levels do more in the arcade (drones that grow with the run, nanites that
mend under fire, shots that slip past an evasive ship), so a guns build, a
tank and an evasive pulse build each win about half the bot's runs
([balance.md](balance.md#the-arcades-power-budget)).

### Between worlds, lives and saves

A cleared world pays a fixed bonus, the weapon grows a tier, a cleared
screen shows the world's numbers, and the depot opens before the next
world. A run has three lives, shown at the top of the HUD: a death costs
one and retries its world from the first wave, as you began it, the depot
opening first so you can try another kit; the last ends the run, its score
against your best. A save keeps the score, salvage, gear and lives, and
loading it starts its world again from the first wave. In Nova Forge's Free
world both begin at the last door passed, in Ion Reach's at the stage you were
in. A flagship that got away stays dim
in the cleared screens' row to the run's end.

### Streak, rival and rank

Three reasons for one more go, in both kinds (`src/js/arcade_streak.js`,
`src/js/arcade_rank.js`; the numbers in
[balance.md](balance.md#the-arcades-streak-rival-and-rank)):

- **a streak**: the combo keeps climbing past ×8, one more every 10 kills in
  a row, with no ceiling; a hit, or 4 s with no kill, breaks it, and its
  time stands still between two waves; a mark every 25 kills with a bonus;
  the HUD's Combo box counts it, a bar under it the time left;
- **grazes**: a raider's shot that just misses you scores and keeps the
  streak's time;
- **your best run as a rival**: the HUD's Best box says how far ahead of
  your best run of the kind you are at the same point of the run (each wave
  in Free, each tenth of the lane on Scroll), and a banner says when you
  pass its score;
- **a rank** for each world on its cleared screen, S to C, by three marks:
  a streak of 30, a quarter of the hull lost at most, and on a lane a tenth
  of the raiders let through at most, in Free the flagship down in 30 s (in
  Nova Forge twelve crews saved instead, in Ion Reach a whole crowd in one
  loop, 15 on NORMAL as the run's first world, more with each step);
  the best of each world kept for each kind. The run's last world ends in
  the run's finale, with no rank.

### Free and Scroll

The arcade comes in two kinds, picked on its menu row (T turns it); each
keeps its own best.

**Free** is the run above, the world open around you.

**Scroll** is the same run on a screen that moves on by itself, up, down,
left or right by the world, along a lane 16 to 19 km long (about 5 minutes
with its flagship), the world stretched along it with its rocks and caches.
Your ship flies anywhere in the view and the back edge pushes it on; the
raiders come from ahead, and one the back edge leaves behind is gone, as is
salvage it passes. No portals, and the depot opens between worlds only.
What a lane holds:

- one speed from a world's start to its end; there its cleared screen plays
  and the depot opens before the next world, with a card and the next world
  between them, as in Free;
- two raiders of its own: the chaser, which turns to you and fires once
  close, and the passer, which flies a straight line through the view, a
  sweep across it or a V down it, and fires only while you are inside its
  ring;
- the raiders with jobs in the chasers' lines, one more kind each world
  from Haven to Obsidian; the squadrons that are not passers come as the
  world's own mix has them: chasers, tanks leading a wall or a convoy,
  splitters, lancers lying in wait by the rocks ahead;
- the raiders built against the kit you bring, their hull following your
  guns' damage and their hits your hull, shield and armour, and firing
  faster world by world;
- squadrons that keep coming to the lane's end, elites leading every other
  one; each world's own gun (scatter, missiles, ion bolts or rail guns),
  and missiles among the passers;
- the world's flagship where the lane ends, the screen standing still, the
  world over once it is down: each world's flagship duel but Haven's chase,
  the flagship coming into view from ahead, the lane's raiders staying, its
  escorts guarding it;
- each world's trick along its lane: cliffs, pylons, spires, storms,
  Eclipse's black hole beside it;
- a wave-2 event with the lane's second half, placed for a lane, in the
  run's last world.
- the same three headlines as Free's along the lane, at 30%, 55% and 80%
  of its length (in the run's last world only the first), and a prize ace a
  quarter of the way along (but in the run's last world); the last stand and
  its repair kits as in Free;
- Eclipse's hole smaller on its lane (300 m of pull, 560 in Free), so its
  flagship's duel at the hole's edge fits the view.

## Races

Ring races alone, at Easy, Normal or Hard, course after course from Haven
through the eight worlds; the start ship, no raiders, the rocks as solid as
ever. Two kinds: Steer, flown by hand, and Turbo, where the ship rides a
track by itself and you only press and let go of the turbo (too fast in a
bend, it spins off). After each: your place and time, then race again, the
next course or the menu. Nothing is saved; the play log records each race
([goals.md](goals.md#the-races-mode)).

## Campaign

The stations, contracts, trading and story chapters
([scenario/](scenario/README.md)). Ranks license ships and guns, and a rank
is experience: the hull of every raider you destroy (a Haven chaser 58, an
Eclipse tank 550, a flagship 10 500) and a contract's pay, so a ship is
earned in fights; the HANGAR and ARSENAL say what each needs and what you
have. Each world reached opens more ships, guns and module levels, as in
the arcade ([balance.md](balance.md), What each world opens).
