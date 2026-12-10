import { ChangeDetectionStrategy, Component, ViewChild, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { apiErrorMessage, collectErrors } from '../../core/form-errors';
import { ErrorSummaryComponent } from '../../shared/error-summary';
import { FieldComponent } from '../../shared/field';

@Component({
  selector: 'app-signin',
  imports: [ReactiveFormsModule, FieldComponent, ErrorSummaryComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './signin.html',
})
export class SignInPage {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly expired = inject(ActivatedRoute).snapshot.queryParamMap.has('expired');

  @ViewChild(ErrorSummaryComponent) private summary?: ErrorSummaryComponent;

  protected readonly mode = signal<'signin' | 'register'>('signin');
  protected readonly submitted = signal(false);
  protected readonly busy = signal(false);
  protected readonly serverError = signal('');

  protected readonly form = this.fb.nonNullable.group({
    fullName: [''],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  protected setMode(mode: 'signin' | 'register'): void {
    this.mode.set(mode);
    this.submitted.set(false);
    this.serverError.set('');
    const c = this.form.controls;
    c.fullName.setValidators(mode === 'register' ? [Validators.required] : []);
    c.password.setValidators(
      mode === 'register' ? [Validators.required, Validators.minLength(8)] : [Validators.required],
    );
    this.form.markAsUntouched();
    this.form.updateValueAndValidity();
  }

  protected errors() {
    const c = this.form.controls;
    return collectErrors([
      ...(this.mode() === 'register' ? [{ id: 'fullName', label: 'Full name', control: c.fullName }] : []),
      { id: 'email', label: 'Email address', control: c.email },
      { id: 'password', label: 'Password', control: c.password },
    ]);
  }

  protected submit(): void {
    this.submitted.set(true);
    this.serverError.set('');
    this.form.markAllAsTouched();
    if (this.errors().length) {
      this.summary?.focus();
      return;
    }
    const { fullName, email, password } = this.form.getRawValue();
    this.busy.set(true);
    const request =
      this.mode() === 'register' ? this.auth.register(fullName.trim(), email, password) : this.auth.login(email, password);
    request.subscribe({
      next: () => void this.router.navigateByUrl('/personal-info'),
      error: (err) => {
        this.busy.set(false);
        this.serverError.set(apiErrorMessage(err));
      },
    });
  }
}
