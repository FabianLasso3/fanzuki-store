import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="section container narrow not-found">
      <p class="nf-code" aria-hidden="true">404</p>
      <h1>Esta página no existe</h1>
      <p>Puede que el enlace esté mal escrito o que la página ya no esté disponible.</p>
      <a routerLink="/" class="btn-red nf-btn">Ir a la tienda</a>
    </main>
  `,
})
export default class NotFoundPage {
  constructor() {
    inject(Meta).updateTag({ name: 'robots', content: 'noindex' });
  }
}
