import { CATEGORIES } from '../config/categories';
import { ALL, CatalogCriteria, Product } from '../models/catalog.models';
import {
  countSeries,
  describeResults,
  queryCatalog,
  selectFeatured,
  selectRelated,
} from './catalog-query';

const product = (overrides: Partial<Product>): Product => ({
  id: 1,
  slug: 'producto',
  name: 'Producto',
  category: 'figuras',
  price: 10000,
  oldPrice: null,
  discount: 0,
  image: '',
  tag: '',
  rank: 0,
  stock: 1,
  description: '',
  series: 'Otros',
  ...overrides,
});

const PRODUCTS: Product[] = [
  product({ id: 1, name: 'Figura Gohan', price: 75000, series: 'Dragon Ball', stock: 0 }),
  product({ id: 2, name: 'Figura Tanjiro', price: 60000, series: 'Demon Slayer', tag: 'new' }),
  product({ id: 3, name: 'Peluche Naruto', category: 'peluches', price: 45000, series: 'Naruto' }),
  product({ id: 4, name: 'Figura Goku niño', price: 50000, series: 'Dragon Ball' }),
];

const criteria = (overrides: Partial<CatalogCriteria> = {}): CatalogCriteria => ({
  category: ALL,
  series: ALL,
  query: '',
  sort: 'default',
  ...overrides,
});

const ids = (list: readonly Product[]): number[] => list.map((p) => p.id);

describe('queryCatalog', () => {
  it('deja los agotados al final sin cambiar el orden de los demás', () => {
    expect(ids(queryCatalog(PRODUCTS, criteria(), CATEGORIES))).toEqual([2, 3, 4, 1]);
  });

  it('filtra por categoría y por serie', () => {
    expect(ids(queryCatalog(PRODUCTS, criteria({ category: 'peluches' }), CATEGORIES))).toEqual([
      3,
    ]);
    expect(ids(queryCatalog(PRODUCTS, criteria({ series: 'Dragon Ball' }), CATEGORIES))).toEqual([
      4, 1,
    ]);
  });

  it('busca sin importar tildes ni mayúsculas, también por categoría y serie', () => {
    expect(ids(queryCatalog(PRODUCTS, criteria({ query: 'NIÑO' }), CATEGORIES))).toEqual([4]);
    expect(ids(queryCatalog(PRODUCTS, criteria({ query: 'peluches' }), CATEGORIES))).toEqual([3]);
    expect(ids(queryCatalog(PRODUCTS, criteria({ query: 'demon' }), CATEGORIES))).toEqual([2]);
  });

  it('ordena por precio y por novedades', () => {
    expect(ids(queryCatalog(PRODUCTS, criteria({ sort: 'low' }), CATEGORIES))).toEqual([
      3, 4, 2, 1,
    ]);
    expect(ids(queryCatalog(PRODUCTS, criteria({ sort: 'high' }), CATEGORIES))).toEqual([
      2, 4, 3, 1,
    ]);
    expect(ids(queryCatalog(PRODUCTS, criteria({ sort: 'new' }), CATEGORIES))[0]).toBe(2);
  });

  it('no modifica la lista original', () => {
    const before = ids(PRODUCTS);
    queryCatalog(PRODUCTS, criteria({ sort: 'high' }), CATEGORIES);
    expect(ids(PRODUCTS)).toEqual(before);
  });
});

describe('countSeries', () => {
  it('ordena por cantidad y deja "Otros" al final', () => {
    const list = [
      ...PRODUCTS,
      product({ id: 5, series: 'Otros' }),
      product({ id: 6, series: 'Otros' }),
    ];
    expect(countSeries(list).map((s) => `${s.name}:${s.count}`)).toEqual([
      'Dragon Ball:2',
      'Demon Slayer:1',
      'Naruto:1',
      'Otros:2',
    ]);
  });
});

describe('selectFeatured', () => {
  const list: Product[] = [
    product({ id: 1, rank: 1, stock: 0 }),
    product({ id: 2, rank: 2 }),
    product({ id: 3, rank: 3 }),
    product({ id: 4 }),
    product({ id: 5, tag: 'new' }),
    product({ id: 6, tag: 'hot' }),
    product({ id: 7 }),
    product({ id: 8, stock: 0 }),
  ];

  it('pone primero los destacados disponibles y completa con otros hasta el límite', () => {
    expect(ids(selectFeatured(list, 5))).toEqual([2, 3, 6, 5, 4]);
  });

  it('nunca muestra agotados y devuelve menos si no hay stock suficiente', () => {
    expect(ids(selectFeatured(list.slice(0, 3), 5))).toEqual([2, 3]);
  });
});

describe('describeResults', () => {
  it('arma el texto según los filtros', () => {
    expect(describeResults(criteria(), 1, '')).toBe('Todos los productos · 1 producto');
    expect(describeResults(criteria({ category: 'figuras', series: 'Naruto' }), 2, 'Figuras')).toBe(
      'Figuras · Naruto · 2 productos',
    );
    expect(describeResults(criteria({ query: 'goku' }), 3, '')).toBe(
      'Resultados para "goku" · 3 productos',
    );
  });
});

describe('selectRelated', () => {
  it('prioriza la misma serie, luego la categoría, rellena con el resto y omite agotados', () => {
    const base = product({ id: 10, series: 'Naruto', category: 'figuras' });
    const list = [
      base,
      product({ id: 11, series: 'Naruto', category: 'llaveros' }),
      product({ id: 12, series: 'One Piece', category: 'figuras' }),
      product({ id: 13, series: 'Naruto', category: 'figuras', stock: 0 }),
      product({ id: 14, series: 'One Piece', category: 'peluches' }),
      product({ id: 15, series: 'Bleach', category: 'peluches', tag: 'hot' }),
    ];
    expect(selectRelated(list, base, 6).map((p) => p.id)).toEqual([11, 12, 15, 14]);
    expect(selectRelated(list, base, 2).map((p) => p.id)).toEqual([11, 12]);
  });
});
