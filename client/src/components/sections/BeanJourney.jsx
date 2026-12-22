import { useRef, useState } from 'react';
import { gsap, useGSAP } from '../../animations/gsap';
import Photo from '../ui/Photo';
import Logo from '../ui/Logo';
import SectionLabel, { BeanDot } from '../ui/SectionLabel';
import SplitReveal from '../../animations/SplitReveal';
import { useReducedMotion } from '../../hooks/useMediaQuery';
import { pad2 } from '../../utils/format';
import { useContent } from '../../context/ContentContext';
import { SkLines, Txt } from '../ui/Skeleton';

// Six steps, each with its own photo. Copy and photos come from the database.
const STEP_COUNT = 6;
const WIPE = 0.45; // share of a step spent sliding the next photo in
const useSteps = (c) => Array.from({ length: STEP_COUNT }, (_, i) => c?.steps?.[i] || null);

export default function BeanJourney() {
  const root = useRef(null);
  const [step, setStep] = useState(0);
  const reduced = useReducedMotion();
  const c = useContent('journey');
  const STEPS = useSteps(c);

  useGSAP(
    () => {
      if (reduced) return;
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          onUpdate: (s) => setStep(Math.min(STEP_COUNT - 1, Math.floor(s.progress * STEP_COUNT))),
        },
      });
      // Each photo slides up over the previous one, centred on the moment the text changes.
      gsap.utils.toArray('[data-step-photo]', root.current).forEach((layer, i) => {
        const at = i - WIPE / 2;
        if (i > 0) tl.fromTo(layer, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: WIPE }, at);
        tl.fromTo(layer.firstElementChild, { scale: 1.16 }, { scale: 1, duration: 1 + WIPE }, Math.max(0, at));
      });
      tl.set({}, {}, STEP_COUNT);
    },
    { scope: root, dependencies: [reduced], revertOnUpdate: true }
  );

  if (reduced) return <ReducedJourney c={c} STEPS={STEPS} />;

  return (
    <section data-cm-block="journey" ref={root} className="relative h-[420vh] bg-paper md:h-[480vh]" aria-labelledby="journey-title">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="container-x flex h-full flex-col gap-5 pb-6 pt-[calc(var(--nav-h)+1rem)] md:grid md:grid-cols-12 md:grid-rows-[auto_1fr] md:gap-x-10 md:pb-10">
          <div className="md:col-span-5">
            <SectionLabel index="02"><Txt v={c?.label} w="12ch" /></SectionLabel>
            <h2 id="journey-title" className="heading-md mt-4 max-w-[16ch] text-espresso">
              <SplitReveal text={[c?.headingLine1, { text: c?.headingAccent, className: 'text-red' }]} start="top 60%" />
            </h2>
          </div>

          <div className="relative min-h-0 flex-1 overflow-hidden rounded-[2rem] bg-stage md:col-span-7 md:col-start-6 md:row-span-2 md:row-start-1">
            {STEPS.map((s, i) => (
              <div key={i} data-step-photo aria-hidden={step !== i} className="absolute inset-0 overflow-hidden" style={i > 0 ? { clipPath: 'inset(100% 0% 0% 0%)' } : undefined}>
                <div className="absolute inset-0">
                  <Photo src={s ? s.image : undefined} alt={s?.imageAlt} sizes="(min-width: 768px) 85vw, 130vw" />
                </div>
              </div>
            ))}
            <div className={`pointer-events-none absolute bottom-4 right-4 rounded-2xl bg-paper p-3 transition-all duration-700 ease-out-expo md:bottom-8 md:right-8 md:p-5 ${step === STEP_COUNT - 1 ? 'opacity-100' : 'translate-y-6 opacity-0'}`} aria-hidden="true">
              <Logo alt="" className="h-14 md:h-24" />
            </div>
          </div>

          <div className="md:col-span-5 md:self-end">
            <div className="relative min-h-[8.5rem] max-w-sm md:min-h-[17rem]" aria-live="polite">
              {STEPS.map((s, i) => (
                <div
                  key={i}
                  className={`absolute inset-x-0 top-0 transition-all duration-700 ease-out-expo md:bottom-0 md:top-auto ${step === i ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-6 opacity-0'}`}
                  aria-hidden={step !== i}
                >
                  <p className="font-display text-xl font-bold leading-none text-red md:text-9xl md:text-transparent md:[-webkit-text-stroke:1px_var(--th-outline)]">{pad2(i + 1)}</p>
                  <h3 className="mt-2 font-display text-2xl font-bold uppercase tracking-tight text-espresso md:text-3xl"><Txt v={s?.title} w="9ch" /></h3>
                  <p className="mt-2 text-espresso/70">{s ? s.body : <SkLines lines={2} />}</p>
                </div>
              ))}
            </div>
            <ol className="mt-3 flex h-7 items-center gap-3 md:mt-6" aria-label="Sequence progress">
              {STEPS.map((s, i) => (
                <li key={i} aria-current={step === i ? 'step' : undefined}>
                  <span className="sr-only">{s?.title}</span>
                  <BeanDot className={`transition-all duration-500 ${step === i ? 'h-7 w-5' : step > i ? 'h-4 w-3 opacity-80' : 'h-4 w-3 opacity-30'}`} />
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
            <li key={i} className="overflow-hidden rounded-3xl border border-espresso/10">
              <div className="relative aspect-[3/2]">
                <Photo src={s ? s.image : undefined} alt={s?.imageAlt} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
              </div>
              <div className="p-6">
                <p className="font-display text-5xl font-bold text-outline-soft">{pad2(i + 1)}</p>
                <h3 className="mt-3 font-display text-xl font-bold uppercase text-espresso"><Txt v={s?.title} w="9ch" /></h3>
                <p className="mt-2 text-espresso/70">{s ? s.body : <SkLines lines={2} />}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
