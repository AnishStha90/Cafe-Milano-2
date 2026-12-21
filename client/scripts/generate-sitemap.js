// Writes dist/sitemap.xml and dist/robots.txt with the configured site URL.
// Product pages are included when the API is reachable at build time.
import fs from 'node:fs';
import path from 'node:path';

const SITE = (process.env.VITE_SITE_URL || 'https://www.example.com').replace(/\/$/, '');
const API = process.env.SITEMAP_API_URL || 'http://localhost:5000/api';
const dist = path.resolve('dist');
const staticRoutes = ['/', '/about', '/coffee', '/experience-center', '/gallery', '/contact'];

async function productRoutes() {
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 2500);
    const res = await fetch(`${API}/products`, { signal: ctrl.signal });
    clearTimeout(t);
    const json = await res.json();
    return (json.products || []).map((p) => `/coffee/${p.slug}`);
  } catch {
    console.log('sitemap: API not reachable, product pages skipped');
    return [];
  }
}

const routes = [...staticRoutes, ...(await productRoutes())];
const today = new Date().toISOString().slice(0, 10);
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((r) => `  <url><loc>${SITE}${r}</loc><lastmod>${today}</lastmod><changefreq>${r === '/' ? 'weekly' : 'monthly'}</changefreq></url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(dist, 'sitemap.xml'), xml);
const robots = fs.readFileSync(path.join(dist, 'robots.txt'), 'utf8').replace(/Sitemap: .*/, `Sitemap: ${SITE}/sitemap.xml`);
fs.writeFileSync(path.join(dist, 'robots.txt'), robots);
console.log(`sitemap: ${routes.length} urls written`);
