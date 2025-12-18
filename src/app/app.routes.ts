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
      {
        path: 'equipos-tabla',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./pages/equipo-tabla/equipo-tabla').then(
            (m) => m.EquiposTablaComponent // 👈 OJO: nada de Component2
          ),
      },
      // agrega aquí más páginas hijas (dashboard, reportes, etc.)
      {
        path: 'insumos/solicitud-compra',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./pages/solicitud-compra/solicitud-compra').then(
            (m) => m.SolicitudCompraComponent
          ),
      },
      {
        path: 'insumos/solicitudes-tabla',
        loadComponent: () =>
          import('./pages/solicitud-tabla/solicitud-tabla').then((m) => m.SolicitudTablaComponent),
      },
      {
        path: 'insumos/registro-insumos',
        loadComponent: () =>
          import('./pages/registro-insumos/registro-insumos').then((m) => m.InsumosComponent),
      },
      {
        path: 'proveedores',
        loadComponent: () =>
          import('./pages/proveedor/proveedor').then((m) => m.ProveedoresComponent),
      },
      {
        path: 'kit-robotica',
        loadComponent: () => import('./pages/kit-robotica/kit-robotica').then((m) => m.KitRobotica),
      },
      {
        path: 'componentes-partes',
        loadComponent: () =>
          import('./pages/componentes-partes/componentes-partes').then((m) => m.ComponentesPartes),
      },
      {
        path: 'proyecto-curso',
        loadComponent: () =>
          import('./pages/proyecto-curso/proyecto-curso').then((m) => m.ProyectoCurso),
      },
    ],
  },

  { path: '**', redirectTo: 'login' },
];
