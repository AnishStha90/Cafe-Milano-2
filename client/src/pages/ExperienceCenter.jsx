import { useRef, useState } from 'react';
import { Check, Coffee, FlaskConical, GraduationCap, Settings2, Users } from 'lucide-react';
import { gsap, useGSAP } from '../animations/gsap';
import Seo from '../components/layout/Seo';
import PhotoStage from '../components/ui/PhotoStage';
import FloatingBeans from '../components/ui/FloatingBeans';
import { usePointerParallax } from '../animations/usePointerParallax';
import { useAutoAdvance } from '../hooks/useAutoAdvance';
import SectionLabel from '../components/ui/SectionLabel';
import SplitReveal from '../animations/SplitReveal';
import MaskImage from '../animations/MaskImage';
import Reveal from '../animations/Reveal';
import Marquee from '../components/ui/Marquee';
import Honeypot from '../components/ui/Honeypot';
import Spinner from '../components/ui/Spinner';
import { useContent } from '../context/ContentContext';
import { useIntro } from '../context/IntroContext';
import { useReducedMotion } from '../hooks/useMediaQuery';
import { useSubmit, isEmail } from '../hooks/useSubmit';
import { publicService } from '../services/publicService';
import { Sk, SkBlock, SkLines, Txt } from '../components/ui/Skeleton';
import { pad2 } from '../utils/format';

const BEANS = [
  { x: 72, y: 16, s: 64, d: 30, r: 20 },
  { x: 90, y: 40, s: 110, d: 58, r: -40 },
  { x: 80, y: 74, s: 76, d: 40, r: 80, m: false },
  { x: 58, y: 12, s: 40, d: 16, r: 10, m: false },
  { x: 0.5, y: 34, s: 88, d: 48, r: 60, blur: 1.5, m: false },
];
const ICONS = [FlaskConical, Coffee, GraduationCap, Settings2, Users];

function LaunchForm({ categories, ec }) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [interests, setInterests] = useState([]);
  const [hp, setHp] = useState('');
  const [err, setErr] = useState('');
  const { status, message, errors, submit, loading } = useSubmit(publicService.notifyLaunch);

  const toggle = (c) => setInterests((arr) => (arr.includes(c) ? arr.filter((x) => x !== c) : [...arr, c]));
  const onSubmit = async (e) => {
    e.preventDefault();
    if (!isEmail(email)) {
      setErr('Enter a valid email address');
      return;
    }
    setErr('');
    await submit({ email, name, interests, website: hp });
  };

  if (status === 'success') {
    return (
      <div role="status" className="rounded-[2rem] border border-green/40 bg-green/10 p-8 md:p-12">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-green text-white"><Check className="h-8 w-8" aria-hidden="true" /></span>
        <h3 className="mt-6 font-display text-3xl font-bold uppercase">{ec.launchSuccess}</h3>
        <p className="mt-3 text-espresso/75">{message}</p>
      </div>
    );
  }

  const emailErr = err || errors.email;
  return (
    <form onSubmit={onSubmit} noValidate className="relative rounded-[2rem] border border-espresso/10 bg-card/85 p-6 shadow-[0_30px_80px_-40px_rgba(59,38,27,0.35)] backdrop-blur md:p-10">
      <Honeypot value={hp} onChange={setHp} />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="ln-name" className="label-tech text-espresso/60">Name</label>
          <input id="ln-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className="field-input text-espresso" />
        </div>
        <div>
          <label htmlFor="ln-email" className="label-tech text-espresso/60">Email <span className="text-red" aria-hidden="true">*</span></label>
          <input id="ln-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" aria-invalid={Boolean(emailErr)} aria-describedby="ln-email-err" className="field-input text-espresso" />
          <p id="ln-email-err" className="mt-1.5 min-h-5 text-sm text-red" role={emailErr ? 'alert' : undefined}>{emailErr}</p>
        </div>
      </div>
      <fieldset className="mt-4">
        <legend className="label-tech text-espresso/60">I&apos;m interested in (optional)</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {categories.map((c) => {
            const on = interests.includes(c);
            return (
              <label key={c} className={`chip min-h-11 cursor-pointer px-4 transition-colors ${on ? 'border-red bg-red text-white' : 'border-espresso/20 text-espresso/80 hover:border-espresso/50'}`}>
                <input type="checkbox" className="sr-only" checked={on} onChange={() => toggle(c)} />
                {on && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                {c}
              </label>
            );
          })}
        </div>
      </fieldset>
      {status === 'error' && !errors.email && <p className="mt-4 text-sm text-red" role="alert">{message}</p>}
      <button type="submit" disabled={loading} className="mt-8 inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-full bg-red px-8 font-display text-sm font-medium uppercase tracking-[0.16em] text-white transition-colors hover:bg-red-deep disabled:opacity-70 sm:w-auto">
        {loading && <Spinner />} {ec.launchCta}
      </button>
      <p className="mt-4 text-xs text-espresso/50">{ec.launchPrivacy}</p>
    </form>
  );
}

