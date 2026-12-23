import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { CatalogFilterStore } from '../../../core/catalog/catalog-filter.store';
import { CatalogService } from '../../../core/catalog/catalog.service';
import { SectionScrollService } from '../../../core/navigation/section-scroll.service';
import { IconComponent, categoryIcon } from '../../../shared/components/icon/icon.component';
import { SectionHeadingComponent } from './section-heading.component';

@Component({
  selector: 'app-category-grid',
  imports: [IconComponent, SectionHeadingComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="section container" id="categorias">
      <app-section-heading jp="カテゴリー" en="CATEGORÍAS" />
      <div class="cat-grid">
        @for (category of catalog.categories(); track category.id) {
          <button type="button" class="cat-tile" (click)="select(category.id)">
            <span class="ct-icon"><app-icon [name]="categoryIcon(category.id)" /></span>
            <span class="ct-text"
              ><span class="jp">{{ category.jp }}</span
              ><span class="es">{{ category.name }}</span></span
            >
          </button>
        }
      </div>
    </section>
  `,
})
export class CategoryGridComponent {
  protected readonly catalog = inject(CatalogService);
  private readonly filters = inject(CatalogFilterStore);
  private readonly sections = inject(SectionScrollService);
  protected readonly categoryIcon = categoryIcon;

  protected select(categoryId: string): void {
    this.filters.setCategory(categoryId);
    this.sections.go('productos');
  }
}
