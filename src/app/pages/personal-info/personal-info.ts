import { ChangeDetectionStrategy, Component, ViewChild, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { apiErrorMessage, collectErrors } from '../../core/form-errors';
import { EnrollmentService } from '../../core/enrollment.service';
import { ErrorSummaryComponent } from '../../shared/error-summary';
import { FieldComponent } from '../../shared/field';
import { StepperComponent } from '../../shared/stepper';

const MIN_AGE = 18;
const MAX_AGE = 70;

function ageOf(iso: string, today = new Date()): number {
  const [y, m, d] = iso.split('-').map(Number);
  let age = today.getFullYear() - y;
  if (today.getMonth() + 1 < m || (today.getMonth() + 1 === m && today.getDate() < d)) age--;
  return age;
}

export function dobValidator(control: AbstractControl): ValidationErrors | null {
  const v = control.value as string;
  if (!v) return null; // required handles empty
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return { message: 'Enter a valid date of birth' };
  const age = ageOf(v);
  if (age < 0) return { message: 'Date of birth cannot be in the future' };
  if (age < MIN_AGE || age > MAX_AGE) return { message: `Applicants must be between ${MIN_AGE} and ${MAX_AGE} years old` };
  return null;
}

@Component({
  selector: 'app-personal-info',
  imports: [ReactiveFormsModule, FieldComponent, ErrorSummaryComponent, StepperComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './personal-info.html',
})
export class PersonalInfoPage {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(EnrollmentService);
  private readonly router = inject(Router);

  @ViewChild(ErrorSummaryComponent) private summary?: ErrorSummaryComponent;

  protected readonly submitted = signal(false);
  protected readonly busy = signal(false);
  protected readonly serverError = signal('');

  protected readonly form = this.fb.nonNullable.group({
    firstName: ['', [Validators.required, Validators.maxLength(60)]],
    lastName: ['', [Validators.required, Validators.maxLength(60)]],
    dateOfBirth: ['', [Validators.required, dobValidator]],
    phone: [
      '',
      [
        Validators.required,
        Validators.pattern(/^[0-9+()\-\s]{7,20}$/),
      ],
    ],
    street: ['', [Validators.required, Validators.maxLength(120)]],
    city: ['', [Validators.required, Validators.maxLength(80)]],
    state: ['', [Validators.required, Validators.pattern(/^[A-Za-z]{2}$/)]],
    zip: ['', [Validators.required, Validators.pattern(/^\d{5}(-\d{4})?$/)]],
  });

  constructor() {
    const p = this.service.enrollment()?.personalInfo;
    if (p) {
      this.form.patchValue({ ...p, ...p.address });
    }
  }

  protected errors() {
    const c = this.form.controls;
    return collectErrors([
      { id: 'firstName', label: 'First name', control: c.firstName },
      { id: 'lastName', label: 'Last name', control: c.lastName },
      { id: 'dateOfBirth', label: 'Date of birth', control: c.dateOfBirth },
      { id: 'phone', label: 'Phone number', control: c.phone },
      { id: 'street', label: 'Street address', control: c.street },
      { id: 'city', label: 'City', control: c.city },
      { id: 'state', label: 'State', control: c.state },
      { id: 'zip', label: 'ZIP code', control: c.zip },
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
    const v = this.form.getRawValue();
    this.busy.set(true);
    this.service
      .savePersonalInfo({
        firstName: v.firstName.trim(),
        lastName: v.lastName.trim(),
        dateOfBirth: v.dateOfBirth,
        phone: v.phone.trim(),
        address: { street: v.street.trim(), city: v.city.trim(), state: v.state.toUpperCase(), zip: v.zip.trim() },
      })
      .subscribe({
        next: () => void this.router.navigateByUrl('/coverage'),
        error: (err) => {
          this.busy.set(false);
          this.serverError.set(apiErrorMessage(err));
        },
      });
  }
}