export default function ExperienceCenter() {
  const ec = useContent('experience-center');
  const { done } = useIntro();
  const root = useRef(null);
  const hero = useRef(null);
  const reduced = useReducedMotion();
  const photos = ec ? [{ image: ec.heroImage, alt: ec.heroImageAlt }, ...(ec.visionImages || [])].filter((p) => p.image) : [{}];
  const { active } = useAutoAdvance(hero, photos.length, { interval: 5000 });
  usePointerParallax(hero);
  const experiences = ec ? ec.categories || [] : [null, null, null, null, null];
  const categories = experiences.filter(Boolean).map((x) => x.title).filter(Boolean);

  useGSAP(
    () => {
      if (!reduced) {
        gsap.fromTo('[data-ec-photo]', { yPercent: 0 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '[data-ec-hero]', start: 'top top', end: 'bottom top', scrub: true } });
      }
    },
    { scope: root, dependencies: [reduced, Boolean(ec)] }
  );

  return (
    <div ref={root}>
      <Seo title={ec?.seoTitle} description={ec?.seoDescription} />
      <section data-cm-block="experience-center" data-ec-hero ref={hero} className="relative h-[100svh] min-h-[620px] overflow-hidden bg-paper text-espresso" aria-labelledby="ec-page-title">
        <div className="absolute inset-x-4 bottom-4 top-[calc(var(--nav-h)+0.5rem)] overflow-hidden rounded-[2rem] md:inset-x-[var(--gutter)] md:bottom-8">
          <div data-ec-photo className="absolute inset-x-0 -top-[8%] bottom-0">
            <PhotoStage photos={photos} active={Math.min(active, photos.length - 1)} eager />
          </div>
          <div className="pointer-events-none absolute inset-0 z-[3] bg-gradient-to-t from-deep/90 via-deep/45 to-deep/5" />
        </div>
        <FloatingBeans beans={BEANS} play={done} />
        <div className="container-x relative z-10 pointer-events-none flex h-full flex-col justify-end px-[calc(var(--gutter)+1rem)] pb-14 pt-[calc(var(--nav-h)+2rem)] md:pb-20 md:px-[calc(var(--gutter)+3rem)]">
          <SectionLabel index="03" tone="photo"><Txt v={ec?.label} w="22ch" /></SectionLabel>
          <h1 id="ec-page-title" className="heading-lg mt-5 max-w-[15ch] text-milk">
            <SplitReveal trigger="none" delay={0.5} text={[ec?.heroTitle, { text: ec?.heroAccent, className: 'text-[#e5b878]' }]} />
          </h1>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-2 rounded-full bg-red px-4 py-2 font-display text-xs font-medium uppercase tracking-[0.2em] text-white">
              <span className="h-2 w-2 animate-pulse-dot rounded-full bg-card" aria-hidden="true" /> <Txt v={ec?.status} w="8ch" />
            </span>
            <span className="label-tech text-milk/85"><Txt v={ec?.heroNote} w="20rem" /></span>
          </div>
        </div>
      </section>

      <Marquee
        items={ec?.marquee}
        className="bg-red py-5 text-white"
        itemClassName="font-display text-3xl font-bold uppercase md:text-5xl"
        separator="✦"
        duration={24}
      />

      <section data-cm-block="experience-center" className="bg-cream py-24 text-espresso md:py-32" aria-labelledby="ec-intro">
        <div className="container-x grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionLabel tone="dark" index="01"><Txt v={ec?.visionLabel} w="9ch" /></SectionLabel>
            <h2 id="ec-intro" className="heading-md mt-5">
              <SplitReveal text={[ec?.visionHeading, { text: ec?.visionAccent, className: 'text-red' }]} />
            </h2>
            <p className="mt-6 text-lg text-espresso/75">{ec ? ec.intro : <SkLines lines={3} />}</p>
            {(!ec || ec.disclaimer) && <p className="mt-6 rounded-2xl border border-espresso/10 p-4 text-sm text-espresso/60">{ec ? ec.disclaimer : <SkLines lines={2} />}</p>}
          </div>
          <div className="grid grid-cols-6 gap-4 lg:col-span-7">
            {(ec ? ec.visionImages || [] : [{}, {}, {}]).map(({ image, alt }, i) => (
              <MaskImage
                key={i}
                src={image}
                alt={alt || ''}
                className={['col-span-4 aspect-[4/3]', 'col-span-2 mt-20 aspect-[3/4]', 'col-span-6 aspect-[21/9]'][i % 3] + ' rounded-[1.5rem]'}
                direction={i === 1 ? 'left' : 'up'}
              />
            ))}
          </div>
        </div>
      </section>

      <section data-cm-block="experience-center" className="bg-cream pb-24 text-espresso md:pb-32" aria-labelledby="ec-experiences">
        <div className="container-x border-t border-espresso/10 pt-16 md:pt-24">
          <SectionLabel index="02" tone="dark"><Txt v={ec?.plannedLabel} w="14ch" /></SectionLabel>
          <h2 id="ec-experiences" className="heading-md mt-5 max-w-[18ch]">
            <SplitReveal text={[ec?.plannedHeading, { text: ec?.plannedAccent, className: 'text-red' }]} />
          </h2>
          <p className="mt-4 max-w-lg text-espresso/60">{ec ? ec.plannedNote : <SkLines lines={1} />}</p>
          <ul className="mt-14 divide-y divide-espresso/10 border-y border-espresso/10">
            {experiences.map((x, i) => {
              const Icon = ICONS[i % ICONS.length];
              return (
                <Reveal as="li" key={i} delay={i * 0.05} className="group grid grid-cols-1 items-center gap-4 py-8 transition-colors hover:bg-espresso/[0.03] md:grid-cols-12 md:py-10">
                  <span className="label-tech text-red md:col-span-1">{pad2(i + 1)}</span>
                  <span className="flex items-center gap-4 md:col-span-6">
                    <Icon className="h-7 w-7 text-red transition-transform duration-500 group-hover:rotate-12" aria-hidden="true" />
                    <span className="font-display text-3xl font-bold uppercase tracking-tight transition-transform duration-500 ease-out-expo group-hover:translate-x-2 md:text-5xl"><Txt v={x?.title} w="10ch" /></span>
                  </span>
                  {x ? x.body && <span className="text-espresso/65 md:col-span-5">{x.body}</span> : <span className="md:col-span-5"><SkLines lines={2} /></span>}
                </Reveal>
              );
            })}
          </ul>
        </div>
      </section>

      <section data-cm-block="experience-center" id="notify" className="relative overflow-hidden bg-paper pb-28 text-espresso" aria-labelledby="notify-title">
        <div className="container-x grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionLabel index="03"><Txt v={ec?.launchLabel} w="9ch" /></SectionLabel>
            <h2 id="notify-title" className="heading-md mt-5">
              <SplitReveal text={[ec?.launchHeading, { text: ec?.launchAccent, className: 'text-red' }]} />
            </h2>
            <p className="mt-6 text-espresso/70">{ec ? ec.launchIntro : <SkLines lines={3} />}</p>
          </div>
          <div className="lg:col-span-7">
            {ec ? (
              <LaunchForm categories={categories} ec={ec} />
            ) : (
              <div className="rounded-[2rem] border border-espresso/10 p-6 md:p-10" role="status">
                <span className="sr-only">The launch list is temporarily unavailable.</span>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2"><SkBlock className="h-14 rounded-xl" /><SkBlock className="h-14 rounded-xl" /></div>
                <div className="mt-6 flex flex-wrap gap-2">{[0, 1, 2, 3].map((i) => <SkBlock key={i} className="h-11 w-32 rounded-full" />)}</div>
                <div className="mt-8"><Sk w="14rem" style={{ height: '3.5rem', borderRadius: '9999px' }} /></div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
