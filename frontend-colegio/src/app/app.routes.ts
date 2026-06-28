import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then((m) => m.LoginComponent),
    canActivate: [guestGuard],
  },
  {
    path: '',
    loadComponent: () => import('./layout/shell/shell.component').then((m) => m.ShellComponent),
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'matriculas', pathMatch: 'full' },
      {
        path: 'matriculas',
        loadComponent: () => import('./features/matriculas/matriculas.component').then((m) => m.MatriculasComponent),
      },
      {
        path: 'alumnos',
        loadComponent: () => import('./features/alumnos/alumnos.component').then((m) => m.AlumnosComponent),
      },
      {
        path: 'tutores',
        loadComponent: () => import('./features/tutores/tutores.component').then((m) => m.TutoresComponent),
      },
      {
        path: 'grados',
        loadComponent: () => import('./features/grados/grados.component').then((m) => m.GradosComponent),
      },
      {
        path: 'reportes',
        loadComponent: () => import('./features/reportes/reportes.component').then((m) => m.ReportesComponent),
      },
      {
        path: 'usuarios',
        loadComponent: () => import('./features/usuarios/usuarios.component').then((m) => m.UsuariosComponent),
        canActivate: [adminGuard],
      },
    ],
  },
  {
    path: '**',
    loadComponent: () => import('./features/not-found/not-found.component').then((m) => m.NotFoundComponent),
  },
];
