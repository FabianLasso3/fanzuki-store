import { ChangeDetectionStrategy, Component, ElementRef, inject, signal } from '@angular/core';

import { ContactService } from '../../core/order/contact.service';
import { IconComponent } from '../../shared/components/icon/icon.component';

/** Botón flotante de WhatsApp: abre un menú para escribirle a cualquiera del equipo. */
@Component({
  selector: 'app-whatsapp-float',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:click)': 'closeIfOutside($event)',
    '(document:keydown.escape)': 'open.set(false)',
  },
  template: `
    @if (open()) {
      <div class="wa-menu" id="waMenu" role="menu">
        <p class="wa-menu-title">¿A quién le escribes?</p>
        @for (person of contact.contacts; track person.whatsapp) {
          <a
            class="wa-menu-item"
            role="menuitem"
            [href]="person.url"
            target="_blank"
            rel="noopener"
            (click)="choose()"
          >
            <span class="wa-menu-icon"><app-icon name="whatsapp-solid" /></span>
            Escribirle a {{ person.name }}
          </a>
        }
      </div>
    }
    <button
      type="button"
      class="wa-float"
      [class.is-open]="open()"
      [attr.aria-expanded]="open()"
      aria-controls="waMenu"
      [attr.aria-label]="open() ? 'Cerrar opciones de WhatsApp' : 'Escribir por WhatsApp'"
      (click)="open.set(!open())"
    >
      <app-icon [name]="open() ? 'close' : 'whatsapp-solid'" />
    </button>
  `,
})
export class WhatsappFloatComponent {
  protected readonly contact = inject(ContactService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly open = signal(false);

  protected choose(): void {
    this.contact.trackContactClick();
    this.open.set(false);
  }

  protected closeIfOutside(event: Event): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node))
      this.open.set(false);
  }
}
