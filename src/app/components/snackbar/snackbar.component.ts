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
    <!-- Snackbar Container - positioned at bottom right -->
    <div class="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
      
      @for (notification of notifications(); track notification.id) {
        <!-- Individual Snackbar -->
        <div 
          class="flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg text-white
                 animate-slide-in min-w-[300px]"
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
          <p class="flex-1 text-sm font-medium">
            {{ notification.message }}
          </p>
          
          <!-- Close Button -->
          <button 
            (click)="close(notification.id)"
            class="flex-shrink-0 p-1 rounded-full hover:bg-white/20 transition-colors"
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
      success: 'bg-green-600',
      error: 'bg-red-600',
      warning: 'bg-yellow-600',
      info: 'bg-blue-600'
    };
    return classes[type];
  }
}
