# The recordings the game plays

A file is one take of one sound: `kill_3.mp3` is the third take of `kill`, `wreck_haven_2.mp3` the second of what
Haven makes of a wreck, `shot_bolt_1.mp3` the first of your shot in the way called Bolt (`src/js/sound_ways.js`); how
each sound plays, and how many takes it has, is in its file of `src/js/sfx/`.
`engine_1` and `thrust_1`, the engine's, `star_fire_1`, the roar of Nova Forge's bursting star, `wire_live_1`, the hum
of Ion Reach's live wire, `train_run_1`, Haven's great train on its rails, `swarm_hum_1` and `swarm_fire_1`, the
wings of Verdant's swarms and the fire that runs through them, `worm_slide_1`, `worm_saw_1` and `worm_tracks_1`,
Dustfall's worm in the sand, the saw and the tracks it hunts, `ball_swing_1`, `ball_tether_1`, `ball_engines_1` and
`ball_iron_1`, Obsidian's ball, its tether, its riders and all its iron, `frost_still_1`, `frost_cold_1`,
`frost_hand_1` and `frost_last_1`, Cryosphere as time stands, its cold, the hand of its clock and its last moment, and
`sun_hum_1`, `sun_ray_1`, `sun_gaze_1`, `sun_whispers_1` and `sun_fire_1`, Eclipse's search lamps, the ray out of its
great glass, the Eye's gaze, all that lurk in its dark and the sun that you are, are loops: a period of 4 s, 5 s long,
so any 4 s of it join their own start. `star_rise_1`, the seconds before a flash of
that star, is played by `src/js/arcade_escape_sound.js` on the flash's own clock.

`bin/build` packs them into the page (the `<!-- sounds sounds as sound_files -->` line of `src/index.html`), and
`src/js/sound_track.js` plays them. `bin/play-check recordings` fails on a take with no file and on a file no take
names.

Every take is brought to one loudness when it is made, -16 LUFS over its loudest 150 ms, so a file's own level says
nothing: the level each plays at is `level` in its file of `src/js/sfx/`. Stereo: 44.1 kHz at 112 kbit/s for your shot
and its hit, whose line begins at the top of hearing; 32 kHz at 64 kbit/s for the rest a fight is made of (the other
guns, the blasts, salvage coming aboard); 24 kHz at 40 kbit/s for everything else, as nothing in it reaches higher. What
has a pitch is in D and in open fifths, for the game to play it in the world's own key (`tuned`).

## Where they come from

