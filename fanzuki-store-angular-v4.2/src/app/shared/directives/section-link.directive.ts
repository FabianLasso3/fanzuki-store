import { Directive, inject, input } from '@angular/core';

import { SectionScrollService } from '../../core/navigation/section-scroll.service';

/**
 * Enlace a una sección de la portada: `<a appSectionLink="productos">`.
 * Conserva un href real (/#productos) para SEO, clic medio y "abrir en otra pestaña".
 */
@Directive({
  selector: 'a[appSectionLink]',
  host: {
    '[attr.href]': "'/#' + appSectionLink()",
    '(click)': 'onClick($event)',
  },
})
export class SectionLinkDirective {
  readonly appSectionLink = input.required<string>();
  private readonly sections = inject(SectionScrollService);

  protected onClick(event: MouseEvent): void {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    this.sections.go(this.appSectionLink());
  }
}
