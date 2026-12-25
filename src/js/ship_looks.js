// Your Scout comes in four looks, to be picked by flying them and not on a page: 9 steps it to the next one, in flight
// or at a pause; the game says which one it is, and Settings has a button for each. A look is a drawing and nothing
// more (src/sprites/3d/ship-scout-<look>.svg, docs/designer/hulls.md): the Scout flies and is hit the same in all of
// them, and its gun is the same, 2 to 4 m further aft on the Blade and the Falcon. The pick is kept in this browser; a
// new one starts with the Scout as it was. Once a look is settled on, the fleet is drawn after it, and this file goes.
const ship_looks_key = 'pulse_drift_ship_look';
const ship_looks = {
    classic: {label: 'Classic', about: 'wings that sweep back'},
    falcon: {label: 'Falcon', about: 'feathers that fan out and fold'},
    blade: {label: 'Blade', about: 'a dagger that opens in a fight'},
    chariot: {label: 'Chariot', about: 'two engines, the cabin in tow'},
};
// The look picked, and the one on the screen: the same but for a moment after a pick (ship_look_drawing)
let ship_look = ship_look_read();
let ship_look_seen = ship_look;

// The pick kept in this browser; anything else in storage counts as none
function ship_look_read()
{
    try {
        const kept = localStorage.getItem(ship_looks_key);
        return Object.hasOwn(ship_looks, kept) ? kept : 'classic';
    }
    catch {
        return 'classic';
    }
}

// Look `name` is flown from now; what the menu shows of your ship too
function ship_look_show(name)
{
    if (!Object.hasOwn(ship_looks, name)) {
        return;
    }
    ship_look = name;
    menu_art_draw();
}

// And kept
function ship_look_pick(name)
{
    ship_look_show(name);
    try {
        localStorage.setItem(ship_looks_key, ship_look);
    }
    catch {
    }
}

// The name of a class's drawing in src/sprites/3d, the Scout's in `look`
function ship_look_name(ship_id, look = ship_look)
{
    return ((ship_id === 'scout') && (look !== 'classic')) ? `ship-scout-${look}` : `ship-${ship_id}`;
}

// The same in flight: a look just picked comes on once it is there in each size the one before was drawn at, as a
// whole and in parts (sprite_draw_box), so nothing else shows in between
function ship_look_drawing(ship_id)
{
    if (ship_look_seen !== ship_look) {
        const name = ship_look_name('scout');
        const sizes = [...(sprite(ship_look_name('scout', ship_look_seen)).layers.get('')?.keys() || [])];
        if (sizes.flatMap(v => [sprite_raster(name, null, v), sprite_layers(name, null, v)]).every(Boolean)) {
            ship_look_seen = ship_look;
        }
    }
    return ship_look_name(ship_id, ship_look_seen);
}

addEventListener('keydown', function (event) {
    if ((event.code !== 'Digit9') || event.repeat || event.ctrlKey || event.metaKey || event.altKey || (event.target instanceof HTMLInputElement) || !['playing', 'paused'].includes(state)) {
        return;
    }
    if (current_ship().id !== 'scout') {
        show_answer('Only the Scout changes its look', `you fly the ${current_ship().name}`, 2.5);
        return;
    }
    const names = Object.keys(ship_looks);
    const next = names[(names.indexOf(ship_look) + 1) % names.length];
    settings_set('ship_look', next);
    show_answer(`Scout: ${ship_looks[next].label}`, `${ship_looks[next].about} · ${names.indexOf(next) + 1} of ${names.length}`, 2.5);
});
