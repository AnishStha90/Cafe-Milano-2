import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Briefcase } from 'lucide-react';
import Seo from '../components/layout/Seo';
import Photo from '../components/ui/Photo';
import ProductPhoto from '../components/ui/ProductPhoto';
import SectionLabel from '../components/ui/SectionLabel';
import MagneticButton from '../components/ui/MagneticButton';
import RoastMeter from '../components/ui/RoastMeter';
import DemoBadge from '../components/ui/DemoBadge';
import Reveal from '../animations/Reveal';
import SplitReveal from '../animations/SplitReveal';
import { useApi } from '../hooks/useApi';
import { publicService } from '../services/publicService';
import { assetUrl } from '../services/api';
import { SITE_URL } from '../config/site';
import { useContent } from '../context/ContentContext';
import { SkBlock, Txt } from '../components/ui/Skeleton';

export default function ProductDetail() {
  const { slug } = useParams();
  const { data, loading, error } = useApi(() => publicService.product(slug), [slug], { retryMs: 15000 });
  const coffeePage = useContent('coffee-page');

  // Loading, or the API/database is unavailable (anything but a real 404): skeleton only.
  if (loading || (error && error.status !== 404)) {
    return (
      <div className="min-h-[100svh] bg-paper pt-[calc(var(--nav-h)+3rem)] text-espresso" role="status">
        <span className="sr-only">{error ? 'This product is temporarily unavailable.' : 'Loading product'}</span>
        <div className="container-x"><SkBlock className="h-[70vh] rounded-[2rem]" /></div>
      </div>
    );
  }
  if (error || !data?.product) {
    return (
      <section className="flex min-h-[80svh] flex-col items-center justify-center bg-paper px-6 text-center text-espresso">
        <Seo title="Coffee not found" noindex />
        <h1 className="heading-md">Coffee not found</h1>
        <p className="mt-4 text-espresso/70">This product may have been renamed or removed.</p>
        <MagneticButton to="/coffee" className="mt-8" icon={ArrowUpRight}>See all coffee</MagneticButton>
      </section>
    );
  }

  const { product: p, related } = data;
  const details = [
    ['Brand', p.brand],
    ['Origin', p.origin],
    ['Coffee type', p.coffeeType],
    ['Packaging', p.packaging],
  ].filter(([, v]) => v);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    brand: { '@type': 'Brand', name: p.brand || 'Cafe Milano' },
    description: p.description,
    ...(p.image && !p.isDemo ? { image: new URL(assetUrl(p.image), SITE_URL).href } : {}),
    url: `${SITE_URL}/coffee/${p.slug}`,
  };

  return (
    <>
      <Seo title={p.name} description={(p.description || p.tagline || '').slice(0, 155)} type="product" />
      <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      <section data-cm-block="coffee-page" data-cm-source="products" className="relative bg-paper pt-[var(--nav-h)] text-espresso">
        <div className="container-x pt-6">
          <Link to="/coffee" className="label-tech inline-flex min-h-11 items-center gap-2 text-espresso/60 hover:text-espresso">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {coffeePage?.backLink}
          </Link>
        </div>
        <div className="container-x grid grid-cols-1 gap-10 pb-20 pt-6 lg:grid-cols-12 lg:pb-28">
          <div className="relative h-[58svh] min-h-[420px] overflow-hidden rounded-[2rem] bg-stage lg:sticky lg:top-[calc(var(--nav-h)+1rem)] lg:col-span-7 lg:h-[calc(100svh-var(--nav-h)-2rem)]">
            <ProductPhoto product={p} eager />
            <div className="absolute left-6 top-6 flex gap-2">{p.isDemo && <DemoBadge className="bg-paper/90" />}</div>
          </div>

          <div className="lg:col-span-5 lg:pt-10">
            <SectionLabel>{p.coffeeType || 'Coffee'}</SectionLabel>
            <h1 className="mt-5 font-display text-[clamp(2.6rem,5.5vw,5.5rem)] font-bold uppercase leading-[0.9] tracking-tight">
              <SplitReveal trigger="none" delay={0.4} text={p.name} />
            </h1>
            {p.tagline && <p className="mt-5 font-accent text-2xl italic text-gold">{p.tagline}</p>}
            <Reveal delay={0.5}>
              <p className="mt-6 leading-relaxed text-espresso/75">{p.description}</p>
            </Reveal>
            <div className="mt-10">
              <p className="label-tech text-espresso/50">Roast level</p>
              <div className="mt-3 text-espresso"><RoastMeter level={p.roastLevel} /></div>
            </div>
            {p.tastingNotes?.length > 0 && (
              <div className="mt-8">
                <p className="label-tech text-espresso/50">Tasting notes</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {p.tastingNotes.map((n) => (
                    <li key={n} className="chip border-espresso/20 text-espresso">{n}</li>
                  ))}
                </ul>
              </div>
            )}
            <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-espresso/10 pt-8">
              {details.map(([k, v]) => (
                <div key={k}>
                  <dt className="label-tech text-espresso/50">{k}</dt>
                  <dd className="mt-1.5">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-10 flex flex-col gap-3 xs:flex-row">
              <MagneticButton to={`/contact?category=wholesale&product=${encodeURIComponent(p.name)}`} icon={Briefcase}><Txt v={coffeePage?.enquiryCta} w="10ch" /></MagneticButton>
              <MagneticButton to="/contact?category=retail" variant="ghost" icon={ArrowUpRight} className="text-espresso"><Txt v={coffeePage?.stockCta} w="10ch" /></MagneticButton>
            </div>
            <p className="mt-6 text-sm text-espresso/50">{coffeePage?.ecommerceNote}</p>
          </div>
        </div>
      </section>

      {related?.length > 0 && (
        <section className="bg-cream py-20 text-espresso md:py-28" aria-labelledby="related-title">
          <div className="container-x">
            <h2 id="related-title" className="heading-md">{coffeePage?.relatedHeading}</h2>
            <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
              {related.map((r, i) => (
                <Reveal key={r._id} delay={i * 0.08}>
                  <Link to={`/coffee/${r.slug}`} className="group relative flex min-h-64 flex-col justify-between overflow-hidden rounded-[2rem] bg-roast p-8 text-milk" data-cursor-label="Explore">
                    {r.image && (
                      <span className="absolute inset-0 transition-transform duration-700 group-hover:scale-105" aria-hidden="true">
                        <Photo src={r.image} sizes="(min-width: 768px) 33vw, 100vw" />
                        <span className="absolute inset-0 bg-gradient-to-t from-deep/90 via-deep/45 to-deep/65" />
                      </span>
                    )}
                    <span className="label-tech relative text-milk/80">{r.roastLevel} roast</span>
                    <span className="relative">
                      <span className="block font-display text-3xl font-bold uppercase leading-tight">{r.name}</span>
                      <span className="label-tech mt-4 inline-flex items-center gap-2 text-[#e5b878]">Explore <ArrowUpRight className="h-4 w-4 transition-transform group-hover:rotate-45" aria-hidden="true" /></span>
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
