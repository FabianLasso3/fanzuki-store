import { NgOptimizedImage } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { CartActionsService } from '../../../core/cart/cart-actions.service';
import { categoryName } from '../../../core/config/categories';
import { ContactService } from '../../../core/order/contact.service';
import { Product } from '../../../core/models/catalog.models';
import { IconComponent, categoryIcon } from '../icon/icon.component';
import { PriceComponent } from '../price/price.component';

const ADDED_FEEDBACK_MS = 1200;

/** Tarjeta de producto del catálogo; la foto y el nombre llevan a la página del producto. */
@Component({
  selector: 'app-product-card',
  imports: [NgOptimizedImage, RouterLink, IconComponent, PriceComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'pcard', role: 'article', '[attr.aria-label]': 'product().name' },
  templateUrl: './product-card.component.html',
})
export class ProductCardComponent {
  readonly product = input.required<Product>();
  /** Puesto en destacados (1 a 5); sin valor no se muestra la insignia. */
  readonly rank = input<number>();

  private readonly cartActions = inject(CartActionsService);
  protected readonly contact = inject(ContactService);

  protected readonly justAdded = signal(false);
  protected readonly soldOut = computed(() => this.product().stock <= 0);
  protected readonly category = computed(() => categoryName(this.product().category));
  protected readonly icon = computed(() => categoryIcon(this.product().category));

  private feedbackTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.feedbackTimer));
  }

  protected add(): void {
    if (!this.cartActions.add(this.product())) return;
    this.justAdded.set(true);
    clearTimeout(this.feedbackTimer);
    this.feedbackTimer = setTimeout(() => this.justAdded.set(false), ADDED_FEEDBACK_MS);
  }
}
