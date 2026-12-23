import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  viewChild,
} from '@angular/core';

import { CartActionsService } from '../../core/cart/cart-actions.service';
import { CatalogService } from '../../core/catalog/catalog.service';
import { Product } from '../../core/models/catalog.models';
import { UiStateService } from '../../core/ui/ui-state.service';
import { PriceComponent } from '../../shared/components/price/price.component';

/** Imagen grande del producto, con opción de agregarlo al carrito sin cerrar la vista. */
@Component({
  selector: 'app-product-lightbox',
  imports: [PriceComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'close()' },
  template: `
    @if (product(); as p) {
      <div
        class="lb"
        role="dialog"
        aria-modal="true"
        aria-label="Imagen del producto"
        (click)="onBackdropClick($event)"
      >
        <div class="lb-box">
          <button #closeButton type="button" class="lb-x" aria-label="Cerrar" (click)="close()">
            &times;
          </button>
          <img [src]="p.image" [alt]="p.name" />
          <div class="lb-info">
            <div>
              <p class="lb-name">{{ p.name }}</p>
              <p class="lb-price"><app-price [product]="p" /></p>
            </div>
            <button type="button" class="add-btn lb-add" [disabled]="p.stock <= 0" (click)="add(p)">
              {{ p.stock <= 0 ? 'Agotado' : 'Agregar al carrito' }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class ProductLightboxComponent {
  private readonly ui = inject(UiStateService);
  private readonly catalog = inject(CatalogService);
  private readonly cartActions = inject(CartActionsService);

  private readonly closeButton = viewChild<ElementRef<HTMLButtonElement>>('closeButton');

  protected readonly product = computed<Product | null>(() => {
    const id = this.ui.lightboxProductId();
    const product = id === null ? undefined : this.catalog.findById(id);
    return product?.image ? product : null;
  });

  constructor() {
    effect(() => this.closeButton()?.nativeElement.focus());
  }

  protected close(): void {
    this.ui.closeLightbox();
  }

  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.close();
  }

  protected add(product: Product): void {
    this.close();
    this.cartActions.add(product);
  }
}
