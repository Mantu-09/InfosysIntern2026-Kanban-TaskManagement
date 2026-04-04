import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { AuthApiResponse, AuthSession, LoginPayload, SignupPayload, User } from '../models';
import { NotificationService } from './notification.service';
import { environment } from '../../environments/environment';

const SESSION_STORAGE_KEY = 'kanban_auth_session';
const AUTH_API_BASE_URL = environment.authApiBaseUrl;

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private notificationService = inject(NotificationService);

  private sessionSignal = signal<AuthSession | null>(null);

  readonly session = this.sessionSignal.asReadonly();
  readonly user = computed(() => this.sessionSignal()?.user ?? null);
  readonly isAuthenticated = computed(() => !!this.sessionSignal());

  constructor() {
    this.restoreSession();
  }

  async signup(payload: SignupPayload): Promise<boolean> {
    try {
      const response = await firstValueFrom(
        this.http.post<AuthApiResponse>(`${AUTH_API_BASE_URL}/signup`, payload, {
          withCredentials: true
        })
      );

      this.setSession(response);
      this.notificationService.success('Account created successfully. Welcome!');
      return true;
    } catch (error: any) {
      const message = this.resolveAuthErrorMessage(error, 'Failed to create account.');
      this.notificationService.error(message);
      return false;
    }
  }

  async login(payload: LoginPayload): Promise<boolean> {
    try {
      const response = await firstValueFrom(
        this.http.post<AuthApiResponse>(`${AUTH_API_BASE_URL}/login`, payload, {
          withCredentials: true
        })
      );

      this.setSession(response);
      this.notificationService.success('Logged in successfully.');
      return true;
    } catch (error: any) {
      const message = this.resolveAuthErrorMessage(error, 'Invalid email or password.');
      this.notificationService.error(message);
      return false;
    }
  }

  logout(): void {
    this.http.post(`${AUTH_API_BASE_URL}/logout`, {}, { withCredentials: true }).subscribe({
      error: () => {
        // Local session is still cleared even if API logout fails.
      }
    });

    this.sessionSignal.set(null);
    this.clearSessionStorage();
    this.notificationService.info('You have been logged out.');
  }

  async restoreSession(): Promise<void> {
    try {
      const raw = localStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) {
        await this.tryRefreshSession();
        return;
      }

      const session = JSON.parse(raw) as AuthSession;
      const isExpired = new Date(session.expiresAt).getTime() < Date.now();

      if (isExpired || !session.user?.id) {
        await this.tryRefreshSession();
        return;
      }

      this.sessionSignal.set(session);

      const meResponse = await firstValueFrom(
        this.http.get<{ user: User }>(`${AUTH_API_BASE_URL}/me`, { withCredentials: true })
      );

      this.sessionSignal.update((currentSession) => {
        if (!currentSession) {
          return currentSession;
        }

        return {
          ...currentSession,
          user: meResponse.user
        };
      });

      this.saveSession();
    } catch (error) {
      await this.tryRefreshSession();
    }
  }

  async refreshSession(): Promise<boolean> {
    try {
      const response = await firstValueFrom(
        this.http.post<AuthApiResponse>(`${AUTH_API_BASE_URL}/refresh`, {}, { withCredentials: true })
      );
      this.setSession(response);
      return true;
    } catch {
      this.sessionSignal.set(null);
      this.clearSessionStorage();
      return false;
    }
  }

  private async tryRefreshSession(): Promise<void> {
    const refreshed = await this.refreshSession();
    if (!refreshed) {
      this.sessionSignal.set(null);
      this.clearSessionStorage();
    }
  }

  private setSession(session: AuthSession): void {
    this.sessionSignal.set(session);
    this.saveSession();
  }

  private saveSession(): void {
    try {
      const session = this.sessionSignal();
      if (!session) {
        this.clearSessionStorage();
        return;
      }
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } catch (error) {
      console.error('Failed to save auth session:', error);
    }
  }

  private clearSessionStorage(): void {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  }

  private resolveAuthErrorMessage(error: any, fallback: string): string {
    if (error?.status === 0) {
      return 'Auth server is unreachable. Start the backend and try again.';
    }

    if (typeof error?.error?.message === 'string' && error.error.message.trim()) {
      return error.error.message;
    }

    return fallback;
  }
}
