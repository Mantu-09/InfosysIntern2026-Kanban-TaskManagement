
import { TaskStatus } from './task.model';

export interface KanbanColumn {
  // Unique identifier for the column
  id: string;
  
  // Display title shown in the UI (e.g., "NEW TASK", "IN PROGRESS")
  title: string;
  
  // Maps to TaskStatus - determines which tasks appear in this column
  status: TaskStatus;
  
  // Background color for the column (CSS color value)
  color: string;
}

/**
 * Default columns for our Kanban board
 * These match the design in your sample dashboard image
 */
export const DEFAULT_COLUMNS: KanbanColumn[] = [
  {
    id: 'col-new',
    title: 'NEW TASK',
    status: 'new',
    color: '#c5cae9' // Light purple/blue color from design
  },
  {
    id: 'col-progress',
    title: 'IN PROGRESS',
    status: 'in-progress',
    color: '#c5cae9'
  },
  {
    id: 'col-completed',
    title: 'COMPLETED',
    status: 'completed',
    color: '#c5cae9'
  },
  {
    id: 'col-delivered',
    title: 'DELIVERED',
    status: 'delivered',
    color: '#c5cae9'
  }
];
