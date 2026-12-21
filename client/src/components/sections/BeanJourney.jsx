import { lazy, useEffect, useRef, useState } from 'react';
import { ScrollTrigger, useGSAP } from '../../animations/gsap';
import SceneCanvas from '../three/SceneCanvas';
import SceneFallback from '../three/SceneFallback';
import SectionLabel, { BeanDot } from '../ui/SectionLabel';
import SplitReveal from '../../animations/SplitReveal';
import { useIsMobile, useReducedMotion } from '../../hooks/useMediaQuery';
import { pad2 } from '../../utils/format';
import { useContent } from '../../context/ContentContext';
import { SkLines, Txt } from '../ui/Skeleton';
import { preloadWhenIdle } from '../../utils/preload';

const loadJourneyScene = () => import('../three/scenes/JourneyScene');
const JourneyScene = lazy(loadJourneyScene);

// Six steps match the six phases of JourneyScene. Copy comes from the database.
const STEP_COUNT = 6;
const useSteps = (c) => Array.from({ length: STEP_COUNT }, (_, i) => c?.steps?.[i] || null);

export default function BeanJourney() {
  const root = useRef(null);
  const progress = useRef(0);
  const [step, setStep] = useState(0);
  const mobile = useIsMobile();
  const reduced = useReducedMotion();
  const c = useContent('journey');
  const STEPS = useSteps(c);

  useGSAP(
    () => {
      if (reduced) return undefined;
      const st = ScrollTrigger.create({
        trigger: root.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (s) => {
          progress.current = s.progress;
          const i = Math.min(STEP_COUNT - 1, Math.floor(s.progress * STEP_COUNT));
          setStep((prev) => (prev === i ? prev : i));
        },
      });
      return () => st.kill();
    },
    { scope: root, dependencies: [reduced] }
  );

  useEffect(() => preloadWhenIdle(loadJourneyScene, 3000), []);

  if (reduced) return <ReducedJourney c={c} STEPS={STEPS} />;

  return (
    <section data-cm-block="journey" ref={root} className="relative h-[520vh] bg-paper md:h-[600vh]" aria-labelledby="journey-title">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <SceneCanvas
          className="absolute inset-0"
          camera={{ position: [0, 0, 6], fov: 36 }}
          label="Scroll-driven 3D sequence: a coffee bean becomes a cup of espresso"
          fallback={<SceneFallback image="/media/fallback/journey-still.webp" />}
        >
          <JourneyScene progressRef={progress} mobile={mobile} />
        </SceneCanvas>
        <div className="vignette pointer-events-none absolute inset-0" />

        <div className="container-x pointer-events-none relative z-10 flex h-full flex-col justify-between pt-[calc(var(--nav-h)+1.5rem)] pb-8 md:pb-12">
          <div>
            <SectionLabel index="02"><Txt v={c?.label} w="12ch" /></SectionLabel>
            <h2 id="journey-title" className="heading-md mt-4 max-w-[16ch] text-espresso">
              <SplitReveal text={[c?.headingLine1, { text: c?.headingAccent, className: 'text-red' }]} start="top 60%" />
            </h2>
          </div>

          <div className="flex items-end justify-between gap-6">
            <div className="max-w-sm" aria-live="polite">
              {STEPS.map((s, i) => (
                <div
                  key={i}
                  className={`transition-all duration-700 ease-out-expo ${step === i ? 'translate-y-0 opacity-100' : 'pointer-events-none absolute translate-y-6 opacity-0'}`}
                  aria-hidden={step !== i}
                >
                  <p className="font-display text-7xl font-bold leading-none text-outline-soft md:text-9xl">{pad2(i + 1)}</p>
                  <h3 className="mt-2 font-display text-2xl font-bold uppercase tracking-tight text-espresso md:text-3xl"><Txt v={s?.title} w="9ch" /></h3>
                  <p className="mt-2 text-espresso/70">{s ? s.body : <SkLines lines={2} />}</p>
                </div>
              ))}
            </div>
            <ol className="flex flex-col items-center gap-3" aria-label="Sequence progress">
              {STEPS.map((s, i) => (
                <li key={i} className="flex items-center gap-3">
                  <span className={`label-tech hidden transition-opacity md:inline ${step === i ? 'text-espresso opacity-100' : 'opacity-0'}`}>{s?.title}</span>
                  <BeanDot className={`transition-all duration-500 ${step === i ? 'h-5 w-4 opacity-100' : step > i ? 'opacity-70' : 'opacity-25'}`} />
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

function ReducedJourney({ c, STEPS }) {
  return (
    <section data-cm-block="journey" className="bg-paper py-24" aria-labelledby="journey-title">
      <div className="container-x">
        <SectionLabel index="02"><Txt v={c?.label} w="12ch" /></SectionLabel>
        <h2 id="journey-title" className="heading-md mt-4 max-w-[16ch] text-espresso">
          <Txt v={c?.headingLine1} w="8ch" /> <span className="text-red"><Txt v={c?.headingAccent} w="10ch" /></span>
        </h2>
        <ol className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={i} className="rounded-3xl border border-espresso/10 p-6">
              <p className="font-display text-5xl font-bold text-outline-soft">{pad2(i + 1)}</p>
              <h3 className="mt-3 font-display text-xl font-bold uppercase text-espresso"><Txt v={s?.title} w="9ch" /></h3>
              <p className="mt-2 text-espresso/70">{s ? s.body : <SkLines lines={2} />}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
