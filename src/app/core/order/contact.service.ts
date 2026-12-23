import { Injectable, inject } from '@angular/core';

import { AnalyticsService } from '../analytics/analytics.service';
import { STORE_CONFIG } from '../config/store-config';
import { Product } from '../models/catalog.models';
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

  /** Cada persona del equipo con su enlace de WhatsApp para consultas generales. */
  readonly contacts = this.config.contacts.map((contact) => ({
    ...contact,
    url: whatsappLink(
      contact.whatsapp,
      `Hola ${contact.name}, quiero información sobre los productos de ${this.config.name}.`,
    ),
  }));

  orderUrl(message: string, phone = this.config.whatsapp): string {
    return whatsappLink(phone, message);
  }

  /** Mensaje para pedir que avisen cuando vuelva un producto agotado. */
  notifyUrl(product: Product): string {
    return this.orderUrl(
      `Hola ${this.config.name}, avísame cuando vuelva a llegar: ${product.name}. ${this.config.siteUrl}/producto/${product.slug}`,
    );
  }

  /** Cuenta el interés en un producto agotado (se ve en GoatCounter como interes/<slug>). */
  trackInterest(product: Product): void {
    this.analytics.track(`interes/${product.slug}`, `Interés en agotado: ${product.name}`);
  }

  /** Para pedir una figura o un anime que la tienda aún no tiene. */
  readonly requestUrl = whatsappLink(
    this.config.whatsapp,
    `Hola ${this.config.name}, me gustaría que trajeran esta figura o este anime: `,
  );

  trackRequest(): void {
    this.analytics.track('pedir-figura', 'Clic en pedir una figura');
  }

  trackContactClick(): void {
    this.analytics.track('whatsapp-contacto', 'Clic en WhatsApp (contacto)');
  }
}
