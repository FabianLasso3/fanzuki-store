import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  inject,
  linkedSignal,
  signal,
  untracked,
} from '@angular/core';

import { AnalyticsService } from '../../core/analytics/analytics.service';
import { CartService } from '../../core/cart/cart.service';
import { CatalogFilterStore } from '../../core/catalog/catalog-filter.store';
import { CatalogService } from '../../core/catalog/catalog.service';
import { ALL } from '../../core/models/catalog.models';
import { SectionScrollService } from '../../core/navigation/section-scroll.service';
import { ContactService } from '../../core/order/contact.service';
import { UiStateService } from '../../core/ui/ui-state.service';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { SectionLinkDirective } from '../../shared/directives/section-link.directive';

const BUMP_DURATION_MS = 350;

@Component({
  selector: 'app-header',
  imports: [IconComponent, SectionLinkDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './header.component.html',
})
export class HeaderComponent {
  protected readonly catalog = inject(CatalogService);
  protected readonly filters = inject(CatalogFilterStore);
  protected readonly cart = inject(CartService);
  protected readonly contact = inject(ContactService);
  private readonly ui = inject(UiStateService);
  private readonly sections = inject(SectionScrollService);
  private readonly analytics = inject(AnalyticsService);

  protected readonly ALL = ALL;

  /** Texto del buscador; se limpia solo cuando otro filtro borra la búsqueda. */
  protected readonly draft = linkedSignal(() => this.filters.query());

  /** Animación del contador cuando se agrega algo al carrito. */
  protected readonly bump = signal(false);

  constructor() {
    let previousCount = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    effect(() => {
      const count = this.cart.itemCount();
      if (count > previousCount) {
        untracked(() => this.bump.set(true));
        clearTimeout(timer);
        timer = setTimeout(() => this.bump.set(false), BUMP_DURATION_MS);
      }
      previousCount = count;
    });
    inject(DestroyRef).onDestroy(() => clearTimeout(timer));
  }

  protected onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.draft.set(value);
    if (!value.trim() && this.filters.query()) this.filters.clearSearch();
  }

  protected search(event: SubmitEvent): void {
    event.preventDefault();
    this.filters.search(this.draft());
    this.sections.go('productos');
  }

  protected openCart(event: MouseEvent): void {
    this.ui.openCart(event.currentTarget as HTMLElement);
    this.analytics.track('carrito-abrir', 'Abrió el carrito');
  }
}
