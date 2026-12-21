import { lazy, useRef } from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { gsap, ScrollTrigger, useGSAP } from '../../animations/gsap';
import SplitReveal from '../../animations/SplitReveal';
import MagneticButton from '../ui/MagneticButton';
import SceneCanvas from '../three/SceneCanvas';
import SceneFallback from '../three/SceneFallback';
import { BeanDot } from '../ui/SectionLabel';
import { useIntro } from '../../context/IntroContext';
import { useIsMobile, useReducedMotion } from '../../hooks/useMediaQuery';
import { useLenis } from '../../animations/SmoothScroll';

const HeroScene = lazy(() => import('../three/scenes/HeroScene'));

export default function Hero() {
  const root = useRef(null);
  const progress = useRef(0);
  const { done, doneRef } = useIntro();
  const mobile = useIsMobile();
  const reduced = useReducedMotion();
  const lenis = useLenis();

  useGSAP(
    () => {
      const st = ScrollTrigger.create({
        trigger: root.current,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          progress.current = self.progress;
        },
      });
      if (!reduced) {
        gsap.to('[data-hero-content]', {
          yPercent: -18,
          opacity: 0,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: '80% top', scrub: true },
        });
      }
      return () => st.kill();
    },
    { scope: root, dependencies: [reduced] }
  );

  useGSAP(
    () => {
      if (!done) return;
      const tl = gsap.timeline({ delay: reduced ? 0 : 0.5 });
      tl.fromTo('[data-hero-fade]', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: reduced ? 0.01 : 1, stagger: 0.12, ease: 'expo.out' }, 0.9)
        .fromTo('[data-hero-cta]', { opacity: 0, y: 30, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: reduced ? 0.01 : 1, stagger: 0.1, ease: 'expo.out' }, 1.15)
        .fromTo('[data-hero-meta]', { opacity: 0 }, { opacity: 1, duration: 1, stagger: 0.1 }, 1.4);
    },
    { scope: root, dependencies: [done, reduced] }
  );

  const scrollToUniverse = (e) => {
    e.preventDefault();
    const target = document.getElementById('universe');
    if (lenis) lenis.scrollTo(target, { duration: 1.8 });
    else target?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <section ref={root} className="relative h-[100svh] min-h-[560px] w-full overflow-hidden bg-deep" aria-labelledby="hero-title">
      <SceneCanvas
        eager
        className="absolute inset-0"
        camera={{ position: [0, 0, 8.2], fov: 35 }}
        shadows={!mobile}
        label="A ceramic coffee cup floating among roasted coffee beans"
        fallback={<SceneFallback image="/media/fallback/hero-still.webp" />}
      >
        <HeroScene progressRef={progress} startedRef={doneRef} mobile={mobile} reduced={reduced} />
      </SceneCanvas>

      {/* Atmosphere layers */}
      <div className="vignette pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-deep to-transparent" />
      <div className="grain pointer-events-none absolute inset-0" />

      <div data-hero-content className="container-x relative z-10 flex h-full flex-col justify-end pb-[max(6rem,12vh)] pt-[calc(var(--nav-h)+2rem)] md:justify-center md:pb-0">
        <p data-hero-fade className="label-tech mb-6 flex items-center gap-3 text-gold opacity-0">
          <BeanDot /> 100% Nepalese Coffee
          <span className="hidden h-px w-12 bg-gold/40 sm:block" />
          <span className="hidden text-cream/50 sm:inline">Importing · Products · Distribution</span>
        </p>
        <h1 id="hero-title" className="heading-xl max-w-[14ch] text-cream">
          <SplitReveal
            trigger="none"
            play={done}
            delay={reduced ? 0 : 0.55}
            stagger={0.07}
            text={[
              { text: 'Not just coffee.' },
              { text: 'A world of', className: 'text-cream/95' },
              { text: 'experience.', className: 'text-red' },
            ]}
          />
        </h1>
        <p data-hero-fade className="mt-6 max-w-md text-base leading-relaxed text-cream/75 opacity-0 md:mt-8 md:text-lg">
          Exceptional coffee. Distinctive experiences. A new perspective on coffee culture with{' '}
          <span className="accent-italic text-xl text-gold md:text-2xl">Cafe Milano.</span>
        </p>
        <div className="mt-8 flex flex-col gap-3 xs:flex-row xs:flex-wrap sm:gap-4 md:mt-10">
          <div data-hero-cta className="opacity-0">
            <MagneticButton href="#universe" onClick={scrollToUniverse} icon={ArrowDownRight} className="w-full xs:w-auto">
              Explore our world
            </MagneticButton>
          </div>
          <div data-hero-cta className="opacity-0">
            <MagneticButton to="/about" variant="ghost" icon={ArrowUpRight} className="w-full text-cream xs:w-auto">
              Discover Cafe Milano
            </MagneticButton>
          </div>
        </div>
      </div>

      {/* Vertical label + scroll cue */}
      <p data-hero-meta className="label-tech absolute right-[var(--gutter)] top-1/2 hidden -translate-y-1/2 rotate-90 origin-right text-cream/40 opacity-0 xl:block">
        The world of coffee, reimagined
      </p>
      <div data-hero-meta className="absolute bottom-6 right-[var(--gutter)] z-10 hidden items-center gap-3 text-cream/50 opacity-0 md:flex">
        <span className="label-tech">Scroll</span>
        <span className="relative h-12 w-px overflow-hidden bg-cream/15">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[float-y_1.8s_ease-in-out_infinite] bg-red" />
        </span>
      </div>
    </section>
  );
}
