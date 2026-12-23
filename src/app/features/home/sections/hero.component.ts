import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { SeasonService } from '../../../core/season/season.service';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { SectionLinkDirective } from '../../../shared/directives/section-link.directive';

interface HeroCopy {
  readonly jp: string;
  readonly label: string;
  readonly titleTop: string;
  readonly titleBottom: string;
  readonly text: string;
  readonly button: string;
}

const DEFAULT_COPY: HeroCopy = {
  jp: '新着入荷',
  label: 'NEW ARRIVALS',
  titleTop: 'Figuras de anime',
  titleBottom: 'en Colombia',
  text: 'Dragon Ball, One Piece, Naruto, Jujutsu Kaisen y más. Peluches y llaveros. Pagas cuando te llega.',
  button: 'Ver productos',
};

const CHRISTMAS_COPY: HeroCopy = {
  jp: 'メリークリスマス',
  label: 'REGALOS DE NAVIDAD',
  titleTop: 'Regalos de anime',
  titleBottom: 'para esta Navidad',
  text: 'Figuras, peluches y llaveros de Dragon Ball, One Piece, Naruto y más. Pagas cuando te llega.',
  button: 'Ver regalos',
};

@Component({
  selector: 'app-hero',
  imports: [IconComponent, SectionLinkDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="banners container">
      <a appSectionLink="productos" class="banner-main">
        <span class="bm-jp" aria-hidden="true">{{ copy.jp }}</span>
        <span class="bm-label">{{ copy.label }}</span>
        <h1 class="bm-title">{{ copy.titleTop }}<br />{{ copy.titleBottom }}</h1>
        <span class="bm-text">{{ copy.text }}</span>
        <span class="bm-btn">{{ copy.button }} <app-icon name="arrow-right" /></span>
        <span class="bm-circle" aria-hidden="true"></span>
        <span class="bm-snow" aria-hidden="true"></span>
      </a>
      <div class="banner-side">
        <a appSectionLink="ranking" class="banner-sm sm-dark">
          <span class="sm-jp" aria-hidden="true">おすすめ</span>
          <strong>Destacados</strong>
          <span class="sm-link">Ver destacados</span>
        </a>
        <a appSectionLink="guia" class="banner-sm sm-light">
          <span class="sm-jp" aria-hidden="true">代金引換</span>
          <strong>Paga al recibir</strong>
          <span class="sm-link">Cómo comprar</span>
        </a>
      </div>
    </section>
  `,
})
export class HeroComponent {
  protected readonly copy = inject(SeasonService).isChristmas ? CHRISTMAS_COPY : DEFAULT_COPY;
}
