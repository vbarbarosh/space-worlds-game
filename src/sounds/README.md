# The recordings the new sound set plays

A folder for each soundtrack (`cannons`, `energy`, `thunder`: the guns, the hits, the blasts, salvage coming aboard;
one folder plays at a time) and `common` for what all three share. A file is one take of one sound: `shot_3.mp3` is the
third take of `shot`, `wreck_haven_2.mp3` the second of what Haven makes of a wreck; how each sound plays, and how many
takes it has, is in its file of `src/js/sfx_new/`. `engine_1` and `thrust_1` are the engine's two loops: a period of
4 s, 5 s long, so any 4 s of it join their own start.

`bin/build` packs them into the page (the `<!-- sounds sounds as sound_files -->` line of `src/index.html`), and
`src/js/sound_tracks.js` plays them. `bin/play-check sound-sets` fails on a take with no file and on a file no take
names.

Every take is brought to one loudness when it is made, -16 LUFS over its loudest 150 ms, so a file's own level says
nothing: the level each plays at is `level` in its file of `src/js/sfx_new/`. Stereo, 32 kHz (`thunder` and `common` 24
kHz: nothing in them reaches higher), 64, 48 and 40 kbit/s. What has a pitch is in D and in open fifths, for the game
to play it in the world's own key (`tuned`).

## Where they come from

