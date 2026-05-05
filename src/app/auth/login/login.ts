import { Component, signal } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { NgIf } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, NgIf, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  isSignup = signal(false);
  isLoading = signal(false);
  errorMessage = signal('');
  form: any;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
  ) {
    this.form = this.fb.group({
      fullName: [''],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  switchMode(mode: 'login' | 'signup') {
    this.isSignup.set(mode === 'signup');
    this.errorMessage.set('');
  }

  submit() {
    if (this.form.invalid) return;

    this.isLoading.set(true);
    this.errorMessage.set('');
    const { fullName, email, password } = this.form.value;

    const request$ = this.isSignup()
      ? this.authService.register(fullName!, email!, password!)
      : this.authService.login(email!, password!);

    request$.subscribe({
      next: (res) => {
        localStorage.setItem('token', res.token);
        localStorage.setItem('userName', res.user.fullName);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.errorMessage.set(
          err.error?.message || err.error?.error || err.message || 'Invalid credentials.'
        );
        this.isLoading.set(false);
      },
    });
  }

  signupWithGoogle() {}
  signupWithFacebook() {}
}
