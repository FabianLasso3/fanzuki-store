import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { CatalogService } from '../../../core/catalog/catalog.service';
import { ProductCardComponent } from '../../../shared/components/product-card/product-card.component';
import { SectionHeadingComponent } from './section-heading.component';

@Component({
  selector: 'app-featured',
  imports: [ProductCardComponent, SectionHeadingComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (catalog.featured().length > 0) {
      <section class="section container" id="ranking">
        <app-section-heading jp="おすすめ" en="DESTACADOS"
          >Nuestras figuras recomendadas</app-section-heading
        >
        <div class="rank-row">
          @for (product of catalog.featured(); track product.id; let position = $index) {
            <app-product-card [product]="product" [rank]="position + 1" />
          }
        </div>
      </section>
    }
  `,
})
export class FeaturedComponent {
  protected readonly catalog = inject(CatalogService);
}
