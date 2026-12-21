// Demonstration content only. Every product and gallery item here is marked
// isDemo: true and must be replaced with real, confirmed information through
// the admin dashboard before launch.

export const demoProducts = [
  {
    name: 'Signature Espresso Blend',
    tagline: 'Demonstration product. Replace with a confirmed Cafe Milano product.',
    brand: 'Cafe Milano',
    origin: 'Nepal (to be confirmed)',
    coffeeType: 'Whole bean',
    roastLevel: 'Dark',
    tastingNotes: ['Cocoa', 'Caramel', 'Toasted nut'],
    packaging: '250 g / 1 kg valve bag (to be confirmed)',
    description:
      'Placeholder description for a bold espresso-focused coffee. Use the admin dashboard to add the real product name, origin details, tasting notes and packaging information.',
    accentColor: '#E71917',
    isDemo: true,
    isFeatured: true,
    order: 1,
  },
  {
    name: 'Morning Ridge Filter Roast',
    tagline: 'Demonstration product. Replace with a confirmed Cafe Milano product.',
    brand: 'Cafe Milano',
    origin: 'Nepal (to be confirmed)',
    coffeeType: 'Whole bean / ground',
    roastLevel: 'Medium-Light',
    tastingNotes: ['Citrus', 'Honey', 'Black tea'],
    packaging: '250 g valve bag (to be confirmed)',
    description:
      'Placeholder description for a brighter filter coffee profile. Edit or delete this product from the admin dashboard.',
    accentColor: '#159C32',
    isDemo: true,
    isFeatured: true,
    order: 2,
  },
  {
    name: 'House Medium Roast',
    tagline: 'Demonstration product. Replace with a confirmed Cafe Milano product.',
    brand: 'Cafe Milano',
    origin: 'Nepal (to be confirmed)',
    coffeeType: 'Ground',
    roastLevel: 'Medium',
    tastingNotes: ['Milk chocolate', 'Brown sugar', 'Almond'],
    packaging: '500 g pouch (to be confirmed)',
    description:
      'Placeholder description for an everyday balanced coffee. All product data is editable in the admin dashboard.',
    accentColor: '#B87943',
    isDemo: true,
    isFeatured: true,
    order: 3,
  },
  {
    name: 'Wholesale Café Blend',
    tagline: 'Demonstration product for business and hospitality partners.',
    brand: 'Cafe Milano',
    origin: 'Nepal (to be confirmed)',
    coffeeType: 'Whole bean',
    roastLevel: 'Medium-Dark',
    tastingNotes: ['Dark chocolate', 'Molasses', 'Spice'],
    packaging: '1 kg bulk bag (to be confirmed)',
    description:
      'Placeholder for a wholesale-oriented product. Replace with confirmed details before publishing.',
    accentColor: '#713A20',
    isDemo: true,
    isFeatured: false,
    order: 4,
  },
];

const g = (n) => `/media/gallery/gallery-${String(n).padStart(2, '0')}.webp`;
export const demoGallery = [
  { title: 'Roasted beans in light', category: 'Coffee', layout: 'tall', image: g(1), alt: 'Rendered close-up of dark roasted coffee beans under warm light' },
  { title: 'The perfect pour', category: 'Brewing', layout: 'wide', image: g(2), alt: 'Rendered espresso cup with warm crema on a dark surface' },
  { title: 'Bean study', category: 'Coffee', layout: 'square', image: g(3), alt: 'Rendered single coffee bean floating in a dark space' },
  { title: 'Packaging concept', category: 'Products', layout: 'tall', image: g(4), alt: 'Rendered coffee bag concept with red accent' },
  { title: 'Brand colours', category: 'Brand', layout: 'square', image: g(5), alt: 'Abstract composition in Cafe Milano red, green and coffee brown' },
  { title: 'Experience Center mood', category: 'Experience Center', layout: 'wide', image: g(6), alt: 'Concept render of a warm coffee tasting space, not the final interior' },
  { title: 'Crema and steam', category: 'Brewing', layout: 'square', image: g(7), alt: 'Rendered cup of coffee with soft light' },
  { title: 'Beans in motion', category: 'Coffee', layout: 'wide', image: g(8), alt: 'Rendered coffee beans scattered in motion' },
].map((item, i) => ({ ...item, caption: 'Demonstration render. Replace with approved photography.', isDemo: true, order: i + 1 }));
