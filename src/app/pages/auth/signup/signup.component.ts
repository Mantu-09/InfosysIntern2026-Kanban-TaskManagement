import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { SignupFormComponent } from '../../../components/signup-form/signup-form.component';
import { SnackbarComponent } from '../../../components/snackbar/snackbar.component';
import { SignupPayload } from '../../../models';
import { AuthService } from '../../../services';

@Component({
  selector: 'app-signup-page',
  standalone: true,
  imports: [CommonModule, RouterLink, SignupFormComponent, SnackbarComponent],
  template: `
    <div class="auth-shell min-h-screen p-4 sm:p-6 lg:p-10">
      <div class="auth-bg-orb auth-bg-a"></div>
      <div class="auth-bg-orb auth-bg-b"></div>

      <div class="relative z-10 mx-auto grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/60 bg-white/65 shadow-[0_30px_60px_rgba(25,53,112,0.22)] backdrop-blur-xl lg:grid-cols-2">
        <section class="hidden lg:flex flex-col justify-between bg-gradient-to-br from-[#102350] via-[#1f3f86] to-[#2f8fff] p-8 text-white">
          <div>
            <p class="inline-flex items-center gap-2 rounded-full border border-white/25 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-sky-100">
              <span class="h-2 w-2 rounded-full bg-emerald-300"></span>
              New Workspace
            </p>
            <h2 class="mt-6 text-3xl font-semibold leading-tight">Build your premium workflow in minutes.</h2>
            <p class="mt-3 text-sm text-sky-100/90">Create your account to unlock secure collaboration, drag-and-drop productivity, and a polished daily planning experience.</p>
          </div>
          <div class="space-y-3 text-sm text-sky-100/90">
            <p>Modern board orchestration</p>
            <p>Smart action-level authentication</p>
            <p>Mobile-first premium UI</p>
          </div>
        </section>

        <section class="p-6 sm:p-8 lg:p-10">
          <p class="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Get started</p>
          <h1 class="mt-2 text-2xl sm:text-3xl font-semibold text-slate-900">Create Account</h1>
          <p class="mt-2 text-sm text-slate-600">Set up your profile and launch your Kanban workspace.</p>

          <div class="mt-7">
            <app-signup-form (submitSignup)="onSignup($event)"></app-signup-form>
          </div>

          <p class="mt-5 text-center text-sm text-slate-600">
            Already have an account?
            <a routerLink="/auth/login" class="font-semibold text-sky-600 hover:text-sky-700">Sign in</a>
          </p>
        </section>
      </div>
    </div>

    <app-snackbar></app-snackbar>
  `,
  styles: [`
    :host {
      display: block;
    }

    .auth-shell {
      position: relative;
      background: transparent;
      overflow: hidden;
    }

    .auth-bg-orb {
      position: absolute;
      border-radius: 999px;
      filter: blur(4px);
      pointer-events: none;
      opacity: 0.7;
    }

    .auth-bg-a {
      width: 18rem;
      height: 18rem;
      top: -4rem;
      right: -2rem;
      background: radial-gradient(circle, rgba(88, 117, 255, 0.28) 0%, rgba(88, 117, 255, 0) 70%);
    }

    .auth-bg-b {
      width: 16rem;
      height: 16rem;
      bottom: -4rem;
      left: -2rem;
      background: radial-gradient(circle, rgba(47, 143, 255, 0.22) 0%, rgba(47, 143, 255, 0) 72%);
    }

    :host-context(.dark-theme) .bg-white\\/65 {
      background-color: rgba(12, 20, 38, 0.78) !important;
      border-color: rgba(62, 84, 130, 0.72) !important;
      box-shadow: 0 30px 60px rgba(2, 7, 20, 0.55) !important;
    }

    :host-context(.dark-theme) .text-slate-500 {
      color: #9eb0d5 !important;
    }

    :host-context(.dark-theme) .text-slate-600 {
      color: #b6c6e5 !important;
    }

    :host-context(.dark-theme) .text-slate-900 {
      color: #e8eefa !important;
    }
  `]
})
export class SignupComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  async onSignup(payload: SignupPayload): Promise<void> {
    const isSignedUp = await this.authService.signup(payload);
    if (isSignedUp) {
      const redirectTo = this.route.snapshot.queryParamMap.get('redirectTo') || '/';
      this.router.navigateByUrl(redirectTo);
    }
  }
}
