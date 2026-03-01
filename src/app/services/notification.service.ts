/**
 * Notification Service
 * 
 * This service handles showing user notifications (snackbars/toasts).
 * It displays temporary messages when:
 * - A task is created
 * - A task is updated
 * - A task is deleted
 * - Any error occurs
 * 
 * Why use a Notification Service?
 * - Provides user feedback for actions
 * - Centralized notification management
 * - Easy to customize notification behavior
 * - Can be used from any component
 */

import { Injectable, signal, computed } from '@angular/core';

/**
 * Notification types for different message styles
 */
export type NotificationType = 'success' | 'error' | 'warning' | 'info';

/**
 * Interface for a notification message
 */
export interface Notification {
  id: string;
  message: string;
  type: NotificationType;
  duration: number; // milliseconds
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  
  /**
   * Signal to hold current notifications
   * Multiple notifications can be shown at once
   */
  private notificationsSignal = signal<Notification[]>([]);
  
  /**
   * Public readonly access to notifications
   */
  readonly notifications = this.notificationsSignal.asReadonly();

  /**
   * Default duration for notifications (3 seconds)
   */
  private defaultDuration = 3000;

  /**
   * Show a success notification (green)
   * Used when an action completes successfully
   * 
   * @param message - The message to display
   * @param duration - How long to show (optional, defaults to 3s)
   */
  success(message: string, duration?: number): void {
    this.show(message, 'success', duration);
  }

  /**
   * Show an error notification (red)
   * Used when something goes wrong
   * 
   * @param message - The error message to display
   * @param duration - How long to show (optional, defaults to 3s)
   */
  error(message: string, duration?: number): void {
    this.show(message, 'error', duration);
  }

  /**
   * Show a warning notification (yellow/orange)
   * Used for cautionary messages
   * 
   * @param message - The warning message to display
   * @param duration - How long to show (optional, defaults to 3s)
   */
  warning(message: string, duration?: number): void {
    this.show(message, 'warning', duration);
  }

  /**
   * Show an info notification (blue)
   * Used for general information
   * 
   * @param message - The info message to display
   * @param duration - How long to show (optional, defaults to 3s)
   */
  info(message: string, duration?: number): void {
    this.show(message, 'info', duration);
  }

  /**
   * Core method to show a notification
   * Creates the notification, adds it to the list, and auto-removes after duration
   * 
   * @param message - The message to display
   * @param type - The type of notification (success, error, warning, info)
   * @param duration - How long to show in milliseconds
   */
  private show(message: string, type: NotificationType, duration?: number): void {
    const notification: Notification = {
      id: this.generateId(),
      message,
      type,
      duration: duration || this.defaultDuration
    };

    // Add notification to the list
    this.notificationsSignal.update(notifications => [...notifications, notification]);

    // Auto-remove after duration
    setTimeout(() => {
      this.remove(notification.id);
    }, notification.duration);
  }

  /**
   * Remove a notification by ID
   * Called automatically after duration, or manually by user clicking close
   * 
   * @param id - The notification ID to remove
   */
  remove(id: string): void {
    this.notificationsSignal.update(notifications => 
      notifications.filter(n => n.id !== id)
    );
  }

  /**
   * Clear all notifications
   * Useful for cleanup
   */
  clearAll(): void {
    this.notificationsSignal.set([]);
  }

  /**
   * Generate unique ID for notifications
   */
  private generateId(): string {
    return `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
