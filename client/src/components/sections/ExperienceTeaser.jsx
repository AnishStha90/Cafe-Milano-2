import { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { gsap, useGSAP } from '../../animations/gsap';
import PhotoStage from '../ui/PhotoStage';
import { usePointerParallax } from '../../animations/usePointerParallax';
import { useAutoAdvance } from '../../hooks/useAutoAdvance';
import SectionLabel from '../ui/SectionLabel';
import SplitReveal from '../../animations/SplitReveal';
import MagneticButton from '../ui/MagneticButton';
import Marquee from '../ui/Marquee';
import MaskImage from '../../animations/MaskImage';
import { useReducedMotion } from '../../hooks/useMediaQuery';
import { useContent } from '../../context/ContentContext';
import { SkLines, Txt } from '../ui/Skeleton';

export default function ExperienceTeaser() {
  const root = useRef(null);
  const frame = useRef(null);
  const reduced = useReducedMotion();
  const c = useContent('experience-teaser');
  const photos = c ? [{ image: c.photo, alt: c.photoAlt }, ...(c.images || [])].filter((p) => p.image) : [{}];
  const { active } = useAutoAdvance(frame, photos.length, { interval: 4500 });
  usePointerParallax(root);

  useGSAP(
    () => {
      if (!reduced) {
        gsap.fromTo('[data-ec-frame]', { clipPath: 'inset(16% 22% 16% 22% round 2.5rem)' }, {
          clipPath: 'inset(0% 0% 0% 0% round 0rem)',
          ease: 'none',
          scrollTrigger: { trigger: '[data-ec-frame]', start: 'top 90%', end: 'top 15%', scrub: true },
        });
        gsap.fromTo('[data-ec-photo]', { scale: 1.35 }, {
          scale: 1,
          ease: 'none',
          scrollTrigger: { trigger: '[data-ec-frame]', start: 'top 90%', end: 'center center', scrub: true },
        });
      }
    },
    { scope: root, dependencies: [reduced] }
  );

  return (
    <section data-cm-block="experience-teaser" ref={root} className="relative overflow-hidden bg-paper text-espresso" aria-labelledby="ec-title">
      <Marquee
        items={c?.marquee}
        className="border-b border-espresso/10 bg-red py-4 text-white"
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
            <p className="text-lg text-espresso/75">
              {c ? c.intro : <SkLines lines={3} />}
            </p>
            <div className="flex flex-col gap-3 xs:flex-row">
              <MagneticButton to="/experience-center" icon={ArrowUpRight}><Txt v={c?.cta} w="12ch" /></MagneticButton>
            </div>
          </div>
        </div>
      </div>

      <div data-ec-frame ref={frame} className="relative mt-14 h-[70svh] min-h-[420px] overflow-hidden md:mt-20 md:h-[92vh]">
        <div data-ec-photo className="absolute inset-0">
          <PhotoStage photos={photos} active={Math.min(active, photos.length - 1)} />
        </div>
        <div className="pointer-events-none absolute inset-0 z-[3] bg-gradient-to-t from-deep/90 via-deep/20 via-45% to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[4] flex items-end justify-between p-6 md:p-12">
          <p className="font-display text-[16vw] font-bold uppercase leading-[0.8] tracking-tighter text-milk md:text-[11vw]">{c?.overlayWord}</p>
          <p className="label-tech max-w-[14rem] text-right text-milk/85">{c ? c.note : <SkLines lines={2} />}</p>
        </div>
      </div>

      <div className="container-x grid grid-cols-1 gap-4 py-16 sm:grid-cols-3 md:py-24">
        {(c ? c.images || [] : [{}, {}, {}]).map(({ image, alt }, i) => (
          <MaskImage key={i} src={image} alt={alt || ''} className={`aspect-[4/5] rounded-[1.5rem] ${i === 1 ? 'sm:translate-y-12' : ''}`} direction={i % 2 ? 'left' : 'up'} />
        ))}
      </div>
    </section>
  );
}
