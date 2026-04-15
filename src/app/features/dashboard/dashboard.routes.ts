import { Routes } from '@angular/router';

/**
 * Rutas del feature Dashboard.
 * Cada feature define sus propias rutas internas (bounded context).
 */
export const DASHBOARD_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('@features/dashboard/pages/dashboard-page/dashboard-page.component').then(
        (m) => m.DashboardPageComponent,
      ),
  },
];
