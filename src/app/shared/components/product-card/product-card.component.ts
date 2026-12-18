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

import { AnalyticsService } from '../../../core/analytics/analytics.service';
import { CartActionsService } from '../../../core/cart/cart-actions.service';
import { categoryName } from '../../../core/config/categories';
import { Product } from '../../../core/models/catalog.models';
import { UiStateService } from '../../../core/ui/ui-state.service';
import { slugify } from '../../../core/utils/text';
import { IconComponent, categoryIcon } from '../icon/icon.component';
import { PriceComponent } from '../price/price.component';

const ADDED_FEEDBACK_MS = 1200;

@Component({
  selector: 'app-product-card',
  imports: [NgOptimizedImage, IconComponent, PriceComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'pcard', role: 'article', '[attr.aria-label]': 'product().name' },
  templateUrl: './product-card.component.html',
})
export class ProductCardComponent {
  readonly product = input.required<Product>();
  /** Puesto en destacados (1 a 5); sin valor no se muestra la insignia. */
  readonly rank = input<number>();

  private readonly cartActions = inject(CartActionsService);
  private readonly ui = inject(UiStateService);
  private readonly analytics = inject(AnalyticsService);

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

  protected zoom(event: MouseEvent): void {
    const product = this.product();
    this.ui.openLightbox(product.id, event.currentTarget as HTMLElement);
    this.analytics.track(`ver-foto/${slugify(product.name)}`, `Vio la foto: ${product.name}`);
  }
}
