import { ArrowUpRight } from 'lucide-react';
import Seo from '../components/layout/Seo';
import PageHero from '../components/layout/PageHero';
import BrandStory from '../components/sections/BrandStory';
import WhyMilano from '../components/sections/WhyMilano';
import Manifesto from '../components/sections/Manifesto';
import MaskImage from '../animations/MaskImage';
import SplitReveal from '../animations/SplitReveal';
import SectionLabel from '../components/ui/SectionLabel';
import MagneticButton from '../components/ui/MagneticButton';
import Marquee from '../components/ui/Marquee';
import { useContent } from '../context/ContentContext';

export default function About() {
  const story = useContent('story');
  return (
    <>
      <Seo title="About Us" description="Discover Cafe Milano: a Nepalese coffee brand dedicated to quality coffee, coffee products, distribution and better coffee experiences in Nepal." />
      <PageHero label="About Cafe Milano" index="01" title="Our world" accent="is coffee." outline="About" intro={story.intro} image="/media/story/story-01.webp" />
      <Manifesto />
      <BrandStory />

      <section className="bg-deep py-24 text-cream md:py-32" aria-labelledby="values-title">
        <div className="container-x grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <SectionLabel index="02">What drives us</SectionLabel>
            <h2 id="values-title" className="heading-md mt-5">
              <SplitReveal text={['Quality, care', { text: 'and connection.', className: 'text-gold' }]} />
            </h2>
            <p className="mt-6 max-w-lg text-cream/70">
              We believe coffee is more than a drink. It is a ritual, a conversation and a reason to come together. That belief shapes how we choose, handle and share every coffee we offer.
            </p>
            <p className="mt-4 max-w-lg text-cream/70">
              As we grow, our upcoming Coffee Experience Center will open a new chapter: a place to taste, learn and celebrate coffee culture.
            </p>
            <div className="mt-10 flex flex-col gap-3 xs:flex-row">
              <MagneticButton to="/coffee" icon={ArrowUpRight}>Our coffee</MagneticButton>
              <MagneticButton to="/experience-center" variant="ghost" icon={ArrowUpRight} className="text-cream">Experience Center</MagneticButton>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:col-span-6">
            <MaskImage src="/media/story/story-02.webp" alt="Rendered coffee grinder surrounded by roasted beans" className="aspect-[3/4] rounded-[1.5rem]" />
            <MaskImage src="/media/gallery/gallery-07.webp" alt="Rendered cup of coffee seen from above" className="mt-16 aspect-[3/4] rounded-[1.5rem]" direction="left" />
          </div>
        </div>
      </section>

      <Marquee
        items={['Carefully selected', 'Quality-focused', 'Coffee expertise', 'Made for Nepal']}
        className="bg-red py-6 text-white"
        itemClassName="font-display text-4xl font-bold uppercase md:text-6xl"
        duration={34}
        separator="✦"
      />
      <WhyMilano />
    </>
  );
}
