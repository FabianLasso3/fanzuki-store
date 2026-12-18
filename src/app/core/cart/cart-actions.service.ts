import { Injectable, inject } from '@angular/core';

import { AnalyticsService } from '../analytics/analytics.service';
import { Product } from '../models/catalog.models';
import { ToastService } from '../ui/toast.service';
import { slugify } from '../utils/text';
import { CartService } from './cart.service';

/** Agregar al carrito desde cualquier parte: actualiza el estado, avisa al cliente y registra el evento. */
@Injectable({ providedIn: 'root' })
export class CartActionsService {
  private readonly cart = inject(CartService);
  private readonly toast = inject(ToastService);
  private readonly analytics = inject(AnalyticsService);

  /** Devuelve `true` si se agregó; `false` si ya no quedan unidades disponibles. */
  add(product: Product): boolean {
    const result = this.cart.add(product);
    if (result.status === 'limit') {
      this.toast.show(
        result.available === 1
          ? 'Ya tienes en el carrito la única unidad disponible'
          : `Solo hay ${result.available} unidades disponibles`,
      );
      return false;
    }
    this.toast.show(`${product.name} agregado al carrito`);
    this.analytics.track(
      `carrito-agregar/${slugify(product.name)}`,
      `Agregado al carrito: ${product.name}`,
    );
    return true;
  }
}
