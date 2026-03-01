/**
 * Task Service
 * 
 * This service is the heart of our Kanban application.
 * It handles all task-related operations:
 * - Creating new tasks
 * - Reading/fetching tasks
 * - Updating existing tasks
 * - Deleting tasks
 * - Persisting data to LocalStorage
 * 
 * Why use a Service?
 * - Separates business logic from components
 * - Makes the code reusable across different components
 * - Easier to test and maintain
 * - Single source of truth for task data
 */

import { Injectable, signal, computed } from '@angular/core';
import { Task, TaskStatus, KanbanColumn, DEFAULT_COLUMNS } from '../models';

// Key used to store tasks in LocalStorage
const STORAGE_KEY = 'kanban_tasks';

@Injectable({
  providedIn: 'root' // Makes this service available throughout the app
})
export class TaskService {
  
  /**
   * Signal to hold all tasks
   * Signals are Angular's new reactive primitive (Angular 16+)
   * They automatically trigger UI updates when data changes
   */
  private tasksSignal = signal<Task[]>([]);
  
  /**
   * Public readonly access to tasks
   * Components can read but not directly modify this
   */
  readonly tasks = this.tasksSignal.asReadonly();
  
  /**
   * Computed signal for columns with their tasks
   * This automatically updates when tasks change
   */
  readonly columns = computed(() => {
    return DEFAULT_COLUMNS.map(column => ({
      ...column,
      tasks: this.getTasksByStatus(column.status)
    }));
  });

  constructor() {
    // Load saved tasks when the service initializes
    this.loadTasksFromStorage();
  }

  /**
   * Get all tasks
   * Returns the current list of all tasks
   */
  getAllTasks(): Task[] {
    return this.tasksSignal();
  }

  /**
   * Get tasks filtered by status
   * Used to populate each Kanban column
   * 
   * status - The status to filter by (new, in-progress, completed, delivered)
   */
  getTasksByStatus(status: TaskStatus): Task[] {
    return this.tasksSignal().filter(task => task.status === status);
  }

  /**
   * Get a single task by its ID
   * Useful for editing or viewing task details
   * 
   *  id - The unique identifier of the task
   */
  getTaskById(id: string): Task | undefined {
    return this.tasksSignal().find(task => task.id === id);
  }

  /**
   * Create a new task
   * Generates a unique ID and timestamps automatically
   * 
   * @param taskData - Partial task data (title, description, etc.)
   */
  createTask(taskData: Partial<Task>): Task {
    const now = new Date().toISOString();
    
    // Create the new task with all required fields
    const newTask: Task = {
      id: this.generateUniqueId(),
      title: taskData.title || 'Untitled Task',
      description: taskData.description || '',
      projectName: taskData.projectName || 'Project Name',
      priority: taskData.priority || 'medium',
      status: taskData.status || 'new',
      dueDate: taskData.dueDate || now.split('T')[0],
      createdAt: now,
      updatedAt: now
    };

    // Add to the tasks array
    this.tasksSignal.update(tasks => [...tasks, newTask]);
    
    // Save to LocalStorage
    this.saveTasksToStorage();
    
    return newTask;
  }

  /**
   * Update an existing task
   * Preserves the original creation date and updates the modified date
   * 
   * @param id - The ID of the task to update
   * @param updates - The fields to update
   */
  updateTask(id: string, updates: Partial<Task>): Task | null {
    let updatedTask: Task | null = null;
    
    this.tasksSignal.update(tasks => {
      return tasks.map(task => {
        if (task.id === id) {
          updatedTask = {
            ...task,
            ...updates,
            updatedAt: new Date().toISOString()
          };
          return updatedTask;
        }
        return task;
      });
    });

    // Save changes to LocalStorage
    this.saveTasksToStorage();
    
    return updatedTask;
  }

  /**
   * Delete a task
   * Removes the task from the array permanently
   * 
   * @param id - The ID of the task to delete
   */
  deleteTask(id: string): boolean {
    const initialLength = this.tasksSignal().length;
    
    this.tasksSignal.update(tasks => 
      tasks.filter(task => task.id !== id)
    );

    // Save changes to LocalStorage
    this.saveTasksToStorage();
    
    return this.tasksSignal().length < initialLength;
  }

  /**
   * Move a task to a different status/column
   * This is used by the drag-and-drop feature
   * 
   * @param taskId - The ID of the task to move
   * @param newStatus - The new status for the task
   */
  moveTask(taskId: string, newStatus: TaskStatus): Task | null {
    return this.updateTask(taskId, { status: newStatus });
  }

