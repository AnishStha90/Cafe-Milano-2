import { lazy, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ScrollTrigger, useGSAP } from '../../animations/gsap';
import SceneCanvas from '../three/SceneCanvas';
import SceneFallback from '../three/SceneFallback';
import SectionLabel from '../ui/SectionLabel';
import SplitReveal from '../../animations/SplitReveal';
import { useIsMobile } from '../../hooks/useMediaQuery';
import { pad2 } from '../../utils/format';

const UniverseScene = lazy(() => import('../three/scenes/UniverseScene'));

export const CHAPTERS = [
  { key: 'selection', title: 'Selection', kicker: 'It begins with the bean', body: 'Character, care and handling decide what reaches your cup. Every Cafe Milano coffee starts with a careful choice.' },
  { key: 'preparation', title: 'Preparation', kicker: 'Grinding unlocks flavour', body: 'Grind size and consistency shape every extraction. The right preparation lets the coffee speak.' },
  { key: 'aroma', title: 'Aroma', kicker: 'The first impression', body: 'Before the first sip, aroma tells the story: warm, sweet and roasted, rising from the cup.' },
  { key: 'brewing', title: 'Brewing', kicker: 'Water, time and pressure', body: 'Brewing turns ground coffee into something alive. Espresso, filter or something in between.' },
  { key: 'experience', title: 'Experience', kicker: 'The moment that matters', body: 'Then comes the part we care about most: the cup in your hands, and the people you share it with.' },
];

export default function CoffeeUniverse() {
  const [active, setActive] = useState(0);
  const root = useRef(null);
  const scroll = useRef(0.5);
  const mobile = useIsMobile();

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

  return (
    <section id="universe" ref={root} className="relative flex min-h-[100svh] flex-col overflow-hidden bg-[#160e0a] md:min-h-[760px]" aria-labelledby="universe-title">
      <SceneCanvas
        className="absolute inset-0"
        camera={{ position: [0, 1.2, 10.6], fov: 38 }}
        label={`Interactive 3D scene showing the ${ch.title} chapter`}
        fallback={<SceneFallback image="/media/fallback/universe-still.webp" />}
      >
        <UniverseScene active={active} onSelect={setActive} scrollRef={scroll} mobile={mobile} />
      </SceneCanvas>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-[#160e0a] via-[#160e0a]/70 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-[#160e0a] via-[#160e0a]/60 to-transparent" />

      <div className="container-x pointer-events-none relative z-10 flex w-full min-w-0 flex-col gap-4 pt-20 md:flex-row md:items-start md:justify-between md:pt-28">
        <div>
          <SectionLabel index="01">The coffee universe</SectionLabel>
          <h2 id="universe-title" className="heading-md mt-4 max-w-[14ch] text-cream">
            <SplitReveal text={['Explore the', { text: 'world of coffee', className: 'text-gold' }]} />
          </h2>
        </div>
        <p className="max-w-xs text-sm text-cream/65 md:mt-10 md:text-base">
          Five moments shape every cup. Select an object in the scene, or use the chapters below, to travel through them.
        </p>
      </div>

      <div className="container-x pointer-events-none relative z-10 mt-auto flex w-full min-w-0 flex-col gap-5 pb-8 pt-[38svh] md:pb-10 md:pt-0">
        <div className="pointer-events-auto max-w-md rounded-3xl border border-cream/10 bg-deep/70 p-6 backdrop-blur-xl md:p-8" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.div key={ch.key} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}>
              <p className="label-tech text-red">
                {pad2(active + 1)} / {pad2(CHAPTERS.length)} · {ch.kicker}
              </p>
              <h3 className="mt-3 font-display text-3xl font-bold uppercase tracking-tight text-cream md:text-4xl">{ch.title}</h3>
              <p className="mt-3 text-cream/70">{ch.body}</p>
            </motion.div>
          </AnimatePresence>
          <div className="mt-6 flex items-center gap-2">
            <button type="button" onClick={() => go(-1)} aria-label="Previous chapter" className="flex h-11 w-11 items-center justify-center rounded-full border border-cream/20 text-cream hover:border-red hover:text-red">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next chapter" className="flex h-11 w-11 items-center justify-center rounded-full border border-cream/20 text-cream hover:border-red hover:text-red">
              <ChevronRight className="h-5 w-5" />
            </button>
            <span className="ml-2 hidden text-sm text-cream/50 sm:inline">Tip: click an object in the scene</span>
          </div>
        </div>

        <div role="tablist" aria-label="Coffee chapters" className="no-scrollbar pointer-events-auto -mx-[var(--gutter)] flex gap-2 overflow-x-auto px-[var(--gutter)] md:mx-0 md:grid md:grid-cols-5 md:gap-3 md:px-0">
          {CHAPTERS.map((c, i) => (
            <button
              key={c.key}
              role="tab"
              type="button"
              aria-selected={active === i}
              onClick={() => setActive(i)}
              className={`group relative min-h-12 shrink-0 overflow-hidden rounded-full border px-5 py-3 text-left backdrop-blur transition-colors md:rounded-2xl md:py-4 ${
                active === i ? 'border-red bg-red/15 text-cream' : 'border-cream/15 bg-deep/40 text-cream/60 hover:border-cream/40 hover:text-cream'
              }`}
            >
              <span className="label-tech mr-3 text-red">{pad2(i + 1)}</span>
              <span className="font-display text-sm font-medium uppercase tracking-[0.12em]">{c.title}</span>
              {active === i && <motion.span layoutId="universe-tab" className="absolute inset-x-5 bottom-0 h-0.5 bg-red md:inset-x-4" />}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
