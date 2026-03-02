
import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';

// Import our custom components
import { HeaderComponent } from '../../components/header/header.component';
import { KanbanColumnComponent } from '../../components/kanban-column/kanban-column.component';
import { TaskFormComponent } from '../../components/task-form/task-form.component';
import { ConfirmDialogComponent } from '../../components/confirm-dialog/confirm-dialog.component';
import { SnackbarComponent } from '../../components/snackbar/snackbar.component';
import { ColumnFormComponent } from '../../components/column-form/column-form.component';

// Import models and services
import { Task, TaskStatus } from '../../models';
import { TaskService, NotificationService, ColumnService } from '../../services';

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
    <!-- Main Application Container -->
    <div class="min-h-screen bg-gray-100 flex flex-col">
      
      <!-- Header Component -->
      <app-header 
        (logoutClicked)="onLogout()"
        (addColumnClicked)="openColumnForm()">
      </app-header>

      <!-- Main Content Area -->
      <main class="flex-1 p-6 overflow-x-auto">
        
        <!-- Kanban Board Container -->
        <div class="flex justify-center gap-4 min-w-max">
          
          <!-- Loop through all columns and render KanbanColumnComponent for each -->
          @for (column of columns(); track column.id) {
            <app-kanban-column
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
    /* Board specific styles */
    :host {
      display: block;
    }

    /* Ensure the board can scroll horizontally on smaller screens */
    main {
      scrollbar-width: thin;
      scrollbar-color: #888 #f1f1f1;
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

  /**
   * Get tasks filtered by status
   * This method is called by each column to get its tasks
   * 
   * status - The status to filter tasks by
   */
  getTasksByStatus(status: TaskStatus): Task[] {
    return this.taskService.getTasksByStatus(status);
  }

  /**
   * Open the form modal for creating a new task
   */
  openCreateForm(): void {
    this.selectedTask.set(null);  // No task means "create" mode
    this.isFormOpen.set(true);
  }

  /**
   * Open the form modal for editing an existing task
   * 
   * task - The task to edit
   */
  openEditForm(task: Task): void {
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
    const existingTask = this.selectedTask();
    
    if (existingTask) {
      // Update existing task
      this.taskService.updateTask(existingTask.id, taskData);
      this.notificationService.success(`Task "${taskData.title}" updated successfully!`);
    } else {
      // Create new task
      this.taskService.createTask(taskData);
      this.notificationService.success(`Task "${taskData.title}" created successfully!`);
    }
    
    this.closeForm();
  }

  /**
   * Open delete confirmation dialog
   * 
   *  task - The task to potentially delete
   */
  confirmDeleteTask(task: Task): void {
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
   * Handle logout action from header
   * For now, just logs to console
   * You can implement actual logout logic here
   */
  onLogout(): void {
    console.log('User logged out');
  }

  /**
   * Open the column form modal for adding a new column
   */
  openColumnForm(): void {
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
    const newColumn = this.columnService.addColumn(columnData.title, columnData.color);
    this.notificationService.success(`Column "${newColumn.title}" added successfully!`);
    this.closeColumnForm();
  }

  /**
   * Show confirmation dialog for deleting a column
   * 
   * @param columnId - ID of the column to delete
   */
  confirmDeleteColumn(columnId: string): void {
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
}
