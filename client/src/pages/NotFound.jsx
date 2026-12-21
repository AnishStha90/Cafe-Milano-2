import { ArrowUpRight } from 'lucide-react';
import Seo from '../components/layout/Seo';
import MagneticButton from '../components/ui/MagneticButton';
import { BeanDot } from '../components/ui/SectionLabel';

export default function NotFound() {
  return (
    <section className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-deep px-6 text-center text-cream">
      <Seo title="Page not found" noindex />
      <p aria-hidden="true" className="pointer-events-none absolute font-display text-[40vw] font-bold leading-none text-outline-cream opacity-20">404</p>
      <BeanDot className="relative h-14 w-10 animate-float" />
      <h1 className="heading-md relative mt-8">This cup is empty.</h1>
      <p className="relative mt-4 max-w-md text-cream/70">The page you are looking for doesn&apos;t exist or has moved.</p>
      <MagneticButton to="/" className="relative mt-10" icon={ArrowUpRight}>Back to home</MagneticButton>
    </section>
  );
}
