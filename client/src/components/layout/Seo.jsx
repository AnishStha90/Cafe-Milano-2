import { useLocation } from 'react-router-dom';
import { SITE_URL } from '../../config/site';
import { useContent } from '../../context/ContentContext';

// React 19 hoists <title>, <meta> and <link> into <head> automatically.
export default function Seo({ title, description, image = '/brand/og-image.jpg', noindex = false, type = 'website' }) {
  const { pathname } = useLocation();
  const site = useContent('site');
  // Titles and descriptions are edited in admin (each page's "SEO" fields).
  const fullTitle = title ? `${title} | Cafe Milano` : `Cafe Milano${site?.tagline ? ` | ${site.tagline}` : ''}`;
  const url = `${SITE_URL}${pathname === '/' ? '' : pathname}`;
  const img = image.startsWith('http') ? image : `${SITE_URL}${image}`;
  return (
    <>
      <title>{fullTitle}</title>
      {description && <meta name="description" content={description} />}
      <link rel="canonical" href={url} />
      <meta property="og:title" content={fullTitle} />
      {description && <meta property="og:description" content={description} />}
      <meta property="og:url" content={url} />
      <meta property="og:type" content={type} />
      <meta property="og:image" content={img} />
      <meta name="twitter:title" content={fullTitle} />
      {description && <meta name="twitter:description" content={description} />}
      {noindex && <meta name="robots" content="noindex, nofollow" />}
    </>
  );
}
