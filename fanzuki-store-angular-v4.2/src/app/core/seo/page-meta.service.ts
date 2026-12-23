import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

import { STORE_CONFIG } from '../config/store-config';

export interface PageMeta {
  readonly title: string;
  readonly description: string;
  /** Ruta de la página, por ejemplo "/producto/figura-gojo". */
  readonly path: string;
  /** Imagen para compartir (ruta o URL). Si falta, se usa la imagen general de la tienda. */
  readonly image?: string;
  readonly type?: 'website' | 'product';
  /** Por defecto la página se indexa; usa 'noindex' para páginas de error. */
  readonly robots?: string;
}

const HOME_META: PageMeta = {
  title: 'Fanzuki | Figuras de anime en Colombia',
  description:
    'Fanzuki: tienda de figuras de anime, peluches y llaveros de Dragon Ball, One Piece, Naruto, Jujutsu Kaisen y más. Desde Pasto con envíos a toda Colombia, envío gratis desde $150.000 y pago contraentrega.',
  path: '/',
  type: 'website',
};

const DEFAULT_IMAGE = '/assets/og-image.jpg';
const DEFAULT_ROBOTS = 'index, follow, max-image-preview:large';

/**
 * Título, descripción, URL canónica y etiquetas para compartir (Open Graph y Twitter) de cada página.
 * Se aplica también al prerenderizar, así Google y WhatsApp ven los datos de cada producto.
 */
@Injectable({ providedIn: 'root' })
export class PageMetaService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);
  private readonly siteUrl = inject(STORE_CONFIG).siteUrl;

  setHome(): void {
    this.set(HOME_META);
  }

  set(page: PageMeta): void {
    const url = new URL(page.path, this.siteUrl).href;
    const image = new URL(page.image || DEFAULT_IMAGE, this.siteUrl).href;
    const isDefaultImage = !page.image;

    this.title.setTitle(page.title);
    this.meta.updateTag({ name: 'description', content: page.description });
    this.meta.updateTag({ name: 'robots', content: page.robots ?? DEFAULT_ROBOTS });
    this.meta.updateTag({ property: 'og:type', content: page.type ?? 'website' });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:title', content: page.title });
    this.meta.updateTag({ property: 'og:description', content: page.description });
    this.meta.updateTag({ property: 'og:image', content: image });
    this.meta.updateTag({ property: 'og:image:alt', content: page.title });
    this.meta.updateTag({ name: 'twitter:title', content: page.title });
    this.meta.updateTag({ name: 'twitter:description', content: page.description });
    this.meta.updateTag({ name: 'twitter:image', content: image });

    // Las dimensiones solo son ciertas para la imagen general (1200x630).
    if (isDefaultImage) {
      this.meta.updateTag({ property: 'og:image:width', content: '1200' });
      this.meta.updateTag({ property: 'og:image:height', content: '630' });
    } else {
      this.meta.removeTag("property='og:image:width'");
      this.meta.removeTag("property='og:image:height'");
    }

    let canonical = this.document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = this.document.createElement('link');
      canonical.rel = 'canonical';
      this.document.head.appendChild(canonical);
    }
    canonical.href = url;
  }
}
