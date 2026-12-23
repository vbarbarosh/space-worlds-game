# The three modes

Arcade, Races and Campaign: what each is, in the detail the README does
not carry. Every number lives in [balance.md](balance.md); each world as a
player sees it is in [worlds/](worlds/README.md).

## Arcade

One run through the eight worlds, three to five minutes each, each with its
flagship at the end. In Free every world is a game of its own (below); on a
Scroll lane each is three waves of raiders along its way. No stations or
contracts: a score, a combo and a best score (salvage left at the end scores 10
points each).

A Free run asks first where it begins: in any world but Eclipse, each named
with its game. As the question opens the newest of them you have not begun in yet
is chosen, then the one you began in the longest ago. The run goes on from there
through the worlds left and ends in Eclipse in any case (`src/js/arcade_break.js`).

Under 35% hull your guns hit half again as hard (a **last stand**), and a kill
drops a repair kit, one in 20 s at most.

### A world's task

Each world has a task of its own in Free, played in stages. A Scroll lane has none.

Haven's is **chase the great train**: no waves, no depot. One long train runs
round and round on rails of light, and you wreck it with its own wagons. Break
a wagon, and all that hangs behind it comes loose, rolls to a stop and stands
on the rails; then the train comes round and runs into it. The crash goes one
for one: all that stood there goes up and as many wagons from behind the
engine, one after another, each with its blast and a note above the last. What
is left closes up behind the engine and runs on, up to half again as fast. No
gun breaks the engine.

So the fight is about where you cut. A cut near the tail leaves little
standing; half way along, the crash takes nearly the whole train. The half next
to the engine is plated, three times the fire, and its guns ride there, until a
crash shakes the plates off what is left. Then you have some twenty seconds
until the train is back (on the crossing six, for there another comes close
behind), a bell ringing faster as it comes: yellow tugs fly in and jump away
with loose wagons, one each, unless you shoot them, and the push wave (V)
rolls loose wagons along the rails, so that two strings go up in one crash,
which pays more than two (points and salvage grow with the square of its
wagons). A train that runs over you hurts and throws you off its rails. One
that nobody cuts leaves by its gate after four to six laps, and what it takes
with it hangs behind the Crescent in the end, as guns.

Four lines, each on rails of another shape, laid anew each run, and each with
something of its own:

- **the mail**: an oval, a train of eight wagons, then one of twelve; a tanker
  among them takes the wagon either side with it when it breaks;
- **the crossing**: an eight, and two trains that pass each other where it
  crosses itself, until you cut one and it runs faster: then they meet there. A
  dome on a wagon stops your shots from outside it, so you fly in under it and
  shoot from there; another wagon sends out fighters until it is broken;
- **two rings**: two trains run opposite ways round two rings. Fly through a
  switch, and the next train over it within 12 s changes to the other's ring
  and meets it head on: both go, engines and all. Then two longer ones come;
- **the Crescent**: the flagship pulls the last train itself. No gun hurts it.
  Running into its own wagons does, the more the more there are, and then it
  stands open to your guns for 6.5 s. It couples new wagons when it has none.

A death costs a life and starts again at the line it came in. The card says
what to do next, and its arrow alone is enough to learn the world by. The map
shows the rails, the trains and what stands loose, the plate at a wagon says how
many hang behind it, and the cleared screen pays for every wagon wrecked.

Verdant's is **light up the swarm**: no waves, no depot. The Thorn Swarm flies
as itself, a hundred thornlings and more as one body, full of pollen, and one
rule carries the world: one lights the next. The flame of your turbo lights
those you fly through; each bursts a moment later and lights all within 40 m of
it. So in a swarm that flies thin a fire dies out after a few, and in one that
has bunched up it runs through all of it. What a spark would take glows gold,
with its number on it. No gun lights them and none aims at them. The pulse does,
close by, and so does whatever blows up among them: a ripe blossom, a hive, a
raider.

