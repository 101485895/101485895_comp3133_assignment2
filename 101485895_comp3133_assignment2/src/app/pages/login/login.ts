import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { Auth } from '../../core/services/auth';
import { Session } from '../../core/services/session';

@Component({
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  errorMessage = '';
  isSubmitting = false;

  loginForm;

  constructor(
    private fb: FormBuilder,
    private authService: Auth,
    private sessionService: Session,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    this.loginForm = this.fb.group({
      loginId: ['', [Validators.required]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.errorMessage = '';
    this.isSubmitting = true;
    this.cdr.detectChanges();

    const rawLoginId = this.loginForm.value.loginId ?? '';
    const loginId = rawLoginId.trim().toLowerCase();
    const password = this.loginForm.value.password || '';

    const payload = loginId.includes('@')
      ? { email: loginId, password }
      : { username: loginId, password };

    this.authService.login(payload).subscribe({
      next: (user) => {
        this.sessionService.setUser(user);
        this.isSubmitting = false;
        this.cdr.detectChanges();
        this.router.navigate(['/employees']);
      },
      error: (error) => {
        console.error('Login error:', error);

        this.errorMessage = error.message || 'Login failed.';
        this.isSubmitting = false;
        this.cdr.detectChanges();
      }
    });
  }

  get loginId() {
    return this.loginForm.get('loginId');
  }

  get password() {
    return this.loginForm.get('password');
  }
}