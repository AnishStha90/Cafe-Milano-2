import SplitReveal from '../../animations/SplitReveal';
import SectionLabel from '../ui/SectionLabel';
import Reveal from '../../animations/Reveal';

/** Shared inner-page hero with oversized layered typography. */
export default function PageHero({ label, index, title, outline, accent, intro, children, tone = 'dark', image }) {
  const dark = tone === 'dark';
  return (
    <section className={`relative overflow-hidden pt-[calc(var(--nav-h)+4rem)] pb-16 md:pt-[calc(var(--nav-h)+6rem)] md:pb-24 ${dark ? 'bg-deep text-cream' : 'bg-cream text-espresso'}`}>
      {image && (
        <div aria-hidden="true" className="absolute inset-0">
          <img src={image} alt="" className="h-full w-full object-cover opacity-35" />
          <div className="absolute inset-0 bg-gradient-to-b from-deep/60 via-deep/70 to-deep" />
        </div>
      )}
      <div className="grain pointer-events-none absolute inset-0" />
      {outline && (
        <p aria-hidden="true" className={`pointer-events-none absolute -right-4 top-[calc(var(--nav-h)+1rem)] select-none font-display text-[22vw] font-bold uppercase leading-none ${dark ? 'text-outline-cream opacity-30' : 'text-outline text-espresso/15'}`}>
          {outline}
        </p>
      )}
      <div className="container-x relative">
        <SectionLabel index={index} tone={dark ? 'light' : 'dark'}>{label}</SectionLabel>
        <h1 className="heading-xl mt-6 max-w-[16ch]">
          <SplitReveal trigger="none" delay={0.5} text={[title, ...(accent ? [{ text: accent, className: 'text-red' }] : [])]} />
        </h1>
        {intro && (
          <Reveal delay={0.7} className={`mt-8 max-w-xl text-lg leading-relaxed md:text-xl ${dark ? 'text-cream/75' : 'text-espresso/70'}`}>
            <p>{intro}</p>
          </Reveal>
        )}
        {children}
      </div>
    </section>
  );
}
