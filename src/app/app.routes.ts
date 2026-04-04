
import { Routes } from '@angular/router';
import { guestGuard } from './guards';

export const routes: Routes = [
  {
    path: 'auth/login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./pages/auth/login/login.component').then((m) => m.LoginComponent),
    title: 'Login - Kanban Flow'
  },
  {
    path: 'auth/signup',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./pages/auth/signup/signup.component').then((m) => m.SignupComponent),
    title: 'Sign Up - Kanban Flow'
  },
  {
    path: '',
    loadComponent: () =>
      import('./pages/kanban-board/kanban-board.component')
        .then((m) => m.KanbanBoardComponent),
    title: 'Kanban Flow - Task Manager'
  },
  {
    path: '**',
    redirectTo: '/',
    pathMatch: 'full'
  }
];
