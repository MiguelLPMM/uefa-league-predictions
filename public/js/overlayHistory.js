// Back-button support for overlays (sidebar, drill-down modal). Opening one
// pushes a same-URL history entry, so the device/browser Back button closes
// it instead of leaving the page - or, in the installed (standalone) app,
// closing the app entirely when there's no earlier entry.
//
// compSelector.js owns the single popstate listener and asks this module
// first (closeOverlayForBack) so overlay handling always runs before any
// competition/view/season restoring.

let closeOpenOverlay = null;

// Call right after showing an overlay. `close` hides it again (UI only - it
// must not touch history itself).
export function pushOverlay(close) {
    closeOpenOverlay = close;
    window.history.pushState({ ...(window.history.state || {}), overlay: true }, '');
}

// Call when an overlay is dismissed from its own UI (X, backdrop click):
// removes the entry pushOverlay added, so Back doesn't land on a dead step.
export function popOverlay() {
    if (!closeOpenOverlay) return;
    closeOpenOverlay = null;
    if (window.history.state && window.history.state.overlay) {
        window.history.back();
    }
}

// True while an overlay's history entry is the current one - a link clicked
// from inside it should replace that entry rather than stack on top of it.
export function isOverlayEntryActive() {
    return closeOpenOverlay !== null && Boolean(window.history.state && window.history.state.overlay);
}

// popstate hook: closes the open overlay, if any. Returns true when it
// handled the Back press (nothing else should react to it).
export function closeOverlayForBack() {
    if (!closeOpenOverlay) return false;
    const close = closeOpenOverlay;
    closeOpenOverlay = null;
    close();
    return true;
}

// The current history state minus the overlay marker, for pushing a new
// (non-overlay) entry on top of it.
export function baseHistoryState() {
    const { overlay, ...rest } = window.history.state || {};
    return rest;
}
