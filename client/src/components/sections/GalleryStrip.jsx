import { useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { gsap, useGSAP } from '../../animations/gsap';
import SectionLabel from '../ui/SectionLabel';
import SplitReveal from '../../animations/SplitReveal';
import MagneticButton from '../ui/MagneticButton';
import Lightbox from '../ui/Lightbox';
import { useApi } from '../../hooks/useApi';
import { useReducedMotion } from '../../hooks/useMediaQuery';
import { publicService } from '../../services/publicService';
import { assetUrl } from '../../services/api';
import { useContent } from '../../context/ContentContext';
import { SkBlock, Txt } from '../ui/Skeleton';

const thumb = (src) => (/^\/media\/(gallery|photos)\//.test(src || '') ? src.replace('.webp', '-sm.webp') : assetUrl(src));

/** Home gallery preview: two image strips drifting in opposite directions on scroll. */
export default function GalleryStrip() {
  const { data: items, loading, error } = useApi(() => publicService.gallery(), [], { retryMs: 15000 });
  const c = useContent('gallery-section');
  const [open, setOpen] = useState(null);
  const root = useRef(null);
  const reduced = useReducedMotion();
  const list = items || [];
  const rows = [list.filter((_, i) => i % 2 === 0), list.filter((_, i) => i % 2 === 1)];

  useGSAP(
    () => {
      if (reduced || !list.length) return;
      gsap.utils.toArray('[data-strip]').forEach((row, i) => {
        gsap.fromTo(row, { xPercent: i ? -18 : 0 }, { xPercent: i ? 0 : -18, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
    },
    { scope: root, dependencies: [reduced, list.length] }
  );

  return (
    <section data-cm-block="gallery-section" ref={root} className="relative overflow-hidden bg-cream py-24 text-espresso md:py-32" aria-labelledby="gallery-title">
      <div className="container-x flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <SectionLabel index="07" tone="dark"><Txt v={c?.label} w="7ch" /></SectionLabel>
          <h2 id="gallery-title" className="heading-lg mt-5">
            <SplitReveal text={[c?.headingLine1, { text: c?.headingAccent, className: 'text-red' }]} />
          </h2>
        </div>
        <MagneticButton to="/gallery" variant="ghost" icon={ArrowUpRight} className="self-start text-espresso md:self-auto">
          <Txt v={c?.cta} w="12ch" />
        </MagneticButton>
      </div>
      {(loading || error) && (
        <div className="mt-14 space-y-4 md:space-y-6" role="status">
          <span className="sr-only">{error ? 'Gallery is temporarily unavailable.' : 'Loading gallery'}</span>
          {[0, 1].map((r) => (
            <div key={r} className={`flex w-max gap-4 md:gap-6 ${r ? '-ml-[10vw]' : 'ml-[var(--gutter)]'}`}>
              {[0, 1, 2, 3, 4].map((i) => (
                <SkBlock key={i} className="aspect-square w-[52vw] rounded-[1.5rem] md:w-[26vw]" />
              ))}
            </div>
          ))}
        </div>
      )}
      <div className="mt-14 space-y-4 md:space-y-6">
        {rows.map((row, r) => (
          <div key={r} data-strip data-cm-source="gallery" className={`flex w-max gap-4 md:gap-6 ${r ? '-ml-[20vw]' : 'ml-[var(--gutter)]'}`}>
            {[...row, ...row].map((item, i) => {
              const idx = list.indexOf(item);
              return (
                <button
                  key={`${item._id}-${i}`}
                  type="button"
                  onClick={() => setOpen(idx)}
                  aria-label={`Open image: ${item.title}`}
                  tabIndex={i >= row.length ? -1 : 0}
                  aria-hidden={i >= row.length || undefined}
                  data-cursor-label="View"
                  className={`group relative shrink-0 overflow-hidden rounded-[1.5rem] ${item.layout === 'wide' ? 'aspect-[16/10] w-[70vw] md:w-[36vw]' : item.layout === 'tall' ? 'aspect-[3/4] w-[46vw] md:w-[20vw]' : 'aspect-square w-[52vw] md:w-[26vw]'}`}
                >
                  <img src={thumb(item.image)} alt={item.alt} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-[1.2s] ease-out-expo group-hover:scale-110" />
                  <span className="absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-paper/90 p-4 text-left transition-transform duration-500 ease-out-expo group-hover:translate-y-0">
                    <span className="label-tech text-gold">{item.category}</span>
                    <span className="mt-1 block font-display text-lg uppercase">{item.title}</span>
                  </span>
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <Lightbox items={list} index={open} onClose={() => setOpen(null)} onChange={setOpen} />
    </section>
  );
}
