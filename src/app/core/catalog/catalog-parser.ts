import { DEFAULT_CATEGORY_ID } from '../config/categories';
import { Category, Product, ProductTag } from '../models/catalog.models';
import { parseCsv } from '../utils/csv';
import { normalizeText, slugify, toInteger } from '../utils/text';
import { inferSeries } from './series';

export const PRODUCT_IMAGES_PATH = '/assets/productos/';

/** Valores aceptados en la columna "etiqueta" de la hoja. */
const TAGS: Readonly<Record<string, ProductTag>> = {
  nuevo: 'new',
  new: 'new',
  popular: 'hot',
  hot: 'hot',
  combo: 'combo',
  pronto: 'soon',
  'llega pronto': 'soon',
  soon: 'soon',
};

const HIDDEN_VALUES = new Set(['no', 'false', '0']);

/** Columnas de la hoja, por nombre de encabezado. */
const COLUMNS = {
  id: 'id',
  name: 'nombre',
  category: 'categoria',
  price: 'precio',
  stock: 'stock',
  tag: 'etiqueta',
  rank: 'destacado',
  image: 'imagen',
  visible: 'visible',
  description: 'descripcion',
  discount: 'descuento',
  series: 'serie',
} as const;

type ColumnKey = keyof typeof COLUMNS;

/** Aplica el descuento y redondea al millar, como se cobra en la tienda. */
export function applyDiscount(
  price: number,
  discount: number,
): { price: number; oldPrice: number | null } {
  if (discount <= 0 || discount >= 100) {
    return { price, oldPrice: null };
  }
  return { price: Math.round((price * (1 - discount / 100)) / 1000) * 1000, oldPrice: price };
}

/** Un nombre de archivo se busca en la carpeta de productos; una URL o ruta se deja igual. */
export function resolveImage(value: string): string {
  const image = value.trim();
  if (!image) return '';
  if (/^(https?:)?\/\//.test(image) || image.startsWith('/')) return image;
  return image.includes('/') ? `/${image}` : PRODUCT_IMAGES_PATH + image;
}

/** Slug para la URL del producto; si dos productos se llaman igual, al segundo se le agrega su id. */
function uniqueSlug(name: string, id: number, used: Set<string>): string {
  const base = slugify(name) || `producto-${id}`;
  const slug = used.has(base) ? `${base}-${id}` : base;
  used.add(slug);
  return slug;
}

function resolveCategory(value: string, categories: readonly Category[]): string {
  const key = normalizeText(value);
  const match = categories.find((c) => c.id === key || normalizeText(c.name) === key);
  return match?.id ?? (key || DEFAULT_CATEGORY_ID);
}

/**
 * Convierte el CSV de la hoja de Google en productos. Ignora filas vacías, sin nombre
 * o con `visible = no`. Devuelve una lista vacía si el CSV no tiene el formato esperado.
 */
export function parseCatalog(csv: string, categories: readonly Category[]): Product[] {
  const rows = parseCsv(csv).filter((row) => row.some((cell) => cell.trim() !== ''));
  if (rows.length < 2) return [];

  const header = rows[0].map(normalizeText);
  const index = Object.fromEntries(
    (Object.keys(COLUMNS) as ColumnKey[]).map((key) => [key, header.indexOf(COLUMNS[key])]),
  ) as Record<ColumnKey, number>;
  if (index.name < 0 || index.price < 0) return [];

  const products: Product[] = [];
  const usedSlugs = new Set<string>();
  rows.slice(1).forEach((row, position) => {
    const cell = (key: ColumnKey): string =>
      index[key] >= 0 ? (row[index[key]] ?? '').trim() : '';

    const name = cell('name');
    if (!name || HIDDEN_VALUES.has(normalizeText(cell('visible')))) return;

    const discount = toInteger(cell('discount'));
    const stock = cell('stock');
    const id = toInteger(cell('id')) || 1000 + position;
    products.push({
      id,
      slug: uniqueSlug(name, id, usedSlugs),
      name,
      category: resolveCategory(cell('category'), categories),
      ...applyDiscount(toInteger(cell('price')), discount),
      discount: discount > 0 && discount < 100 ? discount : 0,
      image: resolveImage(cell('image')),
      tag: TAGS[normalizeText(cell('tag'))] ?? '',
      rank: toInteger(cell('rank')),
      stock: stock === '' ? 1 : toInteger(stock),
      description: cell('description'),
      series: cell('series') || inferSeries(name),
    });
  });
  return products;
}