Hives breed the swarms. No gun hurts a hive: only the thornlings that burst over
it do. A ring round it shows what is left of it, and in gold what a fire would
take now. So you wait by it, its swarm comes at you there, and the longer you
let it close in, the more of the hive goes with it; but they sting, through your
shield, though not while your turbo burns. What a fire leaves of a swarm rushes
home, bunched up: a second chance. A burnt hive lights all round it. One fire
that takes two swarms pays about twice what two do (points and salvage grow with
the square of its thornlings).

Four stages, their hives laid anew each run, and each with a way of hunting of
its own:

- **the first hive**: a cloud, which gathers beside you and strikes in a stream;
  then a hive that breeds snakes, which hunt you and burn from end to end;
- **two at once**: a cloud and a ring, which stands round you and closes in step
  by step; then a snake;
- **the mist**: a warden flies in the middle of each swarm, and nothing burns in
  its mist, so your guns take it first. Out of the last hive's ashes rises the
  great moth, 210 thornlings in one figure. It comes wet, and darts at you twice
  before it can burn. With its wings open only a part of it does. As it folds
  them to dart, all of it hangs together and glows;
- **the Thorn Beetle**: the flagship is a hive that flies. Its swarm is its
  shell at first, where none of it burns, then goes out to hunt you in the ways
  you have met, two at once in its second half. No gun opens it. A fire of its
  own swarm beside it does: it takes 8% of its hull and more, and leaves it open
  to your guns for 5 s.

A death costs a life and starts again at the stage it came in. The card says
what to do next, and its arrow alone is enough to learn the world by. The map
shows the hives and every thornling, and the cleared screen pays for each one
burnt.

Dustfall's is **wake the worm**: no waves, no depot. You fly over the dunes, and
a great worm sleeps under them. One rule carries the world: it goes where your
engine burns. Your way is drawn behind you as a gold line, the worm follows it as
fast as you fly, and all that is on it is swallowed. The Marauders cross the
desert in plated columns that no gun marks and none aims at, so you draw your
line through them. One meal pays the more the longer it goes on: each one
swallowed counts one more than the last, a note higher, and makes the worm a
piece longer. Two columns on one line pay nearly twice what two meals do.

The same rule works the other way round. Cut your engine, and after 0.4 s the
worm dives and comes up right under the place where the noise ended, round all
that stands there. That is how it takes what is too large for a bite, and you,
if you stay. By a mesa the ground is stone and carries no sound. Every few
seconds it rears, roars and lunges straight at you: a step aside, and it takes
those behind you. Swallowed, you come out again ahead of it for a tenth of your
hull.

Four stages, the desert laid anew each run:

- **the first bite**: columns of crawlers, a tanker in some, whose fuel has the
  worm breathe fire for a while; and runners, plated too, which chase you in
  single file on your own line, right in front of it;
- **the harpooners**: haulers come, which take three bites or one from below; and
  crews who want the worm for themselves. Two of their lines hold it down, until
  your guns take one: those they do mark;
- **the harvester**: a refinery on four tracks, which lets crawlers down behind
  it. Lead the worm over the tracks, one after another. With the last one gone it
  stands, and from below the worm takes it whole;
- **the Sawtooth**: the flagship. Its blade throws the worm off and cuts rings
  from its tail. But each charge ends with its saw stuck in the sand, and then
  the worm can bite it, the deeper the longer you have fed it.

When it has the Sawtooth too it comes for you, and you ride it: for 17 s it goes
where you point, nothing can harm you, and all that flees before you goes down
whole. Then it leaps, you are off at the top, and it dives.

A death costs a life and starts again at the stage it came in. The card says
what to do next, and its arrow alone is enough to learn the world by. The map
shows the worm, your line and the columns, and the cleared screen pays for each
one swallowed.

Obsidian's is **swing the wrecking ball**: no waves, no depot. The Iron Dominion is
on parade on a plain of black glass, block beside block, each man behind a shield
that no gun of yours marks. On a magnetic tether behind your ship hangs a ball of
iron scrap, larger than you are. One rule carries the world: it hits as hard as it
is fast. Dragged straight behind you it only pushes them over. Turn, and it swings
out wide, and what it meets then flies, and breaks what that meets. One that flies
into a powder cart sets that off, and it throws all round it. The more broken at
one blow, the more each one pays.

