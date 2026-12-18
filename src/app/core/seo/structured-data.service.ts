import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';

import { categoryName } from '../config/categories';
import { STORE_CONFIG } from '../config/store-config';
import { Product } from '../models/catalog.models';

const SCRIPT_ID = 'fz-products-ld';

/**
 * Datos estructurados (schema.org) con la lista de productos, para que Google los entienda.
 * Se escriben también al prerenderizar, así quedan en el HTML desde el primer byte.
 */
@Injectable({ providedIn: 'root' })
export class StructuredDataService {
  private readonly document = inject(DOCUMENT);
  private readonly config = inject(STORE_CONFIG);

  setProducts(products: readonly Product[]): void {
    const base = this.config.siteUrl;
    const availability = (p: Product): string =>
      p.stock <= 0 ? 'OutOfStock' : p.tag === 'soon' ? 'PreOrder' : 'InStock';

    const data = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Productos de Fanzuki',
      itemListElement: products.map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: {
          '@type': 'Product',
          name: p.name,
          description:
            p.description ||
            `${p.name}. ${categoryName(p.category)} de anime en Fanzuki, tienda en Pasto con envíos a toda Colombia y pago contraentrega.`,
          sku: `FZ-${p.id}`,
          image: p.image ? new URL(p.image, base).href : undefined,
          category: categoryName(p.category),
          offers: {
            '@type': 'Offer',
            price: String(p.price),
            priceCurrency: 'COP',
            availability: `https://schema.org/${availability(p)}`,
            url: `${base}/#productos`,
            seller: { '@id': `${base}/#store` },
            hasMerchantReturnPolicy: { '@id': `${base}/#devoluciones` },
          },
        },
      })),
    };

    let script = this.document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    if (!script) {
      script = this.document.createElement('script');
      script.type = 'application/ld+json';
      script.id = SCRIPT_ID;
      this.document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(data);
  }
}
