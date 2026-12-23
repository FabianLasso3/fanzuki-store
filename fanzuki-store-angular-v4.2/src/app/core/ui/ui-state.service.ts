import { Injectable, computed, signal } from '@angular/core';

/**
 * Estado de los paneles que se abren sobre la página (carrito e imagen grande).
 * Recuerda qué elemento los abrió para devolverle el foco al cerrar (accesibilidad).
 */
@Injectable({ providedIn: 'root' })
export class UiStateService {
  private readonly cartOpenState = signal(false);
  private readonly lightboxState = signal<number | null>(null);
  private returnFocusTo: HTMLElement | null = null;

  readonly cartOpen = this.cartOpenState.asReadonly();
  readonly lightboxProductId = this.lightboxState.asReadonly();

  /** `true` mientras hay un panel abierto; la página de fondo no debe hacer scroll. */
  readonly overlayOpen = computed(() => this.cartOpenState() || this.lightboxState() !== null);

  openCart(trigger?: HTMLElement | null): void {
    this.returnFocusTo = trigger ?? null;
    this.cartOpenState.set(true);
  }

  closeCart(): void {
    if (!this.cartOpenState()) return;
    this.cartOpenState.set(false);
    this.restoreFocus();
  }

  openLightbox(productId: number, trigger?: HTMLElement | null): void {
    this.returnFocusTo = trigger ?? null;
    this.lightboxState.set(productId);
  }

  closeLightbox(): void {
    if (this.lightboxState() === null) return;
    this.lightboxState.set(null);
    this.restoreFocus();
  }

  private restoreFocus(): void {
    const target = this.returnFocusTo;
    this.returnFocusTo = null;
    if (target) setTimeout(() => target.focus());
  }
}
