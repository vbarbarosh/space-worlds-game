// The driving music: the arcade's, and any flagship fight's. Each world's theme (its chords, scale and tune, music.js)
// played fast on the world's own instruments (music_voices.js), over a bar of drums, bass and arpeggio of its own. A
// flagship in reach turns it into a piece of its own at once: a hit on the spot, the tempo up, the kit doubled, the
// bass in sixteenths, the world's tune, pad and arpeggio gone for the boss's riff (the author heard the boss's layers
// over the drive's tune as two musics at once); gone, the music drops back to the drive at the next step.

// A flagship this near (m) is a boss fight
const music_boss_reach = 1800;
// The boss fight plays this much faster than the world's drive
const music_boss_tempo = 1.08;
// The boss's riff, in eighths: semitones over the chord's root, dark with its half steps and a tritone
const music_boss_riff = [0, 0, 1, 0, 3, 0, 1, 6];
// How hard a slot of a groove's row is played
const music_groove_hits = {X: 1, x: 0.65, o: 0.35};
// The bass's note in a groove's row, over the chord's root: the root, its fifth, the octave up
const music_groove_notes = {r: 0, f: 7, u: 12};

// 0 the world's calm theme, 1 the drive (the arcade), 2 a boss fight: from a flagship in reach until it is down, wherever
// it goes, so the music does not swing to and fro at the reach's edge
function music_drive_level()
{
    const flight = (state === 'playing') && !!player;
    if (flight && enemies.some(v => (v.type === 'boss') && (v.hp > 0) && ((sound.drive === 2) || (distance(v, player) < music_boss_reach)))) {
        return 2;
    }
    return arcade.active ? 1 : 0;
}

// The drive's tempo for the world's theme `p`
function music_drive_bpm(p, level)
{
    return p.drive.bpm*((level === 2) ? music_boss_tempo : 1);
}

// The boss fight begins, at once: a boom under the kit's low drum, a crash, the chord stabbed on the world's lead
function music_drive_hit(p, t)
{
    const kit = music_kits[p.voices.kit];
    const chord = p.chords[0];
    music_voices_level = p.voices.boss.kit;
    music_tone({t, d: 0.9, a: 0.11, f: 120, f_end: 32, attack: 0.004});
    kit.low(t, 0.07);
    music_air({t, d: 1.4, a: 0.03, cutoff: 6000, filter: 'highpass', attack: 0.01});
    music_voices_level = p.voices.boss.lead;
    for (let i = 0, end = chord.length; i < end; ++i) {
        music_leads[p.voices.lead]({f: midi_frequency(p.root + 12 + chord[i]), t, d: 0.7, a: 0.02, pan: (i % 2) ? 0.35 : -0.35, beat: 60/p.drive.bpm});
    }
}

// One eighth of the drive at step `step`, played at t; `eighth` long (s): the world's own bar of drums, bass and
// arpeggio (its voices.groove), its tune from the second section on, its pad. In a boss fight its riff over the kit and
// the bass in sixteenths, jumping octaves, and a stab of the chord on its change and on the and of three: the world's
// arpeggio, tune and pad gone
function music_drive_step(p, step, t, eighth, level)
{
    const d = p.drive;
    const v = p.voices;
    const s = step % 256;
    const chord = p.chords[Math.floor(s/16) % 4];
    const section = Math.floor(s/64);
    const root = p.root + chord[0] + ((p.root + chord[0] < 36) ? 12 : 0);
    const half = eighth/2;
    const beat = eighth*2;
    const lead = music_leads[v.lead];
    if (level === 2) {
        music_drive_boss_kit(music_kits[v.kit], s, t, half, v.boss.kit);
        music_part(v.boss.bass, 'bass');
        music_basses[v.bass]({f: midi_frequency(root), t, d: half*0.9, a: 0.075});
        music_basses[v.bass]({f: midi_frequency(root + ((s % 2) ? 12 : 0)), t: t + half, d: half*0.9, a: 0.075});
        // its riff on the world's lead with an edge of sawtooth under it, the chord stabbed
        music_part(v.boss.lead, 'lead');
        const note = root + 24 + music_boss_riff[s % music_boss_riff.length];
        lead({f: midi_frequency(note), t, d: eighth*0.8, a: 0.03, pan: -0.15, beat});
        music_tone({t, d: eighth*0.8, a: 0.012, f: midi_frequency(note - 12), type: 'sawtooth', cutoff: 1500, attack: 0.004, pan: 0.15});
        if ((s % 16 === 0) || (s % 16 === 5)) {
            for (let i = 0, end = chord.length; i < end; ++i) {
                lead({f: midi_frequency(p.root + 12 + chord[i]), t, d: eighth*0.9, a: 0.014, pan: (i % 2) ? 0.3 : -0.3, beat});
            }
        }
        return;
    }
    music_drive_groove(p, s, t, eighth, chord, root);
    music_part(v.drive.kit, 'high');
    if (s % 64 === 0) {
        music_air({t, d: 1.2, a: 0.016, cutoff: 5500, filter: 'highpass', attack: 0.01, pan: -0.3});
    }
    music_part(v.drive.lead, 'tune');
    // (a task that says how loud the tune is has it at once)
    if (((section > 0) || music_shares.tune) && (s % 2 === 0)) {
        const degree = p.motif[(s/2) % p.motif.length];
        if (degree !== null) {
            lead({f: midi_frequency(p.root + 24 + p.scale[degree % p.scale.length]), t, d: eighth*1.8, a: 0.03, pan: -0.15, beat, tune: true});
        }
    }
    music_part(v.drive.pad, 'pad');
    if (s % 16 === 0) {
        for (let i = 0, end = chord.length; i < end; ++i) {
            music_pads[v.pad]({f: midi_frequency(p.root + 12 + chord[i]), t, d: eighth*16 + 0.6, a: 0.008, pan: (i % 2) ? 0.4 : -0.4, i, beat});
        }
    }
}

