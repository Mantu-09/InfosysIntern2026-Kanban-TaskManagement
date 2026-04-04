
import { Component, input, output, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Task, createEmptyTask } from '../../models';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <!-- Modal Backdrop - clicking outside closes the modal -->
    @if (isOpen()) {
      <div 
        class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
        (click)="onBackdropClick($event)">
        
        <!-- Modal Content -->
        <div 
          class="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto"
          (click)="$event.stopPropagation()">
          
          <!-- Modal Header -->
          <div class="bg-[#1a1a2e] text-white px-4 sm:px-6 py-4 rounded-t-xl">
            <h2 class="text-lg font-semibold">
              {{ task() ? 'Edit Task' : 'Create New Task' }}
            </h2>
          </div>

          <!-- Form Content -->
          <form [formGroup]="taskForm" (ngSubmit)="onSubmit()" class="p-4 sm:p-6">
            
            <!-- Task Title -->
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Task Title *
              </label>
              <input 
                type="text"
                formControlName="title"
                class="min-h-11 w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 
                       focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="Enter task title">
              @if (taskForm.get('title')?.invalid && taskForm.get('title')?.touched) {
                <p class="text-red-500 text-xs mt-1">Title is required</p>
              }
            </div>

            <!-- Project Name -->
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Project Name *
              </label>
              <input 
                type="text"
                formControlName="projectName"
                class="min-h-11 w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 
                       focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="Enter project name">
              @if (taskForm.get('projectName')?.invalid && taskForm.get('projectName')?.touched) {
                <p class="text-red-500 text-xs mt-1">Project name is required</p>
              }
            </div>

            <!-- Description -->
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea 
                formControlName="description"
                rows="3"
                class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 
                       focus:ring-blue-500 focus:border-transparent transition-all resize-none"
                placeholder="Enter task description (optional)">
              </textarea>
            </div>

            <!-- Priority and Due Date Row -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              
              <!-- Priority -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  Priority
                </label>
                <select 
                  formControlName="priority"
                  class="min-h-11 w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 
                         focus:ring-blue-500 focus:border-transparent transition-all">
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <!-- Due Date -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  Due Date *
                </label>
                <input 
                  type="date"
                  formControlName="dueDate"
                  class="min-h-11 w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 
                         focus:ring-blue-500 focus:border-transparent transition-all">
                @if (taskForm.get('dueDate')?.invalid && taskForm.get('dueDate')?.touched) {
                  <p class="text-red-500 text-xs mt-1">Due date is required</p>
                }
              </div>
            </div>

            <!-- Status (only shown when editing) -->
            @if (task()) {
              <div class="mb-6">
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select 
                  formControlName="status"
                  class="min-h-11 w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 
                         focus:ring-blue-500 focus:border-transparent transition-all">
                  <option value="new">New Task</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="delivered">Delivered</option>
                </select>
              </div>
            }

            <!-- Action Buttons -->
            <div class="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4 border-t">
              <button 
                type="button"
                (click)="onCancel()"
                class="min-h-11 w-full sm:w-auto px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg 
                       hover:bg-gray-50 transition-colors font-medium">
                Cancel
              </button>
              <button 
                type="submit"
                [disabled]="taskForm.invalid"
                class="min-h-11 w-full sm:w-auto px-6 py-2.5 bg-[#1a1a2e] text-white rounded-lg hover:bg-[#2a2a3e] 
                       transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed">
                {{ task() ? 'Save Changes' : 'Create Task' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
  styles: [`
    :host {
      display: contents;
    }

    :host-context(.dark-theme) .bg-white {
      background-color: #121d35 !important;
      color: #e8eefb;
      border: 1px solid rgba(66, 88, 133, 0.8);
    }

    :host-context(.dark-theme) .text-gray-700 {
      color: #b6c5e3 !important;
    }

    :host-context(.dark-theme) input,
    :host-context(.dark-theme) textarea,
    :host-context(.dark-theme) select {
      background-color: rgba(12, 20, 38, 0.86) !important;
      border-color: rgba(75, 99, 148, 0.78) !important;
      color: #e8eefb !important;
    }

    :host-context(.dark-theme) .border-t {
      border-color: rgba(66, 88, 133, 0.65) !important;
    }
  `]
})
export class TaskFormComponent implements OnInit, OnChanges {
  /**
   * Input properties
   */
  isOpen = input<boolean>(false);     // Controls modal visibility
  task = input<Task | null>(null);    // Task to edit (null for new task)

  /**
   * Output events
   */
  save = output<Partial<Task>>();     // Emits form data on save
  cancel = output<void>();            // Emits when cancelled

  /**
   * Reactive form for task data
   */
  taskForm!: FormGroup;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  /**
   * Watch for changes in the task input
   * When editing, populate form with existing task data
   */
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['task'] && this.taskForm) {
      this.populateForm();
    }
  }

  /**
   * Initialize the reactive form with validators
   */
  private initializeForm(): void {
    const emptyTask = createEmptyTask();
    
    this.taskForm = this.fb.group({
      title: [emptyTask.title, [Validators.required, Validators.minLength(3)]],
      projectName: [emptyTask.projectName, Validators.required],
      description: [emptyTask.description],
      priority: [emptyTask.priority],
      status: [emptyTask.status],
      dueDate: [emptyTask.dueDate, Validators.required]
    });
  }

  /**
   * Populate form with existing task data (for editing)
   */
  private populateForm(): void {
    const taskData = this.task();
    
    if (taskData) {
      this.taskForm.patchValue({
        title: taskData.title,
        projectName: taskData.projectName,
        description: taskData.description,
        priority: taskData.priority,
        status: taskData.status,
        dueDate: taskData.dueDate
      });
    } else {
      // Reset form for new task
      const emptyTask = createEmptyTask();
      this.taskForm.reset(emptyTask);
    }
  }

  /**
   * Handle form submission
   */
  onSubmit(): void {
    if (this.taskForm.valid) {
      const formData = this.taskForm.value;
      this.save.emit(formData);
      this.taskForm.reset(createEmptyTask());
    }
  }

  /**
   * Handle cancel button click
   */
  onCancel(): void {
    this.taskForm.reset(createEmptyTask());
    this.cancel.emit();
  }

  /**
   * Handle backdrop click - close modal
   */
  onBackdropClick(event: Event): void {
    if (event.target === event.currentTarget) {
      this.onCancel();
    }
  }
}
