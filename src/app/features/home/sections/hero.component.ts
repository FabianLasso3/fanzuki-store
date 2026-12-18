import { ChangeDetectionStrategy, Component } from '@angular/core';

import { IconComponent } from '../../../shared/components/icon/icon.component';
import { SectionLinkDirective } from '../../../shared/directives/section-link.directive';

@Component({
  selector: 'app-hero',
  imports: [IconComponent, SectionLinkDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="banners container">
      <a appSectionLink="productos" class="banner-main">
        <span class="bm-jp" aria-hidden="true">新着入荷</span>
        <span class="bm-label">NEW ARRIVALS</span>
        <h1 class="bm-title">Figuras de anime<br />en Colombia</h1>
        <span class="bm-text">
          Dragon Ball, One Piece, Naruto, Jujutsu Kaisen y más. Peluches y llaveros. Pagas cuando te
          llega.
        </span>
        <span class="bm-btn">Ver productos <app-icon name="arrow-right" /></span>
        <span class="bm-circle" aria-hidden="true"></span>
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
export class HeroComponent {}
