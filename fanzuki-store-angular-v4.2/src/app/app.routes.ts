import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Fanzuki | Figuras de anime en Colombia',
    loadComponent: () => import('./features/home/home.page'),
  },
  {
    path: 'producto/:slug',
    loadComponent: () => import('./features/product/product.page'),
  },
  {
    path: '**',
    title: 'Página no encontrada | Fanzuki Store',
    loadComponent: () => import('./features/not-found/not-found.page'),
  },
];
