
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
    color: '#dce7ff'
  },
  {
    id: 'col-progress',
    title: 'IN PROGRESS',
    status: 'in-progress',
    color: '#e4e2ff'
  },
  {
    id: 'col-completed',
    title: 'COMPLETED',
    status: 'completed',
    color: '#ddf5ec'
  },
  {
    id: 'col-delivered',
    title: 'DELIVERED',
    status: 'delivered',
    color: '#ffe9dc'
  }
];
