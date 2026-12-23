import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { ContactService } from '../../../core/order/contact.service';
import { IconComponent } from '../../../shared/components/icon/icon.component';

/** Caja para que los clientes pidan figuras o animes que la tienda aún no tiene. */
@Component({
  selector: 'app-request-box',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="container request-box" aria-labelledby="requestTitle">
      <span class="rq-jp" aria-hidden="true">リクエスト</span>
      <div class="rq-text">
        <h2 id="requestTitle">¿No encuentras tu anime o personaje?</h2>
        <p>
          Cuéntanos qué figura, peluche o llavero te gustaría y lo buscamos para los próximos
          pedidos. Los más pedidos son los que traemos primero.
        </p>
      </div>
      <a
        class="rq-btn"
        [href]="contact.requestUrl"
        target="_blank"
        rel="noopener"
        (click)="contact.trackRequest()"
      >
        <app-icon name="whatsapp" />Pídelo por WhatsApp
      </a>
    </section>
  `,
})
export class RequestBoxComponent {
  protected readonly contact = inject(ContactService);
}
