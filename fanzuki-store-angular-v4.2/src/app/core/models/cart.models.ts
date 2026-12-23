import { Product } from './catalog.models';

export interface CartLine {
  readonly product: Product;
  readonly quantity: number;
}

export interface ShippingProgress {
  /** `false` si la tienda no tiene envío gratis configurado. */
  readonly enabled: boolean;
  readonly threshold: number;
  /** Lo que falta para el envío gratis (0 si ya se alcanzó). */
  readonly remaining: number;
  /** Porcentaje de avance hacia el envío gratis, de 0 a 100. */
  readonly progress: number;
  readonly isFree: boolean;
}

export type AddToCartResult =
  { readonly status: 'added' } | { readonly status: 'limit'; readonly available: number };
