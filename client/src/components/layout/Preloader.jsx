import { useEffect, useRef, useState } from 'react';
import { gsap } from '../../animations/gsap';
import { useIntro } from '../../context/IntroContext';
import { useReducedMotion } from '../../hooks/useMediaQuery';
import Logo from '../ui/Logo';

/**
 * Short branded preloader (~1.6s): logo reveal, counter, then a split
 * curtain opens onto the hero. Shown once per browser session.
 */
export default function Preloader() {
  const { showPreloader, finish } = useIntro();
  const [visible, setVisible] = useState(showPreloader);
  const root = useRef(null);
  const counter = useRef(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!visible) return undefined;
    document.documentElement.style.overflow = 'hidden';
    const obj = { v: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        document.documentElement.style.overflow = '';
        setVisible(false);
      },
    });
    if (reduced) {
      tl.to(root.current, { opacity: 0, duration: 0.4, delay: 0.3, onStart: finish });
      return () => tl.kill();
    }
    tl.fromTo('[data-pl-logo]', { clipPath: 'inset(0 100% 0 0)', scale: 1.06 }, { clipPath: 'inset(0 0% 0 0)', scale: 1, duration: 1.0, ease: 'expo.inOut' })
      .to(obj, { v: 100, duration: 1.1, ease: 'power2.inOut', onUpdate: () => counter.current && (counter.current.textContent = String(Math.round(obj.v)).padStart(3, '0')) }, 0)
      .fromTo('[data-pl-line]', { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: 'power2.inOut' }, 0)
      .to('[data-pl-content]', { opacity: 0, y: -20, duration: 0.45, ease: 'power2.in' }, '+=0.1')
      .add(finish, '-=0.1')
      .to('[data-pl-top]', { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, '-=0.15')
      .to('[data-pl-bottom]', { yPercent: 100, duration: 0.9, ease: 'expo.inOut' }, '<');
    return () => {
      tl.kill();
      document.documentElement.style.overflow = '';
    };
  }, [visible, finish, reduced]);

  if (!visible) return null;

  return (
    <div ref={root} className="fixed inset-0 z-[100]" role="status" aria-live="polite" aria-label="Loading Cafe Milano">
      <div data-pl-top className="absolute inset-x-0 top-0 h-1/2 bg-paper" />
      <div data-pl-bottom className="absolute inset-x-0 bottom-0 h-1/2 bg-paper" />
      <div data-pl-content className="absolute inset-0 flex flex-col items-center justify-center gap-8 px-8">
        <div data-pl-logo>
          <Logo eager className="h-16 sm:h-24 md:h-28" />
        </div>
        <div className="flex w-full max-w-xs items-center gap-4">
          <span className="relative h-px flex-1 overflow-hidden bg-espresso/15">
            <span data-pl-line className="absolute inset-0 origin-left bg-red" />
          </span>
          <span ref={counter} className="label-tech w-10 text-right tabular-nums text-espresso/70">
            000
          </span>
        </div>
      </div>
    </div>
  );
}
