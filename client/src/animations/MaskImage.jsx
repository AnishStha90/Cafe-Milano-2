import { useRef } from 'react';
import { gsap, useGSAP } from './gsap';
import { useReducedMotion } from '../hooks/useMediaQuery';
import { assetUrl } from '../services/api';

// Image revealed through a layered clip-path mask with a parallax drift.
export default function MaskImage({ src, alt, className = '', imgClassName = '', parallax = 12, direction = 'up', sizes, loading = 'lazy' }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      if (reduced || !ref.current) return;
      const wrap = ref.current;
      const img = wrap.querySelector('img');
      const from = direction === 'left' ? 'inset(0 100% 0 0)' : 'inset(100% 0 0 0)';
      gsap.fromTo(wrap.querySelector('[data-mask]'), { clipPath: from }, {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 1.4,
        ease: 'expo.inOut',
        scrollTrigger: { trigger: wrap, start: 'top 85%', once: true },
      });
      gsap.fromTo(wrap.querySelector('[data-layer]'), { scaleY: 1 }, {
        scaleY: 0,
        transformOrigin: 'top',
        duration: 1.2,
        delay: 0.25,
        ease: 'expo.inOut',
        scrollTrigger: { trigger: wrap, start: 'top 85%', once: true },
      });
      if (parallax) {
        gsap.fromTo(img, { yPercent: -parallax, scale: 1.18 }, {
          yPercent: parallax,
          scale: 1.18,
          ease: 'none',
          scrollTrigger: { trigger: wrap, start: 'top bottom', end: 'bottom top', scrub: true },
        });
      }
    },
    { scope: ref, dependencies: [reduced, Boolean(src)] }
  );

  // Image path comes from the database; until it is available show a placeholder of the same size.
  if (!src) return <div ref={ref} aria-hidden="true" className={`sk sk-block relative overflow-hidden ${className}`} />;

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <div data-mask className="absolute inset-0 overflow-hidden">
        <img src={assetUrl(src)} alt={alt} loading={loading} decoding="async" sizes={sizes} className={`h-full w-full object-cover ${imgClassName}`} />
      </div>
      <div data-layer aria-hidden="true" className="pointer-events-none absolute inset-0 bg-red" style={{ transform: reduced ? 'scaleY(0)' : undefined }} />
    </div>
  );
}