Space whirls the ball round you, while the bar lasts, and no shot comes through its
ring. Let go, and it flies at what you face, as far as a kilometre, and comes back.
So there are three ways to use it: a turn, which costs nothing and has to be flown;
the whirl, which clears what is round you; and the throw, for what is far off.

Four stages:

- **the parade**: blocks standing in rows, which have not seen you yet; then blocks
  that march out of the gate, turn to you and fire volleys along lines shown first,
  and one you leave alone for eight seconds comes on, shields first, and throws you
  back; then riders, who run through where you are in a wedge and come round again; and
  then the whole guard side by side, five blocks wide, for one swing along all of
  it;
- **the ring**: twenty stones as tall as towers come up round the keep, then a
  wider ring of thirty-two. Each has an eye that shoots. Struck, a stone falls on
  what is there and takes the next with it. Last, one row of forty comes up in a
  spiral, to be sent over by its first stone;
- **the executioner**: a guard as large as a house, with a ball like yours. He
  whirls it as you come near and throws it as you keep away. Hit him while it is
  away from him and it is worth two plates. Your ball into his knocks him down.
  With a third of his plates gone he has a ball in each hand;
- **the Iron Stair**: the flagship. A blow takes one of its eight steps and sends
  it flying the way it was hit, through its own guard; into a stone is one step
  more. With five steps left it goes back up on its keep, and you knock the keep
  from under it. With the last step gone all the iron of the plain, every man broken
  since the first swing, gets up and comes to your ball. For fifteen seconds you
  have that on your tether, and nothing stands that it meets.

The stones and the keep stop shots, so they are cover, until you knock them over.
A death costs a life and starts again at the stage it came in. The card says what
to do next, and its arrow alone is enough to learn the world by. The map shows the
army, the stones and your ball, and the cleared screen pays for each one broken.

Cryosphere's is **stop the clock**: no waves, no depot. One rule carries the
world: time moves only when you do. Steer, and it runs; let go, and all of it
stands, the icicles in the air, the Frost Sentinels in mid-turn, the music
between two notes. No gun of yours marks a Sentinel. Each one that is loaded aims
at the place where you stopped, along a line you can see, and fires as you go on.
So you choose where a whole crowd shoots. Stop in the heart of a ring, and every
line runs through you into the one across: those are gold. Go on between two of
them, and they hit each other, and who breaks throws splinters into the next. The
more that break after one stop, the more each one pays.

While time stands you can look and think, but not for long: the cold comes in from
the edges of the view, and then it bites. Two things are out of time. In turbo you
go and the world stands, and whom you cross breaks as time runs on. Space runs time
back for a moment: every icicle in the air flies home to who fired it, and your
hull is as it was three seconds ago.

Four stages:

- **the heart**: rings, stars, ranks and spirals of Sentinels rise out of the ice
  about you, each with a best place of its own to stop. Soon one in three fires
  three at once, and an ice star among them bursts to all sides when it is hit;
- **the great clock**: twelve hours come up through the ice, and a hand that all but
  reaches them goes round. Each hour it passes strikes: a fan of icicles at you.
  Stand between two hours and step aside, and it goes into those across.
  The hand sweeps you along if it meets you, and it turns faster as they fall;
- **the mirror**: the ice shows a reflection of you, left for right, and it goes as
  you go. Rings on the ice say where to fly so that it meets a column of ice. Then
  the mirror breaks, and there are five of them, and then eleven: a whole star of
  frost that you steer at once, while Sentinels rise about you as before;
- **the Frost Crystal**: the flagship. It throws out a wreath of icicles that hang
  in the air and aim at you as you stop. So stop where it stands in their way: its
  six arms go first, then its heart, and by then it turns the hands of the clock
  round itself. Its last hit calls all of them, a snowflake of 174 across the
  whole face, and stops time. For nine seconds only you go on, and eleven
  reflections with you, through everyone you can reach. Then time goes on, and
  all of it breaks at once.

