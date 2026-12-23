import { ChangeDetectionStrategy, Component } from '@angular/core';

import { IconComponent, IconName } from '../../../shared/components/icon/icon.component';

interface Perk {
  readonly icon: IconName;
  readonly title: string;
  readonly text: string;
}

@Component({
  selector: 'app-perks',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="perks container" aria-label="Beneficios">
      @for (perk of perks; track perk.title) {
        <div class="perk">
          <app-icon [name]="perk.icon" />
          <div>
            <strong>{{ perk.title }}</strong><span>{{ perk.text }}</span>
          </div>
        </div>
      }
    </section>
  `,
})
export class PerksComponent {
  protected readonly perks: readonly Perk[] = [
    { icon: 'truck', title: 'Envío gratis', text: 'En compras desde $150.000' },
    { icon: 'card', title: 'Contraentrega', text: 'Pagas al recibir' },
    { icon: 'clock', title: 'Entrega según tu ciudad', text: 'Con guía de rastreo' },
    { icon: 'whatsapp', title: 'Atención directa', text: 'Por WhatsApp' },
  ];
}
