import { useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Seo from '../components/layout/Seo';
import PageHero from '../components/layout/PageHero';
import Lightbox from '../components/ui/Lightbox';
import DemoBadge from '../components/ui/DemoBadge';
import { useApi } from '../hooks/useApi';
import { useFinePointer } from '../hooks/useMediaQuery';
import { publicService } from '../services/publicService';
import { assetUrl } from '../services/api';
import { GALLERY_CATEGORIES } from '../config/site';
import { useContent } from '../context/ContentContext';
import { SkBlock } from '../components/ui/Skeleton';

const ASPECT = { tall: 'aspect-[3/4]', wide: 'aspect-[16/10]', square: 'aspect-square' };

function Tile({ item, index, onOpen }) {
  const ref = useRef(null);
  const fine = useFinePointer();
  const onMove = (e) => {
    if (!fine) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    ref.current.querySelector('img').style.transform = `scale(1.12) translate(${x * -14}px, ${y * -14}px)`;
  };
  const onLeave = () => {
    ref.current.querySelector('img').style.transform = '';
  };
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 60, clipPath: 'inset(20% 0% 0% 0% round 1.5rem)' }}
      whileInView={{ opacity: 1, y: 0, clipPath: 'inset(0% 0% 0% 0% round 1.5rem)' }}
      exit={{ opacity: 0, scale: 0.9 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.9, delay: (index % 3) * 0.08, ease: [0.16, 1, 0.3, 1] }}
      className="mb-4 break-inside-avoid md:mb-6"
    >
      <button
        ref={ref}
        type="button"
        onClick={onOpen}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        data-cursor-label="View"
        aria-label={`Open image: ${item.title}`}
        className={`group relative block w-full overflow-hidden rounded-[1.5rem] bg-espresso ${ASPECT[item.layout] || ASPECT.square}`}
      >
        <img src={assetUrl(item.image)} alt={item.alt} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-700 ease-out" />
        <span className="absolute inset-0 bg-gradient-to-t from-paper/85 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100" />
        <span className="absolute inset-x-0 bottom-0 flex translate-y-4 flex-col items-start p-5 text-left opacity-0 transition-all duration-500 ease-out-expo group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
          <span className="label-tech text-gold">{item.category}</span>
          <span className="mt-1 font-display text-xl font-bold uppercase text-espresso">{item.title}</span>
        </span>
        {item.isDemo && <DemoBadge className="absolute left-4 top-4">Placeholder</DemoBadge>}
      </button>
    </motion.li>
  );
}

export default function Gallery() {
  const { data: items, loading, error } = useApi(() => publicService.gallery(), [], { retryMs: 15000 });
  const c = useContent('gallery-page');
  const [filter, setFilter] = useState('All');
  const [open, setOpen] = useState(null);
  const list = useMemo(() => (items || []).filter((i) => filter === 'All' || i.category === filter), [items, filter]);

  return (
    <>
      <Seo title={c?.seoTitle} description={c?.seoDescription} />
      <PageHero block="gallery-page" label={c?.heroLabel} index="04" title={c?.heroTitle} accent={c?.heroAccent} outline={c?.heroOutline} intro={c ? c.heroIntro : undefined} withIntro image={c?.heroImage} />
      <section data-cm-block="gallery-page" className="bg-cream pb-28 text-espresso" aria-label="Gallery images">
        <div className="container-x">
          <div role="tablist" aria-label="Filter gallery" className="no-scrollbar sticky top-[var(--nav-h)] z-20 -mx-[var(--gutter)] flex gap-2 overflow-x-auto bg-paper/90 px-[var(--gutter)] py-4 backdrop-blur-xl">
            {['All', ...GALLERY_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={filter === cat}
                onClick={() => setFilter(cat)}
                className={`relative min-h-11 shrink-0 rounded-full px-5 font-display text-xs font-medium uppercase tracking-[0.14em] transition-colors ${filter === cat ? 'text-white' : 'text-espresso/60 hover:text-espresso'}`}
              >
                {filter === cat && <motion.span layoutId="gallery-filter" className="absolute inset-0 rounded-full bg-red" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                <span className="relative">{cat === 'All' ? c?.allLabel || 'All' : cat}</span>
              </button>
            ))}
          </div>
          {(loading || error) && (
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" role="status">
              <span className="sr-only">{error ? 'The gallery is temporarily unavailable.' : 'Loading gallery'}</span>
              {[0, 1, 2, 3, 4, 5].map((i) => <SkBlock key={i} className={`${i % 2 ? 'aspect-square' : 'aspect-[3/4]'} rounded-[1.5rem]`} />)}
            </div>
          )}
          {!loading && !error && list.length === 0 && <p className="mt-10 text-espresso/60">{c?.emptyText}</p>}
          <motion.ul layout data-cm-source="gallery" className="mt-8 columns-1 gap-4 sm:columns-2 md:gap-6 lg:columns-3">
            <AnimatePresence>
              {list.map((item, i) => (
                <Tile key={item._id} item={item} index={i} onOpen={() => setOpen(i)} />
              ))}
            </AnimatePresence>
          </motion.ul>
        </div>
      </section>
      <Lightbox items={list} index={open} onClose={() => setOpen(null)} onChange={setOpen} />
    </>
  );
}