// One eighth of the world's own bar in the drive (its voices.groove): rows of slots, `grid` of them a bar (16
// sixteenths, or 12 for a bar in triplets), a row one bar long or several. The drums' rows low, mid and high, and
// stab (the chord on the lead): X a full hit, x a lighter one, o a ghost. bass: r the chord's root, f its fifth, u
// the octave up, held for each - after it. arp: x the next note of the chord's arpeggio (the drive's arp)
function music_drive_groove(p, s, t, eighth, chord, root)
{
    const v = p.voices;
    const g = v.groove;
    const kit = music_kits[v.kit];
    const lead = music_leads[v.lead];
    const slot = eighth*8/g.grid;
    const bar = Math.floor(s/8);
    const e = s % 8;
    // each slot of the row that starts within this eighth: play(the slot's character, when, its place in the row)
    function row(pattern, play) {
        if (!pattern) {
            return;
        }
        const from = (bar % (pattern.length/g.grid))*g.grid;
        for (let k = Math.ceil(e*g.grid/8), end = Math.ceil((e + 1)*g.grid/8); k < end; ++k) {
            if (pattern[from + k] !== '.') {
                play(pattern[from + k], t + (k - e*g.grid/8)*slot, from + k);
            }
        }
    }
    music_part(v.drive.kit, 'low');
    row(g.low, (c, when) => kit.low(when, 0.1*music_groove_hits[c]));
    music_part(v.drive.kit, 'mid');
    row(g.mid, (c, when) => kit.mid(when, 0.05*music_groove_hits[c], 0));
    music_part(v.drive.kit, 'high');
    row(g.high, (c, when, k) => kit.high(when, 0.014*music_groove_hits[c], (k % 2) ? -0.2 : 0.2));
    music_part(v.drive.bass, 'bass');
    row(g.bass, function (c, when, k) {
        if (c === '-') {
            return;
        }
        let length = 1;
        while (g.bass[k + length] === '-') {
            length++;
        }
        music_basses[v.bass]({f: midi_frequency(root + music_groove_notes[c]), t: when, d: length*slot*0.92, a: 0.075});
    });
    music_part(v.drive.lead, 'arp');
    row(g.arp, function (c, when, k) {
        const i = p.drive.arp[(bar*g.grid + k) % p.drive.arp.length] % chord.length;
        lead({f: midi_frequency(p.root + 24 + chord[i]), t: when, d: slot*0.9, a: 0.012, pan: (k % 2) ? 0.35 : -0.35, beat: eighth*2});
    });
    row(g.stab, function (c, when) {
        for (let i = 0, end = chord.length; i < end; ++i) {
            lead({f: midi_frequency(p.root + 12 + chord[i]), t: when, d: slot*1.8, a: 0.014*music_groove_hits[c], pan: (i % 2) ? 0.3 : -0.3, beat: eighth*2});
        }
    });
}

// The drums of one eighth of a boss fight, on the world's kit at its level there: four on the floor with sixteenth hats
// and a snare roll into every fourth bar
function music_drive_boss_kit(kit, s, t, half, level)
{
    const bar = s % 8;
    music_part(level, 'low');
    if (bar % 2 === 0) {
        kit.low(t, 0.1);
    }
    if (bar === 7) {
        kit.low(t + half, 0.07);
    }
    music_part(level, 'mid');
    if ((bar === 2) || (bar === 6)) {
        kit.mid(t, 0.05, 0);
    }
    if (s % 64 >= 60) {
        kit.mid(t, 0.03, -0.2);
        kit.mid(t + half, 0.034, 0.2);
    }
    music_part(level, 'high');
    kit.high(t, 0.014, 0.2);
    kit.high(t + half, 0.009, -0.2);
    if (s % 64 === 0) {
        music_air({t, d: 1.2, a: 0.016, cutoff: 5500, filter: 'highpass', attack: 0.01, pan: -0.3});
    }
}
