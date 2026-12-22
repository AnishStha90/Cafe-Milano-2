import { useRef } from 'react';
import { gsap, useGSAP } from '../../animations/gsap';
import { useReducedMotion } from '../../hooks/useMediaQuery';

export const beanSrc = (i) => `/media/cutouts/bean-${(i % 6) + 1}.webp`;

/**
 * Real roasted beans (cut out of a photo) drifting in front of or behind a section.
 * Each bean: { x, y } position in %, `s` size in px, `d` depth (bigger is closer:
 * moves more with the mouse and scroll), `r` start angle, optional `blur` in px,
 * `m: false` to hide it on phones, `m: 'wide'` to show it on wide screens only. Mouse movement needs usePointerParallax on the section.
 * With `play`, the beans drop in from above once it turns true.
 */
export default function FloatingBeans({ beans, play, className = '' }) {
  const root = useRef(null);
  const reduced = useReducedMotion();
  const drops = play !== undefined;

  useGSAP(
    () => {
      if (reduced) return;
      gsap.utils.toArray('[data-bean-scroll]', root.current).forEach((el, i) => {
        const d = beans[i].d;
        gsap.fromTo(el, { y: drops ? 0 : d * 3.2, rotation: 0 }, {
          y: -d * (drops ? 6 : 3.2),
          rotation: i % 2 ? 140 : -140,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: drops ? 'top top' : 'top bottom', end: 'bottom top', scrub: 0.6 },
        });
      });
    },
    { scope: root, dependencies: [reduced] }
  );

  useGSAP(
    () => {
      if (reduced || !drops) return;
      if (!play) {
        gsap.set('[data-bean-drop]', { opacity: 0 });
        return;
      }
      gsap.fromTo('[data-bean-drop]', { y: () => -window.innerHeight * 0.9, rotation: () => gsap.utils.random(-300, 300), opacity: 1 }, {
        y: 0,
        rotation: 0,
        opacity: 1,
        duration: () => gsap.utils.random(1.4, 2.4),
        delay: () => gsap.utils.random(0.2, 0.9),
        ease: 'power4.out',
      });
    },
    { scope: root, dependencies: [reduced, play] }
  );

  return (
    <div ref={root} aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`}>
      {beans.map((b, i) => (
        <span key={i} data-depth={b.d} className={`absolute ${b.m === false ? 'hidden md:block' : b.m === 'wide' ? 'hidden md:landscape:block' : ''}`} style={{ left: `${b.x}%`, top: `${b.y}%`, width: `clamp(${Math.round(b.s * 0.55)}px, ${(b.s / 14.4).toFixed(2)}vw, ${Math.round(b.s * 1.3)}px)` }}>
          <span data-bean-scroll className="block">
            <span data-bean-drop className="block">
              <img
                src={beanSrc(i)}
                alt=""
                draggable="false"
                className="bean-float w-full"
                style={{ '--r': `${b.r || 0}deg`, animationDuration: `${7 + (i % 5) * 1.7}s`, animationDelay: `${-i * 1.3}s`, filter: b.blur ? `blur(${b.blur}px)` : undefined }}
              />
            </span>
          </span>
        </span>
      ))}
    </div>
  );
}
