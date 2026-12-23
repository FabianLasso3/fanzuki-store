// Genera dist/fanzuki-store/browser/sitemap.xml con la portada y cada página de producto
// prerenderizada (carpetas producto/<slug>/index.html). Se ejecuta en CI después del build.
import { existsSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const SITE = 'https://fanzuki.store';
const browserDir = join(process.cwd(), 'dist', 'fanzuki-store', 'browser');
const productDir = join(browserDir, 'producto');
const today = new Date().toISOString().slice(0, 10);

const slugs = existsSync(productDir)
  ? readdirSync(productDir, { withFileTypes: true })
      .filter(
        (entry) => entry.isDirectory() && existsSync(join(productDir, entry.name, 'index.html')),
      )
      .map((entry) => entry.name)
      .sort()
  : [];

const url = (loc, priority) =>
  `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${priority}</priority>\n  </url>`;

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  url(`${SITE}/`, '1.0'),
  ...slugs.map((slug) => url(`${SITE}/producto/${slug}`, '0.8')),
  '</urlset>',
  '',
].join('\n');

writeFileSync(join(browserDir, 'sitemap.xml'), xml);
console.log(`sitemap.xml: portada + ${slugs.length} productos`);
