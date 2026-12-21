export const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://www.example.com').replace(/\/$/, '');

export const BRAND = {
  name: 'Cafe Milano',
  tagline: '100% Nepalese Coffee',
  logo: '/brand/logo-600.webp',
  logoPng: '/brand/logo-600.png',
  logoLarge: '/brand/logo.webp',
  logoRatio: 1935 / 520,
};

export const NAV_LINKS = [
  { to: '/', label: 'Home', index: '00' },
  { to: '/about', label: 'About', index: '01' },
  { to: '/coffee', label: 'Our Coffee', index: '02' },
  { to: '/experience-center', label: 'Experience Center', index: '03' },
  { to: '/gallery', label: 'Gallery', index: '04' },
  { to: '/contact', label: 'Contact', index: '05' },
];

export const ENQUIRY_CATEGORIES = [
  { value: 'wholesale', label: 'Wholesale' },
  { value: 'distribution', label: 'Distribution' },
  { value: 'retail', label: 'Retail partnerships' },
  { value: 'hospitality', label: 'Hospitality businesses' },
  { value: 'general', label: 'General enquiries' },
];

export const GALLERY_CATEGORIES = ['Coffee', 'Products', 'Brewing', 'Brand', 'Experience Center'];

export const EXPERIENCE_CATEGORIES = [
  { title: 'Coffee tasting', body: 'Guided tastings to explore aroma, body and flavour side by side.' },
  { title: 'Brewing demonstrations', body: 'From espresso to filter, see how each method shapes the cup.' },
  { title: 'Coffee education', body: 'Sessions on origins, roasting and the craft behind great coffee.' },
  { title: 'Equipment demonstrations', body: 'Hands-on time with grinders, brewers and espresso equipment.' },
  { title: 'Coffee culture', body: 'A place to meet, talk and celebrate coffee together.' },
];
