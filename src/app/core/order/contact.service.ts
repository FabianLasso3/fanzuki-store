import { Injectable, inject } from '@angular/core';

import { AnalyticsService } from '../analytics/analytics.service';
import { STORE_CONFIG } from '../config/store-config';
import { whatsappLink } from './order-message';

/** Enlaces de contacto por WhatsApp que se repiten en el encabezado, el pie y el botón flotante. */
@Injectable({ providedIn: 'root' })
export class ContactService {
  private readonly config = inject(STORE_CONFIG);
  private readonly analytics = inject(AnalyticsService);

  readonly generalWhatsappUrl = whatsappLink(
    this.config.whatsapp,
    `Hola ${this.config.name}, quiero información sobre sus productos.`,
  );

  orderUrl(message: string): string {
    return whatsappLink(this.config.whatsapp, message);
  }

  trackContactClick(): void {
    this.analytics.track('whatsapp-contacto', 'Clic en WhatsApp (contacto)');
  }
}
