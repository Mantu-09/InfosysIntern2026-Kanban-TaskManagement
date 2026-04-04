import { Injectable, computed, signal } from '@angular/core';

const THEME_STORAGE_KEY = 'kanban_theme';

type ThemeMode = 'light' | 'dark';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly modeSignal = signal<ThemeMode>('light');

  readonly mode = this.modeSignal.asReadonly();
  readonly isDark = computed(() => this.modeSignal() === 'dark');

  constructor() {
    this.initialize();
  }

  initialize(): void {
    const saved = this.readStoredTheme();
    const preferred = saved ?? this.getSystemTheme();
    this.applyTheme(preferred, false);
  }

  toggleTheme(): void {
    const nextMode: ThemeMode = this.modeSignal() === 'dark' ? 'light' : 'dark';
    this.applyTheme(nextMode, true);
  }

  setTheme(mode: ThemeMode): void {
    this.applyTheme(mode, true);
  }

  private applyTheme(mode: ThemeMode, persist: boolean): void {
    this.modeSignal.set(mode);

    if (typeof document !== 'undefined') {
      document.body.classList.toggle('dark-theme', mode === 'dark');
    }

    if (persist && typeof localStorage !== 'undefined') {
      localStorage.setItem(THEME_STORAGE_KEY, mode);
    }
  }

  private readStoredTheme(): ThemeMode | null {
    if (typeof localStorage === 'undefined') {
      return null;
    }

    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  }

  private getSystemTheme(): ThemeMode {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return 'light';
    }

    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
}
