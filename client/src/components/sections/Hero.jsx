import { useRef } from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { gsap, useGSAP } from '../../animations/gsap';
import SplitReveal from '../../animations/SplitReveal';
import MagneticButton from '../ui/MagneticButton';
import Photo from '../ui/Photo';
import FloatingBeans from '../ui/FloatingBeans';
import { usePointerParallax } from '../../animations/usePointerParallax';
import { BeanDot } from '../ui/SectionLabel';
import { useIntro } from '../../context/IntroContext';
import { useIsMobile, useReducedMotion } from '../../hooks/useMediaQuery';
import { useLenis } from '../../animations/SmoothScroll';
import { useContent } from '../../context/ContentContext';
import { Sk, SkLines, Txt } from '../ui/Skeleton';

const BEANS = [
  { x: 48, y: 9, s: 62, d: 26, r: 30 },
  { x: 43, y: 30, s: 44, d: 14, r: -50, m: false },
  { x: 46.5, y: 52, s: 84, d: 40, r: 75, m: false },
  { x: 62, y: 86, s: 74, d: 34, r: 15, m: false },
  { x: 91, y: 78, s: 118, d: 60, r: -30 },
  { x: 95, y: 12, s: 92, d: 46, r: 100 },
  { x: 70, y: 6, s: 40, d: 16, r: -10, m: false },
  { x: 36, y: 12, s: 34, d: 10, r: 45, blur: 1.5, m: false },
  { x: 40, y: 88, s: 50, d: 20, r: -80, m: false },
  { x: 2, y: 91, s: 96, d: 52, r: 20, blur: 2, m: false },
  { x: 90, y: 32, s: 46, d: 24, r: 12 },
];

