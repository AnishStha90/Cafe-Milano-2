import { useRef } from 'react';
import { Package, Ship, Handshake, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { gsap, useGSAP } from '../../animations/gsap';
import SectionLabel from '../ui/SectionLabel';
import Reveal from '../../animations/Reveal';
import MaskImage from '../../animations/MaskImage';
import RotatingBadge from '../ui/RotatingBadge';
import Marquee from '../ui/Marquee';
import { useReducedMotion } from '../../hooks/useMediaQuery';
import { useContent } from '../../context/ContentContext';
import { SkLines, Txt } from '../ui/Skeleton';

// Icons and images are design assets; all copy comes from the database (admin › Content › Home: who we are).
const SERVICE_ASSETS = [
  { icon: Ship, image: '/media/gallery/gallery-01-sm.webp' },
  { icon: Package, image: '/media/gallery/gallery-04-sm.webp' },
  { icon: Handshake, image: '/media/gallery/gallery-02-sm.webp' },
];

const clean = (w) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

export default function Manifesto() {
  const root = useRef(null);
  const reduced = useReducedMotion();
  const c = useContent('manifesto');
  const highlights = new Set((c?.highlightWords || []).map(clean));
  const services = c ? c.services || [] : SERVICE_ASSETS.map(() => null);

  useGSAP(
    () => {
      if (reduced) return;
      gsap.fromTo(
        '[data-word]',
        { opacity: 0.15 },
        { opacity: 1, stagger: 0.04, ease: 'none', scrollTrigger: { trigger: '[data-manifesto]', start: 'top 80%', end: 'bottom 55%', scrub: true } }
      );
      gsap.fromTo('[data-float-a]', { yPercent: 20 }, { yPercent: -25, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.fromTo('[data-float-b]', { yPercent: -10, rotate: -8 }, { yPercent: 30, rotate: 6, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } });
    },
    { scope: root, dependencies: [reduced, Boolean(c)] }
  );

  return (
    <section ref={root} className="relative overflow-hidden bg-cream pt-24 text-espresso md:pt-32" aria-label="About Cafe Milano">
      {/* Oversized background word */}
      <p aria-hidden="true" className="pointer-events-none absolute -left-4 top-10 select-none font-display text-[26vw] font-bold uppercase leading-none tracking-tighter text-espresso/[0.035]">
        Milano
      </p>

      <div className="container-x relative grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-10">
        {/* Copy */}
        <div className="lg:col-span-6">
          <SectionLabel tone="dark" index="00"><Txt v={c?.label} w="9ch" /></SectionLabel>
          {c ? (
            <p data-manifesto className="mt-8 font-display text-[clamp(1.75rem,3.2vw,3.25rem)] font-medium leading-[1.08] tracking-tight" aria-label={c.text}>
              {(c.text || '').split(' ').map((w, i) => (
                <span key={i} data-word aria-hidden="true" className={highlights.has(clean(w)) ? 'accent-italic text-red' : ''}>
                  {w}{' '}
                </span>
              ))}
            </p>
          ) : (
            <SkLines lines={5} className="mt-8 font-display text-[clamp(1.75rem,3.2vw,3.25rem)] leading-[1.08]" />
          )}
          <Reveal delay={0.1} className="mt-10 flex flex-wrap items-center gap-6">
            <Link to="/about" className="group inline-flex min-h-12 items-center gap-3 rounded-full bg-espresso px-7 font-display text-[0.78rem] font-medium uppercase tracking-[0.16em] text-cream transition-colors hover:bg-red">
              <Txt v={c?.ctaLabel} w="8ch" /> <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:rotate-45" aria-hidden="true" />
            </Link>
            <span className="flex items-center gap-3 text-sm text-espresso/60">
              <span className="h-px w-10 bg-green" aria-hidden="true" />
              <Txt v={c?.tagline} w="20ch" />
            </span>
          </Reveal>
        </div>

        {/* Layered image composition */}
        <div className="relative lg:col-span-6">
          <div className="relative mx-auto aspect-[4/5] w-[82%] max-w-[520px] sm:w-[70%] lg:ml-auto lg:mr-[6%] lg:w-[78%]">
            <div className="absolute inset-0 overflow-hidden rounded-[2rem] shadow-[0_50px_120px_-40px_rgba(33,20,15,0.6)]">
              <MaskImage src="/media/story/story-01.webp" alt="Rendered roasted coffee bean floating in warm light" className="h-full w-full" loading="eager" />
            </div>
            <div data-float-a className="absolute -bottom-8 -left-[8%] w-[48%] sm:-left-[18%] sm:w-[52%]">
              <MaskImage
                src="/media/gallery/gallery-07-sm.webp"
                alt="Rendered cup of coffee seen from above"
                className="aspect-square rounded-[1.5rem] border-[6px] border-cream shadow-[0_30px_80px_-30px_rgba(33,20,15,0.6)]"
                parallax={0}
                direction="left"
              />
            </div>
            <div data-float-b className="absolute -right-[10%] -top-8 h-28 w-28 sm:h-32 sm:w-32 md:h-36 md:w-36">
              {c?.badgeText ? <RotatingBadge text={c.badgeText} /> : <RotatingBadge text=" " />}
            </div>
            <Reveal variant="right" delay={0.3} className="absolute -right-[6%] bottom-[12%] max-w-[13rem] rounded-2xl bg-white/90 p-4 shadow-xl backdrop-blur">
              <p className="label-tech text-red"><Txt v={c?.tagKicker} w="8ch" /></p>
              <p className="mt-1.5 font-display text-sm font-bold uppercase leading-tight"><Txt v={c?.tagTitle} w="12rem" /></p>
            </Reveal>
          </div>
        </div>
      </div>

      {/* Services with image reveal on hover */}
      <div className="container-x relative mt-24 md:mt-32">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {services.map((svc, i) => {
            const { icon: Icon, image } = SERVICE_ASSETS[i % SERVICE_ASSETS.length];
            return (
            <Reveal key={i} delay={i * 0.1}>
              <article className="group relative flex min-h-[17rem] flex-col overflow-hidden rounded-[2rem] border border-espresso/10 bg-white/50 p-8 transition-colors duration-500 hover:text-cream md:p-10">
                <img src={image} alt="" loading="lazy" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-0 transition-all duration-700 ease-out-expo group-hover:scale-100 group-hover:opacity-100" />
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-espresso via-espresso/70 to-espresso/30 opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
                <span className="relative flex items-start justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red text-white transition-transform duration-500 group-hover:-rotate-12">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="label-tech opacity-40">0{i + 1}</span>
                </span>
                <h3 className="relative mt-auto font-display text-2xl font-bold uppercase tracking-tight"><Txt v={svc?.title} w="11ch" /></h3>
                <p className="relative mt-2 opacity-70">{svc ? svc.body : <SkLines lines={2} />}</p>
              </article>
            </Reveal>
            );
          })}
        </div>
      </div>

      <Marquee
        items={c?.marquee}
        className="mt-20 border-y border-espresso/10 py-6 md:mt-28"
        itemClassName="font-display text-4xl font-bold uppercase tracking-tight text-outline text-espresso/40 md:text-7xl"
        duration={36}
      />
    </section>
  );
}
