import { Component, input, output, signal } from '@angular/core';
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
        <div class="relative bg-white rounded-lg shadow-xl w-full max-w-md mx-4 p-6 z-10">
          
          <!-- Modal Header -->
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-xl font-semibold text-gray-800">
              Add New Column
            </h2>
            
            <!-- Close button -->
            <button 
              (click)="onCancel()"
              class="text-gray-400 hover:text-gray-600 transition-colors">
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
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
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
                  class="w-12 h-10 border border-gray-300 rounded cursor-pointer">
                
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
                    class="w-6 h-6 rounded-full border-2 transition-transform hover:scale-110"
                    [style.backgroundColor]="preset"
                    [class.border-indigo-500]="formData.color === preset"
                    [class.border-transparent]="formData.color !== preset">
                  </button>
                }
              </div>
            </div>

            <!-- Form Actions -->
            <div class="flex justify-end gap-3">
              <button
                type="button"
                (click)="onCancel()"
                class="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors">
                Cancel
              </button>
              <button
                type="submit"
                [disabled]="columnForm.invalid"
                class="px-4 py-2 text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed">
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
