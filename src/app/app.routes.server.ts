import { RenderMode, ServerRoute } from '@angular/ssr';

import { parseCatalog } from './core/catalog/catalog-parser';
import { CATALOG_SNAPSHOT_CSV } from './core/catalog/catalog-snapshot';
import { CATEGORIES } from './core/config/categories';

/**
 * En el build se prerenderizan la portada y la página de cada producto del catálogo
 * (HTML completo para Google y para compartir en WhatsApp). Un producto nuevo que aún no
 * esté en el respaldo funciona igual: se resuelve en el navegador hasta el siguiente build.
 */
export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  {
    path: 'producto/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () =>
      parseCatalog(CATALOG_SNAPSHOT_CSV, CATEGORIES).map((p) => ({ slug: p.slug })),
  },
  { path: '**', renderMode: RenderMode.Client },
];
