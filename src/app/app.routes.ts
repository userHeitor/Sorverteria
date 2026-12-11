import { Routes } from '@angular/router';

/** Rotas principais. As páginas são carregadas sob demanda (lazy loading). */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  {
    path: 'dashboard',
    title: 'Dashboard · Sorveteria',
    loadComponent: () => import('./dashboard/dashboard').then((m) => m.Dashboard),
  },
  {
    // /produtos, /produtos/novo e /produtos/:id/editar (ver produtos.routes.ts)
    path: 'produtos',
    loadChildren: () => import('./produtos/produtos.routes'),
  },
  { path: '**', redirectTo: 'dashboard' },
];
