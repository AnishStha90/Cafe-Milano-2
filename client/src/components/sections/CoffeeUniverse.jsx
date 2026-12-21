import { lazy, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ScrollTrigger, useGSAP } from '../../animations/gsap';
import SceneCanvas from '../three/SceneCanvas';
import SceneFallback from '../three/SceneFallback';
import SectionLabel from '../ui/SectionLabel';
import SplitReveal from '../../animations/SplitReveal';
import { useIsMobile } from '../../hooks/useMediaQuery';
import { pad2 } from '../../utils/format';
import { useContent } from '../../context/ContentContext';
import { SkLines, Txt } from '../ui/Skeleton';
import { preloadWhenIdle } from '../../utils/preload';

const loadUniverseScene = () => import('../three/scenes/UniverseScene');
const UniverseScene = lazy(loadUniverseScene);

// Five chapters, one per 3D station in UniverseScene. Copy comes from the database.
const STATIONS = 5;

export default function CoffeeUniverse() {
  const [active, setActive] = useState(0);
  const root = useRef(null);
  const scroll = useRef(0.5);
  const mobile = useIsMobile();
  const c = useContent('universe');
  const CHAPTERS = Array.from({ length: STATIONS }, (_, i) => c?.chapters?.[i] || null);

  useGSAP(
    () => {
      const st = ScrollTrigger.create({
        trigger: root.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (s) => {
          scroll.current = s.progress;
        },
      });
      return () => st.kill();
    },
    { scope: root }
  );

  const go = (d) => setActive((a) => (a + d + CHAPTERS.length) % CHAPTERS.length);
  const ch = CHAPTERS[active];
  const loaded = Boolean(c);

  // Fetch the scene's code as soon as the browser is idle after the page loads,
  // so it is already downloaded by the time the visitor scrolls here.
  useEffect(() => preloadWhenIdle(loadUniverseScene), []);

  return (
    <section data-cm-block="universe" id="universe" ref={root} className="relative flex min-h-[100svh] flex-col overflow-hidden bg-paper md:min-h-[760px]" aria-labelledby="universe-title">
      <SceneCanvas
        className="absolute inset-0"
        camera={{ position: [0, 1.2, 10.6], fov: 38 }}
        label={`Interactive 3D scene showing the ${ch?.title || 'selected'} chapter`}
        fallback={<SceneFallback image="/media/fallback/universe-still.webp" />}
        poster={<SceneFallback image="/media/fallback/universe-still.webp" />}
      >
        <UniverseScene active={active} onSelect={setActive} scrollRef={scroll} mobile={mobile} />
      </SceneCanvas>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-paper via-paper/70 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-paper via-paper/60 to-transparent" />

      <div className="container-x pointer-events-none relative z-10 flex w-full min-w-0 flex-col gap-4 pt-20 md:flex-row md:items-start md:justify-between md:pt-28">
        <div>
          <SectionLabel index="01"><Txt v={c?.label} w="14ch" /></SectionLabel>
          <h2 id="universe-title" className="heading-md mt-4 max-w-[14ch] text-espresso">
            <SplitReveal text={[c?.headingLine1, { text: c?.headingAccent, className: 'text-gold' }]} />
          </h2>
        </div>
        <p className="max-w-xs text-sm text-espresso/65 md:mt-10 md:text-base">
          {c ? c.intro : <SkLines lines={3} />}
        </p>
      </div>

      <div className="container-x pointer-events-none relative z-10 mt-auto flex w-full min-w-0 flex-col gap-5 pb-8 pt-[38svh] md:pb-10 md:pt-0">
        <div className="pointer-events-auto max-w-md rounded-3xl border border-espresso/10 bg-paper/70 p-6 backdrop-blur-xl md:p-8" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.div key={`${active}-${loaded}`} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}>
              <p className="label-tech text-red">
                {pad2(active + 1)} / {pad2(CHAPTERS.length)} · <Txt v={ch?.kicker} w="14ch" />
              </p>
              <h3 className="mt-3 font-display text-3xl font-bold uppercase tracking-tight text-espresso md:text-4xl"><Txt v={ch?.title} w="8ch" /></h3>
              <p className="mt-3 text-espresso/70">{ch ? ch.body : <SkLines lines={2} />}</p>
            </motion.div>
          </AnimatePresence>
          <div className="mt-6 flex items-center gap-2">
            <button type="button" onClick={() => go(-1)} aria-label="Previous chapter" className="flex h-11 w-11 items-center justify-center rounded-full border border-espresso/20 text-espresso hover:border-red hover:text-red">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next chapter" className="flex h-11 w-11 items-center justify-center rounded-full border border-espresso/20 text-espresso hover:border-red hover:text-red">
              <ChevronRight className="h-5 w-5" />
            </button>
            <span className="ml-2 hidden text-sm text-espresso/50 sm:inline">{c?.tip}</span>
          </div>
        </div>

        <div role="tablist" aria-label="Coffee chapters" className="no-scrollbar pointer-events-auto -mx-[var(--gutter)] flex gap-2 overflow-x-auto px-[var(--gutter)] md:mx-0 md:grid md:grid-cols-5 md:gap-3 md:px-0">
          {CHAPTERS.map((chapter, i) => (
            <button
              key={i}
              role="tab"
              type="button"
              aria-selected={active === i}
              onClick={() => setActive(i)}
              className={`group relative min-h-12 shrink-0 overflow-hidden rounded-full border px-5 py-3 text-left backdrop-blur transition-colors md:rounded-2xl md:py-4 ${
                active === i ? 'border-red bg-red/15 text-espresso' : 'border-espresso/15 bg-paper/40 text-espresso/60 hover:border-espresso/40 hover:text-espresso'
              }`}
            >
              <span className="label-tech mr-3 text-red">{pad2(i + 1)}</span>
              <span className="font-display text-sm font-medium uppercase tracking-[0.12em]"><Txt v={chapter?.title} w="7ch" /></span>
              {active === i && <motion.span layoutId="universe-tab" className="absolute inset-x-5 bottom-0 h-0.5 bg-red md:inset-x-4" />}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
