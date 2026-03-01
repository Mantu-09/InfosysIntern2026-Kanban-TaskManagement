
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    
    loadComponent: () => 
      import('./pages/kanban-board/kanban-board.component')
        .then(m => m.KanbanBoardComponent),
    title: 'Kanban Flow - Task Manager'  // Sets the browser tab title
  },
  {
   
    path: '**',
    redirectTo: '',
    pathMatch: 'full'
  }
];
