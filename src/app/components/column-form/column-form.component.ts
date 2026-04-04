import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

/**
 * ColumnFormComponent
 * 
 * A modal form for creating new Kanban columns.
 * Allows users to specify column title and color.
 */
@Component({
  selector: 'app-column-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <!-- Modal Overlay - only visible when isOpen is true -->
    @if (isOpen()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center">
        
        <!-- Dark backdrop -->
        <div 
          class="absolute inset-0 bg-black bg-opacity-50"
          (click)="onCancel()">
        </div>

        <!-- Modal Content -->
        <div class="relative bg-white rounded-lg shadow-xl w-full max-w-md mx-4 p-4 sm:p-6 z-10 max-h-[92vh] overflow-y-auto">
          
          <!-- Modal Header -->
          <div class="flex items-center justify-between mb-5 sm:mb-6">
            <h2 class="text-xl font-semibold text-gray-800">
              Add New Column
            </h2>
            
            <!-- Close button -->
            <button 
              (click)="onCancel()"
              class="min-h-10 min-w-10 inline-flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors rounded-md">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <!-- Form -->
          <form (ngSubmit)="onSubmit()" #columnForm="ngForm">
            
            <!-- Column Title Input -->
            <div class="mb-4">
              <label for="columnTitle" class="block text-sm font-medium text-gray-700 mb-1">
                Column Title <span class="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="columnTitle"
                name="columnTitle"
                [(ngModel)]="formData.title"
                required
                minlength="2"
                maxlength="30"
                placeholder="e.g., Review, Testing, Blocked"
                class="min-h-11 w-full px-3 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                #titleInput="ngModel">
              
              @if (titleInput.invalid && titleInput.touched) {
                <p class="mt-1 text-sm text-red-500">
                  @if (titleInput.errors?.['required']) {
                    Column title is required
                  } @else if (titleInput.errors?.['minlength']) {
                    Title must be at least 2 characters
                  }
                </p>
              }
            </div>

            <!-- Column Color Picker -->
            <div class="mb-6">
              <label for="columnColor" class="block text-sm font-medium text-gray-700 mb-1">
                Column Color
              </label>
              <div class="flex items-center gap-3">
                <input
                  type="color"
                  id="columnColor"
                  name="columnColor"
                  [(ngModel)]="formData.color"
                  class="w-12 h-11 border border-gray-300 rounded cursor-pointer">
                
                <!-- Color Preview -->
                <div 
                  class="flex-1 h-10 rounded border border-gray-200 flex items-center justify-center text-sm font-medium"
                  [style.backgroundColor]="formData.color">
                  {{ formData.title || 'PREVIEW' }}
                </div>
              </div>
              
              <!-- Preset Colors -->
              <div class="mt-3 flex gap-2">
                <span class="text-xs text-gray-500">Quick colors:</span>
                @for (preset of presetColors; track preset) {
                  <button
                    type="button"
                    (click)="formData.color = preset"
                    class="w-7 h-7 rounded-full border-2 transition-transform hover:scale-110"
                    [style.backgroundColor]="preset"
                    [class.border-indigo-500]="formData.color === preset"
                    [class.border-transparent]="formData.color !== preset">
                  </button>
                }
              </div>
            </div>

            <!-- Form Actions -->
            <div class="flex flex-col-reverse sm:flex-row justify-end gap-3">
              <button
                type="button"
                (click)="onCancel()"
                class="min-h-11 w-full sm:w-auto px-4 py-2.5 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors">
                Cancel
              </button>
              <button
                type="submit"
                [disabled]="columnForm.invalid"
                class="min-h-11 w-full sm:w-auto px-4 py-2.5 text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed">
                Add Column
              </button>
            </div>

          </form>
        </div>
      </div>
    }
  `,
  styles: [`
    :host {
      display: contents;
    }

    :host-context(.dark-theme) .bg-white {
      background-color: #121d35 !important;
      color: #e8eefb;
      border: 1px solid rgba(66, 88, 133, 0.8);
    }

    :host-context(.dark-theme) .text-gray-800,
    :host-context(.dark-theme) .text-gray-700,
    :host-context(.dark-theme) .text-gray-500 {
      color: #b6c5e3 !important;
    }

    :host-context(.dark-theme) input[type="text"] {
      background-color: rgba(12, 20, 38, 0.86) !important;
      border-color: rgba(75, 99, 148, 0.78) !important;
      color: #e8eefb !important;
    }

    :host-context(.dark-theme) .bg-gray-100 {
      background-color: rgba(34, 48, 79, 0.85) !important;
      color: #d1dcf4 !important;
    }
  `]
})
export class ColumnFormComponent {
  /**
   * Input to control modal visibility
   */
  isOpen = input<boolean>(false);

  /**
   * Output events
   */
  save = output<{ title: string; color: string }>();
  cancel = output<void>();

  /**
   * Form data object
   */
  formData = {
    title: '',
    color: '#c5cae9' // Default color matching existing columns
  };

  /**
   * Preset color options for quick selection
   */
  presetColors = [
    '#c5cae9', // Light purple (default)
    '#bbdefb', // Light blue
    '#c8e6c9', // Light green
    '#fff9c4', // Light yellow
    '#ffccbc', // Light orange
    '#f8bbd0', // Light pink
    '#d1c4e9', // Light violet
    '#b2dfdb'  // Light teal
  ];

  /**
   * Handle form submission
   */
  onSubmit(): void {
    if (this.formData.title.trim()) {
      this.save.emit({
        title: this.formData.title.trim(),
        color: this.formData.color
      });
      this.resetForm();
    }
  }

  /**
   * Handle cancel action
   */
  onCancel(): void {
    this.cancel.emit();
    this.resetForm();
  }

  /**
   * Reset form to defaults
   */
  private resetForm(): void {
    this.formData = {
      title: '',
      color: '#c5cae9'
    };
  }
}
