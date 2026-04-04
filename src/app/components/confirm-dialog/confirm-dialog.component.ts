
import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (isOpen()) {
      <div 
        class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
        (click)="onBackdropClick($event)">
        
        <div 
          class="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden"
          (click)="$event.stopPropagation()">
          
          <!-- Header with warning icon -->
          <div class="bg-red-50 px-4 sm:px-6 py-4 flex items-center gap-3">
            <div class="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h2 class="text-lg font-semibold text-gray-900">{{ title() }}</h2>
          </div>

          <!-- Message -->
          <div class="px-4 sm:px-6 py-4">
            <p class="text-gray-600">{{ message() }}</p>
          </div>

          <!-- Actions -->
          <div class="px-4 sm:px-6 py-4 bg-gray-50 flex flex-col-reverse sm:flex-row justify-end gap-3">
            <button 
              type="button"
              (click)="onCancel()"
              class="min-h-11 w-full sm:w-auto px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg 
                     hover:bg-gray-100 transition-colors font-medium">
              Cancel
            </button>
            <button 
              type="button"
              (click)="onConfirm()"
              class="min-h-11 w-full sm:w-auto px-4 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 
                     transition-colors font-medium">
              {{ confirmText() }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    :host-context(.dark-theme) .bg-white {
      background-color: #121d35 !important;
      color: #e8eefb;
      border: 1px solid rgba(66, 88, 133, 0.8);
    }

    :host-context(.dark-theme) .bg-red-50 {
      background-color: rgba(136, 19, 55, 0.22) !important;
    }

    :host-context(.dark-theme) .bg-red-100 {
      background-color: rgba(136, 19, 55, 0.3) !important;
    }

    :host-context(.dark-theme) .text-gray-900 {
      color: #e8eefb !important;
    }

    :host-context(.dark-theme) .text-gray-600,
    :host-context(.dark-theme) .text-gray-700 {
      color: #b6c5e3 !important;
    }

    :host-context(.dark-theme) .bg-gray-50 {
      background-color: rgba(28, 40, 68, 0.85) !important;
    }

    :host-context(.dark-theme) .border-gray-300 {
      border-color: rgba(75, 99, 148, 0.78) !important;
    }
  `]
})
export class ConfirmDialogComponent {
  /**
   * Input properties
   */
  isOpen = input<boolean>(false);
  title = input<string>('Confirm Action');
  message = input<string>('Are you sure you want to proceed?');
  confirmText = input<string>('Confirm');

  /**
   * Output events
   */
  confirm = output<void>();
  cancel = output<void>();

  onConfirm(): void {
    this.confirm.emit();
  }

  onCancel(): void {
    this.cancel.emit();
  }

  onBackdropClick(event: Event): void {
    if (event.target === event.currentTarget) {
      this.onCancel();
    }
  }
}
