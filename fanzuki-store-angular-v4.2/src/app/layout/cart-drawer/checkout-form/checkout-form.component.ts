import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, ValidationErrors } from '@angular/forms';

import { AnalyticsService } from '../../../core/analytics/analytics.service';
import { CartService } from '../../../core/cart/cart.service';
import { STORE_CONFIG } from '../../../core/config/store-config';
import { ContactService } from '../../../core/order/contact.service';
import { ShippingDetails, buildOrderMessage } from '../../../core/order/order-message';
import {
  DEPARTMENTS,
  PAYMENT_OPTIONS,
  colombianIdNumber,
  colombianMobile,
  describeFormErrors,
  requiredText,
} from '../../../core/order/shipping-form';
import { formatCop } from '../../../core/utils/text';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { CopPipe } from '../../../shared/pipes/cop.pipe';

type FieldName = keyof ShippingDetails;

/** Totales, barra de envío gratis y datos de envío; arma el pedido y lo abre en WhatsApp. */
@Component({
  selector: 'app-checkout-form',
  imports: [ReactiveFormsModule, IconComponent, CopPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './checkout-form.component.html',
})
export class CheckoutFormComponent {
  protected readonly cart = inject(CartService);
  private readonly config = inject(STORE_CONFIG);
  private readonly contact = inject(ContactService);
  private readonly analytics = inject(AnalyticsService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly window = inject(DOCUMENT).defaultView;

  protected readonly departments = DEPARTMENTS;
  protected readonly paymentOptions = PAYMENT_OPTIONS;

  protected readonly form = inject(NonNullableFormBuilder).group({
    nombre: ['', requiredText],
    cedula: ['', [requiredText, colombianIdNumber]],
    celular: ['', [requiredText, colombianMobile]],
    departamento: ['', requiredText],
    ciudad: ['', requiredText],
    direccion: ['', requiredText],
    barrio: ['', requiredText],
    indicaciones: [''],
    pago: [PAYMENT_OPTIONS[0].value as string],
    notas: [''],
  });

  /** Campos marcados en rojo tras intentar enviar; se desmarcan en cuanto el cliente los corrige. */
  protected readonly flagged = signal<ReadonlySet<FieldName>>(new Set());
  protected readonly errorMessage = signal('');

  constructor() {
    const destroyRef = inject(DestroyRef);
    for (const name of this.fieldNames()) {
      this.form.controls[name].valueChanges.pipe(takeUntilDestroyed(destroyRef)).subscribe(() => {
        if (!this.flagged().has(name)) return;
        const next = new Set(this.flagged());
        next.delete(name);
        this.flagged.set(next);
      });
    }
  }

  protected isFlagged(name: FieldName): boolean {
    return this.flagged().has(name);
  }

  private fieldNames(): FieldName[] {
    return Object.keys(this.form.controls) as FieldName[];
  }

  protected submit(): void {
    const invalid = this.fieldNames().flatMap((name) => {
      const errors: ValidationErrors | null = this.form.controls[name].errors;
      return errors ? [[name, errors] as const] : [];
    });

    if (invalid.length > 0) {
      this.flagged.set(new Set(invalid.map(([name]) => name)));
      this.errorMessage.set(describeFormErrors(invalid));
      this.host.nativeElement
        .querySelector<HTMLElement>(`[formControlName="${invalid[0][0]}"]`)
        ?.focus();
      return;
    }

    this.errorMessage.set('');
    const raw = this.form.getRawValue();
    const details = Object.fromEntries(
      this.fieldNames().map((name) => [name, raw[name].trim()]),
    ) as Record<FieldName, string> satisfies ShippingDetails;

    const message = buildOrderMessage(
      {
        storeName: this.config.name,
        lines: this.cart.lines(),
        subtotal: this.cart.subtotal(),
        freeShippingFrom: this.config.freeShippingFrom,
      },
      details,
    );
    this.analytics.track(
      'pedido-whatsapp',
      `Pedido enviado por WhatsApp (${formatCop(this.cart.subtotal())})`,
    );
    this.window?.open(this.contact.orderUrl(message), '_blank', 'noopener');
  }
}
