import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { PageMetaService } from '../../core/seo/page-meta.service';

import { AboutFaqComponent } from './sections/about-faq.component';
import { BuyGuideComponent } from './sections/buy-guide.component';
import { CatalogComponent } from './sections/catalog.component';
import { CategoryGridComponent } from './sections/category-grid.component';
import { FeaturedComponent } from './sections/featured.component';
import { HeroComponent } from './sections/hero.component';
import { PerksComponent } from './sections/perks.component';
import { RequestBoxComponent } from './sections/request-box.component';
import { ReviewsComponent } from './sections/reviews.component';

@Component({
  selector: 'app-home-page',
  imports: [
    HeroComponent,
    PerksComponent,
    FeaturedComponent,
    CatalogComponent,
    RequestBoxComponent,
    CategoryGridComponent,
    BuyGuideComponent,
    ReviewsComponent,
    AboutFaqComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main id="inicio">
      <app-hero />
      <app-perks />
      <app-featured />
      <app-catalog />
      <app-request-box />
      <app-category-grid />
      <app-buy-guide />
      <app-reviews />
      <app-about-faq />
    </main>
  `,
})
export default class HomePage {
  constructor() {
    inject(PageMetaService).setHome();
  }
}
