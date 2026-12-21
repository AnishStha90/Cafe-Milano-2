import { useRef } from 'react';
import { gsap, useGSAP } from '../../animations/gsap';
import SectionLabel from '../ui/SectionLabel';
import SplitReveal from '../../animations/SplitReveal';
import { useContent } from '../../context/ContentContext';
import { useMediaQuery, useReducedMotion } from '../../hooks/useMediaQuery';
import { pad2 } from '../../utils/format';
import { SkLines, Txt } from '../ui/Skeleton';

const IMAGES = ['/media/story/story-01.webp', '/media/story/story-02.webp', '/media/story/story-03.webp', '/media/story/story-04.webp'];

/**
 * Horizontal scroll storytelling on desktop (pinned, scrubbed by GSAP);
 * a native swipeable track with snap points on touch / small screens.
 */
export default function BrandStory() {
  const story = useContent('story');
  const root = useRef(null);
  const track = useRef(null);
  const desktop = useMediaQuery('(min-width: 1024px)');
  const reduced = useReducedMotion();
  const horizontal = desktop && !reduced;
  const chapters = story ? (story.chapters || []).slice(0, 4) : [null, null, null, null];

  useGSAP(
    () => {
      if (!horizontal) return undefined;
      const distance = () => track.current.scrollWidth - window.innerWidth;
      const tween = gsap.to(track.current, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });
      // Parallax inside each panel, driven by the horizontal tween.
      gsap.utils.toArray('[data-story-img]').forEach((img) => {
        gsap.fromTo(img, { xPercent: -10 }, {
          xPercent: 10,
          ease: 'none',
          scrollTrigger: { trigger: img.parentElement, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
        });
      });
      gsap.utils.toArray('[data-story-num]').forEach((el) => {
        gsap.fromTo(el, { xPercent: 40, opacity: 0 }, {
          xPercent: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: { trigger: el, containerAnimation: tween, start: 'left 90%', end: 'left 50%', scrub: true },
        });
      });
      return () => tween.scrollTrigger?.kill();
    },
    { scope: root, dependencies: [horizontal, chapters.length] }
  );

  return (
    <section ref={root} className="relative overflow-hidden bg-espresso text-cream" aria-labelledby="story-title">
      <div className="grain pointer-events-none absolute inset-0 z-10" />
      <div
        ref={track}
        className={`flex ${horizontal ? 'h-[100svh] w-max' : 'no-scrollbar snap-x snap-mandatory overflow-x-auto'} `}
      >
        {/* Intro panel */}
        <div className={`flex shrink-0 snap-start flex-col justify-center px-[var(--gutter)] py-24 ${horizontal ? 'w-[60vw]' : 'w-[88vw] sm:w-[70vw]'}`}>
          <SectionLabel index="04"><Txt v={story?.label} w="10ch" /></SectionLabel>
          <h2 id="story-title" className="heading-xl mt-6 text-cream">
            <SplitReveal text={[story?.headingLine1, { text: story?.headingLine2, className: 'text-outline-cream' }, { text: story?.headingAccent, className: 'text-gold' }]} />
          </h2>
          <p className="mt-8 max-w-lg font-editorial text-xl leading-relaxed text-cream/80 md:text-2xl">{story ? story.intro : <SkLines lines={4} />}</p>
          {!horizontal && story?.swipeHint && <p className="label-tech mt-8 text-cream/40">{story.swipeHint}</p>}
        </div>

        {chapters.map((c, i) => (
          <article
            key={i}
            className={`relative flex shrink-0 snap-start items-end overflow-hidden ${horizontal ? 'h-full w-[46vw]' : 'h-[78svh] w-[85vw] sm:w-[60vw]'} ${i % 2 ? 'lg:items-start' : ''}`}
          >
            <img data-story-img src={IMAGES[i % IMAGES.length]} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-[120%] max-w-none -translate-x-[8%] object-cover opacity-80" />
            <div className="absolute inset-0 bg-gradient-to-t from-espresso via-espresso/30 to-transparent" />
            <div className={`relative z-[1] p-8 md:p-12 ${i % 2 ? 'lg:pt-[calc(var(--nav-h)+3rem)]' : ''}`}>
              <p data-story-num className="font-display text-[clamp(5rem,12vw,12rem)] font-bold leading-[0.8] text-outline-cream">{pad2(i + 1)}</p>
              <h3 className="mt-4 font-display text-3xl font-bold uppercase tracking-tight md:text-5xl"><Txt v={c?.title} w="8ch" /></h3>
              <p className="mt-3 max-w-sm text-cream/75">{c ? c.body : <SkLines lines={3} />}</p>
            </div>
            <p className="label-tech absolute right-6 top-1/2 origin-right -translate-y-1/2 rotate-90 text-cream/40">Chapter {pad2(i + 1)}</p>
          </article>
        ))}

        <div className={`flex shrink-0 snap-start items-center justify-center px-[var(--gutter)] ${horizontal ? 'w-[40vw]' : 'w-[80vw]'}`}>
          <p className="font-accent text-4xl italic text-gold md:text-6xl"><Txt v={story?.closing} w="12ch" /></p>
        </div>
      </div>
    </section>
  );
}
