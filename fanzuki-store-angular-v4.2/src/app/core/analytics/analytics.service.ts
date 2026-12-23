import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';

interface GoatCounter {
  count?: (event: { path: string; title?: string; event?: boolean }) => void;
}

/**
 * Eventos de GoatCounter (estadísticas sin cookies). El script se carga desde index.html;
 * si un bloqueador lo impide o se está prerenderizando, los eventos simplemente no se envían.
 */
@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly window = inject(DOCUMENT).defaultView as
    (Window & { goatcounter?: GoatCounter }) | null;

  track(path: string, title = path): void {
    try {
      this.window?.goatcounter?.count?.({ path, title, event: true });
    } catch {
      // Las estadísticas nunca deben romper la tienda.
    }
  }
}
