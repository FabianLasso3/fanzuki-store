import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Título de sección con el nombre en japonés, el nombre en español y un subtítulo opcional. */
@Component({
  selector: 'app-section-heading',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'sec-head' },
  template: `
    <h2 [attr.id]="headingId()">
      <span class="jp">{{ jp() }}</span><span class="en">{{ en() }}</span>
    </h2>
    <p class="sec-sub"><ng-content /></p>
  `,
})
export class SectionHeadingComponent {
  readonly jp = input.required<string>();
  readonly en = input.required<string>();
  readonly headingId = input<string>();
}
