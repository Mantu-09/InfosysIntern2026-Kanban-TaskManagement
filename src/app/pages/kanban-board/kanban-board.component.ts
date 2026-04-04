
import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { Router } from '@angular/router';

// Import our custom components
import { HeaderComponent } from '../../components/header/header.component';
import { KanbanColumnComponent } from '../../components/kanban-column/kanban-column.component';
import { TaskFormComponent } from '../../components/task-form/task-form.component';
import { ConfirmDialogComponent } from '../../components/confirm-dialog/confirm-dialog.component';
import { SnackbarComponent } from '../../components/snackbar/snackbar.component';
import { ColumnFormComponent } from '../../components/column-form/column-form.component';

// Import models and services
import { Task, TaskStatus } from '../../models';
import { TaskService, NotificationService, ColumnService, AuthService } from '../../services';

@Component({
  selector: 'app-kanban-board',
  standalone: true,
  imports: [
    CommonModule,
    HeaderComponent,
    KanbanColumnComponent,
    TaskFormComponent,
    ConfirmDialogComponent,
    SnackbarComponent,
    ColumnFormComponent
  ],
  template: `
    <div class="relative min-h-screen flex flex-col overflow-hidden board-shell">
      <div class="ambient-orb ambient-orb-a"></div>
      <div class="ambient-orb ambient-orb-b"></div>
      
      <!-- Header Component -->
      <app-header 
        (addColumnClicked)="openColumnForm()">
      </app-header>

      <!-- Main Content Area -->
      <main class="relative z-10 flex-1 px-3 sm:px-4 lg:px-8 pt-4 sm:pt-6 pb-24 sm:pb-6 lg:pb-8 overflow-x-auto lg:overflow-x-hidden">
        <section class="mb-4 sm:mb-6 px-1 board-intro">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p class="text-[0.72rem] sm:text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Workspace</p>
              <h1 class="text-xl sm:text-2xl font-semibold text-slate-900">Product Delivery Board</h1>
            </div>
            <div class="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white/85 backdrop-blur-md px-3 py-1.5 shadow-sm">
              <span class="h-2 w-2 rounded-full bg-emerald-500"></span>
              <span class="text-xs sm:text-sm font-medium text-slate-700">{{ getTotalTasks() }} Active Tasks</span>
            </div>
          </div>
        </section>
        
        <!-- Kanban Board Container -->
        <div class="board-rail board-rail-enter flex flex-nowrap lg:flex-wrap justify-start lg:justify-center gap-3 sm:gap-4 min-w-full lg:min-w-0 snap-x lg:snap-none snap-mandatory pb-2 p-3 sm:p-4 rounded-3xl">
          
          <!-- Loop through all columns and render KanbanColumnComponent for each -->
          @for (column of columns(); track column.id; let columnIndex = $index) {
            <app-kanban-column
              class="stagger-column"
              [style.animationDelay.ms]="columnIndex * 85"
              [title]="column.title"
              [status]="column.status"
              [color]="column.color"
              [tasks]="getTasksByStatus(column.status)"
              [columnId]="column.id"
              [connectedColumns]="columnIds()"
              [isDeletable]="!columnService.isDefaultColumn(column.id)"
              (editTask)="openEditForm($event)"
              (deleteTask)="confirmDeleteTask($event)"
              (taskClicked)="openEditForm($event)"
              (addTaskClicked)="openCreateForm()"
              (taskDropped)="onTaskDropped($event, column.status)"
              (deleteColumn)="confirmDeleteColumn($event)">
            </app-kanban-column>
          }
          
        </div>
      </main>

      <!-- Mobile Thumb-Zone Action Dock -->
      <div class="sm:hidden fixed bottom-0 inset-x-0 z-40 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] bg-gradient-to-t from-[#eaf1ff] via-[#eaf1ff]/95 to-transparent">
        <div class="max-w-md mx-auto grid grid-cols-2 gap-2 rounded-2xl border border-white/80 bg-white/90 shadow-[0_14px_34px_rgba(26,49,104,0.2)] p-2 backdrop-blur-xl">
          <button
            (click)="openCreateForm()"
            class="min-h-11 rounded-xl bg-gradient-to-r from-[#2f8fff] to-[#2b68ff] text-white text-sm font-semibold active:scale-[0.98] transition-all duration-200 hover:-translate-y-0.5 shadow-[0_10px_18px_rgba(43,104,255,0.3)]">
            + New Task
          </button>
          <button
            (click)="openColumnForm()"
            class="min-h-11 rounded-xl bg-[#152447] text-white text-sm font-semibold active:scale-[0.98] transition-all duration-200 hover:-translate-y-0.5 shadow-[0_10px_16px_rgba(21,36,71,0.28)]">
            + Column
          </button>
        </div>
      </div>

      <!-- Task Form Modal -->
      <app-task-form
        [isOpen]="isFormOpen()"
        [task]="selectedTask()"
        (save)="onTaskSave($event)"
        (cancel)="closeForm()">
      </app-task-form>

      <!-- Delete Confirmation Dialog -->
      <app-confirm-dialog
        [isOpen]="isDeleteDialogOpen()"
        title="Delete Task"
        [message]="'Are you sure you want to delete &quot;' + (taskToDelete()?.title || '') + '&quot;? This action cannot be undone.'"
        confirmText="Delete"
        (confirm)="onDeleteConfirm()"
        (cancel)="closeDeleteDialog()">
      </app-confirm-dialog>

      <!-- Delete Column Confirmation Dialog -->
      <app-confirm-dialog
        [isOpen]="isDeleteColumnDialogOpen()"
        title="Delete Column"
        [message]="'Are you sure you want to delete the column &quot;' + (columnToDelete()?.title || '') + '&quot;? Tasks in this column will remain but will not be visible until the column is recreated.'"
        confirmText="Delete Column"
        (confirm)="onDeleteColumnConfirm()"
        (cancel)="closeDeleteColumnDialog()">
      </app-confirm-dialog>

      <!-- Snackbar for notifications -->
      <app-snackbar></app-snackbar>

      <!-- Column Form Modal -->
      <app-column-form
        [isOpen]="isColumnFormOpen()"
        (save)="onColumnSave($event)"
        (cancel)="closeColumnForm()">
      </app-column-form>

    </div>
  `,
  styles: [`
    :host {
      display: block;
    }

    .board-shell {
      background: transparent;
    }

    .ambient-orb {
      position: absolute;
      pointer-events: none;
      filter: blur(6px);
      opacity: 0.7;
      border-radius: 999px;
    }

    .ambient-orb-a {
      width: 21rem;
      height: 21rem;
      top: -6rem;
      right: -5rem;
      background: radial-gradient(circle, rgba(70, 151, 255, 0.28) 0%, rgba(70, 151, 255, 0) 68%);
    }

    .ambient-orb-b {
      width: 18rem;
      height: 18rem;
      bottom: 5rem;
      left: -5rem;
      background: radial-gradient(circle, rgba(88, 117, 255, 0.2) 0%, rgba(88, 117, 255, 0) 70%);
    }

    .board-rail {
      background: linear-gradient(140deg, rgba(255, 255, 255, 0.56) 0%, rgba(247, 251, 255, 0.64) 100%);
      border: 1px solid rgba(201, 216, 242, 0.85);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.8), 0 18px 34px rgba(28, 61, 126, 0.12);
      backdrop-filter: blur(8px);
    }

    :host-context(.dark-theme) .board-rail {
      background: linear-gradient(140deg, rgba(15, 25, 46, 0.78) 0%, rgba(19, 30, 52, 0.82) 100%);
      border: 1px solid rgba(53, 72, 113, 0.9);
      box-shadow: inset 0 1px 0 rgba(117, 142, 201, 0.14), 0 16px 30px rgba(3, 8, 20, 0.45);
    }

    :host-context(.dark-theme) .text-slate-500 {
      color: #94a4c8 !important;
    }

    :host-context(.dark-theme) .text-slate-700 {
      color: #bcc9e6 !important;
    }

    :host-context(.dark-theme) .text-slate-900 {
      color: #e8eefb !important;
    }

    :host-context(.dark-theme) .bg-white\\/85 {
      background-color: rgba(20, 30, 52, 0.78) !important;
      border-color: rgba(74, 98, 150, 0.65) !important;
      box-shadow: 0 8px 16px rgba(2, 7, 20, 0.4) !important;
    }

    .board-intro {
      animation: boardReveal 420ms cubic-bezier(0.2, 0.8, 0.2, 1);
    }

    .board-rail-enter {
      animation: railReveal 540ms cubic-bezier(0.16, 1, 0.3, 1);
      transform-origin: top center;
    }

    .stagger-column {
      opacity: 0;
      transform: translateY(14px) scale(0.985);
      animation: columnReveal 560ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
      will-change: transform, opacity;
    }

    @keyframes boardReveal {
      from {
        opacity: 0;
        transform: translateY(8px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @keyframes railReveal {
      from {
        opacity: 0;
        transform: translateY(16px) scale(0.99);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }

    @keyframes columnReveal {
      from {
        opacity: 0;
        transform: translateY(14px) scale(0.985);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .board-intro,
      .board-rail-enter,
      .stagger-column {
        animation: none;
        opacity: 1;
        transform: none;
      }
    }

    /* Ensure the board can scroll horizontally on smaller screens */
    main {
      scrollbar-width: thin;
      scrollbar-color: #3f70f5 #dce6ff;
    }
  `]
})
export class KanbanBoardComponent {
  /**
   * Inject the TaskService using Angular's inject() function
   * This is the modern way to inject dependencies (Angular 14+)
   */
  private taskService = inject(TaskService);
  