Each file is made of several recordings laid over each other, cut, slowed and filtered, with a little synthesis under
them (a blast's lowest octave, a beam's hum); the shots called Bolt and every hit of a shot are synthesis alone. All the
recordings of the first table are from [Freesound](https://freesound.org), under
[CC0](https://creativecommons.org/publicdomain/zero/1.0/), taken from the FSD50K collection (E. Fonseca, X. Favory,
J. Pons, F. Font and X. Serra; CC BY 4.0 as a collection), which names each clip's author and licence. A recording's
page is `https://freesound.org/s/<number>/`.

| Freesound | By | Its title |
|---|---|---|
| 2689 | Pingel | th_loud.wav |
| 20208 | ubecareful | growl1.wav |
| 24825 | spt3125 | timp64_D#_p5.flac |
| 33943 | scarbelly25 | flamewind.wav |
| 38245 | nednednerb | thunder2.wav |
| 45198 | stomachache | brokenfridge.WAV |
| 53759 | pepingrillin | rujido 3.wav |
| 53760 | pepingrillin | rujido dos.wav |
| 59245 | Zozzy | z-moo01.wav |
| 60010 | qubodup | Multi-Swing Bamboo Staff Weapon Attack |
| 67464 | qubodup | explosion_7.flac |
| 67470 | qubodup | m67_fragmentation_grenade_explosion_2.flac |
| 67473 | qubodup | m67_fragmentation_grenade_explosion_3_no_echo.flac |
| 67474 | qubodup | m67_fragmentation_grenade_explosion_4.flac |
| 67580 | qubodup | m242_chain_gun_slow_burst_2.flac |
| 67581 | qubodup | m242_chain_gun_slow_burst_3.flac |
| 69571 | Bidone | Lions two.mp3 |
| 70885 | spukkin | mallet.wav |
| 73257 | jakobhandersen | Ship groans in harbour.wav |
| 78966 | RoofDog | Bike Flag.wav |
| 80501 | ggctuk | exp_obj_large05.wav |
| 82801 | payattention | snapping ruler vibration.aif |
| 84614 | Langerium | Clock.wav |
| 87168 | RytmenPinnen | fire.wav |
| 87376 | Heigh-hoo | freight09dec.wav |
| 91558 | polymorpheva | rocky_mtns_train_horn.wav |
| 94185 | Nbs Dark | Explosion.wav |
| 94891 | Faceonmars | beehive1.mp3 |
| 97605 | cognito perceptu | gravel drive.wav |
| 104017 | RutgerMuller | Big Fan at Hilversum Trainstation.aif |
| 106135 | j1987 | woodstairwalking.wav |
| 113747 | Klerrp | kl_ex1bb.wav |
| 113749 | Klerrp | kl_ex1dd.wav |
| 114618 | jennycollen | sawtime.aif |
| 115916 | issalcake | Glass Hits floor, breaks, shatters.wav |
| 118198 | MegaPenguin13 | Bottle Smash.aif |
| 119902 | ftpalad | Camera Flash Charging.aif |
| 125320 | adeluc4 | Clock Wind.wav |
| 126043 | mhtaylor67 | Hand Brake |
| 127845 | Cyberkineticfilms | Tank fire Mixed.wav |
| 130411 | mmiron | ghe_4.wav |
| 130416 | mmiron | tun.wav |
| 131385 | musicmasta1 | CarStartSkidCrash.wav |
| 132929 | CkSned | Explosion and Rubble/Debris |
| 133123 | samuelburt | growl.swoop.11.aif |
| 134025 | danielrutterfilms | Necksnap_build.wav |
| 135445 | jwb4 | ice2.wav |
| 135446 | jwb4 | ice1.wav |
| 137231 | xenognosis | Apple crunch.wav |
| 140036 | Oscar de Ávila | Depressurization of the brakes of a train.mp3 |
| 143250 | Zabuhailo | rat gnawing a rusk.wav |
| 144321 | fumiya112 | crash.mp3 |
| 144873 | firefighterlintz | ZOOM0148~(3).WAV |
| 144890 | Adam_N | Crack_of_branch.wav |
| 146209 | Ferdinger | train_door_5.wav |
| 146328 | Kamyarbb | Birds flap.mp3 |
| 146960 | Zabuhailo | catHisses.wav |
| 146961 | Zabuhailo | catHisses3.wav |
| 148972 | Adam_N | Squelch_4.wav |
| 149897 | animationIsaac | whip.mp3 |
| 153362 | Lau7 | 020_emergency_gate_closing.wav |
| 154637 | crcavol | Velociraptor_Growls.aif |
| 155460 | hiddenpersuader | low gong bash |
| 156578 | SpliceSound | Picture frame dropped on wood floor, shatters.wav |
| 160485 | jonesen | light_match.wav |
| 162260 | qubodup | Railgun - Extremely LOUD Cannon |
| 162262 | qubodup | Firing 25mm from LAVS during training |
| 162408 | qubodup | F-35C Liftoff and Fly-by |
| 162455 | Kastenfrosch | Cannonball.mp3 |
| 164328 | martinimeniscus | Bottle Smashes Hammer Hits Finale FF226.aif |
| 164472 | Adam_N | Crack of branch 3.wav |
| 164747 | rucisko | stonecrushing |
| 165910 | Deganoth | Explosion 2.wav |
| 165911 | Deganoth | Explosion 1.wav |
| 169811 | missozzy | Female scream 02 |
| 171510 | esperar | Rollercoaster ratchet.wav |
| 171996 | drewkelly | big smash with glass break.wav |
| 172407 | EagleStealthTeam | Creaking Metal - With Metallic Reverb |
| 172626 | FrogPrince79 | RippingCloth8.wav |
| 172627 | FrogPrince79 | RippingCloth7.wav |
| 173557 | gevaroy | 004.wav |
| 173560 | gevaroy | 001.wav |
| 173580 | gevaroy | 008.wav |
| 173581 | gevaroy | 007.wav |
| 173591 | gevaroy | 019.wav |
| 173592 | gevaroy | 020.wav |
| 173595 | gevaroy | 023.wav |
| 173600 | gevaroy | 024.wav |
| 173602 | gevaroy | 022.wav |
| 173604 | gevaroy | 012.wav |
| 173605 | gevaroy | 011.wav |
| 173606 | gevaroy | 010.wav |
| 173607 | gevaroy | 009.wav |
| 173608 | gevaroy | 015.wav |
| 173619 | gevaroy | 027-01.wav |
| 177214 | ecfike | Ice Crack 8.wav |
| 177888 | patrick_gillis | torch.wav |
| 178079 | sgarrison2127 | knife cling |
| 178632 | obhas | Thunder.at.Azaruja.1st.Aug2003.wav |
| 181567 | kingsrow | MatchStrike01.wav |
| 181571 | kingsrow | MatchStrike03.wav |
| 181577 | kingsrow | Whoosh.wav |
| 181578 | kingsrow | Whoosh02.wav |
| 181582 | kingsrow | MatchStrike05.wav |
| 181770 | keweldog | tearing paper3.wav |
| 182119 | shastrocks | Flames 2 |
| 182121 | shastrocks | Flames 3 |
| 182429 | qubodup | Explosion |
| 182431 | qubodup | Explosive 1 v2 [DOD 130303].flac |
| 183450 | corkscr3w | Wood Crack 5 |
| 184418 | qubodup | Shotgun Shots.flac |
| 185825 | LloydEvans09 | Stones in a Gong |
| 186965 | ReadeOnly | explosion1.wav |
| 189223 | Starvolt | Fence Rattle 2 Rear.wav |
| 189224 | Starvolt | Fence Rattle 2 Front.wav |
| 193812 | geoneo0 | Four_Voices_Whispering_6.wav |
| 193814 | geoneo0 | Four_Voices_Whispering_5_wEcho.wav |
| 193815 | geoneo0 | Four_Voices_Whispering_4_wEcho.wav |
| 194682 | kingsrow | BreakingVase04.wav |
| 194683 | kingsrow | BreakingVase03.wav |
| 194685 | kingsrow | BreakingVase01.wav |
| 198402 | ani_music | ANI - Pint Glass - Hard |
| 198403 | ani_music | ANI - Wine glass - Rubbing 1a |
| 200338 | jsbarrett | Train crossing |
| 200978 | NHumphrey | Freezer hum.wav |
| 204347 | junkfood2121 | Window Whoosh |
| 208696 | peridactyloptrix | Glass smash under boot (+ footsteps) |
| 209772 | Johnnyfarmer | Metal Boom |
| 211436 | klangfabrik | Explosion002.wav |
| 213887 | tamogapo | Fire.MP3 |
| 214232 | kd_jack | Cell door 4.aiff |
| 214456 | Quaker540 | HQ Flamethrower - Burning |
| 215447 | laribum | ps_fast_flighby_01.wav |
| 218418 | kokopetiyot | 16-140210_1935.wav |
| 219046 | JarredGibb | Church Clock Strikes 10.wav |
| 231245 | AugustSandberg | FN SCAR-H 7.62x51mm NATO Rifle |
| 231270 | melc91 | (suddenly) flying pigeons in Istanbul.mp3 |
| 233178 | JarredGibb | Pig - Multiple Squeals 1 (2 pigs) - 96kHz.wav |
| 233607 | Agaxly | Breaking Glass #1.wav |
| 237974 | Zovex | Large Rocket Engine |
| 242013 | Samulis | Thunder Powerful (mono) |
| 243400 | freakinbehemoth | woosh.wav |
| 243468 | Mark_Ian | Whoop.wav |
| 244238 | chewiesmissus | Glass Smash.wav |
| 244394 | Werra | Bang/Explosion Metallic |
| 244592 | Cornwallis89 | Concrete Walking |
| 245204 | Mafon2 | Machette drawn from a sheath |
| 245372 | Quaker540 | HQ Explosion |
| 245581 | waddlesplash | explosion and a grinding crash |
| 248321 | mannhawks | concrete_block2.wav |
| 249159 | MHockett | RatchetStrap_Tightening.wav |
| 249298 | klangfabrik | rpg launcher  three shots.wav |
| 249931 | hintringer | pressing a light toggle switch |
| 251759 | misosound | BOOMING PUNCHY EXPLOSION - close, big SCHOEPS MK41.wav |
| 253953 | Yoyodaman234 | Thunder 1 |
| 254866 | blukotek | swish twig.wav |
| 256308 | Kodack | Lighter |
| 256960 | Quaker540 | Supernatural Explosion |
| 257875 | eCo77 | mp40 1 shot.wav |
| 259553 | nicktermer | small metal object fall |
| 262278 | Ubehag | Warning Siren / War Siren  - Trondheim Norway.mp3 |
| 262510 | OBXJohn | Gym Lights Powering Up |
| 263116 | lauramellis | Bus Pop |
| 263619 | zaneclampett | metal on concrete |
| 263905 | JarredGibb | Ice 1 |
| 265303 | klangfabrik | Explosion006.wav |
| 267341 | coolguy244e | Bullet hit |
| 267573 | cognito perceptu | sharp smashing ice.wav |
| 267889 | wjl | Breaking-Glass.wav |
| 267893 | coolguy244e | Bullet Hit Metal |
| 268556 | cydon | Explosion_002.mp3 |
| 270383 | stratcat322 | lion_growls.wav |
| 271633 | carmsie | Do you want to know a secret.wav |
| 274121 | bone666138 | Choir of Voices - Single Chord |
| 274962 | rsn267 | 350cc  bike firing.mp3 |
| 276291 | Sandermotions | F16 takeoff 2.WAV |
| 276939 | gladkiy | breaking_glass_mirror_Audio_Technica_MB2K.wav |
| 276968 | hoffy1138 | My First Recorded Explosion.wav |
| 277741 | stib | paper rips.WAV |
| 280205 | memuse | flapping cloth.wav |
| 288936 | toefur | match-strike-2.aif |
| 315852 | benjaminharveydesign | cluster chord reverb.aiff |
| 315928 | benjaminharveydesign | large crash with cat.aiff |
| 316915 | Rudmer_Rotteveel | Cats Fighting Amplified |
| 319230 | worthahep88 | Stick Snap 2.wav |
| 319253 | adharca | Low chant.wav |
| 319531 | Vehicle | metal-knife-scrape-01.wav |
| 320345 | syrvive | Dino Hiss Dragon Roar |
| 320675 | inbeeld | eating a croissant 01.wav |
| 321139 | jsbarrett | Breaking glass |
| 321143 | rodincoil | Concrete and Glass breaking in dumpster |
| 322862 | zehmx | Cabinet door |
| 324332 | noahspidey2 | water gurgle.wav |
| 326743 | cylon8472 | Beast Roar from raw to finish.wav |
| 328816 | SAMAMM101 | blood and guts 2.wav |
| 329744 | humanoide7000 | Ice break |
| 330816 | Sandermotions | Hercules C130.WAV |
| 330963 | Adam_N | Bird Flap B 04.wav |
| 330964 | Adam_N | Bird Flap B 03.wav |
| 330967 | Adam_N | Bird Flap B 05.wav |
| 332668 | Reitanna | big thud2.wav |
| 332724 | sethlind | Howler Monkeys - short clip.wav |
| 334683 | Yoyodaman234 | Metal Shed Door Close 1 |
| 336005 | Rudmer_Rotteveel | Sharp Explosion 2 (of 5) |
| 336008 | Rudmer_Rotteveel | Whistle and Explosion Single_Firework |
| 336011 | Rudmer_Rotteveel | Sharp Explosion 4 (of 5) |
| 336425 | 221Beimesche | Glass Shattering and Falling |
| 336541 | chrillz3r | Taking a sip 2 |
| 336627 | Anthousai | shell crunch - wide 10.wav |
| 337097 | ivolipa | Construction_Site_Cat_2.WAV |
| 339625 | carmsie | Just a dream.wav |
| 340466 | rollingmill | TRAIN_004.wav |
| 340493 | mickyman5000 | Steel_On_Steel_Impacts_Many.wav |
| 340494 | mickyman5000 | Steel_Sheet_Hitting.wav |
| 340510 | mickyman5000 | Steel_Disk_Scraping_Concrete_Fast_2.wav |
| 340534 | mickyman5000 | Metallic_Chain_Dropping_Onto_Wood.wav |
| 340566 | mickyman5000 | Metallic_Smash.wav |
| 340583 | mickyman5000 | Steel_Disk_Bang_Multiple.wav |
| 340606 | mickyman5000 | Steel_Disk_Scrape_3.wav |
| 341198 | Yoyodaman234 | train door open 1a |
| 341609 | PureAudioNinja | Electricity 1 |
| 341612 | PureAudioNinja | Electricity 4 |
| 341866 | edsward | ChurchBellKonstanz.wav |
| 344142 | Brokenphono | Gunshot_002.wav |
| 344151 | Brokenphono | Thump_004.wav |
| 345312 | EpicWizard | Cottage Door Handles - Assorted Opening, Rattling and Closing |
| 345731 | noahpardo | Deep Roar Burp.wav |
| 347550 | Masgame | Swoosh sound 2 |
| 347854 | cognito perceptu | thunder crack 2.wav |
| 347900 | tarane468 | Celtic Harp -F# 4.wav |
| 348076 | Stumber | Thunder.wav |
| 348940 | Agaxly | Crackle #3.wav |
| 348941 | Agaxly | Crackle #2.wav |
| 349786 | kingsrow | BottleRocket03.wav |
| 349789 | kingsrow | BottleRocket08.wav |
| 349794 | kingsrow | BottleRocket09.wav |
| 349804 | kingsrow | Fireworks06.wav |
| 349810 | kingsrow | Fireworks29.wav |
| 349814 | kingsrow | BottleRocket11.wav |
| 349905 | benjaminharveydesign | Slow Motion Glass Shatter |
| 353233 | Sojan | Ship Bell Single Ring |
| 354098 | Bini_trns | rip of a rotten bough slowly, close up, cracking, H6.wav |
| 354103 | Bini_trns | few small branches snapping, close up, high frequency,H6.wav |
| 354104 | Bini_trns | splitting an old tree trunk, close up, one single crack, H6.wav |
| 361030 | gprosser | splat2.ogg |
| 361403 | richwise | Sportsbike Flyby |
| 361404 | richwise | Sportsbike Flyby |
| 361772 | kingsrow | 2016-10-06 Thunder Crack.wav |
| 363092 | FractalStudios | Fire Crackle and Flames 002 |
| 365844 | niittymaa | Eat_Slime_01.wav |
| 366086 | benjaminharveydesign | Huge Explosion Part 3 - Long Crash |
| 366088 | benjaminharveydesign | Huge Explosion Part 2 - Impact |
| 366090 | benjaminharveydesign | Tectonic Plates Collide |
| 367221 | elliottmoo | Heavy_wooden_door_close_mansion.wav |
| 367622 | FxKid2 | Explosion with Debris.wav |
| 369394 | Terry93D | Timpani C2 |
| 369782 | morganpurkis | Single Gunshot.wav |
| 370304 | morganpurkis | Single Gunshot 2.wav |
| 371123 | SamsterBirdies | Blast1 |
| 371290 | mlppeace | foghorn.mp3 |
| 371564 | morganpurkis | Crunch.wav |
| 372534 | Glitchedtones | Dog Shih Tzu Growling 02.wav |
| 373675 | Samulis | Organ - loud - D#2 (Rode_Man3Open_04.wav) |
| 373677 | Samulis | Organ - loud - A2 (Rode_Man3Open_10.wav) |
| 373679 | Samulis | Organ - loud - D#3 (Rode_Man3Open_16.wav) |
| 373680 | Samulis | Organ - loud - F3 (Rode_Man3Open_19.wav) |
| 373681 | Samulis | Organ - loud - A3 (Rode_Man3Open_22.wav) |
| 373682 | Samulis | Organ - loud - C4 (Rode_Man3Open_25.wav) |
| 373683 | Samulis | Organ - loud - D#4 (Rode_Man3Open_28.wav) |
| 373684 | Samulis | Organ - loud - F4 (Rode_Man3Open_31.wav) |
| 373685 | Samulis | Organ - loud - A4 (Rode_Man3Open_34.wav) |
| 373687 | Samulis | Organ - loud - D#5 (Rode_Man3Open_40.wav) |
| 373689 | Samulis | Organ - loud - A5 (Rode_Man3Open_46.wav) |
| 373696 | Samulis | Organ - loud - D#2 (Rode_Pedal_04.wav) |
| 373698 | Samulis | Organ - loud - A2 (Rode_Pedal_10.wav) |
| 373700 | Samulis | Organ - loud - D#3 (Rode_Pedal_16.wav) |
| 373702 | Samulis | Organ - loud - A3 (Rode_Pedal_22.wav) |
| 375552 | Samulis | Gong (gong_scrape_3.wav) |
| 376834 | 13GPanska_Bernard_David | 13GBernardD_benzin.wav |
| 376838 | 13GPanska_Bernard_David | 13GBernardD_papir.wav |
| 378285 | 13GPanska_Langerova_Lucie | destruction of bottle.wav |
| 378289 | 13GPanska_Langerova_Lucie | destruction of light bulb.wav |
| 379207 | 13F_Panska_Petruzelova_Anna | Walking in the snow |
| 380209 | lunchmoney | Mitre Saw - Sound Devices 702 - Senn K6.WAV |
| 380349 | fennelliott | Machine Gun.wav |
| 380685 | simgo | S-Bahn Train passing close 1 |
| 386145 | ldezem | Forge - Adding coal shortest |
| 386162 | ldezem | Gas furnace - Relaxed ignition |
| 386182 | ldezem | Hose - Coupler remove |
| 386185 | ldezem | Hose - Coupler remove repeat 4 |
| 386207 | ldezem | Ratchet - Stahlwille - Tighten 1 short |
| 386213 | ldezem | Steel - Chain drop |
| 386218 | ldezem | Steel - Combination drop short |
| 386379 | ldezem | Torch - Ignite flame on |
| 386404 | ldezem | Tool-case - Big Tool-case close |
| 387924 | Aegersum | Fire -massive no cracking.wav |
| 387957 | giddster | Metal sound 9 (knife unsheathed) |
| 388281 | deleted_user_6479820 | Single Swish |
| 388310 | jmdh | Delft chimes 1 |
| 388568 | totalcult | Train Air Brake 01.wav |
| 389771 | buzbe20 | swishes.wav |
| 390388 | deleted_user_6479820 | Soft Swishes |
| 390552 | jos1964 | aleteo 1.3.wav |
| 390556 | jos1964 | aleteo 3.2.wav |
| 390558 | jos1964 | aleteo 2.wav |
| 390559 | jos1964 | aleteo 4.2.wav |
| 390710 | megashroom | Circular Saw 04 170501_1492.wav |
| 391446 | saturdaysoundguy | Slotted Spoon whoosh.wav |
| 391882 | Ephisus | Running with leather bag filled with rocks |
| 391952 | ssierra1202 | swing |
| 392055 | Alexbuk | METAL SFX & FOLEY, Long light Screeching metal scrapes on stone.wav |
| 394099 | deleted_user_6479820 | Whip Crack Swish |
| 394226 | daalvinz | Haaaa Epiphany Choir |
| 394959 | parabolix | thunder boomer_raw.wav |
| 395736 | Splushionsindasky | Terror scream: grito de terror caro 2.wav |
| 395789 | nioczkus | Darkscape 1911 A1 |
| 395863 | jokallset | Hammering anvil bounce.wav |
| 395921 | locontrario23 | Very angry dog |
| 396240 | weaveofkev | Welding_Electric Sparks.wav |
| 396325 | SuperPhat | SemiAutoRifle1 |
| 396326 | SuperPhat | SemiAutoRifle2 |
| 396327 | SuperPhat | SemiAutoRifle3 |
| 396536 | SinewaveLab | Glass Bowed 04.wav |
| 399449 | celadon_noise | cemeterygate16.aif |
| 399453 | celadon_noise | cemeterygate3.aif |
| 400866 | eardeer | metallic thumps.wav |
| 401619 | Roxis_Boy | Bottle Smash |
| 401628 | studiomandragore | Explosion (Pas).wav |
| 401630 | studiomandragore | Booms.wav |
| 402194 | s-cheremisinov | Simple Swoosh_22.wav |
| 405407 | joseph.larralde | gas_steam.wav |
| 406197 | kyles | door metal big heavy close kinda slam thud echo offmic.wav |
| 407013 | erothebest | Wind_Arctic_Storm_Breeze-001.wav |
| 409742 | las98 | 23. Fuego.wav |
| 410343 | waxsocks | Roar.wav |
| 410404 | AlexanderChe | Fire.000924_0418.wav |
| 411481 | s-light | singing bowl - single strike 4 |
| 411482 | s-light | singing bowl - single strike 3 |
| 412558 | GrimGrum | Combust.wav |
| 413212 | 317wurst | Knall1_lang.wav |
| 414848 | Link-Boy | metal bang.mp3 |
| 415439 | luckylittleraven | Harp Run with Wind Chimes and Birds.wav |
| 415441 | luckylittleraven | Harp Down Run with Birds.wav |
| 417657 | dersinnsspace | Squeaking tram departing.wav |
| 417660 | dersinnsspace | Long-haul train passing by very fast.wav |
| 417688 | SuperPhat | LightMachineGun1.wav |
| 418274 | 29chaza | Fire_Wood_Crackle_Dry.WAV |
| 418853 | Wizage | clean wet gulps.wav |
| 418912 | ssalo | 22 Tehoste_lasinsoitto11.m4a |
| 420102 | 14F_Panska_Dittrichova_Diana | 04_hammering_into_the_anvil.wav |
| 421726 | FedeFrede | Bees swarming |
| 422623 | Aurelon | Crack and Crunch |
| 422633 | Aurelon | Break something (ice/glass/...) |
| 423356 | troycavas | Train Rythms_1.wav |
| 423357 | troycavas | Train Rythms_6.wav |
| 423358 | troycavas | Train Rythms_5.wav |
| 425268 | 77Pacer | Airplane/Tank Engine Sound |
| 425704 | moogy73 | Woosh_Low_Short_01.wav |
| 426586 | MootMcnoodles | Door close medium distance.wav |
| 427417 | s-light | Thunder big (wav) |
| 430977 | AudioPapkin | Big impact.wav |
| 431825 | moosegravy | Medium distance shotgun 1.wav |
| 431831 | moosegravy | Sauer 404 close shot 3.wav |
| 432686 | Vortichez | Boots gravel wind |
| 433591 | jacklmurr27 | Car Trunk |
| 433998 | Snake16547 | Retro Fridge |
| 434145 | mfearnley | Candle lighting.wav |
| 434344 | draftcraft | Buzzing old fridge |

The orchestra (tubas, trombones, horns, cellos, timpani, gongs, cymbals, harp and marimba: the brass of a wave, a win,
a warning, and the notes of a pickup) is the Versilian Studios Chamber Orchestra 2: Community Edition, uploaded by
Samulis, CC0 as well, 83 recordings of it:

372860, 373187, 373189, 373191, 373193, 373195, 373199, 373218, 373220, 373222, 373235, 373237, 373238, 373240,
373244, 373261, 373269, 373565, 373567, 373572, 373579, 373910, 373914, 373924, 373928, 373949, 373952, 373957,
373958, 373963, 373964, 373969, 373972, 373973, 373976, 373984, 373993, 373994, 374002, 374003, 374010, 374018,
374022, 374029, 374037, 374042, 374043, 374044, 374196, 374212, 374231, 374239, 374250, 374252, 374256, 374261,
374263, 374265, 374269, 374270, 374959, 374962, 374963, 374972, 374975, 374977, 374980, 374986, 374993, 374994,
374996, 375002, 375023, 375026, 375027, 375063, 375068, 375496, 375497, 375532, 375553, 375555, 375557.

The shots and the blasts take these besides. The ones from Freesound are under CC0 too; the ones from
[Pixabay](https://pixabay.com/sound-effects/) are under its Content License: free to use in a game, not to be handed on
as they are, so each is here only cut and laid over others.

| From | By | Its title | In |
|---|---|---|---|
| Freesound 819682 | hotpin7 | Blaster pew | the shots, Blaster |
| Freesound 466834 | MikeE63 | enhanced blaster.wav | the shots, Cannon |
| Freesound 730564 | tradeachest | Scifi_Gun_Blast | the shots, Cannon |
| Freesound 665092 | tgerginov | Explosion | the blasts, Deep |
| Freesound 568877 | FusionWolf3740 | Self Destruct/Alpha-11 Warhead Explosion | the blasts, Deep and Reactor |
| Pixabay 190268 | daviddumaisaudio | Sci-Fi Explosion 09 | the blasts, Film |
| Pixabay 40472 | freesound_community | Medium Explosion | the blasts, Film |
| Pixabay 592670 | rsf_studios | Big Explosion | the blasts, Film |
| Pixabay 168600 | voicebosch | Missile Explosion | the blasts, Film |
| Pixabay 457507 | lordsonny_two | Debris Break 2 | the blasts, Film |
| Pixabay 567193 | universfield | Cartoon Explosion | the blasts, Film |
