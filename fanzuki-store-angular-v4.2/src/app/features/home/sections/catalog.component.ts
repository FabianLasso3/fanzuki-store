import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { CatalogFilterStore } from '../../../core/catalog/catalog-filter.store';
import { CatalogService } from '../../../core/catalog/catalog.service';
import { ALL, SortOption } from '../../../core/models/catalog.models';
import { ProductCardComponent } from '../../../shared/components/product-card/product-card.component';
import { SectionHeadingComponent } from './section-heading.component';

@Component({
  selector: 'app-catalog',
  imports: [ProductCardComponent, SectionHeadingComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './catalog.component.html',
})
export class CatalogComponent {
  protected readonly catalog = inject(CatalogService);
  protected readonly filters = inject(CatalogFilterStore);
  protected readonly ALL = ALL;

  protected readonly sortOptions: ReadonlyArray<{ value: SortOption; label: string }> = [
    { value: 'default', label: 'Recomendados' },
    { value: 'new', label: 'Novedades' },
    { value: 'low', label: 'Precio: menor a mayor' },
    { value: 'high', label: 'Precio: mayor a menor' },
  ];

  protected onSortChange(event: Event): void {
    this.filters.setSort((event.target as HTMLSelectElement).value as SortOption);
  }
}
