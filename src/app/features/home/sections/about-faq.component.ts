import { ChangeDetectionStrategy, Component } from '@angular/core';

import { SectionHeadingComponent } from './section-heading.component';

interface Faq {
  readonly question: string;
  readonly answer: string;
}

@Component({
  selector: 'app-about-faq',
  imports: [SectionHeadingComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="section container narrow about" id="nosotros" aria-labelledby="aboutTitle">
      <h2 id="aboutTitle" class="about-title">Sobre Fanzuki</h2>
      <p>
        Fanzuki es una tienda de figuras de anime en Colombia, con sede en Pasto, Nariño. Tenemos
        figuras de Dragon Ball, One Piece, Naruto, Jujutsu Kaisen y Demon Slayer, además de peluches
        y llaveros de anime.
      </p>
      <p>
        Es un emprendimiento de Fabián Lasso y Natalia Pazmiño. Hacemos envíos a toda Colombia con
        pago contraentrega o por transferencia (Nequi, Nu, Daviplata o Bancolombia). Los pedidos se
        hacen por WhatsApp y te atendemos directamente.
      </p>
    </section>

    <section class="section container narrow" id="preguntas">
      <app-section-heading jp="よくある質問" en="PREGUNTAS FRECUENTES" />
      <div class="faq">
        @for (faq of faqs; track faq.question) {
          <details>
            <summary><b>Q</b>{{ faq.question }}</summary>
            <p>{{ faq.answer }}</p>
          </details>
        }
      </div>
    </section>
  `,
})
export class AboutFaqComponent {
  protected readonly faqs: readonly Faq[] = [
    {
      question: '¿Qué significa "Llega pronto"?',
      answer:
        'Son productos que ya compramos y vienen en camino. Puedes apartarlos con un abono por WhatsApp y te avisamos apenas lleguen.',
    },
    {
      question: '¿Hacen envíos a toda Colombia?',
      answer:
        'Sí. Enviamos a las principales ciudades y a la mayoría de municipios del país con transportadoras nacionales.',
    },
    {
      question: '¿Cuánto tarda en llegar mi pedido?',
      answer:
        'Depende de tu ciudad y de la transportadora. Te confirmamos el tiempo estimado al hacer el pedido y te enviamos la guía para que sigas el paquete.',
    },
    {
      question: '¿Cómo pago?',
      answer:
        'Pagas contraentrega, en efectivo, cuando recibes el paquete. Si prefieres pagar por adelantado, puedes hacerlo por Nequi, Nu, Daviplata o Bancolombia; te damos los datos por WhatsApp.',
    },
    {
      question: '¿Cuánto cuesta el envío?',
      answer:
        'Es gratis en compras desde $150.000. Si tu compra es menor, el valor depende de tu ciudad y te lo confirmamos por WhatsApp antes de despachar tu pedido.',
    },
    {
      question: '¿Y si mi producto llega con un problema?',
      answer:
        'Escríbenos por WhatsApp con fotos o un video del producto y del empaque. Si llega dañado o con defecto, te lo cambiamos sin costo.',
    },
    {
      question: '¿Puedo devolver un producto?',
      answer:
        'Sí. Tienes 5 días hábiles desde que lo recibes para arrepentirte de la compra. El producto debe estar sin usar, completo y en su empaque original, y el envío de la devolución lo paga quien devuelve. Cuando lo recibimos y revisamos que está en las mismas condiciones en que lo enviamos, te devolvemos el dinero por transferencia.',
    },
  ];
}
