import { Routes } from '@angular/router';
import { EquipoComputoComponent } from './pages/equipo-computo/equipo-computo';

export const routes: Routes = [
  { path: '', component: EquipoComputoComponent, pathMatch: 'full' },
  // puedes añadir más rutas aquí
];
