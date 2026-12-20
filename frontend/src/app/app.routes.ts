import { Routes } from '@angular/router';
import { adminGuard } from './admin/admin.guard';
import { Home } from './home/home';

export const routes: Routes = [
  { path: '', component: Home, title: 'Muhammad Mubashir | Full-Stack .NET Developer' },
  {
    path: 'admin/login',
    title: 'Admin sign in',
    loadComponent: () => import('./admin/admin-login').then((m) => m.AdminLogin),
  },
  {
    path: 'admin',
    title: 'Inbox',
    canActivate: [adminGuard],
    // Lazy-loaded: visitors of the public site never download the admin code.
    loadComponent: () => import('./admin/admin-inbox').then((m) => m.AdminInbox),
  },
  { path: '**', redirectTo: '' },
];
