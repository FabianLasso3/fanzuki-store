import { DOCUMENT, NgOptimizedImage } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { AnalyticsService } from '../../core/analytics/analytics.service';
import { CartActionsService } from '../../core/cart/cart-actions.service';
import { CatalogFilterStore } from '../../core/catalog/catalog-filter.store';
import { CatalogService } from '../../core/catalog/catalog.service';
import { categoryName } from '../../core/config/categories';
import { Product } from '../../core/models/catalog.models';
import { ContactService } from '../../core/order/contact.service';
import { PageMetaService } from '../../core/seo/page-meta.service';
import { StructuredDataService, fallbackDescription } from '../../core/seo/structured-data.service';
import { ToastService } from '../../core/ui/toast.service';
import { UiStateService } from '../../core/ui/ui-state.service';
import { formatCop } from '../../core/utils/text';
import { IconComponent, categoryIcon } from '../../shared/components/icon/icon.component';
import { PriceComponent } from '../../shared/components/price/price.component';
import { ProductSliderComponent } from '../../shared/components/product-slider/product-slider.component';
import { SectionLinkDirective } from '../../shared/directives/section-link.directive';

const ADDED_FEEDBACK_MS = 1200;
const META_DESCRIPTION_MAX = 160;

/** Página de un producto: /producto/:slug. Una sola plantilla para todo el catálogo. */
@Component({
  selector: 'app-product-page',
  imports: [
    NgOptimizedImage,
    RouterLink,
    IconComponent,
    PriceComponent,
    ProductSliderComponent,
    SectionLinkDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product.page.html',
})
export default class ProductPage {
  /** Viene de la URL gracias a `withComponentInputBinding()`. */
  readonly slug = input.required<string>();

  private readonly catalog = inject(CatalogService);
  private readonly cartActions = inject(CartActionsService);
  private readonly ui = inject(UiStateService);
  protected readonly contact = inject(ContactService);
  private readonly analytics = inject(AnalyticsService);
  private readonly toast = inject(ToastService);
  private readonly structuredData = inject(StructuredDataService);
  private readonly navigator = inject(DOCUMENT).defaultView?.navigator;
  protected readonly filters = inject(CatalogFilterStore);

  protected readonly product = computed(() => this.catalog.findBySlug(this.slug()));
  protected readonly related = computed(() => {
    const product = this.product();
    return product ? this.catalog.related(product) : [];
  });
  protected readonly category = computed(() => categoryName(this.product()?.category ?? ''));
  protected readonly icon = computed(() => categoryIcon(this.product()?.category ?? ''));
  protected readonly description = computed(() => {
    const product = this.product();
    return product ? product.description || fallbackDescription(product) : '';
  });
  protected readonly productUrl = computed(() => {
    const product = this.product();
    return product ? this.structuredData.productUrl(product) : '';
  });
  /** Un enlace por persona del equipo, con el producto ya escrito en el mensaje. */
  protected readonly askLinks = computed(() => {
    const product = this.product();
    if (!product) return [];
    return this.contact.contacts.map((person) => ({
      name: person.name,
      url: this.contact.orderUrl(
        `Hola ${person.name}, me interesa: ${product.name} (${formatCop(product.price)}). ${this.productUrl()}`,
        person.whatsapp,
      ),
    }));
  });
  protected readonly askOpen = signal(false);

  /** Punto de la foto bajo el cursor ("40% 60%"); null cuando no hay zoom. */
  protected readonly zoomOrigin = signal<string | null>(null);

  protected readonly justAdded = signal(false);
  private feedbackTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    const pageMeta = inject(PageMetaService);

    effect(() => {
      const product = this.product();
      untracked(() => {
        this.askOpen.set(false);
        this.zoomOrigin.set(null);
      });
      if (product) {
        pageMeta.set({
          title: `${product.name} | Fanzuki`,
          description: this.description().slice(0, META_DESCRIPTION_MAX),
          path: `/producto/${product.slug}`,
          image: product.image || undefined,
          type: 'product',
        });
      } else {
        pageMeta.set({
          title: 'Producto no disponible | Fanzuki',
          description: 'Este producto ya no está disponible en Fanzuki.',
          path: `/producto/${this.slug()}`,
          robots: 'noindex',
        });
      }
      this.structuredData.setProduct(product ?? null);
    });

    // Una visita por producto en las estadísticas (GoatCounter no cuenta solas las rutas internas).
    let trackedSlug = '';
    effect(() => {
      const slug = this.slug();
      if (slug === trackedSlug) return;
      trackedSlug = slug;
      untracked(() =>
        this.analytics.track(
          `ver-producto/${slug}`,
          `Vio el producto: ${this.product()?.name ?? slug}`,
        ),
      );
    });

    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.feedbackTimer);
      this.structuredData.setProduct(null);
    });
  }

  protected add(product: Product): void {
    if (!this.cartActions.add(product)) return;
    this.justAdded.set(true);
    clearTimeout(this.feedbackTimer);
    this.feedbackTimer = setTimeout(() => this.justAdded.set(false), ADDED_FEEDBACK_MS);
  }

  protected zoom(event: MouseEvent, product: Product): void {
    this.ui.openLightbox(product.id, event.currentTarget as HTMLElement);
  }

  /** Zoom tipo lupa en computador: la foto se amplía donde está el cursor. */
  protected moveZoom(event: MouseEvent): void {
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    this.zoomOrigin.set(`${x.toFixed(1)}% ${y.toFixed(1)}%`);
  }

  protected trackAsk(product: Product): void {
    this.analytics.track(
      `preguntar-whatsapp/${product.slug}`,
      `Preguntó por WhatsApp: ${product.name}`,
    );
  }

  /** Comparte con el menú del celular; en computador copia el link. */
  protected async share(product: Product): Promise<void> {
    const url = this.productUrl();
    this.analytics.track(`compartir/${product.slug}`, `Compartió: ${product.name}`);
    if (this.navigator?.share) {
      try {
        await this.navigator.share({
          title: product.name,
          text: `Mira esta figura en Fanzuki: ${product.name}`,
          url,
        });
      } catch {
        // El cliente cerró el menú de compartir.
      }
      return;
    }
    try {
      await this.navigator?.clipboard.writeText(url);
      this.toast.show('Link copiado');
    } catch {
      this.toast.show(url);
    }
  }
}
