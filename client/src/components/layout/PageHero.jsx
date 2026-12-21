import SplitReveal from '../../animations/SplitReveal';
import SectionLabel from '../ui/SectionLabel';
import Reveal from '../../animations/Reveal';
import { SkLines, Txt } from '../ui/Skeleton';
import { assetUrl } from '../../services/api';

/**
 * Shared inner-page hero with oversized layered typography.
 * Text props come from the database; `undefined` means "not loaded" and renders a skeleton.
 * Pass `withIntro` when the page has an intro paragraph so a skeleton is reserved for it.
 */
export default function PageHero({ label, index, title, outline, accent, intro, withIntro = false, children, tone = 'dark', image, block }) {
  const dark = false; // Light theme everywhere; tone kept for API compatibility.
  return (
    <section data-cm-block={block} className={`relative overflow-hidden pt-[calc(var(--nav-h)+4rem)] pb-16 md:pt-[calc(var(--nav-h)+6rem)] md:pb-24 ${dark ? 'bg-paper text-espresso' : 'bg-cream text-espresso'}`}>
      {image && (
        <div aria-hidden="true" className="absolute inset-0">
          <img src={assetUrl(image)} alt="" className="h-full w-full object-cover opacity-80" />
          <div className="absolute inset-0 bg-gradient-to-b from-paper/60 via-paper/45 to-paper/95" />
        </div>
      )}
      <div className="grain pointer-events-none absolute inset-0" />
      {outline && (
        <p aria-hidden="true" className={`pointer-events-none absolute -right-4 top-[calc(var(--nav-h)+1rem)] select-none font-display text-[22vw] font-bold uppercase leading-none ${dark ? 'text-outline-soft opacity-30' : 'text-outline text-espresso/15'}`}>
          {outline}
        </p>
      )}
      <div className="container-x relative">
        <SectionLabel index={index} tone={dark ? 'light' : 'dark'}><Txt v={label} w="12ch" /></SectionLabel>
        <h1 className="heading-xl mt-6 max-w-[16ch]">
          <SplitReveal trigger="none" delay={0.5} text={[title, { text: accent, className: 'text-red' }]} />
        </h1>
        {withIntro && intro === undefined && <SkLines lines={2} className={`mt-8 max-w-xl text-lg md:text-xl ${dark ? 'text-espresso/75' : 'text-espresso/70'}`} />}
        {intro && (
          <Reveal delay={0.7} className={`mt-8 max-w-xl text-lg leading-relaxed md:text-xl ${dark ? 'text-espresso/75' : 'text-espresso/70'}`}>
            <p>{intro}</p>
          </Reveal>
        )}
        {children}
      </div>
    </section>
  );
}
