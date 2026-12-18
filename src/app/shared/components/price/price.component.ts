import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { Product } from '../../../core/models/catalog.models';
import { CopPipe } from '../../pipes/cop.pipe';

/** Precio con el anterior tachado y el porcentaje cuando el producto tiene descuento. */
@Component({
  selector: 'app-price',
  imports: [CopPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    {{ product().price | cop }}
    @if (product().oldPrice; as oldPrice) {
      <s class="p-old">{{ oldPrice | cop }}</s>
      @if (showDiscount()) {
        <span class="p-off">-{{ product().discount }}%</span>
      }
    }
  `,
})
export class PriceComponent {
  readonly product = input.required<Product>();
  readonly showDiscount = input(true);
}
