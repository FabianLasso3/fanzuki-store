import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type IconName =
  | 'figuras'
  | 'manga'
  | 'llaveros'
  | 'posters'
  | 'accesorios'
  | 'peluches'
  | 'hogar'
  | 'ropa'
  | 'cart'
  | 'check'
  | 'search'
  | 'whatsapp'
  | 'whatsapp-solid'
  | 'close'
  | 'arrow-right'
  | 'truck'
  | 'card'
  | 'clock'
  | 'star'
  | 'share'
  | 'gift'
  | 'bell';

const CATEGORY_ICONS = new Set<string>([
  'figuras',
  'manga',
  'llaveros',
  'posters',
  'accesorios',
  'peluches',
  'hogar',
  'ropa',
]);

/** Convierte el id de una categoría en su ícono, con un ícono genérico si no existe. */
export const categoryIcon = (categoryId: string): IconName =>
  (CATEGORY_ICONS.has(categoryId) ? categoryId : 'accesorios') as IconName;

/** Íconos SVG de trazo en línea, decorativos (aria-hidden). El tamaño y color los da el CSS. */
@Component({
  selector: 'app-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      @switch (name()) {
        @case ('figuras') {
          <circle cx="12" cy="6" r="3" />
          <path d="M8 21v-3l-2-5 6-3 6 3-2 5v3" />
          <path d="M5 21h14" />
        }
        @case ('manga') {
          <path d="M2 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H2z" />
          <path d="M22 5h-7a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h8z" />
        }
        @case ('llaveros') {
          <circle cx="8" cy="8" r="5" />
          <path d="M11.5 11.5 20 20" />
          <path d="m17 17 2-2" />
          <path d="m15 19 2-2" />
        }
        @case ('posters') {
          <rect x="4" y="3" width="16" height="18" rx="1" />
          <path d="m4 16 5-5 4 4 3-3 4 4" />
          <circle cx="15" cy="8" r="1.5" />
        }
        @case ('peluches') {
          <circle cx="12" cy="13" r="7" />
          <circle cx="6" cy="6" r="2.5" />
          <circle cx="18" cy="6" r="2.5" />
          <circle cx="9.5" cy="12" r=".6" />
          <circle cx="14.5" cy="12" r=".6" />
          <path d="M10.5 15.5a2 2 0 0 0 3 0" />
        }
        @case ('hogar') {
          <path d="M4 8h12v9a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" />
          <path d="M16 10h2a3 3 0 0 1 0 6h-2" />
          <path d="M8 2v3" />
          <path d="M12 2v3" />
        }
        @case ('ropa') {
          <path d="M8 3 3 6l2 5 3-1v11h8V10l3 1 2-5-5-3a4 4 0 0 1-8 0z" />
        }
        @case ('cart') {
          <path d="M6 6h15l-1.5 9h-12z" />
          <path d="M6 6 5 2H2" />
          <circle cx="9" cy="20" r="1.5" />
          <circle cx="18" cy="20" r="1.5" />
        }
        @case ('check') {
          <path d="m5 12 5 5L20 7" />
        }
        @case ('search') {
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        }
        @case ('whatsapp') {
          <path d="M3 21l1.6-4.8A8.5 8.5 0 1 1 8 19.6z" />
        }
        @case ('whatsapp-solid') {
          <path d="M3 21l1.6-4.8A8.5 8.5 0 1 1 8 19.6z" />
          <path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-1.8-1.8l.8-1-1-2z" />
        }
        @case ('close') {
          <path d="M6 6l12 12M18 6 6 18" />
        }
        @case ('arrow-right') {
          <path d="M5 12h14M13 6l6 6-6 6" />
        }
        @case ('truck') {
          <path d="M3 7h11v10H3z" />
          <path d="M14 10h4l3 3v4h-7" />
          <circle cx="7" cy="18" r="2" />
          <circle cx="17" cy="18" r="2" />
        }
        @case ('card') {
          <rect x="2" y="6" width="20" height="13" rx="2" />
          <path d="M2 10h20" />
        }
        @case ('clock') {
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        }
        @case ('share') {
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
        }
        @case ('gift') {
          <rect x="3" y="8" width="18" height="4" rx="1" />
          <path d="M12 8v13M5 12v9h14v-9" />
          <path d="M12 8c-2-4-6-4-6-1.5S9 8 12 8c3 0 6-1 6-1.5S14 4 12 8z" />
        }
        @case ('bell') {
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        }
        @case ('star') {
          <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" />
        }
        @default {
          <path d="M12 2l3 7h7l-5.5 4.5L18.5 21 12 16.5 5.5 21l2-7.5L2 9h7z" />
        }
      }
    </svg>
  `,
})
export class IconComponent {
  readonly name = input.required<IconName>();
}
