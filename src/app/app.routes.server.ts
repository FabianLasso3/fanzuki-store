import { RenderMode, ServerRoute } from '@angular/ssr';

/**
 * La portada se prerenderiza en el build (HTML completo para SEO y carga rápida en GitHub Pages).
 * Cualquier otra ruta se resuelve en el navegador y muestra la página 404.
 */
export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  { path: '**', renderMode: RenderMode.Client },
];
