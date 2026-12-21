import { Link } from 'react-router-dom';
import { ArrowUp, Mail, Phone, MapPin } from 'lucide-react';
import { InstagramIcon, FacebookIcon } from '../ui/SocialIcons';
import Logo from '../ui/Logo';
import Marquee from '../ui/Marquee';
import InlineSubscribe from '../ui/InlineSubscribe';
import { NAV_LINKS } from '../../config/site';
import { useContent } from '../../context/ContentContext';
import { publicService } from '../../services/publicService';
import { useLenis } from '../../animations/SmoothScroll';

export default function Footer() {
  const contact = useContent('contact');
  const lenis = useLenis();
  const toTop = () => (lenis ? lenis.scrollTo(0, { duration: 1.6 }) : window.scrollTo({ top: 0, behavior: 'smooth' }));
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-deep pt-20 text-cream">
      <div className="grain pointer-events-none absolute inset-0" />
      <div className="container-x relative grid grid-cols-1 gap-14 pb-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Logo className="h-14 md:h-16" />
          <p className="mt-8 max-w-md font-editorial text-2xl leading-snug text-cream/85 md:text-3xl">
            Not just coffee. <span className="accent-italic text-gold">A world of experience.</span>
          </p>
          <InlineSubscribe
            id="footer-newsletter"
            className="mt-10 max-w-md"
            label="Join the Cafe Milano newsletter"
            cta="Join"
            action={publicService.subscribe}
          />
        </div>

        <nav aria-label="Footer" className="lg:col-span-3 lg:col-start-7">
          <h2 className="label-tech text-cream/50">Explore</h2>
          <ul className="mt-6 space-y-3">
            {NAV_LINKS.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="group inline-flex items-center gap-3 font-display text-lg uppercase tracking-wide text-cream/85 hover:text-cream">
                  <span className="h-px w-0 bg-red transition-all duration-500 ease-out-expo group-hover:w-6" />
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="lg:col-span-3">
          <h2 className="label-tech text-cream/50">Contact</h2>
          <ul className="mt-6 space-y-4 text-cream/80">
            {contact.email && (
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-gold" aria-hidden="true" />
                <a href={`mailto:${contact.email}`} className="hover:text-cream">{contact.email}</a>
              </li>
            )}
            {contact.phone && (
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-gold" aria-hidden="true" />
                <a href={`tel:${contact.phone.replace(/\s/g, '')}`} className="hover:text-cream">{contact.phone}</a>
              </li>
            )}
            <li className="flex items-center gap-3">
              <MapPin className="h-4 w-4 text-gold" aria-hidden="true" />
              <span>{contact.address || 'Nepal'}</span>
            </li>
            <li>
              <Link to="/contact" className="label-tech inline-flex items-center gap-2 text-red hover:text-cream">Send an enquiry →</Link>
            </li>
          </ul>
          <div className="mt-8 flex gap-3">
            {contact.instagram && (
              <a href={contact.instagram} target="_blank" rel="noreferrer" aria-label="Cafe Milano on Instagram" className="flex h-11 w-11 items-center justify-center rounded-full border border-cream/20 hover:border-red hover:text-red">
                <InstagramIcon className="h-4 w-4" />
              </a>
            )}
            {contact.facebook && (
              <a href={contact.facebook} target="_blank" rel="noreferrer" aria-label="Cafe Milano on Facebook" className="flex h-11 w-11 items-center justify-center rounded-full border border-cream/20 hover:border-red hover:text-red">
                <FacebookIcon className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      </div>

      <Marquee
        items={['Cafe Milano', '100% Nepalese Coffee', 'Coffee Experience Center', 'Coming soon']}
        className="border-y border-cream/10 py-6"
        itemClassName="font-display text-5xl font-bold uppercase tracking-tight text-outline-cream md:text-8xl"
        duration={40}
      />

      <div className="container-x relative flex flex-col items-start justify-between gap-4 py-8 text-sm text-cream/50 sm:flex-row sm:items-center">
        <p>© {year} Cafe Milano. All rights reserved.</p>
        <button type="button" onClick={toTop} className="label-tech inline-flex min-h-11 items-center gap-2 hover:text-cream">
          Back to top <ArrowUp className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </footer>
  );
}
