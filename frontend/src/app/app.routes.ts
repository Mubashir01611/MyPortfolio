import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    // Lazy-loaded: the form's code is downloaded only when this route is visited.
    loadComponent: () => import('./contact/contact-form/contact-form').then((m) => m.ContactForm),
  },
];
