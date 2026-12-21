import { lazy, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { gsap, ScrollTrigger, useGSAP } from '../../animations/gsap';
import SceneCanvas from '../three/SceneCanvas';
import SceneFallback from '../three/SceneFallback';
import SectionLabel from '../ui/SectionLabel';
import SplitReveal from '../../animations/SplitReveal';
import MagneticButton from '../ui/MagneticButton';
import Marquee from '../ui/Marquee';
import MaskImage from '../../animations/MaskImage';
import { useIsMobile, useReducedMotion } from '../../hooks/useMediaQuery';
import { useContent } from '../../context/ContentContext';
import { SkLines, Txt } from '../ui/Skeleton';

const ExperienceScene = lazy(() => import('../three/scenes/ExperienceScene'));

export default function ExperienceTeaser() {
  const root = useRef(null);
  const progress = useRef(0.5);
  const mobile = useIsMobile();
  const reduced = useReducedMotion();
  const c = useContent('experience-teaser');

  useGSAP(
    () => {
      const st = ScrollTrigger.create({
        trigger: root.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (s) => {
          progress.current = s.progress;
        },
      });
      if (!reduced) {
        gsap.fromTo('[data-ec-frame]', { clipPath: 'inset(12% 10% 12% 10% round 2rem)' }, {
          clipPath: 'inset(0% 0% 0% 0% round 0rem)',
          ease: 'none',
          scrollTrigger: { trigger: '[data-ec-frame]', start: 'top 90%', end: 'top 15%', scrub: true },
        });
      }
      return () => st.kill();
    },
    { scope: root, dependencies: [reduced] }
  );

  return (
    <section ref={root} className="relative overflow-hidden bg-deep text-cream" aria-labelledby="ec-title">
      <Marquee
        items={c?.marquee}
        className="border-b border-cream/10 bg-red py-4 text-white"
        itemClassName="font-display text-2xl font-bold uppercase tracking-tight md:text-4xl"
        duration={28}
        separator="✦"
      />
      <div className="container-x pt-20 md:pt-28">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionLabel index="05"><Txt v={c?.label} w="22ch" /></SectionLabel>
            <h2 id="ec-title" className="heading-lg mt-6">
              <SplitReveal text={[c?.headingLine1, c?.headingLine2, { text: c?.headingAccent, className: 'text-red' }]} />
            </h2>
          </div>
          <div className="flex flex-col justify-end gap-6 lg:col-span-4 lg:col-start-9">
            <p className="text-lg text-cream/75">
              {c ? c.intro : <SkLines lines={3} />}
            </p>
            <div className="flex flex-col gap-3 xs:flex-row">
              <MagneticButton to="/experience-center" icon={ArrowUpRight}><Txt v={c?.cta} w="12ch" /></MagneticButton>
            </div>
          </div>
        </div>
      </div>

      <div data-ec-frame className="relative mt-14 h-[70svh] min-h-[420px] overflow-hidden md:mt-20 md:h-[92vh]">
        <SceneCanvas
          className="absolute inset-0"
          camera={{ position: [0, 1.75, 6.6], fov: 45 }}
          label="Concept visualisation of the upcoming Experience Center interior"
          fallback={<SceneFallback image="/media/experience/ec-01.webp" />}
        >
          <ExperienceScene progressRef={progress} mobile={mobile} />
        </SceneCanvas>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-deep via-transparent to-deep/40" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between p-6 md:p-12">
          <p className="font-display text-[16vw] font-bold uppercase leading-[0.8] tracking-tighter text-cream/90 mix-blend-overlay md:text-[11vw]">{c?.overlayWord}</p>
          <p className="label-tech max-w-[14rem] text-right text-cream/60">{c ? c.note : <SkLines lines={2} />}</p>
        </div>
      </div>

      <div className="container-x grid grid-cols-1 gap-4 py-16 sm:grid-cols-3 md:py-24">
        {[
          ['/media/experience/ec-02.webp', 'Concept render of an espresso bar with brass details'],
          ['/media/experience/ec-03.webp', 'Concept render of a tasting table under pendant lights'],
          ['/media/story/story-03.webp', 'Rendered coffee cups ready for tasting'],
        ].map(([src, alt], i) => (
          <MaskImage key={src} src={src} alt={alt} className={`aspect-[4/5] rounded-[1.5rem] ${i === 1 ? 'sm:translate-y-12' : ''}`} direction={i % 2 ? 'left' : 'up'} />
        ))}
      </div>
    </section>
  );
}
