import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { ToastService } from '../../core/ui/toast.service';

@Component({
  selector: 'app-toast',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="toast" [class.show]="toast.visible()" role="status" aria-live="polite">
      {{ toast.message() }}
    </div>
  `,
})
export class ToastComponent {
  protected readonly toast = inject(ToastService);
}