  /**
   * Inject NotificationService for showing snackbar messages
   */
  private notificationService = inject(NotificationService);

  /**
   * Inject AuthService and Router for action-based auth protection
   */
  private authService = inject(AuthService);
  private router = inject(Router);

  /**
   * Inject ColumnService for managing dynamic columns
   * Public to allow access in template for isDefaultColumn check
   */
  columnService = inject(ColumnService);

  /**
   * Signals for managing UI state
   * Signals automatically update the UI when their values change
   */
  
  // Form modal state
  isFormOpen = signal<boolean>(false);
  selectedTask = signal<Task | null>(null);
  
  // Delete dialog state (for tasks)
  isDeleteDialogOpen = signal<boolean>(false);
  taskToDelete = signal<Task | null>(null);

  // Delete column dialog state
  isDeleteColumnDialogOpen = signal<boolean>(false);
  columnToDelete = signal<{ id: string; title: string } | null>(null);

  // Column form modal state
  isColumnFormOpen = signal<boolean>(false);

  /**
   * Get columns from ColumnService
   * This uses the service's computed signal for dynamic columns
   */
  columns = this.columnService.columns;

  /**
   * Get column IDs from ColumnService
   * Used for drag-and-drop connectivity between columns
   */
  columnIds = this.columnService.columnIds;

