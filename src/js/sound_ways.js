// Your shot (and its hit) and the blasts come in three ways each, to be picked by ear in a fight and not on a page: 7
// steps the shots to the next way and 8 the blasts, in flight or at a pause; the game says which one plays and plays a
// few of it, and Settings has a button for each. The pick is kept in this browser; a new one starts with the first.
// Once one of each is settled on, it stays alone, and this file goes.
const sound_ways_key = 'pulse_drift_sound_ways';
const sound_ways = {
    shot: {
        label: 'Shots',
        key: 'Digit7',
        ways: {
            blaster: {label: 'Blaster', about: 'a film’s blaster, long and round'},
            bolt: {label: 'Bolt', about: 'a streak of light, falling fast'},
            cannon: {label: 'Cannon', about: 'a blow, and heat leaving it'},
        },
    },
    blast: {
        label: 'Blasts',
        key: 'Digit8',
        ways: {
            deep: {label: 'Deep', about: 'a crunch, then a long low swell'},
            film: {label: 'Film', about: 'a film’s fire, bright and wide'},
            reactor: {label: 'Reactor', about: 'its power lets go, sparks rain after'},
        },
    },
};
const sound_ways_kept = sound_ways_read();

// The picks kept in this browser, by family; anything else in storage counts as nothing
function sound_ways_read()
{
    const out = {};
    try {
        const kept = JSON.parse(localStorage.getItem(sound_ways_key));
        for (const [family, v] of Object.entries(sound_ways)) {
            if (kept && (typeof kept[family] === 'string') && Object.hasOwn(v.ways, kept[family])) {
                out[family] = kept[family];
            }
        }
    }
    catch {
    }
    return out;
}

function sound_way_picked(family)
{
    return sound_ways_kept[family] || Object.keys(sound_ways[family].ways)[0];
}

// Way `name` of `family` plays from now, and is kept
function sound_way_pick(family, name)
{
    if (!Object.hasOwn(sound_ways[family].ways, name)) {
        return;
    }
    sound_ways_kept[family] = name;
    try {
        localStorage.setItem(sound_ways_key, JSON.stringify(sound_ways_kept));
    }
    catch {
    }
    sound_ways_hear();
}

// A few shots landing and the blasts they were for, so that a way is heard as it is picked, and beside the other
function sound_ways_hear()
{
    if (!sound.ctx) {
        return;
    }
    const time0 = sound.ctx.currentTime + 0.05;
    for (const kind of ['shot', 'impact', 'blast', 'blast_big']) {
        delete sound.cues[kind];
    }
    for (let i = 0; i < 6; ++i) {
        sfx('shot', 1, null, time0 + i*0.19);
        sfx('impact', 1, null, time0 + i*0.19 + 0.1);
    }
    sfx('blast', 1, null, time0 + 0.7);
    sfx('blast_big', 1, null, time0 + 1.15);
}

addEventListener('keydown', function (event) {
    const family = Object.keys(sound_ways).find(v => sound_ways[v].key === event.code);
    if (!family || event.repeat || event.ctrlKey || event.metaKey || event.altKey || (event.target instanceof HTMLInputElement) || !['playing', 'paused'].includes(state)) {
        return;
    }
    const {label, ways} = sound_ways[family];
    const names = Object.keys(ways);
    const next = names[(names.indexOf(sound_way_picked(family)) + 1) % names.length];
    settings_set(`sound_way_${family}`, next);
    show_answer(`${label}: ${ways[next].label}`, `${ways[next].about} · ${names.indexOf(next) + 1} of ${names.length}`, 2.5);
});
