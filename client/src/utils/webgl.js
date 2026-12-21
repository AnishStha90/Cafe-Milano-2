let cached;

export function hasWebGL() {
  if (cached !== undefined) return cached;
  try {
    const canvas = document.createElement('canvas');
    cached = Boolean(window.WebGL2RenderingContext && canvas.getContext('webgl2')) || Boolean(canvas.getContext('webgl'));
  } catch {
    cached = false;
  }
  return cached;
}

// Rough device tier for scaling particle counts and pixel ratio.
export function deviceTier() {
  if (typeof window === 'undefined') return 'high';
  const mobile = window.matchMedia('(max-width: 767px)').matches;
  const cores = navigator.hardwareConcurrency || 4;
  const memory = navigator.deviceMemory || 4;
  if (mobile || cores <= 4 || memory <= 4) return mobile ? 'low' : 'mid';
  return 'high';
}
