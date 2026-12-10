import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, ViewChild, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { EnrollmentService } from '../../core/enrollment.service';
import { apiErrorMessage } from '../../core/form-errors';
import { ErrorSummaryComponent } from '../../shared/error-summary';
import { StepperComponent } from '../../shared/stepper';

@Component({
  selector: 'app-review',
  imports: [ReactiveFormsModule, RouterLink, CurrencyPipe, DatePipe, ErrorSummaryComponent, StepperComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './review.html',
})
export class ReviewPage {
  private readonly service = inject(EnrollmentService);
  private readonly router = inject(Router);

  @ViewChild(ErrorSummaryComponent) private summary?: ErrorSummaryComponent;

  protected readonly e = computed(() => this.service.enrollment());
  protected readonly consent = new FormControl(false, { nonNullable: true, validators: Validators.requiredTrue });
  protected readonly submitted = signal(false);
  protected readonly busy = signal(false);
  protected readonly serverError = signal('');

  protected errors() {
    return this.consent.invalid
      ? [{ id: 'consent', message: 'Confirm that the information is accurate before submitting' }]
      : [];
  }

  protected submit(): void {
    this.submitted.set(true);
    this.serverError.set('');
    this.consent.markAsTouched();
    if (this.consent.invalid) {
      this.summary?.focus();
      return;
    }
    this.busy.set(true);
    this.service.submit().subscribe({
      next: () => void this.router.navigateByUrl('/confirmation'),
      error: (err) => {
        this.busy.set(false);
        this.serverError.set(apiErrorMessage(err));
      },
    });
  }
}