  isAuthenticated = this.authService.isAuthenticated;

  /**
   * Get tasks filtered by status
   * This method is called by each column to get its tasks
   * 
   * status - The status to filter tasks by
   */
  getTasksByStatus(status: TaskStatus): Task[] {
    return this.taskService.getTasksByStatus(status);
  }

  getTotalTasks(): number {
    return this.taskService.getAllTasks().length;
  }

  /**
   * Open the form modal for creating a new task
   */
  openCreateForm(): void {
    if (!this.ensureAuthenticatedForAction('create tasks')) {
      return;
    }

    this.selectedTask.set(null);  // No task means "create" mode
    this.isFormOpen.set(true);
  }

  /**
   * Open the form modal for editing an existing task
   * 
   * task - The task to edit
   */
  openEditForm(task: Task): void {
    if (!this.ensureAuthenticatedForAction('edit tasks')) {
      return;
    }

    this.selectedTask.set(task);  // Setting a task means "edit" mode
    this.isFormOpen.set(true);
  }

  /**
   * Close the form modal
   */
  closeForm(): void {
    this.isFormOpen.set(false);
    this.selectedTask.set(null);
  }

  /**
   * Handle task save from the form
   * Creates new task or updates existing one based on selectedTask
   * 
   * @param taskData - The form data to save
   */
  onTaskSave(taskData: Partial<Task>): void {
    if (!this.ensureAuthenticatedForAction('save tasks')) {
      return;
    }

    const existingTask = this.selectedTask();
    
    if (existingTask) {
      // Update existing task
      this.taskService.updateTask(existingTask.id, taskData);
      this.notificationService.success(`Task "${taskData.title}" updated successfully!`);
    } else {
      // Create new task
      const createdTask = this.taskService.createTask({
        ...taskData,
        status: 'new'
      });
      this.notificationService.success(`Task "${taskData.title}" created successfully!`);
      this.revealTaskCard(createdTask.id);
    }
    
    this.closeForm();
  }

  /**
   * Open delete confirmation dialog
   * 
   *  task - The task to potentially delete
   */
  confirmDeleteTask(task: Task): void {
    if (!this.ensureAuthenticatedForAction('delete tasks')) {
      return;
    }

    this.taskToDelete.set(task);
    this.isDeleteDialogOpen.set(true);
  }

  /**
   * Close delete confirmation dialog
   */
  closeDeleteDialog(): void {
    this.isDeleteDialogOpen.set(false);
    this.taskToDelete.set(null);
  }

