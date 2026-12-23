import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { SeasonService } from '../../core/season/season.service';

@Component({
  selector: 'app-notice-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="notice">
      <div class="container notice-inner">
        <span
          ><b>{{ highlight.jp }}</b> {{ highlight.text }}</span
        >
        <span class="sep" aria-hidden="true"></span>
        <span><b>代金引換</b> Pago contraentrega</span>
        <span class="sep hide-sm" aria-hidden="true"></span>
        <span class="hide-sm"><b>全国配送</b> Envíos a toda Colombia con guía</span>
      </div>
    </div>
  `,
})
export class NoticeBarComponent {
  protected readonly highlight = inject(SeasonService).isChristmas
    ? { jp: 'クリスマス', text: 'Envío gratis desde $150.000' }
    : { jp: '送料無料', text: 'Envío gratis desde $150.000' };
}
