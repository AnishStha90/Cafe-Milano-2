// Runs `load` (usually a dynamic import) once the browser is idle, so heavy
// code below the fold is fetched without competing with the first paint.
// Returns a cleanup function for use in effects.
export function preloadWhenIdle(load, timeout = 2000) {
  if (typeof window === 'undefined') return undefined;
  const run = () => {
    load().catch(() => {});
  };
  if ('requestIdleCallback' in window) {
    const id = window.requestIdleCallback(run, { timeout });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(run, 600);
  return () => window.clearTimeout(id);
}
