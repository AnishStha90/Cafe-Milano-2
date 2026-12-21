import { useEffect, useRef, useState } from 'react';

// Tracks whether an element is near the viewport. Used to pause offscreen
// WebGL scenes and to lazy-mount heavy content.
export function useInView({ rootMargin = '200px', once = false, threshold = 0 } = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting && once) io.disconnect();
      },
      { rootMargin, threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin, once, threshold]);

  return [ref, inView];
}
