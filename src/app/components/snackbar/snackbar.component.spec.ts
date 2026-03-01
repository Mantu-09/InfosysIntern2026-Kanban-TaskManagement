/**
 * Snackbar Component Unit Tests
 * 
 * These tests verify the SnackbarComponent functionality:
 * - Displaying notifications
 * - Correct styling based on type
 * - Close functionality
 * 
 * To run tests: npm test
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SnackbarComponent } from './snackbar.component';
import { NotificationService } from '../../services/notification.service';

describe('SnackbarComponent', () => {
  let component: SnackbarComponent;
  let fixture: ComponentFixture<SnackbarComponent>;
  let notificationService: NotificationService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SnackbarComponent],
      providers: [NotificationService]
    }).compileComponents();

    fixture = TestBed.createComponent(SnackbarComponent);
    component = fixture.componentInstance;
    notificationService = TestBed.inject(NotificationService);
    fixture.detectChanges();
  });

  afterEach(() => {
    notificationService.clearAll();
  });

  /**
   * Test: Component should be created
   */
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  /**
   * Test: Should display notifications
   */
  it('should display notifications', () => {
    notificationService.success('Test notification');
    fixture.detectChanges();
    
    const element = fixture.nativeElement;
    expect(element.textContent).toContain('Test notification');
  });

  /**
   * Test: Should return correct classes for success type
   */
  it('should return correct classes for success type', () => {
    const classes = component.getTypeClasses('success');
    expect(classes).toContain('bg-green-600');
  });

  /**
   * Test: Should return correct classes for error type
   */
  it('should return correct classes for error type', () => {
    const classes = component.getTypeClasses('error');
    expect(classes).toContain('bg-red-600');
  });

  /**
   * Test: Should return correct classes for warning type
   */
  it('should return correct classes for warning type', () => {
    const classes = component.getTypeClasses('warning');
    expect(classes).toContain('bg-yellow-600');
  });

  /**
   * Test: Should return correct classes for info type
   */
  it('should return correct classes for info type', () => {
    const classes = component.getTypeClasses('info');
    expect(classes).toContain('bg-blue-600');
  });

  /**
   * Test: Should close notification when close is called
   */
  it('should close notification when close is called', () => {
    notificationService.success('Close me');
    fixture.detectChanges();
    
    const notifications = notificationService.notifications();
    expect(notifications.length).toBe(1);
    
    component.close(notifications[0].id);
    fixture.detectChanges();
    
    expect(notificationService.notifications().length).toBe(0);
  });
});
