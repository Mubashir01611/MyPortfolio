import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from './auth.service';
import { NoIndex } from './no-index';

@Component({
  selector: 'app-admin-login',
  imports: [ReactiveFormsModule],
  hostDirectives: [NoIndex],
  template: `
    <section class="section">
      <div class="container wrap">
        <form class="card" [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <h1>Admin sign in</h1>
          <p class="hint">Private area. Sign in to read the messages sent through the contact form.</p>

          <div class="field">
            <label for="username">Username</label>
            <input id="username" type="text" formControlName="username" autocomplete="username" />
          </div>

          <div class="field">
            <label for="password">Password</label>
            <input id="password" type="password" formControlName="password" autocomplete="current-password" />
          </div>

          @if (error(); as message) {
            <p class="notice notice--error" role="alert">{{ message }}</p>
          }

          <button type="submit" class="btn" [disabled]="busy()">{{ busy() ? 'Signing in…' : 'Sign in' }}</button>
        </form>
      </div>
    </section>
  `,
  styles: `
    .wrap {
      max-width: 26rem;
    }
    h1 {
      font-size: 1.5rem;
    }
    .hint {
      color: var(--text-muted);
      font-size: 0.95rem;
    }
    .notice {
      margin-bottom: 1rem;
    }
  `,
})
export class AdminLogin {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly form = this.fb.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });

  constructor() {
    if (this.auth.isAuthenticated()) {
      void this.router.navigate(['/admin']);
    }
  }

  protected submit(): void {
    if (this.busy()) return;
    if (this.form.invalid) {
      this.error.set('Enter your username and password.');
      return;
    }

    this.error.set(null);
    this.busy.set(true);
    this.auth
      .login(this.form.getRawValue())
      .pipe(finalize(() => this.busy.set(false)))
      .subscribe({
        next: () => void this.router.navigate(['/admin']),
        error: (error: unknown) => this.error.set(this.messageFor(error)),
      });
  }

  private messageFor(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 401) return 'Wrong username or password.';
      if (error.status === 429) return 'Too many attempts. Please wait a minute and try again.';
      if (error.status === 0) return 'Could not reach the server.';
    }
    return 'Something went wrong. Please try again.';
  }
}
