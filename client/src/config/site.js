export const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://www.example.com').replace(/\/$/, '');

export const BRAND = {
  name: 'Cafe Milano',
  tagline: '100% Nepalese Coffee',
  // Logo uploaded Dec 2026 (brand-assets/cafe-milano-logo-original.png), white background removed.
  logo: '/brand/logo-600.webp',
  logoPng: '/brand/logo-600.png',
  logoLarge: '/brand/logo-1200.webp',
  // Dark-theme versions: same artwork with a thin cream outline so it reads on dark brown.
  logoDark: '/brand/logo-600-dark.webp',
  logoDarkPng: '/brand/logo-600-dark.png',
  logoDarkLarge: '/brand/logo-1200-dark.webp',
  // The logo split into its parts (same canvas size) for the header hover animation.
  logoLayers: ['c', 'mountains', 'bean', 'word'],
  logoRatio: 1127 / 701,
  mark: '/brand/mark-512.webp',
};

// Routes are part of the code; their menu labels are edited in admin (Navigation & footer).
export const NAV_LINKS = [
  { to: '/', key: 'navHome', index: '00' },
  { to: '/about', key: 'navAbout', index: '01' },
  { to: '/coffee', key: 'navCoffee', index: '02' },
  { to: '/experience-center', key: 'navExperience', index: '03' },
  { to: '/gallery', key: 'navGallery', index: '04' },
  { to: '/contact', key: 'navContact', index: '05' },
];

// Fixed values accepted by the API. Labels come from the database (admin › Business enquiry).
export const ENQUIRY_CATEGORY_VALUES = ['wholesale', 'distribution', 'retail', 'hospitality', 'general'];

// Gallery categories are fixed values in the database schema.
export const GALLERY_CATEGORIES = ['Coffee', 'Products', 'Brewing', 'Brand', 'Experience Center'];
