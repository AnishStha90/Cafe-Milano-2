import { useRef } from 'react';
import { Package, Ship, Handshake } from 'lucide-react';
import { gsap, useGSAP } from '../../animations/gsap';
import SectionLabel from '../ui/SectionLabel';
import Reveal from '../../animations/Reveal';
import { useReducedMotion } from '../../hooks/useMediaQuery';

const TEXT =
  'Cafe Milano is built on a simple belief: great coffee deserves great care. We bring coffee to Nepal, share it with the businesses who serve it, and create experiences for everyone who loves it.';

const SERVICES = [
  { icon: Ship, title: 'Coffee importing', body: 'Bringing coffee to Nepal with care at every step.' },
  { icon: Package, title: 'Coffee products', body: 'Coffee for cafés, homes and everything in between.' },
  { icon: Handshake, title: 'Distribution & partners', body: 'Working with retailers, hospitality and wholesale partners.' },
];

export default function Manifesto() {
  const root = useRef(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      if (reduced) return;
      gsap.fromTo(
        '[data-word]',
        { opacity: 0.12 },
        { opacity: 1, stagger: 0.04, ease: 'none', scrollTrigger: { trigger: '[data-manifesto]', start: 'top 80%', end: 'bottom 45%', scrub: true } }
      );
    },
    { scope: root, dependencies: [reduced] }
  );

  return (
    <section ref={root} className="relative overflow-hidden bg-cream py-24 text-espresso md:py-36" aria-label="About Cafe Milano">
      <div className="container-x">
        <SectionLabel tone="dark" index="00">Who we are</SectionLabel>
        <p data-manifesto className="mt-8 max-w-[22ch] font-display text-[clamp(1.9rem,4.6vw,4.6rem)] font-medium leading-[1.04] tracking-tight" aria-label={TEXT}>
          {TEXT.split(' ').map((w, i) => (
            <span key={i} data-word aria-hidden="true" className={/Nepal|care|experiences/.test(w) ? 'accent-italic text-red' : ''}>
              {w}{' '}
            </span>
          ))}
        </p>
        <div className="mt-16 grid grid-cols-1 gap-px overflow-hidden rounded-[2rem] bg-espresso/10 sm:grid-cols-3 md:mt-24">
          {SERVICES.map(({ icon: Icon, title, body }, i) => (
            <Reveal key={title} delay={i * 0.1} className="group relative bg-cream p-8 transition-colors duration-500 hover:bg-espresso hover:text-cream md:p-10">
              <Icon className="h-7 w-7 text-red transition-transform duration-500 group-hover:-rotate-12 group-hover:scale-110" aria-hidden="true" />
              <h3 className="mt-10 font-display text-2xl font-bold uppercase tracking-tight">{title}</h3>
              <p className="mt-3 text-current/70 opacity-75">{body}</p>
              <span className="label-tech absolute right-8 top-8 opacity-40">0{i + 1}</span>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
