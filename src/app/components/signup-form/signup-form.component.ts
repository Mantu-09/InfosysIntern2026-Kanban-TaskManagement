import { Component, inject, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';
import { SignupPayload } from '../../models';

function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirmPassword = control.get('confirmPassword')?.value;

  if (!password || !confirmPassword) {
    return null;
  }

  return password === confirmPassword ? null : { passwordMismatch: true };
}

@Component({
  selector: 'app-signup-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-4">
      <div>
        <label class="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Name (optional)</label>
        <input
          type="text"
          formControlName="name"
          class="min-h-11 w-full rounded-xl border border-slate-200 bg-white/90 px-4 py-2.5 text-slate-900 shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] transition-all duration-200 focus:border-sky-400 focus:outline-none focus:ring-4 focus:ring-sky-100"
          placeholder="Your name"
        />
      </div>

      <div>
        <label class="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Email</label>
        <input
          type="email"
          formControlName="email"
          class="min-h-11 w-full rounded-xl border border-slate-200 bg-white/90 px-4 py-2.5 text-slate-900 shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] transition-all duration-200 focus:border-sky-400 focus:outline-none focus:ring-4 focus:ring-sky-100"
          placeholder="you@example.com"
        />
        @if (form.controls.email.invalid && form.controls.email.touched) {
          <p class="mt-1.5 text-xs font-medium text-rose-500">Please enter a valid email.</p>
        }
      </div>

      <div>
        <label class="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Password</label>
        <input
          type="password"
          formControlName="password"
          class="min-h-11 w-full rounded-xl border border-slate-200 bg-white/90 px-4 py-2.5 text-slate-900 shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] transition-all duration-200 focus:border-sky-400 focus:outline-none focus:ring-4 focus:ring-sky-100"
          placeholder="Create password"
        />
        @if (form.controls.password.invalid && form.controls.password.touched) {
          <p class="mt-1.5 text-xs font-medium text-rose-500">Password must be at least 6 characters.</p>
        }
      </div>

      <div>
        <label class="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Confirm Password</label>
        <input
          type="password"
          formControlName="confirmPassword"
          class="min-h-11 w-full rounded-xl border border-slate-200 bg-white/90 px-4 py-2.5 text-slate-900 shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] transition-all duration-200 focus:border-sky-400 focus:outline-none focus:ring-4 focus:ring-sky-100"
          placeholder="Confirm password"
        />
        @if (form.controls.confirmPassword.invalid && form.controls.confirmPassword.touched) {
          <p class="mt-1.5 text-xs font-medium text-rose-500">Confirmation is required.</p>
        }
        @if (form.errors?.['passwordMismatch'] && form.controls.confirmPassword.touched) {
          <p class="mt-1.5 text-xs font-medium text-rose-500">Passwords do not match.</p>
        }
      </div>

      <button
        type="submit"
        [disabled]="form.invalid"
        class="min-h-11 w-full rounded-xl bg-gradient-to-r from-[#2f8fff] to-[#2b68ff] py-2.5 font-semibold text-white shadow-[0_12px_20px_rgba(43,104,255,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
      >
        Create Account
      </button>
    </form>
  `,
  styles: [`
    :host-context(.dark-theme) .text-slate-500 {
      color: #9eb0d5 !important;
    }

    :host-context(.dark-theme) input {
      background-color: rgba(15, 24, 44, 0.82) !important;
      border-color: rgba(71, 94, 142, 0.8) !important;
      color: #e8eefb !important;
      box-shadow: inset 0 1px 0 rgba(145, 165, 206, 0.08) !important;
    }

    :host-context(.dark-theme) input::placeholder {
      color: #91a5cf;
    }
  `]
})
export class SignupFormComponent {
  submitSignup = output<SignupPayload>();

  private fb = inject(FormBuilder);

  form = this.fb.nonNullable.group(
    {
      name: [''],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required, Validators.minLength(6)]]
    },
    { validators: [passwordMatchValidator] }
  );

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const formData = this.form.getRawValue();
    this.submitSignup.emit({
      email: formData.email,
      password: formData.password,
      confirmPassword: formData.confirmPassword,
      name: formData.name?.trim() || undefined
    });
  }
}
