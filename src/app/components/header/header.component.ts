
import { Component, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <!-- Main header container with dark background -->
    <header class="bg-[#1a1a2e] text-white shadow-lg">
      <div class="container mx-auto px-4">
        <div class="flex items-center justify-between h-16">
          
          <!-- Logo/Brand Name - Left side -->
          <div class="flex items-center">
            <a routerLink="/" class="text-xl font-bold tracking-wider hover:text-gray-300 transition-colors">
              KANBAN
            </a>
          </div>

          <!-- Right side - User actions -->
          <div class="flex items-center gap-4">
            <!-- Add Column Button -->
            <button 
              (click)="onAddColumn()"
              class="flex items-center gap-2 px-3 py-1.5 text-sm font-medium bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
              </svg>
              ADD COLUMN
            </button>
            
            <!-- Log Out Button -->
            <button 
              (click)="onLogout()"
              class="text-sm font-medium hover:text-gray-300 transition-colors">
              LOG OUT
            </button>
            
            <!-- User Avatar/Icon -->
            <button class="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center hover:bg-gray-600 transition-colors">
              <!-- User icon SVG -->
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                class="h-6 w-6" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor">
                <path 
                  stroke-linecap="round" 
                  stroke-linejoin="round" 
                  stroke-width="2" 
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </button>
          </div>

        </div>
      </div>
    </header>
  `,
  styles: [`
    /* Header specific styles */
    :host {
      display: block;
    }
  `]
})
export class HeaderComponent {
  /**
   * Output event that emits when user clicks logout
   * Parent component can handle the actual logout logic
   * 
   * Using Angular's new output() function (Angular 17+)
   */
  logoutClicked = output<void>();

  /**
   * Output event for adding a new column
   */
  addColumnClicked = output<void>();

  /**
   * Handle logout button click
   * Emits an event to parent component
   */
  onLogout(): void {
    this.logoutClicked.emit();
    console.log('Logout clicked - implement your logout logic here');
  }

  /**
   * Handle add column button click
   * Emits an event to parent component
   */
  onAddColumn(): void {
    this.addColumnClicked.emit();
  }
}
