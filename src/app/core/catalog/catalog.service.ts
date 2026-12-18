import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { timeout } from 'rxjs';

import { CATEGORIES } from '../config/categories';
import { STORE_CONFIG } from '../config/store-config';
import { Category, Product, isInStock } from '../models/catalog.models';
import { parseCatalog } from './catalog-parser';
import { CATALOG_SNAPSHOT_CSV } from './catalog-snapshot';

/** De dónde salen los productos que se están mostrando. */
export type CatalogSource = 'snapshot' | 'live' | 'offline';

const FEATURED_LIMIT = 5;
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

  /** Destacados disponibles, en el orden de la columna "destacado". */
  readonly featured = computed<readonly Product[]>(() =>
    this.productsState()
      .filter((p) => p.rank > 0 && isInStock(p))
      .sort((a, b) => a.rank - b.rank)
      .slice(0, FEATURED_LIMIT),
  );

  findById(id: number): Product | undefined {
    return this.productsState().find((p) => p.id === id);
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
