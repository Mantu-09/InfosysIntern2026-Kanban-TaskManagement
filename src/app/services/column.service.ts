import { Injectable, signal, computed } from '@angular/core';
import { KanbanColumn, DEFAULT_COLUMNS } from '../models';

/**
 * ColumnService
 * 
 * Manages Kanban columns with LocalStorage persistence.
 * Allows adding and removing custom columns dynamically.
 */
@Injectable({
  providedIn: 'root'
})
export class ColumnService {
  // LocalStorage key for columns
  private readonly STORAGE_KEY = 'kanban_columns';

  // Signal holding all columns
  private columnsSignal = signal<KanbanColumn[]>([]);

  // Computed signal for column IDs (used for drag-drop connectivity)
  columnIds = computed(() => this.columnsSignal().map(col => col.id));

  // Read-only access to columns
  columns = computed(() => this.columnsSignal());

  constructor() {
    this.loadColumnsFromStorage();
  }

  /**
   * Load columns from LocalStorage
   * If no saved columns exist, use DEFAULT_COLUMNS
   */
  private loadColumnsFromStorage(): void {
    try {
      const savedData = localStorage.getItem(this.STORAGE_KEY);
      
      if (savedData) {
        const columns = JSON.parse(savedData) as KanbanColumn[];
        const legacyColor = '#c5cae9';
        const defaultColorMap = new Map(DEFAULT_COLUMNS.map((column) => [column.id, column.color]));

        const migratedColumns = columns.map((column) => {
          const refreshedColor = defaultColorMap.get(column.id);
          if (refreshedColor && column.color.toLowerCase() === legacyColor) {
            return { ...column, color: refreshedColor };
          }
          return column;
        });

        this.columnsSignal.set(migratedColumns);
        this.saveColumnsToStorage();
      } else {
        // First time - use default columns
        this.columnsSignal.set([...DEFAULT_COLUMNS]);
        this.saveColumnsToStorage();
      }
    } catch (error) {
      console.error('Error loading columns from LocalStorage:', error);
      this.columnsSignal.set([...DEFAULT_COLUMNS]);
    }
  }

  /**
   * Save columns to LocalStorage
   */
  private saveColumnsToStorage(): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.columnsSignal()));
    } catch (error) {
      console.error('Error saving columns to LocalStorage:', error);
    }
  }

  /**
   * Get all columns
   */
  getAllColumns(): KanbanColumn[] {
    return this.columnsSignal();
  }

  /**
   * Add a new custom column
   * 
   * @param title - Display title for the column
   * @param color - Background color (hex or CSS color)
   * @returns The newly created column or null if title already exists
   */
  addColumn(title: string, color: string = '#c5cae9'): KanbanColumn | null {
    const normalizedTitle = this.normalizeTitle(title);

    if (this.columnsSignal().some(col => this.normalizeTitle(col.title) === normalizedTitle)) {
      return null;
    }

    // Generate unique ID and status from title
    const id = `col-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const status = title.toLowerCase().replace(/\s+/g, '-');

    const newColumn: KanbanColumn = {
      id,
      title: title.toUpperCase(),
      status: status as any, // Custom status
      color
    };

    // Add to columns array
    this.columnsSignal.update(columns => [...columns, newColumn]);
    this.saveColumnsToStorage();

    return newColumn;
  }

  /**
   * Normalize title for case-insensitive duplicate checks.
   */
  private normalizeTitle(title: string): string {
    return title.trim().toLowerCase().replace(/\s+/g, ' ');
  }

  /**
   * Remove a column by ID
   * Note: Cannot remove default columns (first 4)
   * 
   * @param columnId - ID of the column to remove
   * @returns true if removed, false if not found or protected
   */
  removeColumn(columnId: string): boolean {
    const defaultIds = DEFAULT_COLUMNS.map(c => c.id);
    
    // Prevent removing default columns
    if (defaultIds.includes(columnId)) {
      console.warn('Cannot remove default columns');
      return false;
    }

    const currentColumns = this.columnsSignal();
    const columnIndex = currentColumns.findIndex(c => c.id === columnId);

    if (columnIndex === -1) {
      return false;
    }

    this.columnsSignal.update(columns => columns.filter(c => c.id !== columnId));
    this.saveColumnsToStorage();

    return true;
  }

  /**
   * Update column properties
   * 
   * @param columnId - ID of the column to update
   * @param updates - Partial column data to update
   * @returns Updated column or null if not found
   */
  updateColumn(columnId: string, updates: Partial<KanbanColumn>): KanbanColumn | null {
    const currentColumns = this.columnsSignal();
    const columnIndex = currentColumns.findIndex(c => c.id === columnId);

    if (columnIndex === -1) {
      return null;
    }

    const updatedColumn = { ...currentColumns[columnIndex], ...updates };
    
    this.columnsSignal.update(columns => {
      const newColumns = [...columns];
      newColumns[columnIndex] = updatedColumn;
      return newColumns;
    });

    this.saveColumnsToStorage();
    return updatedColumn;
  }

  /**
   * Check if a column is a default (protected) column
   * 
   * @param columnId - ID to check
   * @returns true if it's a default column
   */
  isDefaultColumn(columnId: string): boolean {
    return DEFAULT_COLUMNS.some(c => c.id === columnId);
  }

  /**
   * Get all unique statuses (including custom ones)
   */
  getAllStatuses(): string[] {
    return this.columnsSignal().map(col => col.status);
  }

  /**
   * Reset columns to default
   */
  resetToDefault(): void {
    this.columnsSignal.set([...DEFAULT_COLUMNS]);
    this.saveColumnsToStorage();
  }
}
