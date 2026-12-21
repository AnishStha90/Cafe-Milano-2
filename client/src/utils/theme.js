// Visitor theme preference: 'light', 'dark' or 'system' (default).
// index.html runs the same logic inline before first paint, so there is no flash.
export const THEME_KEY = 'cm-theme';
export const THEMES = ['light', 'dark', 'system'];

export function readThemePref() {
  try {
    const v = localStorage.getItem(THEME_KEY);
    return THEMES.includes(v) ? v : 'system';
  } catch {
    return 'system';
  }
}

export function systemPrefersDark() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches;
}

export function resolveTheme(pref) {
  if (pref === 'light' || pref === 'dark') return pref;
  return systemPrefersDark() ? 'dark' : 'light';
}

// The admin area always uses the light theme.
export function isAdminPath(path = typeof window !== 'undefined' ? window.location.pathname : '') {
  return path === '/admin' || path.startsWith('/admin/');
}

export const THEME_COLOR = { light: '#FFFAF3', dark: '#2A1A12' };

export function applyTheme(resolved, path) {
  const dark = resolved === 'dark' && !isAdminPath(path);
  const root = document.documentElement;
  root.classList.toggle('dark', dark);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[dark ? 'dark' : 'light']);
}
