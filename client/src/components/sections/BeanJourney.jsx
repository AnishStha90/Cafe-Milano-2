import { useMemo, useRef, useState } from 'react';
import { gsap, useGSAP } from '../../animations/gsap';
import Photo from '../ui/Photo';
import Logo from '../ui/Logo';
import SectionLabel, { BeanDot } from '../ui/SectionLabel';
import { beanSrc } from '../ui/FloatingBeans';
import SplitReveal from '../../animations/SplitReveal';
import { useIsMobile, useReducedMotion } from '../../hooks/useMediaQuery';
import { pad2 } from '../../utils/format';
import { useContent } from '../../context/ContentContext';
import { SkLines, Txt } from '../ui/Skeleton';

/*
 * Six steps, told as one continuous scroll animation made only from photographs:
 * a bean turns, multiplies, falls into the grind, becomes an espresso pour, closes
 * into a cup and opens onto the final photo. Copy and photos come from the database.
 */
const STEP_COUNT = 6;
const FULL = 'circle(75% at 50% 50%)';
const CLOSED = 'circle(0% at 50% 50%)';
const useSteps = (c) => Array.from({ length: STEP_COUNT }, (_, i) => c?.steps?.[i] || null);

// Fixed pseudo-random spread, so the animation looks the same on every visit.
const rand = (n) => {
  const x = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};
const makeBeans = (count) =>
  Array.from({ length: count }, (_, i) => {
    const angle = i * 2.39996; // golden angle: even spread, no visible pattern
    const radius = Math.sqrt((i + 0.5) / count);
    return { angle, radius, ring: (i / count) * Math.PI * 2, scale: 0.65 + rand(i) * 0.6, spin: rand(i + 50) * 360, delay: rand(i + 90) * 0.25 };
  });

