/**
 * Models Index File
 * 
 * This barrel file exports all models from a single location.
 * It makes imports cleaner throughout the application.
 * 
 * Instead of:
 *   import { Task } from './models/task.model';
 *   import { KanbanColumn } from './models/column.model';
 * 
 * You can do:
 *   import { Task, KanbanColumn } from './models';
 */

export * from './task.model';
export * from './column.model';
export * from './auth.model';
