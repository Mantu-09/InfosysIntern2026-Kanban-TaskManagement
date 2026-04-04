
import { Component, ElementRef, HostListener, computed, inject, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService, ThemeService } from '../../services';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <header class="premium-header text-white">
      <div class="container mx-auto px-3 sm:px-4">
        <div class="flex items-center justify-between h-[4.25rem] gap-2">
          
          <!-- Logo/Brand Name - Left side -->
          <div class="flex items-center">
            <a routerLink="/" class="brand-mark">
              <span class="brand-dot"></span>
              <span class="brand-text">Kanban Flow</span>
            </a>
          </div>

          <!-- Right side - User actions -->
          <div class="flex items-center gap-2 sm:gap-3">
            <button
              (click)="toggleTheme()"
              class="min-h-10 min-w-10 rounded-xl border border-white/20 bg-white/10 text-white/90 hover:bg-white/20 transition-colors"
              [attr.aria-label]="isDarkTheme() ? 'Switch to light mode' : 'Switch to dark mode'"
              [title]="isDarkTheme() ? 'Light mode' : 'Dark mode'">
              @if (isDarkTheme()) {
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v2m0 14v2m7.071-2.929l-1.414-1.414M6.343 6.343L4.93 4.93m14.142 0l-1.414 1.414M6.343 17.657l-1.414 1.414M21 12h-2M5 12H3m9-5a5 5 0 100 10 5 5 0 000-10z" />
                </svg>
              } @else {
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              }
            </button>

            @if (isAuthenticated()) {
              <!-- Add Column Button -->
              <button 
                (click)="onAddColumn()"
                class="hidden sm:flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium premium-primary-btn">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                </svg>
                <span>Add Column</span>
              </button>

              <!-- Profile Menu -->
              <div class="relative">
                <button
                  (click)="toggleProfileMenu($event)"
                  class="flex items-center gap-2.5 rounded-full px-1.5 py-1.5 premium-profile-btn"
                  aria-haspopup="menu"
                  [attr.aria-expanded]="isProfileMenuOpen()">
                  <span class="hidden text-sm text-slate-100 md:inline-block max-w-[10rem] truncate">{{ userName() }}</span>
                  <span class="w-9 h-9 sm:w-10 sm:h-10 rounded-full profile-avatar">
                    <span class="text-sm font-semibold">{{ userInitial() }}</span>
                  </span>
                </button>

                @if (isProfileMenuOpen()) {
                  <div
                    class="absolute right-0 mt-2 w-56 rounded-2xl border border-white/35 bg-white/90 shadow-2xl backdrop-blur-xl z-50 overflow-hidden text-slate-900"
                    role="menu"
                    (click)="$event.stopPropagation()">
                    <div class="px-4 py-3 border-b border-slate-200/80">
                      <p class="text-xs uppercase tracking-wide text-slate-500">Signed in as</p>
                      <p class="text-sm font-medium text-slate-900 truncate">{{ userName() }}</p>
                    </div>
                    <button
                      (click)="onLogout()"
                      class="w-full text-left px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
                      role="menuitem">
                      Log Out
                    </button>
                  </div>
                }
              </div>
            } @else {
              <a routerLink="/auth/login" class="min-h-10 px-3 inline-flex items-center text-xs sm:text-sm font-medium text-slate-100/90 hover:text-white transition-colors">
                Log In
              </a>
              <a routerLink="/auth/signup" class="min-h-10 px-4 inline-flex items-center text-xs sm:text-sm font-semibold premium-primary-btn">
                Get Started
              </a>
            }
          </div>

        </div>
      </div>
    </header>
  `,
  styles: [`
    :host {
      display: block;
      position: sticky;
      top: 0;
      z-index: 45;
    }

    .premium-header {
      background: linear-gradient(120deg, rgba(12, 22, 54, 0.94) 0%, rgba(20, 43, 96, 0.9) 100%);
      border-bottom: 1px solid rgba(255, 255, 255, 0.14);
      box-shadow: 0 14px 40px rgba(9, 18, 45, 0.3);
      backdrop-filter: blur(8px);
    }

    .brand-mark {
      display: inline-flex;
      align-items: center;
      gap: 0.55rem;
      text-decoration: none;
    }

    .brand-dot {
      width: 0.78rem;
      height: 0.78rem;
      border-radius: 999px;
      background: linear-gradient(135deg, #4cc9ff 0%, #5f7cff 100%);
      box-shadow: 0 0 0 5px rgba(76, 201, 255, 0.14);
    }

    .brand-text {
      font-size: clamp(1.02rem, 0.96rem + 0.25vw, 1.2rem);
      font-weight: 700;
      letter-spacing: 0.025em;
      color: #f8fbff;
      text-shadow: 0 1px 10px rgba(53, 123, 255, 0.34);
    }

    .premium-primary-btn {
      border-radius: 0.8rem;
      background: linear-gradient(140deg, #2a8eff 0%, #2a6bff 100%);
      color: #f8fbff;
      box-shadow: 0 10px 18px rgba(33, 98, 255, 0.3);
      transition: transform 0.2s ease, box-shadow 0.2s ease, filter 0.2s ease;
    }

    .premium-primary-btn:hover {
      transform: translateY(-1px);
      filter: brightness(1.03);
      box-shadow: 0 14px 22px rgba(33, 98, 255, 0.34);
    }

    .premium-profile-btn {
      border: 1px solid rgba(255, 255, 255, 0.16);
      background: rgba(255, 255, 255, 0.08);
      transition: background 0.2s ease, border-color 0.2s ease;
    }

    .premium-profile-btn:hover {
      background: rgba(255, 255, 255, 0.14);
      border-color: rgba(255, 255, 255, 0.24);
    }

    .profile-avatar {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(150deg, #2f8fff 0%, #00a8ff 100%);
      color: #ecf7ff;
      box-shadow: 0 8px 16px rgba(47, 143, 255, 0.35);
    }
  `]
})
export class HeaderComponent {
  private authService = inject(AuthService);
  private themeService = inject(ThemeService);
  private router = inject(Router);
  private hostElement = inject(ElementRef<HTMLElement>);

  /**
   * Output event for adding a new column
   */
  addColumnClicked = output<void>();

  isAuthenticated = this.authService.isAuthenticated;
  isDarkTheme = this.themeService.isDark;

  userName = computed(() => this.authService.user()?.name || this.authService.user()?.email || 'User');

  userInitial = computed(() => this.userName().charAt(0).toUpperCase());

  isProfileMenuOpen = signal(false);

  toggleProfileMenu(event: Event): void {
    event.stopPropagation();
    this.isProfileMenuOpen.update((open) => !open);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    const targetNode = event.target as Node | null;
    if (targetNode && !this.hostElement.nativeElement.contains(targetNode)) {
      this.isProfileMenuOpen.set(false);
    }
  }

  /**
   * Handle logout button click
   * Emits an event to parent component
   */
  onLogout(): void {
    this.isProfileMenuOpen.set(false);
    this.authService.logout();
    this.router.navigate(['/']);
  }

  /**
   * Handle add column button click
   * Emits an event to parent component
   */
  onAddColumn(): void {
    this.addColumnClicked.emit();
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }
}