export default function Hero() {
  const root = useRef(null);
  const { done } = useIntro();
  const mobile = useIsMobile();
  const reduced = useReducedMotion();
  const lenis = useLenis();
  const c = useContent('home');
  const ready = Boolean(c);

  useGSAP(
    () => {
      if (reduced) return;
      const scrub = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true };
      gsap.fromTo('[data-hero-photo]', { yPercent: 0 }, { yPercent: 8, ease: 'none', scrollTrigger: scrub });
      if (mobile) return;
      gsap.fromTo('[data-hero-inset]', { y: 0 }, { y: -90, ease: 'none', scrollTrigger: scrub });
      gsap.to('[data-hero-content]', {
        yPercent: -18,
        opacity: 0,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: '80% top', scrub: true },
      });
    },
    { scope: root, dependencies: [reduced, mobile] }
  );

  useGSAP(
    () => {
      if (!done || !ready) return;
      const tl = gsap.timeline({ delay: reduced ? 0 : 0.5 });
      tl.fromTo('[data-hero-fade]', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: reduced ? 0.01 : 1, stagger: 0.12, ease: 'expo.out' }, 0.9)
        .fromTo('[data-hero-cta]', { opacity: 0, y: 30, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: reduced ? 0.01 : 1, stagger: 0.1, ease: 'expo.out' }, 1.15)
        .fromTo('[data-hero-meta]', { opacity: 0 }, { opacity: 1, duration: 1, stagger: 0.1 }, 1.4);
    },
    { scope: root, dependencies: [done, reduced, ready] }
  );

  // Photos open like a shutter once the preloader is gone.
  useGSAP(
    () => {
      if (!done || reduced) return;
      gsap.fromTo('[data-hero-frame]', { clipPath: 'inset(100% 0% 0% 0% round 2rem)' }, { clipPath: 'inset(0% 0% 0% 0% round 2rem)', duration: 1.5, stagger: 0.25, ease: 'expo.inOut' });
    },
    { scope: root, dependencies: [done, reduced] }
  );

  usePointerParallax(root);

  const scrollToUniverse = (e) => {
    e.preventDefault();
    const target = document.getElementById('universe');
    if (lenis) lenis.scrollTo(target, { duration: 1.8 });
    else target?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <section data-cm-block="home" ref={root} className="relative w-full overflow-hidden bg-paper pt-[var(--nav-h)] md:h-[100svh] md:min-h-[700px]" aria-labelledby="hero-title">
      <div data-tilt="4" className="relative mx-[var(--gutter)] h-[40svh] min-h-[240px] md:absolute md:bottom-8 md:right-[var(--gutter)] md:top-[calc(var(--nav-h)+0.5rem)] md:mx-0 md:h-auto md:w-[45vw]">
        <div data-hero-frame className="absolute inset-0 overflow-hidden rounded-[2rem]">
          <div data-hero-photo className="absolute inset-x-0 -top-[8%] bottom-0">
            <div data-depth="16" className="absolute -inset-5">
              <div className="photo-drift absolute inset-0">
                <Photo src={c ? c.heroImage : undefined} alt={c?.heroImageAlt} eager sizes="(min-width: 768px) 60vw, 100vw" className="object-[72%_50%]" />
              </div>
            </div>
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-32 bg-gradient-to-t from-deep/70 to-transparent md:block" />
          <div data-hero-meta className="pointer-events-none absolute inset-x-8 bottom-6 hidden items-end justify-end gap-6 text-milk opacity-0 md:flex">
            <span className="label-tech hidden lg:block">{c?.verticalLabel}</span>
            <span className="relative h-12 w-px overflow-hidden bg-milk/30" aria-hidden="true">
              <span className="absolute inset-x-0 top-0 h-1/2 animate-[float-y_1.8s_ease-in-out_infinite] bg-milk" />
            </span>
          </div>
        </div>
        {(!c || c.heroInsetImage) && (
          <div data-hero-inset className="absolute -left-16 bottom-10 hidden aspect-[4/5] w-[30%] lg:block">
            <div data-hero-frame className="absolute inset-0 overflow-hidden rounded-[1.5rem] border-[6px] border-paper bg-paper">
              <Photo src={c ? c.heroInsetImage : undefined} alt={c?.heroInsetImageAlt} eager sizes="16vw" />
            </div>
          </div>
        )}
      </div>

      <FloatingBeans beans={BEANS} play={done} className="h-[calc(46svh+var(--nav-h))] md:h-auto" />

      <div data-hero-content className="container-x relative z-10 pb-14 pt-8 md:pointer-events-none md:flex md:h-full md:flex-col md:justify-center md:py-0 md:[&_a]:pointer-events-auto">
        <p data-hero-fade className={`label-tech mb-6 flex items-center gap-3 text-gold ${ready ? 'opacity-0' : ''}`}>
          <BeanDot /> <Txt v={c?.eyebrow} w="14ch" />
          <span className="hidden h-px w-12 bg-gold/40 sm:block md:hidden xl:block" />
          <span className="hidden text-espresso/50 sm:inline md:hidden xl:inline"><Txt v={c?.eyebrowSecondary} w="22ch" /></span>
        </p>
        <h1 id="hero-title" className="max-w-[11ch] font-display text-[clamp(2.6rem,12vw,4.5rem)] font-bold uppercase leading-[0.9] tracking-[-0.03em] text-espresso md:text-[clamp(2.8rem,min(5.7vw,11vh),7.5rem)]">
          {c ? (
            <SplitReveal
              trigger="none"
              play={done}
              delay={reduced ? 0 : 0.55}
              stagger={0.07}
              text={[
                { text: c.headlineLine1 },
                { text: c.headlineLine2, className: 'text-espresso/95' },
                { text: c.headlineAccent, className: 'text-red' },
              ].filter((l) => l.text)}
            />
          ) : (
            <span className="flex flex-col gap-3">
              <Sk w="9ch" />
              <Sk w="7ch" />
              <Sk w="8ch" />
            </span>
          )}
        </h1>
        <p data-hero-fade className={`mt-6 max-w-md text-base md:max-w-[34vw] lg:max-w-[26vw] leading-relaxed text-espresso/75 md:mt-8 md:text-lg ${ready ? 'opacity-0' : ''}`}>
          {c ? (
            <>
              {c.supporting}{' '}
              {c.supportingAccent && <span className="accent-italic text-xl text-gold md:text-2xl">{c.supportingAccent}</span>}
            </>
          ) : (
            <SkLines lines={2} />
          )}
        </p>
        <div className="mt-8 flex flex-col gap-3 xs:flex-row xs:flex-wrap sm:gap-4 md:max-w-[40vw] md:mt-10 lg:max-w-[42vw]">
          <div data-hero-cta className={ready ? 'opacity-0' : ''}>
            <MagneticButton href="#universe" onClick={scrollToUniverse} icon={ArrowDownRight} className="w-full xs:w-auto">
              <Txt v={c?.primaryCta} w="12ch" />
            </MagneticButton>
          </div>
          <div data-hero-cta className={ready ? 'opacity-0' : ''}>
            <MagneticButton to="/about" variant="ghost" icon={ArrowUpRight} className="w-full text-espresso xs:w-auto">
              <Txt v={c?.secondaryCta} w="14ch" />
            </MagneticButton>
          </div>
        </div>
      </div>

    </section>
  );
}
