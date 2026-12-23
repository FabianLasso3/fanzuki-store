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

/** Prioridad de relleno en destacados: primero populares, luego nuevos, luego el resto. */
const FILL_PRIORITY: Readonly<Record<string, number>> = { hot: 0, new: 1 };

/**
 * Productos para la sección de destacados. Primero van los marcados en la columna
 * "destacado" (en ese orden); si alguno se agota, el espacio se completa con otros
 * productos disponibles para mostrar siempre `limit` productos mientras haya stock.
 */
export function selectFeatured(products: readonly Product[], limit: number): Product[] {
  const available = products.filter(isInStock);
  const ranked = available.filter((p) => p.rank > 0).sort((a, b) => a.rank - b.rank);
  const fill = available
    .filter((p) => p.rank <= 0)
    .sort((a, b) => (FILL_PRIORITY[a.tag] ?? 2) - (FILL_PRIORITY[b.tag] ?? 2));
  return [...ranked, ...fill].slice(0, limit);
}

/**
 * Productos disponibles parecidos a uno dado: primero los de la misma serie,
 * luego los de la misma categoría. Nunca incluye el producto ni agotados.
 */
/**
 * Recomendados de un producto: primero la misma serie, luego la misma categoría y al final
 * el resto del catálogo (populares y nuevos primero) para que el carrusel siempre se llene.
 */
export function selectRelated(
  products: readonly Product[],
  product: Product,
  limit: number,
): Product[] {
  const candidates = products.filter((p) => p.id !== product.id && isInStock(p));
  const sameSeries = candidates.filter((p) => p.series === product.series);
  const sameCategory = candidates.filter(
    (p) => p.series !== product.series && p.category === product.category,
  );
  const tagOrder = (p: Product) => (p.tag === 'hot' ? 0 : p.tag === 'new' ? 1 : 2);
  const others = candidates
    .filter((p) => p.series !== product.series && p.category !== product.category)
    .sort((a, b) => tagOrder(a) - tagOrder(b));
  return [...sameSeries, ...sameCategory, ...others].slice(0, limit);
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
