import { Mail, MapPin, Phone, Clock } from 'lucide-react';
import Seo from '../components/layout/Seo';
import PageHero from '../components/layout/PageHero';
import EnquiryForm from '../components/ui/EnquiryForm';
import InlineSubscribe from '../components/ui/InlineSubscribe';
import Reveal from '../animations/Reveal';
import { useContent } from '../context/ContentContext';
import { publicService } from '../services/publicService';

export default function Contact() {
  const c = useContent('contact');
  const items = [
    c.email && { icon: Mail, label: 'Email', value: c.email, href: `mailto:${c.email}` },
    c.phone && { icon: Phone, label: 'Phone', value: c.phone, href: `tel:${c.phone.replace(/\s/g, '')}` },
    { icon: MapPin, label: 'Location', value: c.address || 'Nepal' },
    c.hours && { icon: Clock, label: 'Hours', value: c.hours },
  ].filter(Boolean);

  return (
    <>
      <Seo title="Contact Us" description="Contact Cafe Milano for wholesale coffee, distribution, retail partnerships, hospitality supply and general enquiries in Nepal." />
      <PageHero label="Contact" index="05" title="Let's talk" accent="coffee." outline="Hello" intro="Wholesale, distribution, retail, hospitality or a simple question. Send us a message and our team will get back to you." />
      <section className="bg-cream py-20 text-espresso md:py-28" aria-label="Contact form and details">
        <div className="container-x grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="min-w-0 rounded-[2rem] bg-white p-6 shadow-[0_40px_120px_-40px_rgba(33,20,15,0.35)] sm:p-10 lg:col-span-8">
            <h2 className="font-display text-3xl font-bold uppercase tracking-tight">Send an enquiry</h2>
            <div className="mt-8">
              <EnquiryForm defaultCategory="general" />
            </div>
          </div>
          <aside className="min-w-0 lg:col-span-4">
            <h2 className="label-tech text-espresso/60">Contact details</h2>
            <ul className="mt-6 space-y-3">
              {items.map(({ icon: Icon, label, value, href }, i) => (
                <Reveal as="li" key={label} delay={i * 0.08} className="flex items-start gap-4 rounded-2xl border border-espresso/10 p-5">
                  <Icon className="mt-0.5 h-5 w-5 shrink-0 text-red" aria-hidden="true" />
                  <span>
                    <span className="label-tech block text-espresso/50">{label}</span>
                    {href ? <a href={href} className="mt-1 block font-medium hover:text-red">{value}</a> : <span className="mt-1 block font-medium">{value}</span>}
                  </span>
                </Reveal>
              ))}
            </ul>
            <div className="mt-10 rounded-[2rem] bg-espresso p-8 text-cream">
              <h2 className="font-display text-2xl font-bold uppercase">Newsletter</h2>
              <p className="mt-2 text-sm text-cream/70">Coffee news, products and Experience Center updates.</p>
              <InlineSubscribe id="contact-newsletter" className="mt-6" action={publicService.subscribe} cta="Join" />
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