A death costs a life and starts again at the stage it came in. The card says what
to do next, and its arrow alone is enough to learn the world by. The dial round
your ship shows how many are ready to fire, and in gold how many of them would hit
their own if you stopped now; the map shows the Sentinels, the hours, the columns
and your reflections, and the cleared screen pays for each one broken.

Eclipse's is **steal the sun back**: no waves, no depot, and it is always the last.
The Armada has broken the sun, and it is dark. The dark is full of shades, and light
burns them. You carry a light: at first it reaches 105 m, with each of the six pieces
of the sun further, up to 480 m. They keep to its rim, go round you there, hide in the
shadow of a stone as it falls on them, and leap at you in packs. Space lets it flare:
it runs out to twice its reach, whoever it falls on burns, and one that burns lights
up those beside him, far out of your light too. So let them come close first: the more
that burn from one light, the more each one pays. A flare spends the light, and for the
four seconds in which it comes back they dare more.

Four stages:

- **in the dark**: three search lamps turn over the floor, each with a piece of the sun
  in it, over blocks of shades asleep. In their light you are seen after half a second;
  then it turns after you and fires, until a stone is between you. So come from behind.
  Touch the lamp: it goes out, its piece is yours and flares as it comes home, and all
  round, eyes open;
- **the lantern**: the dark comes to you, crowd after crowd. A **shroud** is a ship that
  carries the dark over its crowd: no light goes in. Shoot it down, or fly in and light
  it from within. A **column** marches round you in ranks: light one end, and it burns to
  the other like a fuse. The great shroud comes last, and the fourth piece is under it;
- **the great glass**: it hangs over the Black Crown, and what light you send into it
  goes out on the far side as a ray. Five Nights stand round it and let more and more
  shades out; only the ray burns them. Get across from one, and hold it there while they
  leap at you. The last two go round you;
- **the Eclipse Eye**: the flagship. It rises before the sun, with a storm of shades
  round it. Where it looks is night: in its gaze your light goes out. What burns beside
  it burns it, so get round it and let it shine there. At half its hull it tears all six
  pieces out of you, and there is nothing but the dark, a heart and eyes. Fetch them
  back one by one, and more of them come with each. With the sixth you are the sun: your
  light costs nothing and burns all it falls on, the Eye too. As it goes out the disc
  moves off the real sun, and the dawn runs over the whole floor.

A death costs a life and starts again at the stage it came in, with the light you had
there. The card says what to do next and when to let it shine, and its arrow alone is
enough to learn the world by; until you first steer nobody sees you. The map shows the
lamps, the shades and the pieces, and the run's finale counts each one burnt.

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

- the Crescent (Haven) pulls the last train and opens to your guns when it
  runs into its own wagons; on a Scroll lane it fights as in the campaign,
  circling you with its fans and strafing runs;
- the Thorn Beetle (Verdant) is a hive that flies, and opens to your guns when
  its own swarm burns beside it; on a Scroll lane its own nests shield it;
- the Sawtooth (Dustfall) sticks in the sand after a charge, and there its worm
  can bite it; on a Scroll lane it stuns itself on a rock it charges into;
- the Storm Wheel (Ion Reach) opens to your guns when a loop of lightning
  closes round it; on a Scroll lane it is hurt through the gaps of its turning
  shell;
- the Iron Stair (Obsidian) loses a step to each blow of your ball, and ends in all
  the iron of its own army; on a Scroll lane it is hurt at one weak point at a time;
- the Frost Crystal (Cryosphere) breaks under the icicles meant for you, arm by arm
  and then its heart, and stops time for all but you at its end; on a Scroll lane it
  is hurt while it glows;
- the Furnace (Nova Forge) holds the last gate, and a flash of the star opens
  its core; on a Scroll lane its ring of fire closes in as it heats;
- the Eclipse Eye (Eclipse) burns with its own shades, puts your light out where it
  looks, and takes the sun from you at half its hull, until you are the sun yourself; on
  a Scroll lane its dome opens only while you are at the black hole's edge with it.

