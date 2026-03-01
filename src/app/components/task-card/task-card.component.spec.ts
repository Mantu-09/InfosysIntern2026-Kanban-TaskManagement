/**
 * Task Card Component Unit Tests
 * 
 * These tests verify the TaskCardComponent functionality:
 * - Rendering task data correctly
 * - Emitting events on user actions
 * - Formatting date correctly
 * 
 * To run tests: npm test
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TaskCardComponent } from './task-card.component';
import { Task } from '../../models';

describe('TaskCardComponent', () => {
  let component: TaskCardComponent;
  let fixture: ComponentFixture<TaskCardComponent>;
  
  // Sample task for testing
  const mockTask: Task = {
    id: 'test-task-1',
    title: 'Test Task Title',
    projectName: 'Test Project',
    description: 'Test Description',
    priority: 'high',
    status: 'new',
    dueDate: '2025-03-14',
    createdAt: '2025-02-01T10:00:00.000Z',
    updatedAt: '2025-02-01T10:00:00.000Z'
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskCardComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(TaskCardComponent);
    component = fixture.componentInstance;
    
    // Set the required input
    fixture.componentRef.setInput('task', mockTask);
    fixture.detectChanges();
  });

  /**
   * Test: Component should be created
   */
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  /**
   * Test: Should display task title
   */
  it('should display task title', () => {
    const element = fixture.nativeElement;
    expect(element.textContent).toContain('Test Task Title');
  });

  /**
   * Test: Should display project name
   */
  it('should display project name', () => {
    const element = fixture.nativeElement;
    expect(element.textContent).toContain('Test Project');
  });

  /**
   * Test: Should format date correctly
   */
  it('should format date correctly', () => {
    const formattedDate = component.formatDate('2025-03-14');
    expect(formattedDate).toBe('14/03/2025');
  });

  /**
   * Test: Should emit edit event on edit button click
   */
  it('should emit edit event on edit button click', () => {
    const editSpy = spyOn(component.edit, 'emit');
    
    component.onEditClick(new Event('click'));
    
    expect(editSpy).toHaveBeenCalledWith(mockTask);
  });

  /**
   * Test: Should emit delete event on delete button click
   */
  it('should emit delete event on delete button click', () => {
    const deleteSpy = spyOn(component.delete, 'emit');
    
    component.onDeleteClick(new Event('click'));
    
    expect(deleteSpy).toHaveBeenCalledWith(mockTask);
  });

  /**
   * Test: Should emit cardClick event on card click
   */
  it('should emit cardClick event on card click', () => {
    const cardClickSpy = spyOn(component.cardClick, 'emit');
    
    component.onCardClick();
    
    expect(cardClickSpy).toHaveBeenCalledWith(mockTask);
  });
});
