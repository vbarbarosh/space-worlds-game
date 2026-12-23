// The pictures the game paints once and keeps: a sky, a planet, a ship at its size, a glow, a ground. A browser can
// lose all of them at once: the graphics driver starts anew, the computer wakes from its sleep, the browser's own
// graphics process dies. It gives every canvas back blank, and what was painted once was gone for good: a black world,
// with no ship in it, until the page was loaded again. So a script that keeps pictures says here how to drop them, and
// as the browser has its graphics back all of them are dropped: each is painted again when it is next drawn, what it is
// made of before it. (Chrome and Edge tell a page of a loss from version 99 on, Firefox from 125, Safari does not.)
const picture_drops = [];
let pictures_lost = false;
// When the canvases last came back, in ms of the page's clock
let pictures_lost_at = -Infinity;
// Canvases that come back within so long of each other were lost at once, ms
const pictures_one_loss = 5000;

canvas.addEventListener('contextrestored', pictures_lose);

// A canvas for a picture that is kept
function picture_canvas(w, h)
{
    const out = document.createElement('canvas');
    out.width = w;
    out.height = h;
    out.addEventListener('contextrestored', pictures_lose);
    return out;
}

// `drop` lets go of what a script keeps painted
function pictures_keep(drop)
{
    picture_drops.push(drop);
}

function pictures_lose()
{
    pictures_lost = true;
}

// At the start of each frame (frame() in js/boot.js). The canvases come back one after another, so this can be done in
// two or three frames running: a picture may have been painted out of one that was still blank
function pictures_frame(time0)
{
    if (!pictures_lost) {
        return;
    }
    pictures_lost = false;
    for (const drop of picture_drops) {
        drop();
    }
    // the long frames that paint them all again say nothing of how fast the machine is
    resolution_hold(time0);
    // a scene that is held (a pause, a station) is not drawn each frame, and two screens paint a canvas as they open
    performance_render_dirty = true;
    chart_repaint();
    arsenal_repaint();
    if (time0 - pictures_lost_at > pictures_one_loss) {
        play_log_event('graphics', {world: worlds[campaign.world]?.name || '', state});
    }
    pictures_lost_at = time0;
}
