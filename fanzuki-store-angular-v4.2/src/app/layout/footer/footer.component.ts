import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { STORE_CONFIG } from '../../core/config/store-config';
import { ContactService } from '../../core/order/contact.service';
import { SectionLinkDirective } from '../../shared/directives/section-link.directive';

@Component({
  selector: 'app-footer',
  imports: [SectionLinkDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="footer">
      <div class="container footer-grid">
        <div class="f-brand">
          <span class="seal seal-sm" aria-hidden="true"><span>ファン</span><span>ズキ</span></span>
          <div>
            <strong>FANZUKI STORE</strong>
            <p>アニメ・マンガ・グッズ<br />Figuras y merch de anime para todo Colombia.</p>
          </div>
        </div>
        <div class="f-col">
          <h3>Tienda</h3>
          <a appSectionLink="ranking">Destacados</a>
          <a appSectionLink="productos">Productos</a>
          <a appSectionLink="categorias">Categorías</a>
        </div>
        <div class="f-col">
          <h3>Ayuda</h3>
          <a appSectionLink="guia">Cómo comprar</a>
          <a appSectionLink="preguntas">Preguntas frecuentes</a>
          <a
            [href]="contact.generalWhatsappUrl"
            target="_blank"
            rel="noopener"
            (click)="contact.trackContactClick()"
            >WhatsApp</a
          >
        </div>
        <div class="f-col">
          <h3>Síguenos</h3>
          <a [href]="config.instagram" target="_blank" rel="noopener">Instagram</a>
          <a [href]="config.tiktok" target="_blank" rel="noopener">TikTok</a>
          <a [href]="config.facebook" target="_blank" rel="noopener">Facebook</a>
          <a [href]="config.marketplace" target="_blank" rel="noopener">Marketplace</a>
        </div>
      </div>
      <p class="copy">© {{ year }} Fanzuki. Imágenes de productos referenciales.</p>
    </footer>
  `,
})
export class FooterComponent {
  protected readonly config = inject(STORE_CONFIG);
  protected readonly contact = inject(ContactService);
  protected readonly year = new Date().getFullYear();
}
