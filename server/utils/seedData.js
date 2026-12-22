// Demonstration content only. Every product and gallery item here is marked
// isDemo: true and must be replaced with real, confirmed information through
// the admin dashboard before launch.

// Stock photos (free licences) used as placeholders until Cafe Milano has its own
// photography. Credits: client/public/media/photos/CREDITS.md
const ph = (name) => `/media/photos/${name}.webp`;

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
    image: ph('crema-dark'),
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
    image: ph('glass-coffee'),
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
    image: ph('beans-white'),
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
    image: ph('roaster'),
    isDemo: true,
    isFeatured: false,
    order: 4,
  },
];

export const demoGallery = [
  { title: 'Freshly roasted beans', category: 'Coffee', layout: 'tall', image: ph('beans-scattered'), alt: 'Dark roasted coffee beans scattered on a table' },
  { title: 'Pour-over brewing', category: 'Brewing', layout: 'wide', image: ph('pour-over'), alt: 'A barista pouring hot water over a pour-over coffee filter' },
  { title: 'Morning cappuccino', category: 'Coffee', layout: 'square', image: ph('cappuccino-blue'), alt: 'A cappuccino in a blue cup on a saucer' },
  { title: 'Espresso preparation', category: 'Brewing', layout: 'tall', image: ph('portafilters'), alt: 'Portafilters holding whole beans, ground coffee and a latte' },
  { title: 'Coffee to share', category: 'Coffee', layout: 'square', image: ph('sharing-coffee'), alt: 'Hands raising cups of latte and iced coffee together' },
  { title: 'A place to gather', category: 'Experience Center', layout: 'wide', image: ph('cafe-seating'), alt: 'A café interior with plants and seating (mood image, not the final space)' },
  { title: 'Iced coffee', category: 'Brewing', layout: 'square', image: ph('iced-coffee'), alt: 'Milk swirling into a glass of iced coffee' },
  { title: 'Beans up close', category: 'Coffee', layout: 'wide', image: ph('beans-bowl'), alt: 'A white bowl filled with roasted coffee beans' },
].map((item, i) => ({ ...item, caption: 'Stock photo placeholder. Replace with Cafe Milano photography.', isDemo: true, order: i + 1 }));
