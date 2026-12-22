import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import PhotoStage from '../ui/PhotoStage';
import FloatingBeans from '../ui/FloatingBeans';
import { gsap, useGSAP } from '../../animations/gsap';
import { usePointerParallax } from '../../animations/usePointerParallax';
import { useAutoAdvance } from '../../hooks/useAutoAdvance';
import { useReducedMotion } from '../../hooks/useMediaQuery';
import SectionLabel from '../ui/SectionLabel';
import SplitReveal from '../../animations/SplitReveal';
import { pad2 } from '../../utils/format';
import { useContent } from '../../context/ContentContext';
import { SkLines, Txt } from '../ui/Skeleton';

// Five chapters, each with its own full-width photo. Copy and photos come from the database.
const STATIONS = 5;

const BEANS = [
  { x: 52, y: 12, s: 58, d: 26, r: 20, m: false },
  { x: 94, y: 22, s: 120, d: 62, r: -40, blur: 2 },
  { x: 60, y: 66, s: 70, d: 34, r: 80, m: false },
  { x: 88, y: 58, s: 84, d: 44, r: 10 },
  { x: 46, y: 40, s: 40, d: 16, r: -70, m: false },
  { x: 72, y: 7, s: 36, d: 12, r: 50 },
];

export default function CoffeeUniverse() {
  const root = useRef(null);
  const [hold, setHold] = useState(false);
  const { active, select, playing, interval } = useAutoAdvance(root, STATIONS, { hold });
  const reduced = useReducedMotion();
  const c = useContent('universe');
  const CHAPTERS = Array.from({ length: STATIONS }, (_, i) => c?.chapters?.[i] || null);

  const go = (d) => select((active + d + CHAPTERS.length) % CHAPTERS.length);
  const ch = CHAPTERS[active];
  const loaded = Boolean(c);

  usePointerParallax(root);

  // The section starts as a rounded card and grows to full width as it scrolls in.
  useGSAP(
    () => {
      if (reduced) return;
      gsap.fromTo('[data-universe-frame]', { clipPath: 'inset(4% 2.5% 4% 2.5% round 3rem)' }, {
        clipPath: 'inset(0% 0% 0% 0% round 0rem)',
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top 95%', end: 'top 10%', scrub: true },
      });
    },
    { scope: root, dependencies: [reduced] }
  );

  return (
    <section data-cm-block="universe" id="universe" ref={root} className="relative overflow-hidden bg-paper" aria-labelledby="universe-title">
      <div
        data-universe-frame
        className="relative flex min-h-[100svh] flex-col overflow-hidden bg-deep md:min-h-[760px]"
      >
        <PhotoStage photos={CHAPTERS.map((x) => ({ image: x ? x.image : undefined, alt: x?.imageAlt }))} active={active} />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[60%] bg-gradient-to-b from-deep/85 via-deep/45 to-transparent md:h-1/3 md:from-deep/50 md:via-deep/20" />
        <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-3/5 bg-gradient-to-r from-deep/85 via-deep/45 to-transparent md:block" />
        <FloatingBeans beans={BEANS} />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-deep/70 to-transparent" />

        <div className="container-x pointer-events-none relative z-10 flex w-full min-w-0 flex-col gap-4 pt-20 md:pt-24">
          <div>
            <SectionLabel index="01" tone="photo"><Txt v={c?.label} w="14ch" /></SectionLabel>
            <h2 id="universe-title" className="heading-md mt-4 max-w-[14ch] text-milk">
              <SplitReveal text={[c?.headingLine1, { text: c?.headingAccent, className: 'text-[#e5b878]' }]} />
            </h2>
          </div>
          <p className="max-w-xs text-sm text-milk/85 md:text-base">
            {c ? c.intro : <SkLines lines={3} />}
          </p>
        </div>

        <div className="container-x pointer-events-none relative z-10 mt-auto flex w-full min-w-0 flex-col gap-5 pb-8 pt-[38svh] md:pb-10 md:pt-0">
          <div onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)} className="pointer-events-auto max-w-md rounded-3xl border border-espresso/10 bg-paper/95 p-6 md:p-8" aria-live={playing ? 'off' : 'polite'}>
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
                onClick={() => select(i)}
                className={`group relative min-h-12 shrink-0 overflow-hidden rounded-full border px-5 py-3 text-left backdrop-blur transition-colors md:rounded-2xl md:py-4 ${
                  active === i ? 'border-paper bg-paper text-espresso' : 'border-milk/30 bg-deep/45 text-milk/85 hover:border-milk/70 hover:text-milk'
                }`}
              >
                <span className={`label-tech mr-3 ${active === i ? 'text-red' : 'text-milk/60'}`}>{pad2(i + 1)}</span>
                <span className="font-display text-sm font-medium uppercase tracking-[0.12em]"><Txt v={chapter?.title} w="7ch" /></span>
                {active === i && (
                  <motion.span layoutId="universe-tab" className="absolute inset-x-5 bottom-0 h-0.5 bg-red/25 md:inset-x-4">
                    <span className="absolute inset-0 origin-left bg-red" style={playing ? { animation: `fill-x ${interval}ms linear both` } : undefined} />
                  </motion.span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
