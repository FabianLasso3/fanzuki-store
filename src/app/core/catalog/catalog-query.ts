import {
  ALL,
  Category,
  CatalogCriteria,
  Product,
  SeriesOption,
  isInStock,
} from '../models/catalog.models';
import { normalizeText } from '../utils/text';
import { OTHER_SERIES } from './series';

/** Series presentes en la lista, de la más numerosa a la menos; "Otros" siempre al final. */
export function countSeries(products: readonly Product[]): SeriesOption[] {
  const counts = new Map<string, number>();
  for (const product of products) {
    counts.set(product.series, (counts.get(product.series) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort(
      (a, b) =>
        Number(a.name === OTHER_SERIES) - Number(b.name === OTHER_SERIES) ||
        b.count - a.count ||
        a.name.localeCompare(b.name, 'es'),
    );
}

/**
 * Filtra por categoría, serie y búsqueda, ordena según la opción elegida y deja
 * los agotados al final (el orden es estable, así que se respeta el orden anterior).
 */
export function queryCatalog(
  products: readonly Product[],
  criteria: CatalogCriteria,
  categories: readonly Category[],
): Product[] {
  const categoryNames = new Map(categories.map((c) => [c.id, c.name]));
  const query = normalizeText(criteria.query);

  const list = products.filter(
    (p) =>
      (criteria.category === ALL || p.category === criteria.category) &&
      (criteria.series === ALL || p.series === criteria.series) &&
      (!query ||
        normalizeText(`${p.name} ${categoryNames.get(p.category) ?? ''} ${p.series}`).includes(
          query,
        )),
  );

  switch (criteria.sort) {
    case 'low':
      list.sort((a, b) => a.price - b.price);
      break;
    case 'high':
      list.sort((a, b) => b.price - a.price);
      break;
    case 'new':
      list.sort((a, b) => Number(b.tag === 'new') - Number(a.tag === 'new'));
      break;
  }
  return list.sort((a, b) => Number(isInStock(b)) - Number(isInStock(a)));
}

/** Texto que acompaña al título del catálogo: "Figuras · Naruto · 5 productos". */
export function describeResults(
  criteria: CatalogCriteria,
  total: number,
  categoryLabel: string,
): string {
  const label = criteria.query
    ? `Resultados para "${criteria.query}"`
    : [
        criteria.category === ALL ? 'Todos los productos' : categoryLabel,
        criteria.series === ALL ? '' : criteria.series,
      ]
        .filter(Boolean)
        .join(' · ');
  return `${label} · ${total} ${total === 1 ? 'producto' : 'productos'}`;
}
