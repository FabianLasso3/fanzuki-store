import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { timeout } from 'rxjs';

import { CATEGORIES } from '../config/categories';
import { STORE_CONFIG } from '../config/store-config';
import { Category, Product } from '../models/catalog.models';
import { parseCatalog } from './catalog-parser';
import { selectFeatured, selectRelated } from './catalog-query';
import { CATALOG_SNAPSHOT_CSV } from './catalog-snapshot';

/** De dónde salen los productos que se están mostrando. */
export type CatalogSource = 'snapshot' | 'live' | 'offline';

const FEATURED_LIMIT = 5;
const RELATED_LIMIT = 12;
const REQUEST_TIMEOUT_MS = 8000;

/**
 * Fuente única del catálogo. Arranca con el respaldo generado en el build (así el HTML
 * prerenderizado ya trae productos) y, en el navegador, lo reemplaza por la hoja en vivo.
 */
@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(STORE_CONFIG);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private readonly productsState = signal<readonly Product[]>(
    parseCatalog(CATALOG_SNAPSHOT_CSV, CATEGORIES),
  );
  private readonly sourceState = signal<CatalogSource>('snapshot');

  readonly products = this.productsState.asReadonly();
  readonly source = this.sourceState.asReadonly();

  /** Categorías que tienen al menos un producto. */
  readonly categories = computed<readonly Category[]>(() =>
    CATEGORIES.filter((category) => this.productsState().some((p) => p.category === category.id)),
  );

  /** Siempre 5 destacados mientras haya stock: los marcados primero, luego se completa con otros. */
  readonly featured = computed<readonly Product[]>(() =>
    selectFeatured(this.productsState(), FEATURED_LIMIT),
  );

  findById(id: number): Product | undefined {
    return this.productsState().find((p) => p.id === id);
  }

  findBySlug(slug: string): Product | undefined {
    return this.productsState().find((p) => p.slug === slug);
  }

  /** Productos para "También te puede gustar": misma serie primero, luego misma categoría. */
  related(product: Product, limit = RELATED_LIMIT): Product[] {
    return selectRelated(this.productsState(), product, limit);
  }

  categoryById(id: string): Category | undefined {
    return CATEGORIES.find((category) => category.id === id);
  }

  /** Trae la hoja publicada. Si falla, se sigue mostrando el respaldo. */
  refresh(): void {
    const url = this.config.sheetCsvUrl;
    if (!this.isBrowser || !url) return;

    const separator = url.includes('?') ? '&' : '?';
    this.http
      .get(`${url}${separator}t=${Date.now()}`, { responseType: 'text' })
      .pipe(timeout(REQUEST_TIMEOUT_MS))
      .subscribe({
        next: (csv) => {
          const products = parseCatalog(csv, CATEGORIES);
          if (products.length > 0) {
            this.productsState.set(products);
            this.sourceState.set('live');
          }
        },
        error: () => this.sourceState.set('offline'),
      });
  }
}
