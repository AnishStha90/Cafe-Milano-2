import { gsap, useGSAP } from './gsap';
import { useFinePointer, useReducedMotion } from '../hooks/useMediaQuery';

/**
 * Moves elements inside `scope` with the mouse (desktop only):
 * - [data-depth="24"] shifts by up to that many pixels, so layers separate,
 * - [data-tilt="4"] leans by up to that many degrees.
 */
export function usePointerParallax(scope, deps = []) {
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  useGSAP(
    () => {
      if (!fine || reduced) return undefined;
      const to = (el, prop, duration = 1.1) => gsap.quickTo(el, prop, { duration, ease: 'power3.out' });
      const layers = gsap.utils.toArray('[data-depth]', scope.current).map((el) => ({ d: Number(el.dataset.depth), x: to(el, 'x'), y: to(el, 'y') }));
      const tilts = gsap.utils.toArray('[data-tilt]', scope.current).map((el) => {
        gsap.set(el, { transformPerspective: 1100 });
        return { d: Number(el.dataset.tilt), x: to(el, 'rotationX'), y: to(el, 'rotationY') };
      });
      const onMove = (e) => {
        const nx = (e.clientX / window.innerWidth) * 2 - 1;
        const ny = (e.clientY / window.innerHeight) * 2 - 1;
        layers.forEach((l) => { l.x(-nx * l.d); l.y(-ny * l.d); });
        tilts.forEach((t) => { t.x(-ny * t.d); t.y(nx * t.d); });
      };
      const el = scope.current;
      el.addEventListener('pointermove', onMove, { passive: true });
      return () => el.removeEventListener('pointermove', onMove);
    },
    { scope, dependencies: [fine, reduced, ...deps], revertOnUpdate: true }
  );
}
