import { useRef } from 'react';
import { Search, ShieldCheck, Coffee, Sparkles } from 'lucide-react';
import { gsap, useGSAP } from '../../animations/gsap';
import SectionLabel from '../ui/SectionLabel';
import SplitReveal from '../../animations/SplitReveal';
import { useFinePointer, useReducedMotion } from '../../hooks/useMediaQuery';

const PILLARS = [
  { icon: Search, title: 'Carefully selected coffee', body: 'We choose coffee for its character and handle it with care, so every bag reflects the standard we want to share.', color: '#E71917' },
  { icon: ShieldCheck, title: 'Quality-focused sourcing', body: 'Quality guides our decisions, from the coffee we bring in to the way it is stored and delivered.', color: '#159C32' },
  { icon: Coffee, title: 'Coffee expertise', body: 'We love the craft of coffee and are always learning, sharing what we know with partners and customers.', color: '#B87943' },
  { icon: Sparkles, title: 'Better coffee experiences in Nepal', body: 'Our goal is simple: help more people in Nepal enjoy better coffee, wherever they drink it.', color: '#C99A5A' },
];

function PillarCard({ pillar, index }) {
  const ref = useRef(null);
  const fine = useFinePointer();
  const { icon: Icon } = pillar;

  const onMove = (e) => {
    if (!fine) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    ref.current.style.setProperty('--mx', `${(x + 0.5) * 100}%`);
    ref.current.style.setProperty('--my', `${(y + 0.5) * 100}%`);
    ref.current.style.transform = `perspective(900px) rotateX(${-y * 6}deg) rotateY(${x * 8}deg)`;
  };
  const onLeave = () => {
    ref.current.style.transform = '';
  };

  return (
    <article
      ref={ref}
      data-pillar
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="group relative flex min-h-[22rem] flex-col overflow-hidden rounded-[2rem] border border-espresso/10 bg-white/60 p-8 transition-transform duration-300 ease-out will-change-transform md:min-h-[26rem] md:p-10"
      style={{ '--accent': pillar.color }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: 'radial-gradient(400px circle at var(--mx,50%) var(--my,50%), color-mix(in oklab, var(--accent) 22%, transparent), transparent 60%)' }}
      />
      <div className="relative flex items-start justify-between">
        <span className="flex h-14 w-14 items-center justify-center rounded-full transition-transform duration-700 ease-out-expo group-hover:rotate-[360deg]" style={{ backgroundColor: pillar.color }}>
          <Icon className="h-6 w-6 text-white" aria-hidden="true" />
        </span>
        <span className="font-display text-6xl font-bold leading-none text-espresso/10">0{index + 1}</span>
      </div>
      <h3 className="relative mt-auto font-display text-2xl font-bold uppercase leading-tight tracking-tight md:text-3xl">{pillar.title}</h3>
      <p className="relative mt-4 text-espresso/70">{pillar.body}</p>
      <span aria-hidden="true" className="relative mt-6 block h-0.5 w-10 origin-left transition-transform duration-700 ease-out-expo group-hover:scale-x-[4]" style={{ backgroundColor: pillar.color }} />
    </article>
  );
}

export default function WhyMilano() {
  const root = useRef(null);
  const reduced = useReducedMotion();
  useGSAP(
    () => {
      if (reduced) return;
      gsap.fromTo('[data-pillar]', { y: 80, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.12, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: root.current, start: 'top 70%', once: true } });
    },
    { scope: root, dependencies: [reduced] }
  );

  return (
    <section ref={root} className="relative overflow-hidden bg-cream py-24 text-espresso md:py-32" aria-labelledby="why-title">
      <div className="container-x">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <SectionLabel index="06" tone="dark">Why Cafe Milano</SectionLabel>
            <h2 id="why-title" className="heading-lg mt-5">
              <SplitReveal text={['Built around', { text: 'the love of coffee.', className: 'text-red' }]} />
            </h2>
          </div>
        </div>
        <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((p, i) => (
            <PillarCard key={p.title} pillar={p} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
