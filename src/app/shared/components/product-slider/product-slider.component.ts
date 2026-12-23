import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterRenderEffect,
  input,
  signal,
  viewChild,
} from '@angular/core';

import { Product } from '../../../core/models/catalog.models';
import { IconComponent } from '../icon/icon.component';
import { ProductCardComponent } from '../product-card/product-card.component';

/**
 * Carrusel horizontal de productos: 6 visibles en computador, 4 en tablet y 2 en celular.
 * Las flechas avanzan una "página"; en el celular también se desliza con el dedo.
 */
@Component({
  selector: 'app-product-slider',
  imports: [IconComponent, ProductCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'slider' },
  template: `
    <button
      type="button"
      class="slider-arrow prev"
      aria-label="Ver productos anteriores"
      [disabled]="atStart()"
      (click)="page(-1)"
    >
      <app-icon name="arrow-right" />
    </button>
    <div class="slider-track" #track (scroll)="updateEdges()">
      @for (item of products(); track item.id) {
        <app-product-card [product]="item" />
      }
    </div>
    <button
      type="button"
      class="slider-arrow next"
      aria-label="Ver más productos"
      [disabled]="atEnd()"
      (click)="page(1)"
    >
      <app-icon name="arrow-right" />
    </button>
  `,
})
export class ProductSliderComponent {
  readonly products = input.required<readonly Product[]>();

  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  protected readonly atStart = signal(true);
  protected readonly atEnd = signal(false);

  constructor() {
    // Al cambiar de producto la lista cambia: vuelve al inicio y recalcula las flechas.
    afterRenderEffect(() => {
      this.products();
      const el = this.track().nativeElement;
      el.scrollLeft = 0;
      this.updateEdges();
    });
  }

  protected page(direction: 1 | -1): void {
    const el = this.track().nativeElement;
    el.scrollBy({ left: direction * el.clientWidth, behavior: 'smooth' });
  }

  protected updateEdges(): void {
    const el = this.track().nativeElement;
    this.atStart.set(el.scrollLeft <= 4);
    this.atEnd.set(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
  }
}