### The worlds' tricks

Three worlds change the fight, in the campaign and on a Scroll lane:

- **Eclipse**, the gravity world: its black hole bends every shot, on its lane
  twice as far as in the campaign, and swallows the raiders you lead into it; on its
  lane it also slings a ship that passes close. In the arcade's Free kind there is
  none, and what counts is light (above).
- **Ion Reach**, the lightning world: an arc pylon strikes a ship that comes
  inside its ring once a gold ring has closed on it (1.1 s to get clear; 18
  damage, the shield first), and violet charge fields, most of them beside a
  pylon, fill the pulse while you stay in them. In the arcade's Free kind its
  pylons are yours instead, to tie your wire to (above).
- **Obsidian**, the magnetic world: its dark spires draw ships in within
  280 m and bend the shots that pass into themselves, yours and the raiders'
  alike, so a spire covers whoever keeps it between them and the guns; a
  spire is solid and nothing breaks it. In the arcade's Free kind there are none,
  and the magnet is yours: the tether your ball hangs on (above).

Each arcade world has a shape of its own: its size and proportions (in Free Nova Forge
is a corridor of 21.6 × 3.6 km, the other seven are boards of 4.8 × 3.2 km or a little
less), its station in the middle, at an end or on a rim, and its rock fields strewn, in
a ring, a belt, columns or outcrops, or none.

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
one and retries its world as you began it, the depot
opening first so you can try another kit; the last ends the run, its score
against your best. A save keeps the score, salvage, gear and lives, and
loading it starts its world again. In Free both begin at the stage you were in
(in Nova Forge at the last door passed), on a Scroll lane at its start. A flagship that got away stays dim in the cleared screens'
row to the run's end.

### Streak, rival and rank

Three reasons for one more go, in both kinds (`src/js/arcade_streak.js`,
`src/js/arcade_rank.js`; the numbers in
[balance.md](balance.md#the-arcades-streak-rival-and-rank)):

- **a streak**: the combo keeps climbing past ×8, one more every 10 kills in
  a row, with no ceiling; a hit, or 4 s with no kill, breaks it, and its
  time stands still while something of the world's own is on its way (a train to
  loose wagons, a fire, a meal, a loop); a mark every 25 kills with a bonus;
  the HUD's Combo box counts it, a bar under it the time left;
- **grazes**: a raider's shot that just misses you scores and keeps the
  streak's time;
- **your best run as a rival**: the HUD's Best box says how far ahead of
  your best run of the kind you are at the same point of the run (each stage
  in Free, each tenth of the lane on Scroll), and a banner says when you
  pass its score;
- **a rank** for each world on its cleared screen, S to C, by three marks:
  a streak of 30, a quarter of the hull lost at most, and on a lane a tenth
  of the raiders let through at most, in Free the flagship down in 30 s (in
  Nova Forge twelve crews saved instead, in the other worlds the most at once: a
  whole crowd in one loop, 15 on NORMAL as the run's first world, twelve wagons in
  one crash, 110 thornlings in one fire and so on, more with each step);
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
  world over once it is down: each world's flagship duel (Haven's has none),
  the flagship coming into view from ahead, the lane's raiders staying, its
  escorts guarding it;
- each world's trick along its lane: cliffs, pylons, spires, storms,
  Eclipse's black hole at its end;
- an event with the lane's second half (a freighter, a fleeing ace, a jammer or
  lines of vents), in every world but the run's last;
- three headlines along the lane, at 30%, 55% and 80% of its length (in the run's
  last world only the first): a **lieutenant**, an ace of the newest raider kind whose
  fall pays salvage; a **swarm** of drones that ring you and dart in, which a pulse
  breaks; two **hunters**, elite interceptors that burst at you. And a prize ace a
  quarter of the way along (but in the run's last world); the last stand and its
  repair kits as in Free;
- Eclipse's hole with 300 m of pull, so its flagship's duel at the hole's edge fits
  the view.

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
