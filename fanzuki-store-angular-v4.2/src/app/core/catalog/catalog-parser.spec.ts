import { CATEGORIES } from '../config/categories';
import { applyDiscount, parseCatalog, resolveImage } from './catalog-parser';

const HEADER = 'id,nombre,categoria,precio,stock,etiqueta,destacado,imagen,visible,descuento,serie';

describe('parseCatalog', () => {
  it('convierte cada fila en un producto', () => {
    const [product] = parseCatalog(
      `${HEADER}\n2,Figura Gohan SS2,figuras,"75,000",1,nuevo,1,gohan.jpg,si,,Dragon Ball`,
      CATEGORIES,
    );
    expect(product).toEqual({
      id: 2,
      slug: 'figura-gohan-ss2',
      name: 'Figura Gohan SS2',
      category: 'figuras',
      price: 75000,
      oldPrice: null,
      discount: 0,
      image: '/assets/productos/gohan.jpg',
      tag: 'new',
      rank: 1,
      stock: 1,
      description: '',
      series: 'Dragon Ball',
    });
  });

  it('genera slugs únicos aunque se repita el nombre', () => {
    const csv = `${HEADER}\n1,Llavero Gojo,llaveros,1000,1,,,,si,,\n2,Llavero Gojo,llaveros,1000,1,,,,si,,`;
    expect(parseCatalog(csv, CATEGORIES).map((p) => p.slug)).toEqual([
      'llavero-gojo',
      'llavero-gojo-2',
    ]);
  });

  it('omite filas ocultas o sin nombre', () => {
    const csv = `${HEADER}\n1,Visible,figuras,1000,1,,,,si,,\n2,Oculto,figuras,1000,1,,,,no,,\n3,,figuras,1000,1,,,,si,,`;
    expect(parseCatalog(csv, CATEGORIES).map((p) => p.name)).toEqual(['Visible']);
  });

  it('acepta la categoría por su nombre y usa "accesorios" si viene vacía', () => {
    const csv = `${HEADER}\n1,Taza,Tazas y lámparas,1000,1,,,,,,\n2,Otro,,1000,1,,,,,,`;
    expect(parseCatalog(csv, CATEGORIES).map((p) => p.category)).toEqual(['hogar', 'accesorios']);
  });

  it('deduce la serie desde el nombre cuando la columna está vacía', () => {
    const csv = `${HEADER}\n1,Llavero Pikachu,llaveros,10000,1,,,,,,`;
    expect(parseCatalog(csv, CATEGORIES)[0].series).toBe('Pokémon');
  });

  it('toma stock 1 cuando la celda está vacía y 0 cuando dice 0', () => {
    const csv = `${HEADER}\n1,A,figuras,1000,,,,,,,\n2,B,figuras,1000,0,,,,,,`;
    expect(parseCatalog(csv, CATEGORIES).map((p) => p.stock)).toEqual([1, 0]);
  });

  it('devuelve una lista vacía si faltan las columnas obligatorias', () => {
    expect(parseCatalog('id,titulo\n1,Algo', CATEGORIES)).toEqual([]);
    expect(parseCatalog('', CATEGORIES)).toEqual([]);
  });
});

describe('applyDiscount', () => {
  it('aplica el porcentaje y redondea al millar', () => {
    expect(applyDiscount(65000, 15)).toEqual({ price: 55000, oldPrice: 65000 });
  });

  it('ignora descuentos de 0 o de 100 % en adelante', () => {
    expect(applyDiscount(50000, 0)).toEqual({ price: 50000, oldPrice: null });
    expect(applyDiscount(50000, 100)).toEqual({ price: 50000, oldPrice: null });
  });
});

describe('resolveImage', () => {
  it('busca los nombres de archivo en la carpeta de productos y respeta URLs', () => {
    expect(resolveImage('goku.jpg')).toBe('/assets/productos/goku.jpg');
    expect(resolveImage('assets/otra/goku.jpg')).toBe('/assets/otra/goku.jpg');
    expect(resolveImage('https://cdn.test/goku.jpg')).toBe('https://cdn.test/goku.jpg');
    expect(resolveImage('  ')).toBe('');
  });
});
