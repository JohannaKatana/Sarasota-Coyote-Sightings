// After `vite build`, writes dist/<page>/index.html for each main page with
// that page's own title, description and canonical link, so search engines
// and link previews (Facebook, Nextdoor, texts) see the right text.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { PAGES, SITE_URL } from '../src/seo.js';

const template = readFileSync('dist/index.html', 'utf8');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

for (const [path, { title, description }] of Object.entries(PAGES)) {
  const url = SITE_URL + (path === '/' ? '/' : path);
  const html = template
    .replace(/<title>.*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${esc(description)}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(title)}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${esc(description)}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`);
  if (path === '/') {
    writeFileSync('dist/index.html', html);
  } else {
    mkdirSync(`dist${path}`, { recursive: true });
    writeFileSync(`dist${path}/index.html`, html);
  }
}

// Sitemap for Google / Bing
const today = new Date().toISOString().slice(0, 10);
const urls = Object.keys(PAGES)
  .map((p) => `  <url><loc>${SITE_URL}${p === '/' ? '/' : p}</loc><lastmod>${today}</lastmod></url>`)
  .join('\n');
writeFileSync(
  'dist/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
);
console.log(`prerender-meta: wrote ${Object.keys(PAGES).length} pages + sitemap.xml`);
