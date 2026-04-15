import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('@features/dashboard/pages/dashboard-page/dashboard-page.component'),
  },
  {
    path: '**',
    loadComponent: () =>
      import('@features/not-found/pages/not-found-page/not-found-page.component'),
  },
];
