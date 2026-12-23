import { DOCUMENT, ViewportScroller } from '@angular/common';
import { ChangeDetectionStrategy, Component, afterNextRender, effect, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { CartService } from './core/cart/cart.service';
import { CatalogService } from './core/catalog/catalog.service';
import { SeasonService } from './core/season/season.service';
import { StructuredDataService } from './core/seo/structured-data.service';
import { UiStateService } from './core/ui/ui-state.service';
import { CartDrawerComponent } from './layout/cart-drawer/cart-drawer.component';
import { FooterComponent } from './layout/footer/footer.component';
import { HeaderComponent } from './layout/header/header.component';
import { NoticeBarComponent } from './layout/notice-bar/notice-bar.component';
import { ProductLightboxComponent } from './layout/product-lightbox/product-lightbox.component';
import { ToastComponent } from './layout/toast/toast.component';
import { WhatsappFloatComponent } from './layout/whatsapp-float/whatsapp-float.component';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    NoticeBarComponent,
    HeaderComponent,
    FooterComponent,
    WhatsappFloatComponent,
    CartDrawerComponent,
    ProductLightboxComponent,
    ToastComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.is-xmas]': 'isChristmas' },
  template: `
    <app-notice-bar />
    <app-header />
    <router-outlet />
    <app-footer />
    <app-whatsapp-float />
    <app-cart-drawer />
    <app-product-lightbox />
    <app-toast />
  `,
})
export class App {
  private readonly document = inject(DOCUMENT);
  private readonly catalog = inject(CatalogService);
  private readonly ui = inject(UiStateService);
  /** Activa la decoración de Navidad (diciembre hasta el 6 de enero). */
  protected readonly isChristmas = inject(SeasonService).isChristmas;

  constructor() {
    const cart = inject(CartService);
    const scroller = inject(ViewportScroller);
    const structuredData = inject(StructuredDataService);

    // Datos para Google: se actualizan cada vez que cambia el catálogo.
    effect(() => structuredData.setProducts(this.catalog.products()));

    // Sin scroll de fondo mientras el carrito o la imagen grande están abiertos.
    effect(() => {
      this.document.body.style.overflow = this.ui.overlayOpen() ? 'hidden' : '';
    });

    // Solo en el navegador y después de hidratar, para que el primer render coincida con el HTML prerenderizado.
    afterNextRender(() => {
      scroller.setOffset(() => [
        0,
        this.document.querySelector<HTMLElement>('.header')?.offsetHeight ?? 0,
      ]);
      cart.restore();
      this.catalog.refresh();
    });
  }
}
