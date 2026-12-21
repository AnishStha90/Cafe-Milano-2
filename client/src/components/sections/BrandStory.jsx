import { useRef } from 'react';
import { gsap, useGSAP } from '../../animations/gsap';
import SectionLabel from '../ui/SectionLabel';
import SplitReveal from '../../animations/SplitReveal';
import { useContent } from '../../context/ContentContext';
import { assetUrl } from '../../services/api';
import { useReducedMotion } from '../../hooks/useMediaQuery';
import { pad2 } from '../../utils/format';
import { SkLines, Txt } from '../ui/Skeleton';


/**
 * Horizontal scroll storytelling (pinned, scrubbed by GSAP) on every screen size,
 * with phone-sized panels on small screens. With reduced motion the panels stack vertically.
 */
export default function BrandStory() {
  const story = useContent('story');
  const root = useRef(null);
  const track = useRef(null);
  const reduced = useReducedMotion();
  const horizontal = !reduced;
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
    // revertOnUpdate: when the layout switches (resize, rotation, devtools), undo the pin
    // and the track's x offset, otherwise the mobile layout is left shifted with a blank gap.
    { scope: root, dependencies: [horizontal, chapters.length], revertOnUpdate: true }
  );

  return (
    <section data-cm-block="story" ref={root} className="relative overflow-hidden bg-cream text-espresso" aria-labelledby="story-title">
      <div className="grain pointer-events-none absolute inset-0 z-10" />
      <div
        ref={track}
        className={horizontal ? 'flex h-[100svh] w-max' : 'flex flex-col gap-4 pb-20'}
      >
        {/* Intro panel */}
        <div className={`flex shrink-0 flex-col justify-center px-[var(--gutter)] ${horizontal ? 'w-screen py-[clamp(1.5rem,9svh,6rem)] sm:w-[75vw] lg:w-[60vw]' : 'w-full pb-8 pt-24'}`}>
          <SectionLabel index="04"><Txt v={story?.label} w="10ch" /></SectionLabel>
          <h2 id="story-title" className="heading-xl mt-6 text-espresso [@media(max-height:560px)]:mt-3 [@media(max-height:560px)]:text-[clamp(2rem,11svh,4rem)]">
            <SplitReveal text={[story?.headingLine1, { text: story?.headingLine2, className: 'text-outline-soft' }, { text: story?.headingAccent, className: 'text-gold' }]} />
          </h2>
          <p className="mt-6 max-w-lg font-editorial text-lg leading-relaxed text-espresso/80 sm:mt-8 sm:text-xl md:text-2xl [@media(max-height:560px)]:mt-3 [@media(max-height:560px)]:text-base">{story ? story.intro : <SkLines lines={4} />}</p>
        </div>

        {chapters.map((c, i) => (
          <article
            key={i}
            className={`relative flex shrink-0 items-end overflow-hidden ${
              horizontal ? `h-full w-[86vw] sm:w-[60vw] lg:w-[46vw] ${i % 2 ? 'items-start' : ''}` : 'mx-[var(--gutter)] h-[68svh] min-h-[420px] max-h-[640px] rounded-[1.75rem]'
            }`}
          >
            {c?.image && <img data-story-img src={assetUrl(c.image)} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-[120%] max-w-none -translate-x-[8%] object-cover opacity-80" />}
            <div className="absolute inset-0 bg-gradient-to-t from-deep via-deep/30 to-transparent" />
            <div className={`relative z-[1] p-6 pr-12 sm:p-8 md:p-12 ${horizontal && i % 2 ? 'pt-[calc(var(--nav-h)+1.5rem)] lg:pt-[calc(var(--nav-h)+3rem)]' : ''}`}>
              <p data-story-num className="font-display text-[clamp(3.5rem,min(12vw,18svh),12rem)] font-bold leading-[0.8] text-outline-cream">{pad2(i + 1)}</p>
              <h3 className="mt-3 font-display text-2xl font-bold uppercase tracking-tight text-milk sm:mt-4 sm:text-3xl md:text-5xl"><Txt v={c?.title} w="8ch" /></h3>
              <p className="mt-3 max-w-sm text-sm text-milk/80 sm:text-base">{c ? c.body : <SkLines lines={3} />}</p>
            </div>
            <p className="label-tech absolute right-6 top-1/2 origin-right -translate-y-1/2 rotate-90 text-milk/50">Chapter {pad2(i + 1)}</p>
          </article>
        ))}

        <div className={`flex shrink-0 items-center justify-center px-[var(--gutter)] ${horizontal ? 'w-[80vw] sm:w-[55vw] lg:w-[40vw]' : 'w-full pt-10 text-center'}`}>
          <p className="font-accent text-4xl italic text-gold md:text-6xl"><Txt v={story?.closing} w="12ch" /></p>
        </div>
      </div>
    </section>
  );
}
