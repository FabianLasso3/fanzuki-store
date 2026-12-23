import { Injectable, computed, effect, inject, signal } from '@angular/core';

import { CatalogService } from '../catalog/catalog.service';
import { STORE_CONFIG } from '../config/store-config';
import { AddToCartResult, CartLine, ShippingProgress } from '../models/cart.models';
import { Product } from '../models/catalog.models';
import { BrowserStorageService } from '../storage/browser-storage.service';

/** Misma clave que la versión anterior de la tienda, para no perder carritos guardados. */
export const CART_STORAGE_KEY = 'fanzuki_cart_v1';

type Quantities = Readonly<Record<number, number>>;

/**
 * Estado del carrito. Guarda solo id → cantidad; los datos del producto se leen siempre
 * del catálogo, así que precio y stock se actualizan solos cuando llega la hoja en vivo.
 */
@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly catalog = inject(CatalogService);
  private readonly config = inject(STORE_CONFIG);
  private readonly storage = inject(BrowserStorageService);

  private readonly quantities = signal<Quantities>({});
  private restored = false;

  /** Líneas válidas: productos que existen y tienen stock, sin pasar de las unidades disponibles. */
  readonly lines = computed<readonly CartLine[]>(() =>
    Object.entries(this.quantities()).flatMap(([id, quantity]) => {
      const product = this.catalog.findById(Number(id));
      if (!product || product.stock <= 0 || quantity <= 0) return [];
      return [{ product, quantity: Math.min(quantity, product.stock) }];
    }),
  );

  readonly isEmpty = computed(() => this.lines().length === 0);
  readonly itemCount = computed(() => this.lines().reduce((sum, line) => sum + line.quantity, 0));
  readonly subtotal = computed(() =>
    this.lines().reduce((sum, line) => sum + line.product.price * line.quantity, 0),
  );

  /** `true` si hay productos que se apartan con abono porque aún no llegan. */
  readonly hasPreorder = computed(() => this.lines().some((line) => line.product.tag === 'soon'));

  readonly shipping = computed<ShippingProgress>(() => {
    const threshold = this.config.freeShippingFrom;
    const subtotal = this.subtotal();
    const enabled = threshold > 0;
    return {
      enabled,
      threshold,
      remaining: Math.max(0, threshold - subtotal),
      progress: enabled ? Math.min(100, (subtotal / threshold) * 100) : 0,
      isFree: enabled && subtotal >= threshold,
    };
  });

  constructor() {
    effect(() => {
      const quantities = this.quantities();
      if (this.restored) this.storage.write(CART_STORAGE_KEY, quantities);
    });
  }

  /**
   * Recupera el carrito guardado. Se llama después de la hidratación para que el HTML
   * del servidor (carrito vacío) coincida con el primer render del navegador.
   */
  restore(): void {
    const saved = this.storage.read<Record<string, unknown>>(CART_STORAGE_KEY) ?? {};
    const quantities: Record<number, number> = {};
    for (const [id, quantity] of Object.entries(saved)) {
      if (Number.isInteger(Number(id)) && typeof quantity === 'number' && quantity > 0) {
        quantities[Number(id)] = Math.floor(quantity);
      }
    }
    this.restored = true;
    this.quantities.set(quantities);
  }

  quantityOf(id: number): number {
    return this.lines().find((line) => line.product.id === id)?.quantity ?? 0;
  }

  add(product: Product): AddToCartResult {
    const current = this.quantityOf(product.id);
    if (current >= product.stock) {
      return { status: 'limit', available: product.stock };
    }
    this.setQuantity(product.id, current + 1);
    return { status: 'added' };
  }

  increment(id: number): void {
    const product = this.catalog.findById(id);
    if (product) this.add(product);
  }

  decrement(id: number): void {
    this.setQuantity(id, this.quantityOf(id) - 1);
  }

  private setQuantity(id: number, quantity: number): void {
    this.quantities.update((current) => {
      const next = { ...current };
      if (quantity > 0) next[id] = quantity;
      else delete next[id];
      return next;
    });
  }
}
