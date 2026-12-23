import { Injectable, signal } from '@angular/core';

const TOAST_DURATION_MS = 2000;

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly messageState = signal('');
  private readonly visibleState = signal(false);
  private timer: ReturnType<typeof setTimeout> | undefined;

  readonly message = this.messageState.asReadonly();
  readonly visible = this.visibleState.asReadonly();

  show(message: string): void {
    this.messageState.set(message);
    this.visibleState.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.visibleState.set(false), TOAST_DURATION_MS);
  }
}
