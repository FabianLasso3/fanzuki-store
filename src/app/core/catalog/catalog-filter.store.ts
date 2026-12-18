import { Injectable, computed, inject, signal } from '@angular/core';

import { CATEGORIES } from '../config/categories';
import { ALL, CatalogCriteria, Product, SeriesOption, SortOption } from '../models/catalog.models';
import { countSeries, describeResults, queryCatalog } from './catalog-query';
import { CatalogService } from './catalog.service';

/**
 * Estado de los filtros del catálogo (categoría, serie, orden y búsqueda).
 * Es global porque lo cambian el buscador del encabezado, el menú y las tarjetas de categoría.
 */
@Injectable({ providedIn: 'root' })
export class CatalogFilterStore {
  private readonly catalog = inject(CatalogService);

  private readonly selectedSeries = signal(ALL);
  readonly category = signal(ALL);
  readonly sort = signal<SortOption>('default');
  readonly query = signal('');

  private readonly inCategory = computed<readonly Product[]>(() => {
    const category = this.category();
    const products = this.catalog.products();
    return category === ALL ? products : products.filter((p) => p.category === category);
  });

  /** Series de la categoría elegida, con cuántos productos tiene cada una. */
  readonly seriesOptions = computed<readonly SeriesOption[]>(() => countSeries(this.inCategory()));

  /** Serie activa; vuelve a "todas" si la elegida no existe en la categoría actual. */
  readonly series = computed(() => {
    const selected = this.selectedSeries();
    return selected !== ALL && this.seriesOptions().some((o) => o.name === selected)
      ? selected
      : ALL;
  });

  private readonly criteria = computed<CatalogCriteria>(() => ({
    category: this.category(),
    series: this.series(),
    query: this.query(),
    sort: this.sort(),
  }));

  readonly results = computed<readonly Product[]>(() =>
    queryCatalog(this.catalog.products(), this.criteria(), CATEGORIES),
  );

  readonly summary = computed(() =>
    describeResults(
      this.criteria(),
      this.results().length,
      this.catalog.categoryById(this.category())?.name ?? '',
    ),
  );

  setCategory(id: string): void {
    this.category.set(id);
    this.query.set('');
  }

  setSeries(name: string): void {
    this.selectedSeries.set(name);
  }

  setSort(sort: SortOption): void {
    this.sort.set(sort);
  }

  /** Busca en todo el catálogo (la búsqueda ignora la categoría elegida). */
  search(text: string): void {
    this.query.set(text.trim());
    this.category.set(ALL);
  }

  clearSearch(): void {
    this.query.set('');
  }
}
