import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { CatalogService } from '../catalog/catalog.service';
import { DEFAULT_STORE_CONFIG, STORE_CONFIG } from '../config/store-config';
import { Product } from '../models/catalog.models';
import { BrowserStorageService } from '../storage/browser-storage.service';
import { CART_STORAGE_KEY, CartService } from './cart.service';

const product = (
  id: number,
  price: number,
  stock: number,
  extra: Partial<Product> = {},
): Product => ({
  id,
  slug: `producto-${id}`,
  name: `Producto ${id}`,
  category: 'figuras',
  price,
  oldPrice: null,
  discount: 0,
  image: '',
  tag: '',
  rank: 0,
  stock,
  description: '',
  series: 'Otros',
  ...extra,
});

describe('CartService', () => {
  const products = signal<readonly Product[]>([]);
  const stored = new Map<string, unknown>();
  let cart: CartService;

  beforeEach(() => {
    products.set([
      product(1, 75000, 1),
      product(2, 25000, 3, { tag: 'soon' }),
      product(3, 50000, 0),
    ]);
    stored.clear();

    TestBed.configureTestingModule({
      providers: [
        { provide: STORE_CONFIG, useValue: { ...DEFAULT_STORE_CONFIG, freeShippingFrom: 150000 } },
        {
          provide: CatalogService,
          useValue: { products, findById: (id: number) => products().find((p) => p.id === id) },
        },
        {
          provide: BrowserStorageService,
          useValue: {
            read: (key: string) => stored.get(key) ?? null,
            write: (key: string, value: unknown) => stored.set(key, value),
          },
        },
      ],
    });
    cart = TestBed.inject(CartService);
    cart.restore();
  });

  it('no deja agregar más unidades de las disponibles', () => {
    const gohan = products()[0];
    expect(cart.add(gohan)).toEqual({ status: 'added' });
    expect(cart.add(gohan)).toEqual({ status: 'limit', available: 1 });
    expect(cart.quantityOf(1)).toBe(1);
  });

  it('calcula unidades, subtotal y si hay productos por apartar', () => {
    cart.add(products()[0]);
    cart.increment(2);
    cart.increment(2);
    expect(cart.itemCount()).toBe(3);
    expect(cart.subtotal()).toBe(125000);
    expect(cart.hasPreorder()).toBe(true);
  });

  it('muestra cuánto falta para el envío gratis', () => {
    cart.add(products()[0]);
    expect(cart.shipping()).toMatchObject({ remaining: 75000, progress: 50, isFree: false });
    cart.increment(2);
    cart.increment(2);
    cart.increment(2);
    expect(cart.shipping()).toMatchObject({ remaining: 0, progress: 100, isFree: true });
  });

  it('quita la línea cuando la cantidad llega a cero', () => {
    cart.increment(2);
    cart.decrement(2);
    expect(cart.isEmpty()).toBe(true);
  });

  it('ajusta el carrito si el catálogo en vivo trae menos stock', () => {
    cart.increment(2);
    cart.increment(2);
    cart.increment(2);
    products.set([product(2, 25000, 1)]);
    expect(cart.quantityOf(2)).toBe(1);
  });

  it('ignora productos agotados al recuperar el carrito guardado', () => {
    stored.set(CART_STORAGE_KEY, { 1: 1, 3: 2, x: 4 });
    cart.restore();
    expect(cart.lines().map((line) => line.product.id)).toEqual([1]);
  });

  it('guarda el carrito en el navegador', () => {
    cart.increment(2);
    TestBed.tick();
    expect(stored.get(CART_STORAGE_KEY)).toEqual({ 2: 1 });
  });
});
