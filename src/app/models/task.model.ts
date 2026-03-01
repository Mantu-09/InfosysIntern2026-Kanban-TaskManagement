/**
 * Task Model
 * 
 * This interface defines the structure of a task in our Kanban board.
 * Each task has essential properties like title, description, and status.
 * 
 * Why use an interface?
 * - TypeScript interfaces provide type safety
 * - They act as a contract for our data structure
 * - Makes code more readable and maintainable
 */

export interface Task {
  // Unique identifier for each task (using timestamp + random number)
  id: string;
  
  // The main title of the task - what needs to be done
  title: string;
  
  // Detailed description of the task (optional)
  description?: string;
  
  // Project name this task belongs to
  projectName: string;
  
  // Priority level: helps in organizing tasks by importance
  priority: 'low' | 'medium' | 'high';
  
  // Current status determines which column the task appears in
  status: TaskStatus;
  
  // Due date for the task - helps track deadlines
  dueDate: string;
  
  // When the task was created
  createdAt: string;
  
  // When the task was last modified
  updatedAt: string;
}

/**
 * Task Status Enum
 * 
 * Defines all possible statuses a task can have.
 * These map directly to our Kanban columns.
 */
export type TaskStatus = 'new' | 'in-progress' | 'completed' | 'delivered';

/**
 * Helper function to create a new task with default values
 * This ensures all tasks are created consistently
 */
export function createEmptyTask(): Partial<Task> {
  return {
    title: '',
    description: '',
    projectName: '',
    priority: 'medium',
    status: 'new',
    dueDate: new Date().toISOString().split('T')[0],
  };
}