  /**
   * Handle delete confirmation
   * Actually deletes the task after user confirms
   */
  onDeleteConfirm(): void {
    const task = this.taskToDelete();
    
    if (task) {
      this.taskService.deleteTask(task.id);
      this.notificationService.success(`Task "${task.title}" deleted successfully!`);
    }
    
    this.closeDeleteDialog();
  }

  /**
   * Handle task drop event from drag-and-drop
   * This is the core of the Kanban functionality
   * 
   * event - The CDK drag-drop event
   * newStatus - The status of the column where task was dropped
   */
  onTaskDropped(event: CdkDragDrop<Task[]>, newStatus: TaskStatus): void {
    if (!this.ensureAuthenticatedForAction('move tasks')) {
      return;
    }

    const task = event.item.data as Task;
    
    if (event.previousContainer === event.container) {
      // Task was reordered within the same column
      // We update the array order for visual consistency
      moveItemInArray(
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
      
      // Reorder in service to persist the order
      this.taskService.reorderTasks(
        newStatus,
        event.previousIndex,
        event.currentIndex
      );
    } else {
      // Task was moved to a different column
      this.taskService.moveTask(task.id, newStatus);
      
      // Show notification for task move - get column title dynamically
      const targetColumn = this.columns().find(col => col.status === newStatus);
      const columnTitle = targetColumn?.title || newStatus;
      this.notificationService.info(`Task moved to "${columnTitle}"`);
      
      // Transfer the task in the UI arrays
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
    }
  }

  /**
   * Open the column form modal for adding a new column
   */
  openColumnForm(): void {
    if (!this.ensureAuthenticatedForAction('create columns')) {
      return;
    }

    this.isColumnFormOpen.set(true);
  }

  /**
   * Close the column form modal
   */
  closeColumnForm(): void {
    this.isColumnFormOpen.set(false);
  }

  /**
   * Handle column save from the form
   * Creates a new column with the provided title and color
   */
  onColumnSave(columnData: { title: string; color: string }): void {
    if (!this.ensureAuthenticatedForAction('create columns')) {
      return;
    }

    const newColumn = this.columnService.addColumn(columnData.title, columnData.color);

    if (!newColumn) {
      this.notificationService.warning('Column already exists. Please create a unique name.');
      return;
    }

    this.notificationService.success(`Column "${newColumn.title}" added successfully!`);
    this.closeColumnForm();
  }

  /**
   * Show confirmation dialog for deleting a column
   * 
   * @param columnId - ID of the column to delete
   */
  confirmDeleteColumn(columnId: string): void {
    if (!this.ensureAuthenticatedForAction('delete columns')) {
      return;
    }

    const column = this.columns().find(c => c.id === columnId);
    if (column) {
      this.columnToDelete.set({ id: column.id, title: column.title });
      this.isDeleteColumnDialogOpen.set(true);
    }
  }

  /**
   * Close the delete column confirmation dialog
   */
  closeDeleteColumnDialog(): void {
    this.isDeleteColumnDialogOpen.set(false);
    this.columnToDelete.set(null);
  }

  /**
   * Handle delete column confirmation
   * Actually deletes the column after user confirms
   */
  onDeleteColumnConfirm(): void {
    if (!this.ensureAuthenticatedForAction('delete columns')) {
      return;
    }

    const column = this.columnToDelete();
    
    if (column) {
      const deleted = this.columnService.removeColumn(column.id);
      if (deleted) {
        this.notificationService.success(`Column "${column.title}" deleted successfully!`);
      } else {
        this.notificationService.error(`Failed to delete column "${column.title}"`);
      }
    }
    
    this.closeDeleteColumnDialog();
  }

  private revealTaskCard(taskId: string): void {
    setTimeout(() => {
      const boardScroller = document.querySelector('main.overflow-x-auto') as HTMLElement | null;
      boardScroller?.scrollTo({ left: 0, behavior: 'smooth' });

      const taskCardElement = document.querySelector(`[data-task-id="${taskId}"]`) as HTMLElement | null;

      if (!taskCardElement) {
        return;
      }

      setTimeout(() => {
        taskCardElement.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
          inline: 'nearest'
        });

        taskCardElement.classList.add('task-highlight');
        setTimeout(() => {
          taskCardElement.classList.remove('task-highlight');
        }, 1200);
      }, 220);
    }, 60);
  }

  /**
   * Enforce login only when users attempt task-management actions.
   */
  private ensureAuthenticatedForAction(actionName: string): boolean {
    if (this.authService.isAuthenticated()) {
      return true;
    }

    this.notificationService.warning(
      `Please log in or sign up to ${actionName}.`
    );
    this.router.navigate(['/auth/login'], { queryParams: { redirectTo: '/' } });
    return false;
  }
}
