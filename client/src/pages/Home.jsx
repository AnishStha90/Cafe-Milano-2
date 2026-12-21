import Seo from '../components/layout/Seo';
import Hero from '../components/sections/Hero';
import Manifesto from '../components/sections/Manifesto';
import CoffeeUniverse from '../components/sections/CoffeeUniverse';
import BeanJourney from '../components/sections/BeanJourney';
import ProductShowcase from '../components/sections/ProductShowcase';
import BrandStory from '../components/sections/BrandStory';
import ExperienceTeaser from '../components/sections/ExperienceTeaser';
import WhyMilano from '../components/sections/WhyMilano';
import GalleryStrip from '../components/sections/GalleryStrip';
import BusinessEnquiry from '../components/sections/BusinessEnquiry';
import { useContent } from '../context/ContentContext';

export default function Home() {
  const c = useContent('home');
  return (
    <>
      <Seo title={c?.seoTitle || undefined} description={c?.seoDescription} />
      <Hero />
      <Manifesto />
      <CoffeeUniverse />
      <BeanJourney />
      <ProductShowcase />
      <BrandStory />
      <ExperienceTeaser />
      <WhyMilano />
      <GalleryStrip />
      <BusinessEnquiry />
    </>
  );
}
