import { Mail, MapPin, Phone, Clock } from 'lucide-react';
import Seo from '../components/layout/Seo';
import PageHero from '../components/layout/PageHero';
import EnquiryForm from '../components/ui/EnquiryForm';
import InlineSubscribe from '../components/ui/InlineSubscribe';
import Reveal from '../animations/Reveal';
import { useContent } from '../context/ContentContext';
import { publicService } from '../services/publicService';
import { Sk, SkBlock, SkLines, Txt } from '../components/ui/Skeleton';

export default function Contact() {
  const c = useContent('contact');
  const page = useContent('contact-page');
  const site = useContent('site');
  const items = c
    ? [
        c.email && { icon: Mail, label: 'Email', value: c.email, href: `mailto:${c.email}` },
        c.phone && { icon: Phone, label: 'Phone', value: c.phone, href: `tel:${c.phone.replace(/\s/g, '')}` },
        c.address && { icon: MapPin, label: 'Location', value: c.address },
        c.hours && { icon: Clock, label: 'Hours', value: c.hours },
      ].filter(Boolean)
    : null;

  return (
    <>
      <Seo title={page?.seoTitle} description={page?.seoDescription} />
      <PageHero block="contact-page" label={page?.heroLabel} index="05" title={page?.heroTitle} accent={page?.heroAccent} outline={page?.heroOutline} intro={page ? page.heroIntro : undefined} withIntro image={page?.heroImage} />
      <section data-cm-block="contact-page" className="bg-cream py-20 text-espresso md:py-28" aria-label="Contact form and details">
        <div className="container-x grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="min-w-0 rounded-[2rem] bg-white p-6 shadow-[0_40px_120px_-40px_rgba(33,20,15,0.35)] sm:p-10 lg:col-span-8">
            <h2 className="font-display text-3xl font-bold uppercase tracking-tight"><Txt v={page?.formHeading} w="10ch" /></h2>
            <div className="mt-8">
              <EnquiryForm defaultCategory="general" />
            </div>
          </div>
          <aside data-cm-block="contact-page" className="min-w-0 lg:col-span-4">
            <h2 className="label-tech text-espresso/60">{page?.detailsHeading ?? <Sk w="9ch" />}</h2>
            <ul className="mt-6 space-y-3">
              {!items && [0, 1, 2].map((i) => <li key={i}><SkBlock className="h-20 rounded-2xl" /></li>)}
              {items?.map(({ icon: Icon, label, value, href }, i) => (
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
              <h2 className="font-display text-2xl font-bold uppercase"><Txt v={page?.newsletterHeading} w="8ch" /></h2>
              <p className="mt-2 text-sm text-espresso/70">{page ? page.newsletterText : <SkLines lines={2} />}</p>
              {page ? (
                <InlineSubscribe id="contact-newsletter" className="mt-6" action={publicService.subscribe} cta={site?.newsletterCta || 'Join'} />
              ) : (
                <SkBlock className="mt-6 h-14 rounded-full" />
              )}
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
