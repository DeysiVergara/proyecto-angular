import { Routes, CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from './services/auth.service';

export const authGuard: CanActivateFn = (_r, s) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.isLoggedIn() ? true : router.createUrlTree(['/login'], { queryParams: { r: s.url } });
};

export const routes: Routes = [
  // públicas
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/register/register').then((m) => m.RegisterComponent),
  },

  // privadas: TODAS bajo el layout
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/app-layout/app-layout').then((m) => m.AppLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'equipos' }, // 👈 default dentro del layout
      {
        path: 'equipos',
        loadComponent: () =>
          import('./pages/equipo-computo/equipo-computo').then((m) => m.EquipoComputoComponent),
      },
      // agrega aquí más páginas hijas (dashboard, reportes, etc.)
    ],
  },

  { path: '**', redirectTo: 'login' },
];