Each file is made of several recordings laid over each other, cut, slowed and filtered, with a little synthesis under
them (a blast's lowest octave, a beam's hum). All the recordings are from [Freesound](https://freesound.org), under
[CC0](https://creativecommons.org/publicdomain/zero/1.0/), taken from the FSD50K collection (E. Fonseca, X. Favory,
J. Pons, F. Font and X. Serra; CC BY 4.0 as a collection), which names each clip's author and licence. A recording's
page is `https://freesound.org/s/<number>/`.

| Freesound | By | Its title | In |
|---|---|---|---|
| 38245 | nednednerb | thunder2.wav | cannons, thunder, common |
| 67464 | qubodup | explosion_7.flac | cannons |
| 67470 | qubodup | m67_fragmentation_grenade_explosion_2.flac | cannons, energy, thunder |
| 67473 | qubodup | m67_fragmentation_grenade_explosion_3_no_echo.flac | cannons, energy, thunder |
| 67474 | qubodup | m67_fragmentation_grenade_explosion_4.flac | cannons, energy |
| 67580 | qubodup | m242_chain_gun_slow_burst_2.flac | cannons, energy, thunder |
| 67581 | qubodup | m242_chain_gun_slow_burst_3.flac | cannons, energy, thunder |
| 73257 | jakobhandersen | Ship groans in harbour.wav | common |
| 94185 | Nbs Dark | Explosion.wav | all four |
| 97605 | cognito perceptu | gravel drive.wav | common |
| 148972 | Adam_N | Squelch_4.wav | common |
| 153362 | Lau7 | 020_emergency_gate_closing.wav | common |
| 155460 | hiddenpersuader | low gong bash | common |
| 162260 | qubodup | Railgun - Extremely LOUD Cannon | cannons, energy, thunder |
| 162408 | qubodup | F-35C Liftoff and Fly-by | all four |
| 162455 | Kastenfrosch | Cannonball.mp3 | cannons |
| 164747 | rucisko | stonecrushing | common |
| 171996 | drewkelly | big smash with glass break.wav | energy |
| 173557 | gevaroy | 004.wav | energy |
| 173560 | gevaroy | 001.wav | cannons, energy, thunder |
| 173595 | gevaroy | 023.wav | cannons, energy, thunder |
| 178632 | obhas | Thunder.at.Azaruja.1st.Aug2003.wav | thunder, common |
| 182429 | qubodup | Explosion | cannons, energy, thunder |
| 182431 | qubodup | Explosive 1 v2 [DOD 130303].flac | all four |
| 184418 | qubodup | Shotgun Shots.flac | cannons, energy, thunder |
| 209772 | Johnnyfarmer | Metal Boom | common |
| 211436 | klangfabrik | Explosion002.wav | energy |
| 214456 | Quaker540 | HQ Flamethrower - Burning | all four |
| 215447 | laribum | ps_fast_flighby_01.wav | all four |
| 237974 | Zovex | Large Rocket Engine | common |
| 244238 | chewiesmissus | Glass Smash.wav | cannons, energy, thunder |
| 244394 | Werra | Bang/Explosion Metallic | cannons, energy, thunder |
| 249931 | hintringer | pressing a light toggle switch | common |
| 251759 | misosound | BOOMING PUNCHY EXPLOSION - close, big SCHOEPS MK41.wav | cannons |
| 265303 | klangfabrik | Explosion006.wav | energy |
| 267341 | coolguy244e | Bullet hit | all four |
| 267573 | cognito perceptu | sharp smashing ice.wav | all four |
| 267893 | coolguy244e | Bullet Hit Metal | all four |
| 268554 | cydon | Explosion_004.mp3 | energy, thunder |
| 268556 | cydon | Explosion_002.mp3 | cannons, thunder, common |
| 276291 | Sandermotions | F16 takeoff 2.WAV | all four |
| 276968 | hoffy1138 | My First Recorded Explosion.wav | cannons |
| 321143 | rodincoil | Concrete and Glass breaking in dumpster | all four |
| 328816 | SAMAMM101 | blood and guts 2.wav | common |
| 329744 | humanoide7000 | Ice break | common |
| 330816 | Sandermotions | Hercules C130.WAV | common |
| 332668 | Reitanna | big thud2.wav | all four |
| 336005 | Rudmer_Rotteveel | Sharp Explosion 2 (of 5) | cannons, thunder |
| 336627 | Anthousai | shell crunch - wide 10.wav | common |
| 340566 | mickyman5000 | Metallic_Smash.wav | common |
| 341609 | PureAudioNinja | Electricity 1 | all four |
| 341612 | PureAudioNinja | Electricity 4 | all four |
| 343452 | greenvwbeetle | Boom 2 | thunder |
| 344142 | Brokenphono | Gunshot_002.wav | cannons, energy, thunder |
| 344151 | Brokenphono | Thump_004.wav | cannons, energy, thunder |
| 347854 | cognito perceptu | thunder crack 2.wav | cannons, thunder, common |
| 348076 | Stumber | Thunder.wav | cannons, energy, thunder |
| 348940 | Agaxly | Crackle #3.wav | common |
| 348941 | Agaxly | Crackle #2.wav | common |
| 349786 | kingsrow | BottleRocket03.wav | cannons, energy, thunder |
| 349789 | kingsrow | BottleRocket08.wav | cannons, energy, thunder |
| 349794 | kingsrow | BottleRocket09.wav | cannons, energy, thunder |
| 349814 | kingsrow | BottleRocket11.wav | cannons, energy, thunder |
| 354098 | Bini_trns | rip of a rotten bough slowly, close up, cracking, H6.wav | common |
| 354104 | Bini_trns | splitting an old tree trunk, close up, one single crack, H6.wav | all four |
| 361030 | gprosser | splat2.ogg | common |
| 361772 | kingsrow | 2016-10-06 Thunder Crack.wav | cannons, thunder, common |
| 365844 | niittymaa | Eat_Slime_01.wav | common |
| 367622 | FxKid2 | Explosion with Debris.wav | all four |
| 371123 | SamsterBirdies | Blast1 | energy, common |
| 371564 | morganpurkis | Crunch.wav | common |
| 380349 | fennelliott | Machine Gun.wav | all four |
| 380444 | FullMetalJedi | Explosion (Ambient) 1.wav | thunder |
| 382943 | FullMetalJedi | Explosion (Ambient) 3.wav | thunder |
| 386123 | ldezem | Anvil - Lokomo A 100 kg - Forging extremely hot steel 1 times short | energy |
| 386145 | ldezem | Forge - Adding coal shortest | common |
| 386207 | ldezem | Ratchet - Stahlwille - Tighten 1 short | common |
| 386213 | ldezem | Steel - Chain drop | common |
| 386218 | ldezem | Steel - Combination drop short | common |
| 394959 | parabolix | thunder boomer_raw.wav | cannons, energy, thunder |
| 396240 | weaveofkev | Welding_Electric Sparks.wav | common |
| 396325 | SuperPhat | SemiAutoRifle1 | all four |
| 396326 | SuperPhat | SemiAutoRifle2 | all four |
| 396327 | SuperPhat | SemiAutoRifle3 | cannons, energy, thunder |
| 400866 | eardeer | metallic thumps.wav | all four |
| 401628 | studiomandragore | Explosion (Pas).wav | cannons, energy, thunder |
| 401630 | studiomandragore | Booms.wav | all four |
| 402194 | s-cheremisinov | Simple Swoosh_22.wav | common |
| 406197 | kyles | door metal big heavy close kinda slam thud echo offmic.wav | common |
| 409742 | las98 | 23. Fuego.wav | common |
| 410404 | AlexanderChe | Fire.000924_0418.wav | common |
| 411481 | s-light | singing bowl - single strike 4 | common |
| 411482 | s-light | singing bowl - single strike 3 | common |
| 413212 | 317wurst | Knall1_lang.wav | cannons, energy, thunder |
| 413219 | ihitokage | Energy impact 1 | energy |
| 413220 | ihitokage | Energy explosion 1 | energy |
| 414848 | Link-Boy | metal bang.mp3 | all four |
| 417688 | SuperPhat | LightMachineGun1.wav | all four |
| 422633 | Aurelon | Break something (ice/glass/...) | common |
| 425704 | moogy73 | Woosh_Low_Short_01.wav | common |
| 431825 | moosegravy | Medium distance shotgun 1.wav | cannons, thunder |
| 431831 | moosegravy | Sauer 404 close shot 3.wav | cannons, thunder |
| 433591 | jacklmurr27 | Car Trunk | all four |

The orchestra (tubas, trombones, horns, cellos, timpani, gongs, cymbals, harp and marimba: the brass of a wave, a win,
a warning, and the notes of a pickup) is the Versilian Studios Chamber Orchestra 2: Community Edition, uploaded by
Samulis, CC0 as well, 83 recordings of it:

372860, 373187, 373189, 373191, 373193, 373195, 373199, 373218, 373220, 373222, 373235, 373237, 373238, 373240,
373244, 373261, 373269, 373565, 373567, 373572, 373579, 373910, 373914, 373924, 373928, 373949, 373952, 373957,
373958, 373963, 373964, 373969, 373972, 373973, 373976, 373984, 373993, 373994, 374002, 374003, 374010, 374018,
374022, 374029, 374037, 374042, 374043, 374044, 374196, 374212, 374231, 374239, 374250, 374252, 374256, 374261,
374263, 374265, 374269, 374270, 374959, 374962, 374963, 374972, 374975, 374977, 374980, 374986, 374993, 374994,
374996, 375002, 375023, 375026, 375027, 375063, 375068, 375496, 375497, 375532, 375553, 375555, 375557.
