import { ArrowUpRight } from 'lucide-react';
import Seo from '../components/layout/Seo';
import MagneticButton from '../components/ui/MagneticButton';
import { BeanDot } from '../components/ui/SectionLabel';
import { useContent } from '../context/ContentContext';
import { Txt } from '../components/ui/Skeleton';

export default function NotFound() {
  const c = useContent('not-found');
  return (
    <section data-cm-block="not-found" className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-paper px-6 text-center text-espresso">
      <Seo title="Page not found" noindex />
      <p aria-hidden="true" className="pointer-events-none absolute font-display text-[40vw] font-bold leading-none text-outline-soft opacity-20">404</p>
      <BeanDot className="relative h-14 w-10 animate-float" />
      <h1 className="heading-md relative mt-8"><Txt v={c?.title} w="10ch" /></h1>
      <p className="relative mt-4 max-w-md text-espresso/70"><Txt v={c?.body} w="20rem" /></p>
      <MagneticButton to="/" className="relative mt-10" icon={ArrowUpRight}><Txt v={c?.cta} w="9ch" /></MagneticButton>
    </section>
  );
}
