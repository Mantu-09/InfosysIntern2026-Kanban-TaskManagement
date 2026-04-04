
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
    <div class="flex flex-col h-full min-h-[420px] sm:min-h-[500px] w-[85vw] max-w-[22rem] sm:w-[19rem] shrink-0 snap-start premium-column">
      
      <!-- Column Header -->
      <div class="premium-column-head py-3 px-3 sm:px-4 rounded-t-2xl font-semibold text-xs sm:text-sm tracking-wide flex items-center justify-between gap-2">
        <div class="flex items-center gap-2 min-w-0">
          <span class="h-2 w-2 rounded-full bg-sky-400"></span>
          <span class="truncate">{{ title() }}</span>
        </div>
        <span class="text-[0.7rem] px-2 py-1 rounded-full premium-count-chip">{{ tasks().length }}</span>
        
        <!-- Delete Column Button - Only shown for deletable columns -->
        @if (isDeletable()) {
          <button 
            (click)="onDeleteColumn()"
            class="min-h-10 min-w-10 p-2 hover:bg-red-500/20 rounded-xl transition-all duration-200 hover:-translate-y-0.5 text-slate-100"
            title="Delete column">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        }
      </div>

      <!-- Column Body - contains the task cards -->
      <div 
        class="flex-1 p-2.5 sm:p-3 rounded-b-2xl overflow-y-auto overflow-x-hidden premium-column-body"
        [style.background-color]="color()"
        cdkDropList
        [cdkDropListData]="tasks()"
        [id]="columnId()"
        [cdkDropListConnectedTo]="connectedColumns()"
        (cdkDropListDropped)="onDrop($event)">
        
        <!-- Task Cards -->
        @for (task of tasks(); track task.id; let taskIndex = $index) {
          <div cdkDrag [cdkDragData]="task" class="stagger-task" [style.animationDelay.ms]="taskIndex * 52">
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
             class="mt-2 min-h-11 bg-gradient-to-r from-[#2f8fff] to-[#2b68ff] text-white py-3 px-3 sm:px-4 rounded-xl font-semibold text-xs sm:text-sm
                 flex items-center justify-center gap-2 transition-all duration-200 hover:brightness-105 hover:-translate-y-0.5 shadow-[0_10px_18px_rgba(43,104,255,0.28)]">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          New Task
        </button>
      }
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }

    .premium-column {
      filter: drop-shadow(0 16px 26px rgba(33, 61, 120, 0.12));
    }

    .premium-column-head {
      color: #f4f8ff;
      background: linear-gradient(135deg, #17254e 0%, #23386c 100%);
      border: 1px solid rgba(255, 255, 255, 0.18);
      border-bottom: 0;
    }

    .premium-count-chip {
      background: rgba(255, 255, 255, 0.2);
      color: #eef7ff;
      font-weight: 700;
      letter-spacing: 0.03em;
    }

    .premium-column-body {
      border: 1px solid rgba(194, 210, 240, 0.9);
      background-image: linear-gradient(180deg, rgba(255, 255, 255, 0.22), rgba(255, 255, 255, 0.06));
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45);
    }

    :host-context(.dark-theme) .premium-column-head {
      background: linear-gradient(135deg, #1a2c56 0%, #233973 100%);
      border-color: rgba(92, 117, 178, 0.38);
    }

    :host-context(.dark-theme) .premium-column-body {
      border-color: rgba(56, 76, 116, 0.9);
      background-image: linear-gradient(180deg, rgba(20, 30, 56, 0.42), rgba(15, 24, 46, 0.22));
      box-shadow: inset 0 1px 0 rgba(140, 163, 214, 0.1);
    }

    .stagger-task {
      opacity: 0;
      transform: translateY(8px);
      animation: taskReveal 420ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    @keyframes taskReveal {
      from {
        opacity: 0;
        transform: translateY(8px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    /* Drag and drop styles */
    .cdk-drag-preview {
      box-sizing: border-box;
      border-radius: 14px;
      box-shadow: 0 12px 24px rgba(23, 44, 92, 0.24);
    }

    .cdk-drag-animating {
      transition: transform 250ms cubic-bezier(0, 0, 0.2, 1);
    }

    .cdk-drop-list-dragging .cdk-drag {
      transition: transform 250ms cubic-bezier(0, 0, 0.2, 1);
    }

    @media (prefers-reduced-motion: reduce) {
      .stagger-task {
        animation: none;
        opacity: 1;
        transform: none;
      }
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
