export const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://www.example.com').replace(/\/$/, '');

export const BRAND = {
  name: 'Cafe Milano',
  tagline: '100% Nepalese Coffee',
  logo: '/brand/logo-600.webp',
  logoPng: '/brand/logo-600.png',
  logoLarge: '/brand/logo.webp',
  logoRatio: 1935 / 520,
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