  /**
   * Reorder tasks within the same column
   * Updates the array order for proper display
   * 
   * @param status - The status/column where reordering happens
   * @param previousIndex - Original position
   * @param currentIndex - New position
   */
  reorderTasks(status: TaskStatus, previousIndex: number, currentIndex: number): void {
    const tasksInColumn = this.getTasksByStatus(status);
    const otherTasks = this.tasksSignal().filter(t => t.status !== status);
    
    // Reorder the tasks in this column
    const [movedTask] = tasksInColumn.splice(previousIndex, 1);
    tasksInColumn.splice(currentIndex, 0, movedTask);
    
    // Combine and update
    this.tasksSignal.set([...otherTasks, ...tasksInColumn]);
    this.saveTasksToStorage();
  }

  /**
   * Generate a unique ID for new tasks
   * Uses timestamp + random string for uniqueness
   */
  private generateUniqueId(): string {
    const timestamp = Date.now().toString(36);
    const randomPart = Math.random().toString(36).substring(2, 9);
    return `task_${timestamp}_${randomPart}`;
  }

  /**
   * Save tasks to LocalStorage
   * This ensures data persists even after page refresh
   * 
   * Why LocalStorage?
   * - No backend required
   * - Data persists across browser sessions
   * - Simple to implement for small-scale apps
   */
  private saveTasksToStorage(): void {
    try {
      const tasksJson = JSON.stringify(this.tasksSignal());
      localStorage.setItem(STORAGE_KEY, tasksJson);
    } catch (error) {
      console.error('Error saving tasks to LocalStorage:', error);
    }
  }

  /**
   * Load tasks from LocalStorage
   * Called when the service initializes
   */
  private loadTasksFromStorage(): void {
    try {
      const tasksJson = localStorage.getItem(STORAGE_KEY);
      
      if (tasksJson) {
        const loadedTasks = JSON.parse(tasksJson) as Task[];
        this.tasksSignal.set(loadedTasks);
      } else {
        // If no saved tasks, load some sample tasks for demonstration
        this.loadSampleTasks();
      }
    } catch (error) {
      console.error('Error loading tasks from LocalStorage:', error);
      this.tasksSignal.set([]);
    }
  }

  /**
   * Load sample tasks for first-time users
   * These match the tasks shown in your sample dashboard image
   */
  private loadSampleTasks(): void {
    const sampleTasks: Task[] = [
      {
        id: this.generateUniqueId(),
        title: 'Design UI Wireframe',
        projectName: 'Project Name',
        description: 'Create wireframe designs for the main dashboard',
        priority: 'high',
        status: 'new',
        dueDate: '2025-03-14',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: this.generateUniqueId(),
        title: 'Design Task Filtering UI',
        projectName: 'Project Name',
        description: 'Design the UI for filtering tasks by status and priority',
        priority: 'medium',
        status: 'new',
        dueDate: '2025-03-14',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: this.generateUniqueId(),
        title: 'Implement Task Sorting',
        projectName: 'Project Name',
        description: 'Add sorting functionality for tasks',
        priority: 'medium',
        status: 'in-progress',
        dueDate: '2025-03-14',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: this.generateUniqueId(),
        title: 'Implement Task Deadline Alerts',
        projectName: 'Project Name',
        description: 'Show alerts for approaching deadlines',
        priority: 'high',
        status: 'in-progress',
        dueDate: '2025-03-14',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: this.generateUniqueId(),
        title: 'Developing Task Card',
        projectName: 'Project Name',
        description: 'Create the task card component',
        priority: 'medium',
        status: 'in-progress',
        dueDate: '2025-03-14',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: this.generateUniqueId(),
        title: 'Persistent Theme Setting',
        projectName: 'Project Name',
        description: 'Save theme preferences to LocalStorage',
        priority: 'low',
        status: 'completed',
        dueDate: '2025-02-24',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: this.generateUniqueId(),
        title: 'LocalStorage Integration',
        projectName: 'Project Name',
        description: 'Implement data persistence with LocalStorage',
        priority: 'high',
        status: 'completed',
        dueDate: '2025-03-04',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: this.generateUniqueId(),
        title: 'User Testing & Feedback',
        projectName: 'Project Name',
        description: 'Gather user feedback and make improvements',
        priority: 'medium',
        status: 'delivered',
        dueDate: '2025-02-17',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];

    this.tasksSignal.set(sampleTasks);
    this.saveTasksToStorage();
  }

  /**
   * Clear all tasks (useful for testing or reset)
   */
  clearAllTasks(): void {
    this.tasksSignal.set([]);
    localStorage.removeItem(STORAGE_KEY);
  }
}
