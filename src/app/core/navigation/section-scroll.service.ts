import { ViewportScroller } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';

/**
 * Lleva a una sección de la página principal (#productos, #guia...).
 * En la portada hace scroll directo, incluso si se pulsa dos veces el mismo enlace;
 * desde otra página navega a la portada con el fragmento.
 */
@Injectable({ providedIn: 'root' })
export class SectionScrollService {
  private readonly router = inject(Router);
  private readonly scroller = inject(ViewportScroller);

  go(sectionId: string): void {
    const path = this.router.url.split(/[?#]/)[0];
    if (path === '/' || path === '') {
      this.scroller.scrollToAnchor(sectionId);
    } else {
      void this.router.navigate(['/'], { fragment: sectionId });
    }
  }
}
