/**
 * Task Service Unit Tests
 * 
 * These tests verify the TaskService functionality:
 * - Creating tasks
 * - Reading tasks
 * - Updating tasks
 * - Deleting tasks
 * - LocalStorage persistence
 * - Filtering by status
 * 
 * To run tests: npm test
 */

import { TestBed } from '@angular/core/testing';
import { TaskService } from './task.service';
import { Task, TaskStatus } from '../models';

describe('TaskService', () => {
  let service: TaskService;

  // Run before each test
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    
    // Configure testing module
    TestBed.configureTestingModule({
      providers: [TaskService]
    });
    
    // Get service instance
    service = TestBed.inject(TaskService);
  });

  // Clean up after each test
  afterEach(() => {
    localStorage.clear();
  });

  /**
   * Test: Service should be created
   */
  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  /**
   * Test: Should create a new task
   */
  it('should create a new task', () => {
    const taskData = {
      title: 'Test Task',
      projectName: 'Test Project',
      description: 'Test Description',
      priority: 'high' as const,
      status: 'new' as TaskStatus
    };

    const createdTask = service.createTask(taskData);

    expect(createdTask).toBeTruthy();
    expect(createdTask.id).toBeTruthy();
    expect(createdTask.title).toBe('Test Task');
    expect(createdTask.projectName).toBe('Test Project');
    expect(createdTask.priority).toBe('high');
    expect(createdTask.status).toBe('new');
    expect(createdTask.createdAt).toBeTruthy();
  });

  /**
   * Test: Should get all tasks
   */
  it('should get all tasks', () => {
    // Create test tasks
    service.createTask({ title: 'Task 1', projectName: 'Project' });
    service.createTask({ title: 'Task 2', projectName: 'Project' });

    const allTasks = service.getAllTasks();

    // Should have at least 2 tasks (plus any sample tasks)
    expect(allTasks.length).toBeGreaterThanOrEqual(2);
  });

  /**
   * Test: Should get task by ID
   */
  it('should get task by ID', () => {
    const createdTask = service.createTask({ 
      title: 'Find Me', 
      projectName: 'Project' 
    });

    const foundTask = service.getTaskById(createdTask.id);

    expect(foundTask).toBeTruthy();
    expect(foundTask?.title).toBe('Find Me');
  });

  /**
   * Test: Should return undefined for non-existent task ID
   */
  it('should return undefined for non-existent task ID', () => {
    const foundTask = service.getTaskById('non-existent-id');
    expect(foundTask).toBeUndefined();
  });

  /**
   * Test: Should filter tasks by status
   */
  it('should filter tasks by status', () => {
    // Clear existing tasks
    service.clearAllTasks();
    
    // Create tasks with different statuses
    service.createTask({ title: 'New Task 1', status: 'new', projectName: 'P' });
    service.createTask({ title: 'New Task 2', status: 'new', projectName: 'P' });
    service.createTask({ title: 'Progress Task', status: 'in-progress', projectName: 'P' });

    const newTasks = service.getTasksByStatus('new');
    const progressTasks = service.getTasksByStatus('in-progress');

    expect(newTasks.length).toBe(2);
    expect(progressTasks.length).toBe(1);
  });

  /**
   * Test: Should update a task
   */
  it('should update a task', () => {
    const createdTask = service.createTask({ 
      title: 'Original Title', 
      projectName: 'Project' 
    });

    const updatedTask = service.updateTask(createdTask.id, { 
      title: 'Updated Title' 
    });

    expect(updatedTask).toBeTruthy();
    expect(updatedTask?.title).toBe('Updated Title');
    expect(updatedTask?.updatedAt).not.toBe(createdTask.updatedAt);
  });

  /**
   * Test: Should delete a task
   */
  it('should delete a task', () => {
    const createdTask = service.createTask({ 
      title: 'Delete Me', 
      projectName: 'Project' 
    });
    
    const initialCount = service.getAllTasks().length;
    const deleted = service.deleteTask(createdTask.id);
    const finalCount = service.getAllTasks().length;

    expect(deleted).toBe(true);
    expect(finalCount).toBe(initialCount - 1);
    expect(service.getTaskById(createdTask.id)).toBeUndefined();
  });

  /**
   * Test: Should move task to different status
   */
  it('should move task to different status', () => {
    const createdTask = service.createTask({ 
      title: 'Move Me', 
      status: 'new',
      projectName: 'Project' 
    });

    const movedTask = service.moveTask(createdTask.id, 'in-progress');

    expect(movedTask).toBeTruthy();
    expect(movedTask?.status).toBe('in-progress');
  });

  /**
   * Test: Should persist tasks to LocalStorage
   */
  it('should persist tasks to LocalStorage', () => {
    service.createTask({ 
      title: 'Persistent Task', 
      projectName: 'Project' 
    });

    // Check localStorage
    const storedData = localStorage.getItem('kanban_tasks');
    expect(storedData).toBeTruthy();
    
    const parsedTasks = JSON.parse(storedData!);
    expect(parsedTasks.some((t: Task) => t.title === 'Persistent Task')).toBe(true);
  });

  /**
   * Test: Should load tasks from LocalStorage on init
   */
  it('should load tasks from LocalStorage on init', () => {
    // Create a task
    const createdTask = service.createTask({ 
      title: 'Reload Test', 
      projectName: 'Project' 
    });

    // Create new service instance (simulating page refresh)
    const newService = new TaskService();
    
    // Find the task
    const foundTask = newService.getTaskById(createdTask.id);
    expect(foundTask).toBeTruthy();
    expect(foundTask?.title).toBe('Reload Test');
  });

  /**
   * Test: Should clear all tasks
   */
  it('should clear all tasks', () => {
    service.createTask({ title: 'Task 1', projectName: 'P' });
    service.createTask({ title: 'Task 2', projectName: 'P' });

    service.clearAllTasks();

    expect(service.getAllTasks().length).toBe(0);
    expect(localStorage.getItem('kanban_tasks')).toBeNull();
  });
});
