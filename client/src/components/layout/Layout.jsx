import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useLocation, useOutlet } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import Navbar from '../navigation/Navbar';
import Footer from '../navigation/Footer';
import Preloader from './Preloader';
import CustomCursor from './CustomCursor';
import { useLenis } from '../../animations/SmoothScroll';
import { ScrollTrigger } from '../../animations/gsap';
import { EDIT_MODE } from '../../utils/editMode';
// Loaded only inside the admin's live preview.
const EditBridge = lazy(() => import('../admin/EditBridge'));

const ease = [0.76, 0, 0.24, 1];

// Keeps the outgoing page rendered while it animates out.
function FrozenOutlet() {
  const outlet = useOutlet();
  const [frozen] = useState(outlet);
  return frozen;
}

export default function Layout() {
  const location = useLocation();
  const lenis = useLenis();
  const reduced = useReducedMotion();

  // Content, images and skeletons change the page height after scroll animations are set
  // up. Re-measure ScrollTrigger when the page height settles, so pinned sections (the
  // brand story) start and end at the right scroll position on every screen size.
  useEffect(() => {
    const main = document.getElementById('main');
    if (!main || typeof ResizeObserver === 'undefined') return undefined;
    let last = main.offsetHeight;
    let timer;
    const ro = new ResizeObserver(() => {
      const h = main.offsetHeight;
      if (Math.abs(h - last) < 2) return;
      last = h;
      clearTimeout(timer);
      timer = setTimeout(() => {
        ScrollTrigger.refresh();
        last = main.offsetHeight;
      }, 200);
    });
    ro.observe(main);
    return () => {
      clearTimeout(timer);
      ro.disconnect();
    };
  }, []);

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-red focus:px-5 focus:py-3 focus:text-white">
        Skip to content
      </a>
      <Preloader />
      <CustomCursor />
      <Navbar />
      <AnimatePresence
        mode="wait"
        initial={false}
        onExitComplete={() => {
          if (!location.hash) {
            lenis?.scrollTo(0, { immediate: true });
            window.scrollTo(0, 0);
          }
          requestAnimationFrame(() => ScrollTrigger.refresh());
        }}
      >
        <motion.div key={location.pathname} className="relative">
          <main id="main" tabIndex={-1} className="outline-none">
            <FrozenOutlet />
          </main>
          <Footer />
          {!reduced && (
            <>
              <motion.div
                aria-hidden="true"
                className="pointer-events-none fixed inset-0 z-[70] origin-bottom bg-red"
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 0 }}
                exit={{ scaleY: 1 }}
                transition={{ duration: 0.55, ease }}
              />
              <motion.div
                aria-hidden="true"
                className="pointer-events-none fixed inset-0 z-[71] origin-top bg-paper"
                initial={{ scaleY: 1 }}
                animate={{ scaleY: 0, transition: { duration: 0.75, ease, delay: 0.05 } }}
                exit={{ scaleY: 0 }}
              />
            </>
          )}
        </motion.div>
      </AnimatePresence>
      <RouteEffects />
      {EDIT_MODE && <Suspense fallback={null}><EditBridge /></Suspense>}
    </>
  );
}

function RouteEffects() {
  const { pathname, hash } = useLocation();
  const first = useRef(true);
  useEffect(() => {
    // Move focus to the new page's content after client-side navigation
    // (not on the initial load, so keyboard users start at the skip link).
    if (first.current) first.current = false;
    else document.getElementById('main')?.focus({ preventScroll: true });
    if (hash) {
      const t = setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' }), 900);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [pathname, hash]);
  return null;
}
