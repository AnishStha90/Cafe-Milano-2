import { createContext, useContext, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from './gsap';
import { useReducedMotion } from '../hooks/useMediaQuery';
import { EDIT_MODE } from '../utils/editMode';

const LenisContext = createContext(null);
export const useLenis = () => useContext(LenisContext);

// Lenis smooth scrolling synced with GSAP's ticker so ScrollTrigger
// and Lenis share one animation frame. Disabled for reduced motion.
export function SmoothScroll({ children }) {
  const reduced = useReducedMotion();
  const [lenis, setLenis] = useState(null);
  const rafRef = useRef(null);

  useEffect(() => {
    // Native scrolling in the admin preview, so the editor can scroll to sections.
    if (reduced || EDIT_MODE) return undefined;
    const instance = new Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true, syncTouch: false });
    instance.on('scroll', ScrollTrigger.update);
    rafRef.current = (time) => instance.raf(time * 1000);
    gsap.ticker.add(rafRef.current);
    gsap.ticker.lagSmoothing(0);
    setLenis(instance);
    return () => {
      gsap.ticker.remove(rafRef.current);
      instance.destroy();
      setLenis(null);
    };
  }, [reduced]);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}
