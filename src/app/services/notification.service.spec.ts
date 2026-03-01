/**
 * Notification Service Unit Tests
 * 
 * These tests verify the NotificationService functionality:
 * - Showing notifications
 * - Different notification types
 * - Auto-removal of notifications
 * - Manual removal of notifications
 * 
 * To run tests: npm test
 */

import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { NotificationService, NotificationType } from './notification.service';

describe('NotificationService', () => {
  let service: NotificationService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [NotificationService]
    });
    service = TestBed.inject(NotificationService);
  });

  afterEach(() => {
    service.clearAll();
  });

  /**
   * Test: Service should be created
   */
  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  /**
   * Test: Should show success notification
   */
  it('should show success notification', () => {
    service.success('Test success message');
    
    const notifications = service.notifications();
    expect(notifications.length).toBe(1);
    expect(notifications[0].type).toBe('success');
    expect(notifications[0].message).toBe('Test success message');
  });

  /**
   * Test: Should show error notification
   */
  it('should show error notification', () => {
    service.error('Test error message');
    
    const notifications = service.notifications();
    expect(notifications.length).toBe(1);
    expect(notifications[0].type).toBe('error');
    expect(notifications[0].message).toBe('Test error message');
  });

  /**
   * Test: Should show warning notification
   */
  it('should show warning notification', () => {
    service.warning('Test warning message');
    
    const notifications = service.notifications();
    expect(notifications.length).toBe(1);
    expect(notifications[0].type).toBe('warning');
  });

  /**
   * Test: Should show info notification
   */
  it('should show info notification', () => {
    service.info('Test info message');
    
    const notifications = service.notifications();
    expect(notifications.length).toBe(1);
    expect(notifications[0].type).toBe('info');
  });

  /**
   * Test: Should support multiple notifications
   */
  it('should support multiple notifications', () => {
    service.success('Message 1');
    service.error('Message 2');
    service.info('Message 3');
    
    const notifications = service.notifications();
    expect(notifications.length).toBe(3);
  });

  /**
   * Test: Should auto-remove notification after duration
   */
  it('should auto-remove notification after duration', fakeAsync(() => {
    service.success('Auto remove test', 1000); // 1 second
    
    expect(service.notifications().length).toBe(1);
    
    // Fast forward time by 1 second
    tick(1000);
    
    expect(service.notifications().length).toBe(0);
  }));

  /**
   * Test: Should manually remove notification
   */
  it('should manually remove notification', () => {
    service.success('Remove me');
    
    const notifications = service.notifications();
    expect(notifications.length).toBe(1);
    
    const notificationId = notifications[0].id;
    service.remove(notificationId);
    
    expect(service.notifications().length).toBe(0);
  });

  /**
   * Test: Should clear all notifications
   */
  it('should clear all notifications', () => {
    service.success('Message 1');
    service.error('Message 2');
    service.warning('Message 3');
    
    expect(service.notifications().length).toBe(3);
    
    service.clearAll();
    
    expect(service.notifications().length).toBe(0);
  });

  /**
   * Test: Each notification should have unique ID
   */
  it('should generate unique IDs for notifications', () => {
    service.success('Message 1');
    service.success('Message 2');
    
    const notifications = service.notifications();
    expect(notifications[0].id).not.toBe(notifications[1].id);
  });

  /**
   * Test: Should use default duration if not specified
   */
  it('should use default duration if not specified', () => {
    service.success('Default duration test');
    
    const notification = service.notifications()[0];
    expect(notification.duration).toBe(3000); // default 3 seconds
  });

  /**
   * Test: Should use custom duration if specified
   */
  it('should use custom duration if specified', () => {
    service.success('Custom duration test', 5000);
    
    const notification = service.notifications()[0];
    expect(notification.duration).toBe(5000);
  });
});
