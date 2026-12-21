import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import Seo from '../components/layout/Seo';
import PageHero from '../components/layout/PageHero';
import ProductShowcase from '../components/sections/ProductShowcase';
import BusinessEnquiry from '../components/sections/BusinessEnquiry';
import RoastMeter from '../components/ui/RoastMeter';
import DemoBadge from '../components/ui/DemoBadge';
import Reveal from '../animations/Reveal';
import { useApi } from '../hooks/useApi';
import { publicService } from '../services/publicService';
import { pad2 } from '../utils/format';
import { useContent } from '../context/ContentContext';
import { SkBlock, Txt } from '../components/ui/Skeleton';

export default function OurCoffee() {
  const { data: products, loading, error } = useApi(() => publicService.products(), [], { retryMs: 15000 });
  const c = useContent('coffee-page');
  return (
    <>
      <Seo title={c?.seoTitle} description={c?.seoDescription} />
      <PageHero block="coffee-page" label={c?.heroLabel} index="02" title={c?.heroTitle} accent={c?.heroAccent} outline={c?.heroOutline} intro={c ? c.heroIntro : undefined} withIntro image={c?.heroImage} />
      <ProductShowcase headline={false} />

      <section data-cm-block="coffee-page" className="bg-cream pb-24 text-espresso md:pb-32" aria-labelledby="all-coffee">
        <div className="container-x">
          <h2 id="all-coffee" className="label-tech border-t border-espresso/10 pt-10 text-espresso/60"><Txt v={c?.listHeading} w="8ch" /></h2>
          {(loading || error) && (
            <div className="mt-8 space-y-4" role="status">
              <span className="sr-only">{error ? 'Products are temporarily unavailable.' : 'Loading products'}</span>
              {[0, 1, 2].map((i) => <SkBlock key={i} className="h-24 rounded-3xl text-espresso" />)}
            </div>
          )}
          <ul data-cm-source="products" className="mt-6 divide-y divide-espresso/10">
            {(products || []).map((p, i) => (
              <Reveal as="li" key={p._id} delay={i * 0.05}>
                <Link to={`/coffee/${p.slug}`} className="group grid grid-cols-1 items-center gap-4 py-8 md:grid-cols-12" data-cursor-label="Explore">
                  <span className="label-tech text-red md:col-span-1">{pad2(i + 1)}</span>
                  <span className="md:col-span-5">
                    <span className="flex items-center gap-3">
                      <span className="font-display text-3xl font-bold uppercase tracking-tight transition-transform duration-500 ease-out-expo group-hover:translate-x-3 md:text-4xl">{p.name}</span>
                      {p.isDemo && <DemoBadge className="!bg-espresso" />}
                    </span>
                    <span className="mt-1 block text-sm text-espresso/60">{p.coffeeType} · {p.origin}</span>
                  </span>
                  <span className="md:col-span-3"><RoastMeter level={p.roastLevel} /></span>
                  <span className="flex flex-wrap gap-2 md:col-span-2">
                    {(p.tastingNotes || []).slice(0, 3).map((n) => <span key={n} className="chip border-espresso/15">{n}</span>)}
                  </span>
                  <ArrowUpRight className="h-6 w-6 justify-self-end text-espresso/40 transition-all duration-500 group-hover:rotate-45 group-hover:text-red md:col-span-1" aria-hidden="true" />
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>
      <BusinessEnquiry id="coffee-enquiry" />
    </>
  );
}
