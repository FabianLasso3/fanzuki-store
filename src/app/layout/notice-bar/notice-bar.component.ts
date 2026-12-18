import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-notice-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="notice">
      <div class="container notice-inner">
        <span><b>送料無料</b> Envío gratis desde $150.000</span>
        <span class="sep" aria-hidden="true"></span>
        <span><b>代金引換</b> Pago contraentrega</span>
        <span class="sep hide-sm" aria-hidden="true"></span>
        <span class="hide-sm"><b>全国配送</b> Envíos a toda Colombia con guía</span>
      </div>
    </div>
  `,
})
export class NoticeBarComponent {}
