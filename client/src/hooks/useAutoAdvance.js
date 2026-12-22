import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from './useMediaQuery';
import { EDIT_MODE } from '../utils/editMode';

/**
 * Steps through `count` slides while `ref` is on screen. `hold` pauses it (for
 * example on hover); choosing a slide with `select` stops it for good.
 * Never runs with reduced motion or in the admin preview.
 */
export function useAutoAdvance(ref, count, { interval = 6000, hold = false } = {}) {
  const [active, setActive] = useState(0);
  const [stopped, setStopped] = useState(false);
  const [visible, setVisible] = useState(false);
  const reduced = useReducedMotion();
  const timer = useRef(0);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref]);

  const playing = visible && !stopped && !hold && !reduced && !EDIT_MODE && count > 1;
  useEffect(() => {
    if (!playing) return undefined;
    timer.current = window.setTimeout(() => setActive((a) => (a + 1) % count), interval);
    return () => window.clearTimeout(timer.current);
  }, [playing, active, count, interval]);

  const select = (next) => {
    setStopped(true);
    setActive(next);
  };
  return { active, select, playing, interval };
}
