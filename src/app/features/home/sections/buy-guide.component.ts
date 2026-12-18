import { ChangeDetectionStrategy, Component } from '@angular/core';

import { IconComponent, IconName } from '../../../shared/components/icon/icon.component';
import { SectionHeadingComponent } from './section-heading.component';

interface GuideStep {
  readonly icon: IconName;
  readonly title: string;
  readonly text: string;
}

@Component({
  selector: 'app-buy-guide',
  imports: [IconComponent, SectionHeadingComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="section container" id="guia">
      <app-section-heading jp="ご利用ガイド" en="CÓMO COMPRAR" />
      <ol class="guide">
        @for (step of steps; track step.title; let i = $index) {
          <li>
            <span class="g-step">STEP 0{{ i + 1 }}</span>
            <app-icon [name]="step.icon" />
            <h3>{{ step.title }}</h3>
            <p>{{ step.text }}</p>
          </li>
        }
      </ol>
    </section>
  `,
})
export class BuyGuideComponent {
  protected readonly steps: readonly GuideStep[] = [
    {
      icon: 'cart',
      title: 'Elige tus productos',
      text: 'Agrégalos al carrito. Puedes combinar figuras, peluches, llaveros y lo que quieras.',
    },
    {
      icon: 'whatsapp',
      title: 'Envía el pedido por WhatsApp',
      text: 'Llenas tus datos de envío y el pedido nos llega listo. El envío es gratis desde $150.000.',
    },
    {
      icon: 'truck',
      title: 'Recibe y paga en casa',
      text: 'Te enviamos la guía para que sigas tu pedido y pagas al recibir.',
    },
  ];
}
