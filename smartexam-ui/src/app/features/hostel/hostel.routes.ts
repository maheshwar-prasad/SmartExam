import { Routes } from '@angular/router';

export const HOSTEL_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'hostels' },
  ...([
    'hostels',
    'buildings',
    'rooms',
    'beds',
    'allocation',
    'attendance',
    'fees',
    'reports'
  ] as const).map(section => ({
    path: section,
    loadComponent: () =>
      import('./hostel-page.component').then(m => m.HostelPageComponent),
    data: { section }
  }))
];
