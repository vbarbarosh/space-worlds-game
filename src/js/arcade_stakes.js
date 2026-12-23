// The arcade's stakes: something to go for or to leave, and a fight you can come back from (docs/interest.md: Sid Meier's
// interesting decisions; close calls). A Scroll lane brings a prize a quarter of the way along, a fleeing ace, besides
// its own event halfway (but in the run's last world, as that one). In every world, low on hull, the next kill drops a
// repair kit to fly in for, and your guns hit harder while you hold on.

// where along the lane its ace comes (a share of its length)
const stakes_lane_at = 0.25;
// under this share of the hull: a kill drops a repair kit (one in this many s at most), and the guns hit this much harder
const stakes_low = 0.35;
const stakes_kit_gap = 20;
const stakes_last_stand = 1.5;

// Each frame of a lane: its ace once the screen has come a quarter of the way
function stakes_update()
{
    if (!arcade_scroll_on() || arcade.stakes_lane_done || (arcade_level() >= arcade_worlds - 1) || (arcade_scroll.s < arcade_scroll.length*stakes_lane_at)) {
        return;
    }
    arcade.stakes_lane_done = true;
    arcade_event_start('ace');
}

// A kill while the hull is low drops a repair kit, one in stakes_kit_gap s at most; none where a card has no kits
// (arcade_cards.js)
function stakes_kill(enemy)
{
    if (!arcade_card_k.kits || (player.hp >= hull_max()*stakes_low) || (run_time - (arcade.stakes_kit_at ?? -1e9) < stakes_kit_gap)) {
        return;
    }
    arcade.stakes_kit_at = run_time;
    drop_pickup(enemy.x, enemy.y, 'medkit');
    label(enemy.x, enemy.y - 24, 'REPAIR KIT', '#7dffb0');
}

// The factor on your shots' damage: a last stand while the hull is low, said once a world
function stakes_damage_k()
{
    if (!arcade.active || (player.hp >= hull_max()*stakes_low)) {
        return 1;
    }
    if (arcade.stakes_said !== campaign.world) {
        arcade.stakes_said = campaign.world;
        show_toast('LAST STAND', `LOW HULL · YOUR GUNS HIT HARDER${arcade_card_k.kits ? ' · A KILL DROPS A REPAIR KIT' : ''}`, 3, 'danger');
    }
    return stakes_last_stand;
}
