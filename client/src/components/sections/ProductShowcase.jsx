import { lazy, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Briefcase } from 'lucide-react';
import SceneCanvas from '../three/SceneCanvas';
import SectionLabel from '../ui/SectionLabel';
import SplitReveal from '../../animations/SplitReveal';
import MagneticButton from '../ui/MagneticButton';
import DemoBadge from '../ui/DemoBadge';
import RoastMeter from '../ui/RoastMeter';
import { useApi } from '../../hooks/useApi';
import { useIsMobile } from '../../hooks/useMediaQuery';
import { publicService } from '../../services/publicService';
import { pad2 } from '../../utils/format';
import { useContent } from '../../context/ContentContext';
import { Txt } from '../ui/Skeleton';
import ProductSkeleton from '../ui/ProductSkeleton';

const ProductScene = lazy(() => import('../three/scenes/ProductScene'));

export default function ProductShowcase({ headline = true, limit }) {
  const { data: products, loading, error } = useApi(() => publicService.products(), [], { retryMs: 15000 });
  const c = useContent('products-section');
  const [index, setIndex] = useState(0);
  const mobile = useIsMobile();
  const drag = useRef(0);
  const list = (products || []).slice(0, limit || undefined);
  const product = list[index];

  useEffect(() => {
    if (index >= list.length && list.length) setIndex(0);
  }, [list.length, index]);

  // Drag-to-rotate on the 3D stage (pointer + touch).
  const dragState = useRef(null);
  const onDown = (e) => {
    dragState.current = { x: e.clientX, start: drag.current };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e) => {
    if (!dragState.current) return;
    drag.current = dragState.current.start + (e.clientX - dragState.current.x) * 0.012;
  };
  const onUp = () => {
    dragState.current = null;
  };

  return (
    <section data-cm-block="products-section" className="relative overflow-hidden bg-cream py-20 text-espresso md:py-32" aria-labelledby="products-title">
      <div className="container-x">
        {headline && (
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <SectionLabel index="03" tone="dark"><Txt v={c?.label} w="8ch" /></SectionLabel>
              <h2 id="products-title" className="heading-lg mt-5 max-w-[13ch]">
                <SplitReveal text={[c?.headingLine1, { text: c?.headingAccent, className: 'text-red' }]} />
              </h2>
            </div>
            <Link to="/coffee" className="label-tech group inline-flex min-h-11 items-center gap-2 text-espresso/70 hover:text-red">
              <Txt v={c?.viewAll} w="10ch" /> <ArrowUpRight className="h-4 w-4 transition-transform group-hover:rotate-45" aria-hidden="true" />
            </Link>
          </div>
        )}

        {/* Loading, or the API/database is unavailable: skeleton only, never stale data. */}
        {(loading || error) && <ProductSkeleton unavailable={Boolean(error)} />}
        {!loading && !error && list.length === 0 && c?.emptyText && (
          <p className="mt-12 rounded-3xl border border-espresso/10 p-8 text-center text-espresso/70">{c.emptyText}</p>
        )}

        {product && (
          <div data-cm-source="products" className="mt-12 grid grid-cols-1 gap-6 lg:mt-16 lg:grid-cols-12 lg:gap-8">
            {/* 3D stage */}
            <div
              className="relative h-[440px] touch-pan-y select-none overflow-hidden rounded-[2rem] bg-[#f1e4d3] sm:h-[520px] lg:col-span-7 lg:h-[640px]"
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              data-cursor-label="Drag"
            >
              <SceneCanvas
                className="absolute inset-0"
                camera={{ position: [0, 0.2, 6.2], fov: 35 }}
                label={`3D packaging for ${product.name}`}
                fallback={<div className="flex h-full items-center justify-center text-espresso/60">{product.name}</div>}
              >
                <ProductScene product={product} mobile={mobile} dragRef={drag} />
              </SceneCanvas>
              <div className="grain pointer-events-none absolute inset-0" />
              <div className="pointer-events-none absolute left-6 top-6 flex items-center gap-3">
                <span className="label-tech text-espresso/50">{pad2(index + 1)} / {pad2(list.length)}</span>
                {product.isDemo && <DemoBadge />}
              </div>
              <p className="label-tech pointer-events-none absolute bottom-6 left-6 text-espresso/40">{c?.dragHint}</p>
              <AnimatePresence mode="wait">
                <motion.p
                  key={product._id}
                  className="pointer-events-none absolute -bottom-4 right-4 font-display text-[22vw] font-bold uppercase leading-none text-espresso/[0.04] lg:text-[11vw]"
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -40 }}
                  transition={{ duration: 0.6 }}
                  aria-hidden="true"
                >
                  {(product.roastLevel || 'Roast').split('-')[0]}
                </motion.p>
              </AnimatePresence>
            </div>

            {/* Info panel */}
            <div className="flex flex-col lg:col-span-5">
              <div role="tablist" aria-label="Choose a coffee" className="no-scrollbar -mx-[var(--gutter)] flex gap-2 overflow-x-auto px-[var(--gutter)] pb-2 lg:mx-0 lg:flex-col lg:px-0">
                {list.map((p, i) => (
                  <button
                    key={p._id}
                    type="button"
                    role="tab"
                    aria-selected={i === index}
                    onClick={() => setIndex(i)}
                    className={`group flex min-h-12 shrink-0 items-center gap-4 rounded-full border px-5 py-3 text-left transition-all duration-500 ease-out-expo lg:rounded-2xl lg:py-4 ${
                      i === index ? 'border-espresso bg-espresso text-cream' : 'border-espresso/15 hover:border-espresso/50'
                    }`}
                  >
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: p.accentColor }} aria-hidden="true" />
                    <span className="font-display text-sm font-medium uppercase tracking-[0.1em]">{p.name}</span>
                    <span className="label-tech ml-auto hidden opacity-50 lg:inline">{pad2(i + 1)}</span>
                  </button>
                ))}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={product._id}
                  className="mt-8 flex flex-1 flex-col"
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                >
                  <p className="label-tech text-espresso/50">{product.brand} · {product.coffeeType || 'Coffee'}</p>
                  <h3 className="mt-3 font-display text-4xl font-bold uppercase leading-[0.95] tracking-tight md:text-5xl">{product.name}</h3>
                  <p className="mt-4 text-espresso/70">{product.tagline || product.description}</p>

                  <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-espresso/10 pt-6 text-sm">
                    <div>
                      <dt className="label-tech text-espresso/50">Origin</dt>
                      <dd className="mt-1.5 font-medium">{product.origin || 'To be confirmed'}</dd>
                    </div>
                    <div>
                      <dt className="label-tech text-espresso/50">Packaging</dt>
                      <dd className="mt-1.5 font-medium">{product.packaging || 'To be confirmed'}</dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="label-tech text-espresso/50">Roast level</dt>
                      <dd className="mt-2"><RoastMeter level={product.roastLevel} /></dd>
                    </div>
                    {product.tastingNotes?.length > 0 && (
                      <div className="col-span-2">
                        <dt className="label-tech text-espresso/50">Tasting notes</dt>
                        <dd className="mt-2 flex flex-wrap gap-2">
                          {product.tastingNotes.map((n, i) => (
                            <motion.span key={n} className="chip border-espresso/15" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.07 }}>
                              {n}
                            </motion.span>
                          ))}
                        </dd>
                      </div>
                    )}
                  </dl>

                  <div className="mt-auto flex flex-col gap-3 pt-8 xs:flex-row">
                    <MagneticButton to={`/coffee/${product.slug}`} variant="dark" icon={ArrowUpRight}><Txt v={c?.exploreCta} w="10ch" /></MagneticButton>
                    <MagneticButton
                      to={`/contact?category=wholesale&product=${encodeURIComponent(product.name)}`}
                      variant="ghost"
                      icon={Briefcase}
                      className="text-espresso"
                    >
                      <Txt v={c?.enquiryCta} w="10ch" />
                    </MagneticButton>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
