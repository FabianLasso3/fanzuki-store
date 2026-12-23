import { InjectionToken } from '@angular/core';

export interface WhatsappContact {
  readonly name: string;
  /** Número con indicativo, sin "+" ni espacios. */
  readonly whatsapp: string;
}

export interface StoreConfig {
  readonly name: string;
  readonly siteUrl: string;
  /** Número de WhatsApp con indicativo, sin "+" ni espacios. */
  readonly whatsapp: string;
  /** Personas a las que el cliente puede escribir desde el botón flotante y la página de producto. */
  readonly contacts: readonly WhatsappContact[];
  readonly instagram: string;
  readonly tiktok: string;
  readonly facebook: string;
  readonly marketplace: string;
  /** Envío gratis desde este valor en COP (0 = sin envío gratis). */
  readonly freeShippingFrom: number;
  /** Enlace CSV de la hoja de Google publicada. Vacío = solo el catálogo de respaldo. */
  readonly sheetCsvUrl: string;
}

export const DEFAULT_STORE_CONFIG: StoreConfig = {
  name: 'Fanzuki Store',
  siteUrl: 'https://fanzuki.store',
  whatsapp: '573154589693',
  contacts: [
    { name: 'Fabián', whatsapp: '573154589693' },
    { name: 'Natalia', whatsapp: '573154544738' },
  ],
  instagram: 'https://www.instagram.com/fanzuki.store/',
  tiktok: 'https://www.tiktok.com/@fanzuki_store',
  facebook: 'https://www.facebook.com/profile.php?id=61596839307871',
  marketplace: 'https://www.facebook.com/marketplace/profile/61567695801644/',
  freeShippingFrom: 150_000,
  sheetCsvUrl:
    'https://docs.google.com/spreadsheets/d/e/2PACX-1vTrywF90zrPLB57fnIDO0h9nHXs1vHKA_m-ywQlR7oTJjAyxADFY57t0hMFe4WNAKxGDVfZG1ZPSfmP/pub?gid=434621916&single=true&output=csv',
};

/** Configuración de la tienda; se puede reemplazar en pruebas con `{ provide: STORE_CONFIG, useValue }`. */
export const STORE_CONFIG = new InjectionToken<StoreConfig>('STORE_CONFIG', {
  providedIn: 'root',
  factory: () => DEFAULT_STORE_CONFIG,
});
