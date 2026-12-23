import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';

import { categoryName } from '../config/categories';
import { STORE_CONFIG } from '../config/store-config';
import { Product } from '../models/catalog.models';

const LIST_SCRIPT_ID = 'fz-products-ld';
const PRODUCT_SCRIPT_ID = 'fz-product-ld';

/** Texto para Google cuando el producto no tiene descripción en la hoja. */
export const fallbackDescription = (p: Product): string =>
  `${p.name}. ${categoryName(p.category)} de anime en Fanzuki, tienda en Pasto con envíos a toda Colombia y pago contraentrega.`;

/**
 * Datos estructurados (schema.org) del catálogo y de cada producto, para que Google los entienda.
 * Se escriben también al prerenderizar, así quedan en el HTML desde el primer byte.
 */
@Injectable({ providedIn: 'root' })
export class StructuredDataService {
  private readonly document = inject(DOCUMENT);
  private readonly base = inject(STORE_CONFIG).siteUrl;

  /** Lista de todos los productos (va en todas las páginas). */
  setProducts(products: readonly Product[]): void {
    this.write(LIST_SCRIPT_ID, {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Productos de Fanzuki',
      itemListElement: products.map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: this.productSchema(p),
      })),
    });
  }

  /** Producto de la página actual; `null` lo quita al salir de la página. */
  setProduct(product: Product | null): void {
    if (!product) {
      this.document.getElementById(PRODUCT_SCRIPT_ID)?.remove();
      return;
    }
    this.write(PRODUCT_SCRIPT_ID, {
      '@context': 'https://schema.org',
      ...this.productSchema(product),
    });
  }

  productUrl(product: Product): string {
    return `${this.base}/producto/${product.slug}`;
  }

  private productSchema(p: Product): Record<string, unknown> {
    const availability = p.stock <= 0 ? 'OutOfStock' : p.tag === 'soon' ? 'PreOrder' : 'InStock';
    return {
      '@type': 'Product',
      name: p.name,
      description: p.description || fallbackDescription(p),
      sku: `FZ-${p.id}`,
      image: p.image ? new URL(p.image, this.base).href : undefined,
      category: categoryName(p.category),
      url: this.productUrl(p),
      offers: {
        '@type': 'Offer',
        price: String(p.price),
        priceCurrency: 'COP',
        availability: `https://schema.org/${availability}`,
        url: this.productUrl(p),
        seller: { '@id': `${this.base}/#store` },
        hasMerchantReturnPolicy: { '@id': `${this.base}/#devoluciones` },
      },
    };
  }

  private write(id: string, data: unknown): void {
    let script = this.document.getElementById(id) as HTMLScriptElement | null;
    if (!script) {
      script = this.document.createElement('script');
      script.type = 'application/ld+json';
      script.id = id;
      this.document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(data);
  }
}
