// What the sound maker (dev/sound_maker.js) starts from: 28 sounds of tones (note) and noises (air), each named after
// the game's sound it takes the place of when it is flown with. The game plays none of them: its own are recordings
// (src/js/sfx/).
const dev_sound_recipes = {
    // Your plasma shot: a click, a zap falling from its pitch, a low thump and a short hiss; each a little off the last, so
    // a stream of them does not ring as one beep
    shot: {
        limit: 0.065,
        play: function (note, air, t) {
            const r = 0.94 + Math.random()*0.12;
            air(0.022, 0.062, 4200);
            note(620*r, 0.1, 0.042, 150*r, 'sawtooth', 0, 2400);
            note(124*r, 0.09, 0.062, 52);
            air(0.11, 0.017, 1500, 0.015, 600);
        },
    },
    // A raider's plasma shot: your shot's darker, lower cousin, so you hear whose it is
    enemy_plasma: {
        limit: 0.08,
        play: function (note, air, t) {
            const r = 0.94 + Math.random()*0.12;
            air(0.02, 0.035, 2600);
            note(420*r, 0.12, 0.03, 110*r, 'sawtooth', 0, 1500);
            note(96*r, 0.09, 0.04, 48);
            air(0.1, 0.012, 1100, 0.01, 500);
        },
    },
    // A scatter blast: a crack, a burst of grit falling away and a heavy thump
    enemy_scatter: {
        limit: 0.1,
        play: function (note, air, t) {
            const r = 0.94 + Math.random()*0.12;
            air(0.03, 0.09, 3000);
            air(0.22, 0.1, 1800, 0, 500);
            note(150*r, 0.16, 0.06, 45, 'sawtooth', 0, 700);
            note(70*r, 0.18, 0.05, 38);
        },
    },
    enemy_missile: {
        limit: 0.18,
        play: function (note, air, t) {
            air(0.36, 0.11, 650);
            note(82, 0.32, 0.055, 145, 'triangle', 0, 600);
        },
    },
    // The player's missile leaving the launcher: a thump, then the motor's rising hiss
    missile: {
        limit: 0.12,
        play: function (note, air, t) {
            note(72, 0.16, 0.06, 40);
            air(0.12, 0.05, 700);
            air(0.4, 0.03, 2400, 0.1);
            note(160, 0.42, 0.016, 480, 'sawtooth', 0.1, 900);
        },
    },
    // An ion bolt: an electric snap, a buzzing fall and a crackle
    enemy_ion: {
        limit: 0.08,
        play: function (note, air, t) {
            const r = 0.94 + Math.random()*0.12;
            note(880*r, 0.12, 0.024, 220*r, 'square', 0, 3000);
            note(1320*r, 0.08, 0.011, 420*r, 'sawtooth', 0.012, 3800);
            air(0.09, 0.05, 5200, 0, 1800);
            note(110*r, 0.08, 0.035, 55);
        },
    },
    // A rail slug: a hard crack, a ringing metal tail, a deep thump and the air closing behind it
    enemy_railgun: {
        limit: 0.12,
        play: function (note, air, t) {
            const r = 0.96 + Math.random()*0.08;
            air(0.03, 0.15, 5000);
            note(2400*r, 0.06, 0.028, 300, 'sawtooth', 0, 4000);
            note(1760*r, 0.35, 0.011, 1700*r, 'sine', 0.01);
            note(80*r, 0.22, 0.065, 38);
            air(0.25, 0.03, 2600, 0.02, 700);
        },
    },
    // A beam: a sizzling burst, buzzing and bright, over a low hum
    enemy_beam: {
        limit: 0.1,
        play: function (note, air, t) {
            const r = 0.95 + Math.random()*0.1;
            note(340*r, 0.22, 0.028, 240*r, 'sawtooth', 0, 1800);
            note(680*r, 0.2, 0.011, 480*r, 'square', 0, 2600);
            air(0.2, 0.04, 4200, 0, 1600);
            note(85, 0.1, 0.035, 50);
        },
    },
    kill: {
        limit: 0.09,
        play: function (note, air, t) {
            air(0.42, 0.13, 480);
            note(72, 0.4, 0.115, 29);
            note(142, 0.18, 0.036, 44, 'triangle', 0.015, 700);
        },
    },
    hit: {
        limit: 0.18,
        play: function (note, air, t) {
            air(0.16, 0.12, 950);
            note(105, 0.22, 0.095, 38);
            note(210, 0.13, 0.025, 82, 'triangle', 0, 900);
        },
    },
    // A dash: a quick whoosh falling past, a kick of thrust and a short rising zip
    dash: {
        limit: 0.08,
        play: function (note, air, t) {
            air(0.38, 0.08, 3600, 0, 600);
            note(95, 0.14, 0.06, 45);
            note(260, 0.18, 0.018, 820, 'sawtooth', 0, 2000);
        },
    },
    // The turbo lit: a thump, a jet's roar opening up from low to bright, a whine rising under it, and a rumble; no buzz
    boost: {
        limit: 0.08,
        play: function (note, air, t) {
            note(56, 0.3, 0.08, 34);
            air(0.9, 0.16, 280, 0, 2400, 'lowpass');
            air(0.7, 0.05, 900, 0.05, 3800);
            note(320, 0.8, 0.014, 980, 'sine', 0.05);
            note(48, 0.8, 0.05, 60, 'sawtooth', 0, 240);
        },
    },
    pulse: {
        limit: 0.08,
        play: function (note, air, t) {
            air(0.95, 0.19, 450);
            note(155, 0.85, 0.17, 30);
            note(310, 0.65, 0.06, 62);
        },
    },
    portal: {
        limit: 0.6,
        play: function (note, air, t) {
            air(1.4, 0.1, 850);
            const semitones = [0, 7, 12];
            for (let i = 0, end = semitones.length; i < end; ++i) {
                const ratio = Math.pow(2, semitones[i]/12);
                note(146.83*ratio, 1.3, 0.035, 293.66*ratio, 'sine', i*0.12);
            }
            note(44, 1.2, 0.1, 75);
        },
    },
    mine: {
        limit: 0.12,
        play: function (note, air, t) {
            air(0.18, 0.08, 1800);
            note(480, 0.15, 0.027, 230, 'triangle', 0, 1500);
            note(135, 0.12, 0.039, 60);
        },
    },
    // A pickup: a bright rising pair with a sparkle over it, loud enough to hear in a fight
    pickup: {
        limit: 0.16,
        play: function (note, air, t) {
            note(659.25, 0.16, 0.06, null, 'triangle', 0, 4000);
            note(987.77, 0.24, 0.045, null, 'triangle', 0.06, 4000);
            note(1318.51, 0.3, 0.02, null, 'sine', 0.11);
        },
    },
    gravity: {
        limit: 1.2,
        play: function (note, air, t) {
            note(196, 0.26, 0.06, null, 'triangle', 0, 1800);
            note(146.83, 0.34, 0.056, null, 'triangle', 0.31, 1800);
        },
    },
    storm: {
        limit: 1.5,
        play: function (note, air, t) {
            air(0.7, 0.08, 1800);
            note(82, 0.45, 0.05, 36);
        },
    },
    flare: {
        limit: 1.5,
        play: function (note, air, t) {
            air(0.9, 0.09, 480);
            note(61, 0.7, 0.05, 32);
        },
    },
    upgrade: {
        limit: 0.25,
        play: function (note, air, t) {
            const semitones = [0, 7, 12];
            for (let i = 0, end = semitones.length; i < end; ++i) {
                const ratio = Math.pow(2, semitones[i]/12);
                note(261.63*ratio, 0.65, 0.035, null, 'sine', i*0.14);
            }
        },
    },
    win: {
        limit: 0.5,
        play: function (note, air, t) {
            const semitones = [0, 7, 12, 16];
            for (let i = 0, end = semitones.length; i < end; ++i) {
                const ratio = Math.pow(2, semitones[i]/12);
                note(261.63*ratio, 0.65, 0.035, null, 'sine', i*0.14);
            }
        },
    },
    // A count before a race's start: one short square beep a second
    countdown: {
        limit: 0.5,
        play: function (note, air, t) {
            note(587.33, 0.16, 0.05, null, 'square', 0, 1800);
        },
    },
    // A race's green light: the count's beep an octave up, held, with a rush of air
    go: {
        limit: 0.5,
        play: function (note, air, t) {
            note(1174.66, 0.5, 0.05, null, 'square', 0, 2400);
            note(587.33, 0.5, 0.03, null, 'sine');
            air(0.4, 0.05, 1600);
        },
    },
    // Through a race's ring: a quick rising pair, brighter than a pickup
    ring: {
        limit: 0.2,
        play: function (note, air, t) {
            note(783.99, 0.14, 0.07, null, 'triangle');
            note(1174.66, 0.22, 0.06, null, 'triangle', 0.06);
        },
    },
    // A small blast (a missile's, a mine's, a raider's death): a crack, a boom falling from bright to dull, a thump
    blast: {
        limit: 0.07,
        play: function (note, air, t) {
            const r = 0.9 + Math.random()*0.2;
            air(0.04, 0.085, 4500);
            air(0.5, 0.14, 2600*r, 0, 260, 'lowpass');
            note(80*r, 0.35, 0.085, 32);
            air(0.3, 0.025, 5200, 0.04, 2200);
        },
    },
    // A ship's blast (a tank, a carrier, a flagship's chain): a hard crack, a heavy boom rolling down, a low growl and
    // debris rattling after it
    blast_big: {
        limit: 0.12,
        play: function (note, air, t) {
            const r = 0.92 + Math.random()*0.16;
            air(0.05, 0.135, 4000);
            air(0.95, 0.24, 1900*r, 0, 160, 'lowpass');
            note(58*r, 0.7, 0.145, 26);
            note(112*r, 0.32, 0.06, 40, 'sawtooth', 0, 420);
            air(0.55, 0.045, 4200, 0.12, 1400);
            air(0.3, 0.03, 3000, 0.35, 900);
        },
    },
    // A flagship's last blast: a crack, a long roar sinking to a rumble, a sub-bass that shakes, and debris falling for
    // two seconds
    blast_huge: {
        limit: 0.8,
        play: function (note, air, t) {
            air(0.07, 0.2, 3600);
            air(2.4, 0.32, 1500, 0, 70, 'lowpass');
            note(44, 1.8, 0.22, 21);
            note(88, 1, 0.08, 30, 'sawtooth', 0, 320);
            air(2.8, 0.07, 240, 0.1, 60, 'lowpass');
            for (const delay of [0.2, 0.55, 0.95, 1.4]) {
                air(0.35, 0.035, 3800, delay, 1200);
            }
        },
    },
    // Your shot landing on a raider: a short metal knock and a tick, quiet, so a stream of hits ticks under the shots
    impact: {
        limit: 0.05,
        play: function (note, air, t) {
            const r = 0.9 + Math.random()*0.2;
            note(190*r, 0.07, 0.04, 90, 'square', 0, 1400);
            air(0.03, 0.05, 6000*r);
        },
    },
};
