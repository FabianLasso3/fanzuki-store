import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { STORE_CONFIG } from '../../../core/config/store-config';
import { IconComponent } from '../../../shared/components/icon/icon.component';

interface Review {
  readonly name: string;
  readonly date: string;
  readonly highlights: string;
}

@Component({
  selector: 'app-reviews',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="section container" id="opiniones" aria-labelledby="revTitle">
      <div class="sec-head">
        <h2 id="revTitle">
          <span class="jp">お客様の声</span><span class="en">OPINIONES DE CLIENTES</span>
        </h2>
        <p class="rv-sum">
          <span class="rv-stars" aria-hidden="true">
            @for (star of stars; track $index) {
              <app-icon name="star" />
            }
          </span>
          <b>5,0 de 5</b> · {{ reviews.length }} calificaciones en Facebook Marketplace
        </p>
      </div>
      <ul class="rv-grid">
        @for (review of reviews; track review.name) {
          <li class="rv">
            <div class="rv-top">
              <span class="rv-av" aria-hidden="true">{{ review.name[0] }}</span>
              <div>
                <b>{{ review.name }}</b
                ><span>{{ review.date }}</span>
              </div>
            </div>
            <div class="rv-stars" role="img" aria-label="5 de 5 estrellas">
              @for (star of stars; track $index) {
                <app-icon name="star" />
              }
            </div>
            <p class="rv-tags">{{ review.highlights }}</p>
          </li>
        }
      </ul>
      <p class="rv-more">
        <a [href]="config.marketplace" target="_blank" rel="noopener"
          >Ver todas las calificaciones en Marketplace</a
        >
      </p>
    </section>
  `,
})
export class ReviewsComponent {
  protected readonly config = inject(STORE_CONFIG);
  protected readonly stars = [1, 2, 3, 4, 5];
  protected readonly reviews: readonly Review[] = [
    { name: 'Jhonny', date: '9 dic 2026', highlights: 'Destacó: Comunicación · Precio' },
    {
      name: 'Natalia',
      date: '9 dic 2026',
      highlights: 'Destacó: Puntualidad · Comunicación · Precio · Descripción del artículo',
    },
    {
      name: 'Eliana',
      date: '4 dic 2026',
      highlights: 'Destacó: Puntualidad · Comunicación · Precio · Descripción del artículo',
    },
    { name: 'David', date: '10 dic 2026', highlights: 'Calificación de 5 estrellas' },
  ];
}
