import { NgOptimizedImage } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  effect,
  inject,
  viewChild,
} from '@angular/core';

import { CartService } from '../../core/cart/cart.service';
import { UiStateService } from '../../core/ui/ui-state.service';
import { IconComponent, categoryIcon } from '../../shared/components/icon/icon.component';
import { CopPipe } from '../../shared/pipes/cop.pipe';
import { CheckoutFormComponent } from './checkout-form/checkout-form.component';

@Component({
  selector: 'app-cart-drawer',
  imports: [NgOptimizedImage, IconComponent, CopPipe, CheckoutFormComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './cart-drawer.component.html',
})
export class CartDrawerComponent {
  protected readonly cart = inject(CartService);
  protected readonly ui = inject(UiStateService);
  protected readonly categoryIcon = categoryIcon;

  private readonly closeButton = viewChild.required<ElementRef<HTMLButtonElement>>('closeButton');

  constructor() {
    // Al abrir, el foco pasa al botón de cerrar para que se pueda usar con teclado.
    effect(() => {
      if (this.ui.cartOpen()) {
        const button = this.closeButton().nativeElement;
        setTimeout(() => button.focus());
      }
    });
  }
}
