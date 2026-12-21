// Applies the saved light/dark theme before first paint, so there is no flash.
// Keep in sync with src/utils/theme.js.
(function () {
  try {
    var p = localStorage.getItem('cm-theme');
    var dark = p === 'dark' || (p !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    var admin = /^\/admin(\/|$)/.test(location.pathname);
    if (dark && !admin) {
      document.documentElement.classList.add('dark');
      var m = document.querySelector('meta[name="theme-color"]');
      if (m) m.setAttribute('content', '#2A1A12');
    }
  } catch (e) {}
})();
