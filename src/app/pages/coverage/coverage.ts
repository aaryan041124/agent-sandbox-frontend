import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, ViewChild, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { EnrollmentService } from '../../core/enrollment.service';
import { apiErrorMessage, collectErrors } from '../../core/form-errors';
import { Plan } from '../../core/models';
import { ErrorSummaryComponent } from '../../shared/error-summary';
import { FieldComponent } from '../../shared/field';
import { StepperComponent } from '../../shared/stepper';

@Component({
  selector: 'app-coverage',
  imports: [ReactiveFormsModule, RouterLink, CurrencyPipe, FieldComponent, ErrorSummaryComponent, StepperComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './coverage.html',
})
export class CoveragePage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(EnrollmentService);
  private readonly router = inject(Router);

  @ViewChild(ErrorSummaryComponent) private summary?: ErrorSummaryComponent;

  protected readonly plans = signal<Plan[]>([]);
  protected readonly loadError = signal('');
  protected readonly submitted = signal(false);
  protected readonly busy = signal(false);
  protected readonly serverError = signal('');

  protected readonly amounts = [100_000, 250_000, 500_000, 750_000, 1_000_000];
  protected readonly terms = [10, 15, 20, 30];

  protected readonly form = this.fb.nonNullable.group({
    planId: ['', Validators.required],
    coverageAmount: [250_000, Validators.required],
    termYears: [20, Validators.required],
    smoker: ['', Validators.required], // 'yes' | 'no', so that "not answered" is distinguishable
  });

  constructor() {
    const c = this.service.enrollment()?.coverage;
    if (c) {
      this.form.patchValue({
        planId: c.planId,
        coverageAmount: c.coverageAmount,
        termYears: c.termYears,
        smoker: c.smoker ? 'yes' : 'no',
      });
    }
  }

  ngOnInit(): void {
    this.service.plans().subscribe({
      next: (p) => this.plans.set(p),
      error: (err) => this.loadError.set(apiErrorMessage(err)),
    });
  }

  protected errors() {
    const c = this.form.controls;
    return collectErrors([
      { id: 'plan-' + (this.plans()[0]?.id ?? 'essential'), label: 'Plan', control: c.planId },
      { id: 'coverageAmount', label: 'Coverage amount', control: c.coverageAmount },
      { id: 'termYears', label: 'Term length', control: c.termYears },
      { id: 'smoker-no', label: 'Tobacco use answer', control: c.smoker },
    ]).map((i) => (i.id.startsWith('plan-') ? { ...i, message: 'Choose a plan' } : i.id === 'smoker-no' ? { ...i, message: 'Select whether you have used tobacco in the last 12 months' } : i));
  }

  protected showError(name: 'planId' | 'smoker'): boolean {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || this.submitted());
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
      .saveCoverage({
        planId: v.planId,
        coverageAmount: Number(v.coverageAmount),
        termYears: Number(v.termYears),
        smoker: v.smoker === 'yes',
      })
      .subscribe({
        next: () => void this.router.navigateByUrl('/beneficiary'),
        error: (err) => {
          this.busy.set(false);
          this.serverError.set(apiErrorMessage(err));
        },
      });
  }
}
