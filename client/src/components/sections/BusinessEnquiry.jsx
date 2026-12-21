import { Store, Truck, Building2, UtensilsCrossed } from 'lucide-react';
import SectionLabel from '../ui/SectionLabel';
import SplitReveal from '../../animations/SplitReveal';
import EnquiryForm from '../ui/EnquiryForm';
import Reveal from '../../animations/Reveal';

const TYPES = [
  { icon: Building2, label: 'Wholesale' },
  { icon: Truck, label: 'Distribution' },
  { icon: Store, label: 'Retail partnerships' },
  { icon: UtensilsCrossed, label: 'Hospitality' },
];

export default function BusinessEnquiry({ id = 'enquiry' }) {
  return (
    <section id={id} className="relative overflow-hidden bg-cream py-24 text-espresso md:py-32" aria-labelledby={`${id}-title`}>
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 h-[36rem] w-[36rem] rounded-full bg-[radial-gradient(circle,rgba(231,25,23,0.10),transparent_65%)]" />
      <div className="container-x relative grid grid-cols-1 gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionLabel index="08" tone="dark">Business & wholesale</SectionLabel>
          <h2 id={`${id}-title`} className="mt-5 font-display text-[clamp(2.3rem,4.6vw,5rem)] font-bold uppercase leading-[0.92] tracking-[-0.025em]">
            <SplitReveal text={["Let's build", 'better coffee', { text: 'experiences', className: 'text-red' }, 'together.']} />
          </h2>
          <p className="mt-8 max-w-md text-lg text-espresso/70">
            Whether you run a café, hotel, restaurant or shop, we would love to hear from you. Tell us what you need and our team will get in touch.
          </p>
          <ul className="mt-10 grid grid-cols-2 gap-3">
            {TYPES.map(({ icon: Icon, label }, i) => (
              <Reveal as="li" key={label} delay={i * 0.08} className="flex items-center gap-3 rounded-2xl border border-espresso/10 p-4">
                <Icon className="h-5 w-5 shrink-0 text-red" aria-hidden="true" />
                <span className="text-sm font-medium">{label}</span>
              </Reveal>
            ))}
          </ul>
        </div>
        <div className="min-w-0 rounded-[2rem] bg-white p-5 shadow-[0_40px_120px_-40px_rgba(33,20,15,0.35)] sm:p-10 lg:col-span-7">
          <EnquiryForm />
        </div>
      </div>
    </section>
  );
}
