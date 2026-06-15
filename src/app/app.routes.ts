import { Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';
import { AdminGuard } from './guards/admin.guard';

export const routes: Routes = [
  // =========================
  // LANDING (保持静态加载作为首页)
  // =========================
  {
    path: '',
    loadComponent: () => import('./pages/landing/landing').then(m => m.LandingComponent)
  },

  // =========================
  // AUTH
  // =========================
  {
    path: 'login',
    loadComponent: () => import('./pages/auth/login/login').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/auth/register/register').then(m => m.RegisterComponent)
  },

  // =========================
  // MAIN APP (全部改为懒加载，提升性能)
  // =========================
  {
    path: 'dashboard',
    loadComponent: () => import('./pages/dashboard/dashboard').then(m => m.Dashboard),
    canActivate: [AuthGuard]
  },
  {
    path: 'templates',
    loadComponent: () => import('./pages/templates/templates').then(m => m.TemplatesComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'editor/:id',
    loadComponent: () => import('./pages/editor/editor').then(m => m.EditorComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'view/:id',
    loadComponent: () => import('./pages/editor/editor').then(m => m.EditorComponent)
  },
  {
    path: 'settings',
    loadComponent: () => import('./pages/settings/settings').then(m => m.Settings),
    canActivate: [AuthGuard]
  },
  {
    path: 'template-preview/:id',
    loadComponent: () => import('./pages/template-preview/template-preview').then(m => m.TemplatePreviewComponent),
    canActivate: [AuthGuard]
  },

  // =========================
  // ADMIN
  // =========================
  {
    path: 'admin',
    loadComponent: () => import('./pages/dashboard/dashboard').then(m => m.Dashboard),
    canActivate: [AdminGuard]
  },

  // =========================
  // 404
  // =========================
  {
    path: '**',
    redirectTo: '',
    pathMatch: 'full'
  }
];
