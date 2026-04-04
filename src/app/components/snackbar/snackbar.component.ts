/**
 * Snackbar Component
 * 
 * This component displays notification messages (toasts/snackbars).
 * It shows temporary messages at the bottom of the screen.
 * 
 * Features:
 * - Different styles for success, error, warning, info
 * - Auto-dismiss after specified duration
 * - Manual close button
 * - Stacked notifications support
 * 
 * Usage:
 * Add <app-snackbar></app-snackbar> to your app template (only once)
 * Then use NotificationService to show messages
 */

import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService, Notification, NotificationType } from '../../services/notification.service';

@Component({
  selector: 'app-snackbar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed bottom-4 inset-x-3 sm:inset-x-auto sm:right-4 z-50 flex flex-col gap-2 max-w-sm sm:max-w-sm mx-auto sm:mx-0">
      
      @for (notification of notifications(); track notification.id) {
        <div 
          class="flex items-center gap-3 px-4 py-3 rounded-2xl shadow-[0_14px_28px_rgba(24,52,110,0.2)] text-slate-900 border border-white/75 bg-white/90 backdrop-blur-xl
             animate-slide-in w-full sm:min-w-[300px]"
          [class]="getTypeClasses(notification.type)">
          
          <!-- Icon based on type -->
          <span class="flex-shrink-0">
            @switch (notification.type) {
              @case ('success') {
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                        d="M5 13l4 4L19 7"/>
                </svg>
              }
              @case ('error') {
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                        d="M6 18L18 6M6 6l12 12"/>
                </svg>
              }
              @case ('warning') {
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
                </svg>
              }
              @case ('info') {
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                        d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              }
            }
          </span>
          
          <!-- Message -->
          <p class="flex-1 text-sm font-medium text-slate-800">
            {{ notification.message }}
          </p>
          
          <!-- Close Button -->
          <button 
            (click)="close(notification.id)"
            class="flex-shrink-0 min-h-9 min-w-9 p-2 rounded-xl hover:bg-slate-100 transition-colors text-slate-500"
            aria-label="Close notification">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>
      }
    </div>
  `,
  styles: [`
    /* Slide-in animation for notifications */
    @keyframes slideIn {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }

    .animate-slide-in {
      animation: slideIn 0.3s ease-out;
    }

    :host-context(.dark-theme) .bg-white\\/90 {
      background-color: rgba(14, 22, 40, 0.9) !important;
      border-color: rgba(73, 97, 147, 0.7) !important;
      color: #d7e3fb !important;
    }

    :host-context(.dark-theme) .text-slate-800,
    :host-context(.dark-theme) .text-slate-500 {
      color: #d7e3fb !important;
    }

    :host-context(.dark-theme) .hover\:bg-slate-100:hover {
      background-color: rgba(45, 63, 99, 0.8) !important;
    }
  `]
})
export class SnackbarComponent {
  /**
   * Inject the NotificationService to access notifications
   */
  private notificationService = inject(NotificationService);

  /**
   * Get notifications from service
   */
  notifications = this.notificationService.notifications;

  /**
   * Close a notification manually
   */
  close(id: string): void {
    this.notificationService.remove(id);
  }

  /**
   * Get CSS classes based on notification type
   * Returns appropriate background color for each type
   */
  getTypeClasses(type: NotificationType): string {
    const classes: Record<NotificationType, string> = {
      success: 'ring-2 ring-emerald-300/65',
      error: 'ring-2 ring-rose-300/70',
      warning: 'ring-2 ring-amber-300/70',
      info: 'ring-2 ring-sky-300/70'
    };
    return classes[type];
  }
}
