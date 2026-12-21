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
import { listOf, useContent } from '../context/ContentContext';
import { SkLines, Txt } from '../components/ui/Skeleton';

export default function About() {
  const story = useContent('story');
  const c = useContent('about');
  const site = useContent('site');
  const paragraphs = listOf(c, 'valuesParagraphs');
  return (
    <>
      <Seo title={c?.seoTitle} description={c?.seoDescription} />
      <PageHero label={c?.heroLabel} index="01" title={c?.heroTitle} accent={c?.heroAccent} outline={c?.heroOutline} intro={story ? story.intro : undefined} withIntro image="/media/story/story-01.webp" />
      <Manifesto />
      <BrandStory />

      <section className="bg-deep py-24 text-cream md:py-32" aria-labelledby="values-title">
        <div className="container-x grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <SectionLabel index="02"><Txt v={c?.valuesLabel} w="12ch" /></SectionLabel>
            <h2 id="values-title" className="heading-md mt-5">
              <SplitReveal text={[c?.valuesHeading, { text: c?.valuesAccent, className: 'text-gold' }]} />
            </h2>
            {paragraphs ? (
              paragraphs.map((para, i) => (
                <p key={i} className={`${i ? 'mt-4' : 'mt-6'} max-w-lg text-cream/70`}>{para}</p>
              ))
            ) : (
              <SkLines lines={5} className="mt-6 max-w-lg text-cream/70" />
            )}
            <div className="mt-10 flex flex-col gap-3 xs:flex-row">
              <MagneticButton to="/coffee" icon={ArrowUpRight}><Txt v={site?.navCoffee} w="8ch" /></MagneticButton>
              <MagneticButton to="/experience-center" variant="ghost" icon={ArrowUpRight} className="text-cream"><Txt v={site?.navExperience} w="12ch" /></MagneticButton>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:col-span-6">
            <MaskImage src="/media/story/story-02.webp" alt="Rendered coffee grinder surrounded by roasted beans" className="aspect-[3/4] rounded-[1.5rem]" />
            <MaskImage src="/media/gallery/gallery-07.webp" alt="Rendered cup of coffee seen from above" className="mt-16 aspect-[3/4] rounded-[1.5rem]" direction="left" />
          </div>
        </div>
      </section>

      <Marquee
        items={c?.marquee}
        className="bg-red py-6 text-white"
        itemClassName="font-display text-4xl font-bold uppercase md:text-6xl"
        duration={34}
        separator="✦"
      />
      <WhyMilano />
    </>
  );
}
