// "Edit mode" is the public site rendered inside the admin's live preview
// (an iframe on the same origin with ?cmEdit). It is read once at load, so it
// survives navigation inside the iframe. It is never on for normal visitors.
function detect() {
  if (typeof window === 'undefined' || window.parent === window) return false;
  if (!new URLSearchParams(window.location.search).has('cmEdit')) return false;
  try {
    return window.parent.location.origin === window.location.origin;
  } catch {
    return false; // cross-origin parent: never enable
  }
}

export const EDIT_MODE = detect();

/** Post a message to the admin window (same origin only). */
export function postToAdmin(message) {
  if (EDIT_MODE) window.parent.postMessage({ source: 'cm-preview', ...message }, window.location.origin);
}
