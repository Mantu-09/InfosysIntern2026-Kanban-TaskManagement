
import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Task } from '../../models';

@Component({
  selector: 'app-task-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div 
      class="premium-task-card rounded-2xl p-4 mb-3 cursor-pointer transition-all duration-300 group"
      [attr.data-task-id]="task().id"
      [class.border-l-red-500]="task().priority === 'high'"
      [class.border-l-yellow-500]="task().priority === 'medium'"
      [class.border-l-green-500]="task().priority === 'low'"
      (click)="onCardClick()">
      
      <div class="flex items-start justify-between gap-2 mb-2">
        <p class="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-slate-500">{{ task().projectName }}</p>
        <span class="priority-dot"
              [class.priority-high]="task().priority === 'high'"
              [class.priority-medium]="task().priority === 'medium'"
              [class.priority-low]="task().priority === 'low'">
        </span>
      </div>

      <h3 class="font-semibold text-slate-900 text-[0.95rem] mb-2 line-clamp-2 leading-snug">
        {{ task().title }}
      </h3>

      <div class="flex items-center justify-between gap-2">
        <p class="inline-flex items-center gap-1 text-[0.74rem] font-semibold text-rose-600 bg-rose-50 px-2 py-1 rounded-full">
          <span class="h-1.5 w-1.5 rounded-full bg-rose-500"></span>
          {{ formatDate(task().dueDate) }}
        </p>

        <div class="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button 
          (click)="onEditClick($event)"
          class="min-h-10 min-w-10 p-2 rounded-xl bg-sky-100 text-sky-700 hover:bg-sky-200 transition-all duration-200 hover:-translate-y-0.5"
          title="Edit task">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
        
        <button 
          (click)="onDeleteClick($event)"
          class="min-h-10 min-w-10 p-2 rounded-xl bg-rose-100 text-rose-700 hover:bg-rose-200 transition-all duration-200 hover:-translate-y-0.5"
          title="Delete task">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }

    .premium-task-card {
      border-left: 4px solid #9eb8f7;
      border: 1px solid rgba(211, 224, 248, 0.95);
      background: linear-gradient(180deg, #ffffff 0%, #f9fbff 100%);
      box-shadow: 0 10px 20px rgba(24, 56, 125, 0.08);
      transition-timing-function: cubic-bezier(0.16, 1, 0.3, 1);
    }

    .premium-task-card:hover {
      transform: translateY(-3px) scale(1.01);
      box-shadow: 0 16px 28px rgba(24, 56, 125, 0.15);
    }

    .premium-task-card.task-highlight {
      animation: taskPulse 1.15s ease;
    }

    @keyframes taskPulse {
      0% {
        box-shadow: 0 0 0 0 rgba(47, 143, 255, 0.55), 0 10px 20px rgba(24, 56, 125, 0.08);
      }
      65% {
        box-shadow: 0 0 0 12px rgba(47, 143, 255, 0), 0 16px 28px rgba(24, 56, 125, 0.15);
      }
      100% {
        box-shadow: 0 10px 20px rgba(24, 56, 125, 0.08);
      }
    }

    .premium-task-card:active {
      transform: translateY(-1px) scale(0.998);
    }

    :host-context(.dark-theme) .premium-task-card {
      border-color: rgba(76, 98, 144, 0.8);
      background: linear-gradient(180deg, #16233f 0%, #121d35 100%);
      box-shadow: 0 10px 20px rgba(3, 9, 24, 0.45);
    }

    :host-context(.dark-theme) .text-slate-500 {
      color: #9eb0d5 !important;
    }

    :host-context(.dark-theme) .text-slate-900 {
      color: #e9effb !important;
    }

    :host-context(.dark-theme) .bg-rose-50 {
      background-color: rgba(190, 36, 76, 0.2) !important;
      color: #ff8da8 !important;
    }

    .priority-dot {
      width: 0.62rem;
      height: 0.62rem;
      border-radius: 999px;
      box-shadow: 0 0 0 4px rgba(148, 163, 184, 0.18);
      background: #94a3b8;
      flex-shrink: 0;
      margin-top: 0.2rem;
    }

    .priority-high {
      background: #ef4444;
      box-shadow: 0 0 0 4px rgba(239, 68, 68, 0.18);
    }

    .priority-medium {
      background: #f59e0b;
      box-shadow: 0 0 0 4px rgba(245, 158, 11, 0.18);
    }

    .priority-low {
      background: #22c55e;
      box-shadow: 0 0 0 4px rgba(34, 197, 94, 0.18);
    }
    
    /* Limit title to 2 lines */
    .line-clamp-2 {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    @media (hover: none), (pointer: coarse) {
      .group-hover\\:opacity-100 {
        opacity: 1 !important;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .premium-task-card,
      .premium-task-card:hover,
      .premium-task-card:active {
        transition: none;
        transform: none;
      }
    }
  `]
})
export class TaskCardComponent {
  /**
   * Input: The task data to display
   * Using Angular's new input() function (Angular 17+)
   */
  task = input.required<Task>();

  /**
   * Output events for task actions
   * Using Angular's new output() function
   */
  edit = output<Task>();
  delete = output<Task>();
  cardClick = output<Task>();

  /**
   * Format date for display
   * Converts ISO date string to DD/MM/YYYY format
   */
  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }

  /**
   * Handle card click - for viewing/editing task
   */
  onCardClick(): void {
    this.cardClick.emit(this.task());
  }

  /**
   * Handle edit button click
   * Stops propagation to prevent card click from firing
   */
  onEditClick(event: Event): void {
    event.stopPropagation();
    this.edit.emit(this.task());
  }

  /**
   * Handle delete button click
   * Stops propagation to prevent card click from firing
   */
  onDeleteClick(event: Event): void {
    event.stopPropagation();
    this.delete.emit(this.task());
  }
}
