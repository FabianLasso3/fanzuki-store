import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { ContactService } from '../../core/order/contact.service';
import { IconComponent } from '../../shared/components/icon/icon.component';

@Component({
  selector: 'app-whatsapp-float',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a
      class="wa-float"
      [href]="contact.generalWhatsappUrl"
      target="_blank"
      rel="noopener"
      aria-label="Escribir por WhatsApp"
      (click)="contact.trackContactClick()"
    >
      <app-icon name="whatsapp-solid" />
    </a>
  `,
})
export class WhatsappFloatComponent {
  protected readonly contact = inject(ContactService);
}
