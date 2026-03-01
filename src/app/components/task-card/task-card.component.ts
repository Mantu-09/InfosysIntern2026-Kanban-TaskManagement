
import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Task } from '../../models';

@Component({
  selector: 'app-task-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <!-- Task Card Container -->
    <div 
      class="bg-white rounded-lg shadow-sm border-l-4 p-4 mb-3 cursor-pointer
             hover:shadow-md transition-all duration-200 group"
      [class.border-l-red-500]="task().priority === 'high'"
      [class.border-l-yellow-500]="task().priority === 'medium'"
      [class.border-l-green-500]="task().priority === 'low'"
      (click)="onCardClick()">
      
      <!-- Task Title -->
      <h3 class="font-semibold text-gray-800 text-sm mb-1 line-clamp-2">
        {{ task().title }}
      </h3>
      
      <!-- Project Name -->
      <p class="text-gray-500 text-xs mb-2">
        {{ task().projectName }}
      </p>
      
      <!-- Due Date - styled in red as shown in design -->
      <p class="text-red-500 text-xs font-medium">
        {{ formatDate(task().dueDate) }}
      </p>

      <!-- Action buttons - appear on hover -->
      <div class="flex justify-end gap-2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <!-- Edit Button -->
        <button 
          (click)="onEditClick($event)"
          class="p-1.5 rounded-full bg-blue-100 text-blue-600 hover:bg-blue-200 transition-colors"
          title="Edit task">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
        
        <!-- Delete Button -->
        <button 
          (click)="onDeleteClick($event)"
          class="p-1.5 rounded-full bg-red-100 text-red-600 hover:bg-red-200 transition-colors"
          title="Delete task">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  `,
  styles: [`
    /* Task card specific styles */
    :host {
      display: block;
    }
    
    /* Limit title to 2 lines */
    .line-clamp-2 {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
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