export default function BeanJourney() {
  const root = useRef(null);
  const [step, setStep] = useState(0);
  const reduced = useReducedMotion();
  const mobile = useIsMobile();
  const beans = useMemo(() => makeBeans(mobile ? 18 : 32), [mobile]);
  const stage = useRef(null);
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
          scrub: 0.5,
          invalidateOnRefresh: true,
          onUpdate: (s) => setStep(Math.min(STEP_COUNT - 1, Math.floor(s.progress * STEP_COUNT))),
        },
      });
      const w = () => stage.current.clientWidth;
      const h = () => stage.current.clientHeight;
      const unit = () => Math.min(w(), h());
      const sprites = gsap.utils.toArray('[data-j-bean]', root.current);

      // 01 One bean turns in space…
      tl.fromTo('[data-j-hero]', { rotation: -40, scale: 0.86 }, { rotation: 190, scale: 1.08, duration: 0.9 }, 0)
        .to('[data-j-hero]', { rotation: 330, scale: 0.2, duration: 0.45, ease: 'power2.in' }, 0.9)
        .to('[data-j-hero]', { opacity: 0, duration: 0.08 }, 1.27);

      sprites.forEach((el, i) => {
        const b = beans[i];
        const x = () => Math.cos(b.angle) * b.radius * w() * 0.5;
        const y = () => Math.sin(b.angle) * b.radius * h() * 0.48;
        // 02 …bursts into many…
        tl.fromTo(el, { x: 0, y: 0, scale: 0, rotation: b.spin, opacity: 1 }, { x, y, scale: b.scale, rotation: b.spin + 200, duration: 0.55, ease: 'power3.out' }, 0.95 + b.delay * 0.6)
          .to(el, { y: () => y() - 14, rotation: b.spin + 250, duration: 0.35 }, 1.52 + b.delay * 0.4)
          // 03 …that fall into the grind.
          .to(el, { x: () => x() * 0.12, y: () => h() * 0.04, scale: 0.12, rotation: b.spin + 520, duration: 0.45, ease: 'power2.in' }, 1.85 + b.delay)
          .to(el, { opacity: 0, duration: 0.05 }, 2.27 + b.delay)
          // 05 They come back around the finished cup…
          .set(el, { x: 0, y: 0, scale: 0.2 }, 3.7)
          .to(el, { opacity: 1, duration: 0.05 }, 3.98)
          .to(el, { x: () => Math.cos(b.ring) * unit() * (0.44 + (i % 3) * 0.05), y: () => Math.sin(b.ring) * unit() * (0.44 + (i % 3) * 0.05), scale: b.scale * 0.72, rotation: b.spin + 760, duration: 0.45, ease: 'power3.out' }, 4)
          // 06 …and fly out as the last photo opens.
          .to(el, { x: () => Math.cos(b.ring) * w() * 0.9, y: () => Math.sin(b.ring) * h() * 0.9, scale: b.scale * 1.5, rotation: b.spin + 1000, duration: 0.5, ease: 'power2.in' }, 4.8)
          .to(el, { opacity: 0, duration: 0.2 }, 5.05);
      });

      const photo = (name, from, to) => tl.fromTo(`[data-j-photo="${name}"] [data-j-zoom]`, { scale: 1.35 }, { scale: 1, duration: to - from }, from);
      tl.fromTo('[data-j-photo="grind"]', { clipPath: CLOSED }, { clipPath: FULL, duration: 0.55, ease: 'power2.inOut' }, 1.95);
      photo('grind', 1.95, 3.2);
      // 04 The espresso pour rises over the grind.
      tl.fromTo('[data-j-photo="pour"]', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.5, ease: 'power2.inOut' }, 2.75)
        .set('[data-j-photo="grind"]', { autoAlpha: 0 }, 3.3)
        .fromTo('[data-j-iris]', { clipPath: FULL }, { clipPath: CLOSED, duration: 0.5, ease: 'power2.inOut', immediateRender: false }, 3.7);
      photo('pour', 2.75, 4);
      // 05 The pour closes into a real cup, seen from above.
      tl.fromTo('[data-j-cup]', { scale: 0, rotation: -200 }, { scale: 1, rotation: -20, duration: 0.6, ease: 'power2.out' }, 3.72)
        .to('[data-j-cup]', { rotation: 30, duration: 0.5 }, 4.32)
        .to('[data-j-ring]', { rotation: 50, duration: 1.2 }, 4)
        .to('[data-j-cup]', { scale: 1.5, rotation: 70, duration: 0.5, ease: 'power2.in' }, 4.82)
        .to('[data-j-cup]', { opacity: 0, duration: 0.15 }, 5.15);
      tl.fromTo('[data-j-photo="end"]', { clipPath: CLOSED }, { clipPath: FULL, duration: 0.5, ease: 'power2.inOut' }, 4.85);
      photo('end', 4.85, 6);
      tl.set({}, {}, STEP_COUNT);
    },
    { scope: root, dependencies: [reduced, beans], revertOnUpdate: true }
  );

  if (reduced) return <ReducedJourney c={c} STEPS={STEPS} />;

  return (
    <section data-cm-block="journey" ref={root} className="relative h-[520vh] bg-paper md:h-[600vh]" aria-labelledby="journey-title">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="container-x flex h-full flex-col gap-5 pb-6 pt-[calc(var(--nav-h)+1rem)] md:grid md:grid-cols-12 md:grid-rows-[auto_1fr] md:gap-x-10 md:pb-10">
          <div className="md:col-span-5">
            <SectionLabel index="02"><Txt v={c?.label} w="12ch" /></SectionLabel>
            <h2 id="journey-title" className="heading-md mt-4 max-w-[16ch] text-espresso">
              <SplitReveal text={[c?.headingLine1, { text: c?.headingAccent, className: 'text-red' }]} start="top 60%" />
            </h2>
          </div>

          <div ref={stage} className="relative min-h-0 flex-1 [container-type:size] md:col-span-7 md:col-start-6 md:row-span-2 md:row-start-1">
            <JourneyPhoto name="grind" step={STEPS[2]} hidden={step !== 2} />
            <div className="absolute inset-0 overflow-hidden rounded-[2rem]">
              <div data-j-iris className="absolute inset-0">
                <JourneyPhoto name="pour" step={STEPS[3]} hidden={step !== 3} from={{ clipPath: 'inset(100% 0% 0% 0%)' }} />
              </div>
            </div>
            <div className="pointer-events-none absolute left-1/2 top-1/2" aria-hidden="true">
              {/* The cup turns around the centre of its rim, not of the image (which includes the handle). */}
              <img data-j-cup src="/media/cutouts/cup-top.webp" alt="" draggable="false" className="absolute h-[68cqmin] max-w-none" style={{ left: '-33.9cqmin', top: '-34cqmin', transformOrigin: '37.7% 50%', transform: 'scale(0)' }} />
              <div data-j-hero className="absolute h-0 w-0">
                <img src="/media/cutouts/bean-large.webp" alt="" draggable="false" className="bean-float h-[74cqmin] max-w-none -translate-x-1/2 -translate-y-1/2" />
              </div>
              <div data-j-ring className="absolute h-0 w-0">
                {beans.map((_, i) => (
                  <img key={i} data-j-bean src={beanSrc(i)} alt="" draggable="false" className="absolute -left-[6cqmin] -top-[7.5cqmin] w-[12cqmin] max-w-none md:-left-[5cqmin] md:-top-[6.5cqmin] md:w-[10cqmin]" style={{ transform: 'scale(0)' }} />
                ))}
              </div>
            </div>
            <JourneyPhoto name="end" step={STEPS[5]} hidden={step !== 5} />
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

function JourneyPhoto({ name, step, hidden, from = { clipPath: CLOSED } }) {
  return (
    <div data-j-photo={name} aria-hidden={hidden} className="absolute inset-0 overflow-hidden rounded-[2rem]" style={from}>
      <div data-j-zoom className="absolute inset-0">
        <Photo src={step ? step.image : undefined} alt={step?.imageAlt} sizes="(min-width: 768px) 85vw, 130vw" />
      </div>
    </div>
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
