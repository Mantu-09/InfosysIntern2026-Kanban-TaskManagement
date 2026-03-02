
import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdkDropList, CdkDrag, CdkDragDrop } from '@angular/cdk/drag-drop';
import { Task, TaskStatus } from '../../models';
import { TaskCardComponent } from '../task-card/task-card.component';

@Component({
  selector: 'app-kanban-column',
  standalone: true,
  imports: [CommonModule, CdkDropList, CdkDrag, TaskCardComponent],
  template: `
    <!-- Column Container -->
    <div class="flex flex-col h-full min-h-[500px] w-72 mx-2">
      
      <!-- Column Header -->
      <div class="bg-[#4a4a5a] text-white py-3 px-4 rounded-t-lg font-semibold text-sm tracking-wide flex items-center justify-between">
        <span class="flex-1 text-center">{{ title() }}</span>
        
        <!-- Delete Column Button - Only shown for deletable columns -->
        @if (isDeletable()) {
          <button 
            (click)="onDeleteColumn()"
            class="ml-2 p-1 hover:bg-red-500 rounded transition-colors"
            title="Delete column">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        }
      </div>

      <!-- Column Body - contains the task cards -->
      <div 
        class="flex-1 p-3 rounded-b-lg overflow-y-auto"
        [style.background-color]="color()"
        cdkDropList
        [cdkDropListData]="tasks()"
        [id]="columnId()"
        [cdkDropListConnectedTo]="connectedColumns()"
        (cdkDropListDropped)="onDrop($event)">
        
        <!-- Task Cards -->
        @for (task of tasks(); track task.id) {
          <div cdkDrag [cdkDragData]="task">
            <app-task-card
              [task]="task"
              (edit)="editTask.emit($event)"
              (delete)="deleteTask.emit($event)"
              (cardClick)="taskClicked.emit($event)">
            </app-task-card>
          </div>
        }
      </div>

      <!-- Add New Task Button - Only shown for 'new' status column -->
      @if (status() === 'new') {
        <button 
          (click)="addTaskClicked.emit()"
          class="mt-2 bg-[#4a4a5a] text-white py-3 px-4 rounded-lg font-medium text-sm
                 flex items-center justify-center gap-2 hover:bg-[#3a3a4a] transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          NEW TASK
        </button>
      }
    </div>
  `,
  styles: [`
    /* Column specific styles */
    :host {
      display: block;
    }

    /* Drag and drop styles */
    .cdk-drag-preview {
      box-sizing: border-box;
      border-radius: 8px;
      box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
    }

    .cdk-drag-animating {
      transition: transform 250ms cubic-bezier(0, 0, 0.2, 1);
    }

    .cdk-drop-list-dragging .cdk-drag {
      transition: transform 250ms cubic-bezier(0, 0, 0.2, 1);
    }
  `]
})
export class KanbanColumnComponent {
  /**
   * Input properties using Angular's new input() function
   */
  title = input.required<string>();           
  status = input.required<TaskStatus>();      
  color = input<string>('#c5cae9');           
  tasks = input<Task[]>([]);                  
  columnId = input.required<string>();        
  connectedColumns = input<string[]>([]);
  isDeletable = input<boolean>(false);    

  /**
   * Output events for task actions
   */
  editTask = output<Task>();
  deleteTask = output<Task>();
  taskClicked = output<Task>();
  addTaskClicked = output<void>();
  taskDropped = output<CdkDragDrop<Task[]>>();
  deleteColumn = output<string>();

  /**
   * Handle task drop event
   * This is called by Angular CDK when a task is dropped
   */
  onDrop(event: CdkDragDrop<Task[]>): void {
    this.taskDropped.emit(event);
  }

  /**
   * Handle delete column button click
   * Emits the column ID to parent component
   */
  onDeleteColumn(): void {
    this.deleteColumn.emit(this.columnId());
  }
}
