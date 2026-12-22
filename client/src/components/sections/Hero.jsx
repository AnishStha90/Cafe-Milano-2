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
import { heroOverPhoto, isFullHero } from '../../utils/hero';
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

// Full-screen photo: the beans stay around the edges, clear of the cup and the text.
const BEANS_FULL = [
  { x: 88, y: 15, s: 78, d: 40, r: 30 },
  { x: 43, y: 17, s: 44, d: 16, r: -50, m: 'wide' },
  { x: 92, y: 40, s: 58, d: 30, r: 75 },
  { x: 47, y: 84, s: 88, d: 42, r: 15, m: 'wide' },
  { x: 90, y: 74, s: 124, d: 62, r: -30, m: 'wide' },
  { x: 3, y: 17, s: 58, d: 26, r: 100 },
  { x: 72, y: 13, s: 38, d: 14, r: -10, m: 'wide' },
  { x: 29, y: 15, s: 34, d: 10, r: 45, blur: 1.5, m: 'wide' },
  { x: 36, y: 90, s: 46, d: 20, r: -80, m: 'wide' },
  { x: 1, y: 88, s: 100, d: 54, r: 20, blur: 2, m: 'wide' },
  { x: 82, y: 88, s: 44, d: 22, r: 12, m: 'wide' },
];

export default function Hero() {
  const root = useRef(null);
  const { done } = useIntro();
  const mobile = useIsMobile();
  const reduced = useReducedMotion();
  const lenis = useLenis();
  const c = useContent('home');
  const ready = Boolean(c);
  const full = isFullHero(c); // photo layout, chosen in admin
  const over = heroOverPhoto(c); // text sits on the photo

  useGSAP(
    () => {
      if (reduced) return;
      const scrub = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true };
      gsap.fromTo('[data-hero-photo]', { yPercent: 0 }, { yPercent: 8, ease: 'none', scrollTrigger: scrub });
      if (mobile) return;
      if (!full) gsap.fromTo('[data-hero-inset]', { y: 0 }, { y: -90, ease: 'none', scrollTrigger: scrub });
      gsap.to('[data-hero-content]', {
        yPercent: -18,
        opacity: 0,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: '80% top', scrub: true },
      });
    },
    { scope: root, dependencies: [reduced, mobile, full], revertOnUpdate: true }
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
      const round = full ? '0rem' : '2rem';
      gsap.fromTo('[data-hero-frame]', { clipPath: `inset(100% 0% 0% 0% round ${round})` }, { clipPath: `inset(0% 0% 0% 0% round ${round})`, duration: 1.5, stagger: 0.25, ease: 'expo.inOut' });
    },
    { scope: root, dependencies: [done, reduced, full], revertOnUpdate: true }
  );

  usePointerParallax(root, [full]);

  const scrollToUniverse = (e) => {
    e.preventDefault();
    const target = document.getElementById('universe');
    if (lenis) lenis.scrollTo(target, { duration: 1.8 });
    else target?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  };

  const photo = (sizes, className) => (
    <div data-hero-photo className="absolute inset-x-0 -top-[8%] bottom-0">
      <div data-depth="16" className="absolute -inset-5">
        <div className="photo-drift absolute inset-0">
          <Photo src={c ? c.heroImage : undefined} alt={c?.heroImageAlt} eager sizes={sizes} className={className} />
        </div>
      </div>
    </div>
  );
  const caption = (
    <>
      <span className="label-tech hidden lg:block">{c?.verticalLabel}</span>
      <span className="relative h-12 w-px overflow-hidden bg-milk/30" aria-hidden="true">
        <span className="absolute inset-x-0 top-0 h-1/2 animate-[float-y_1.8s_ease-in-out_infinite] bg-milk" />
      </span>
    </>
  );

  return (
    <section
      data-cm-block="home"
      ref={root}
      className={`relative w-full overflow-hidden pt-[var(--nav-h)] md:h-[100svh] md:min-h-[700px] ${full ? 'flex min-h-[max(100svh,46rem)] flex-col justify-end' : ''} ${over ? 'dark bg-deep' : 'bg-paper'}`}
      aria-labelledby="hero-title"
    >
      {full ? (
        <div data-hero-frame className="absolute inset-0 overflow-hidden">
          {/* Upright screens: photo at the top, melting into the text below. Wide screens: the
              photo runs past the right edge, which moves its subject clear of the headline. */}
          <div className="absolute inset-x-0 -top-[6%] h-[78%] overflow-hidden md:landscape:-right-[14%] md:landscape:top-0 md:landscape:h-full">
            {photo('(orientation: portrait) 130vh, 115vw', 'object-[64%_50%] md:landscape:object-[50%_60%]')}
            {over && <div className="pointer-events-none absolute inset-x-0 -bottom-px h-[68%] bg-gradient-to-t from-deep via-deep/80 to-transparent md:landscape:hidden" />}
          </div>
          {over && (
            <>
              <div className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-deep/80 via-deep/55 to-transparent" />
              <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-3/5 bg-gradient-to-r from-deep/75 via-deep/45 to-transparent md:landscape:block" />
              <div data-hero-meta className="pointer-events-none absolute bottom-8 right-[var(--gutter)] hidden items-end gap-6 text-milk opacity-0 md:landscape:flex">
                {caption}
              </div>
            </>
          )}
        </div>
      ) : (
        <div data-tilt="4" className="relative mx-[var(--gutter)] h-[40svh] min-h-[240px] md:absolute md:bottom-8 md:right-[var(--gutter)] md:top-[calc(var(--nav-h)+0.5rem)] md:mx-0 md:h-auto md:w-[45vw]">
          <div data-hero-frame className="absolute inset-0 overflow-hidden rounded-[2rem]">
            {photo('(min-width: 768px) 60vw, 100vw', 'object-[72%_50%]')}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-32 bg-gradient-to-t from-deep/70 to-transparent md:block" />
            <div data-hero-meta className="pointer-events-none absolute inset-x-8 bottom-6 hidden items-end justify-end gap-6 text-milk opacity-0 md:flex">
              {caption}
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
      )}

      <FloatingBeans key={full ? 'full' : 'side'} beans={full ? BEANS_FULL : BEANS} play={done} className={full ? '' : 'h-[calc(46svh+var(--nav-h))] md:h-auto'} />

      <div
        data-hero-content
        className={`container-x relative z-10 w-full pt-8 md:pointer-events-none md:[&_a]:pointer-events-auto ${
          full
            ? 'pb-10 md:pb-16 md:landscape:flex md:landscape:h-full md:landscape:flex-col md:landscape:justify-center md:landscape:py-0'
            : 'pb-14 md:flex md:h-full md:flex-col md:justify-center md:py-0'
        }`}
      >
        <p data-hero-fade className={`label-tech mb-6 flex items-center gap-3 ${over ? 'text-milk' : 'text-gold'} ${ready ? 'opacity-0' : ''}`}>
          <BeanDot /> <Txt v={c?.eyebrow} w="14ch" />
          <span className="hidden h-px w-12 bg-gold/40 sm:block md:hidden xl:block" />
          <span className={`hidden ${over ? 'text-milk/80' : 'text-espresso/50'} sm:inline md:hidden xl:inline`}><Txt v={c?.eyebrowSecondary} w="22ch" /></span>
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
        <p data-hero-fade className={`mt-6 max-w-md text-base md:max-w-[34vw] lg:max-w-[26vw] leading-relaxed ${over ? 'text-milk/90' : 'text-espresso/75'} md:mt-8 md:text-lg ${ready ? 'opacity-0' : ''}`}>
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
