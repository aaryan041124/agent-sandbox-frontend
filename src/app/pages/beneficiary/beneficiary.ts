import { ChangeDetectionStrategy, Component, ViewChild, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { EnrollmentService } from '../../core/enrollment.service';
import { apiErrorMessage, collectErrors, errorMessage } from '../../core/form-errors';
import { ErrorSummaryComponent } from '../../shared/error-summary';
import { FieldComponent } from '../../shared/field';
import { StepperComponent } from '../../shared/stepper';

export const RELATIONSHIPS = ['Spouse', 'Partner', 'Child', 'Parent', 'Sibling', 'Other'];
const MAX_BENEFICIARIES = 5;

export function totalIs100(control: AbstractControl): ValidationErrors | null {
  const rows = control.value as { percentage: number | null }[];
  const total = rows.reduce((sum, r) => sum + (Number(r.percentage) || 0), 0);
  return total === 100 ? null : { total: { total } };
}

@Component({
  selector: 'app-beneficiary',
  imports: [ReactiveFormsModule, RouterLink, FieldComponent, ErrorSummaryComponent, StepperComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './beneficiary.html',
})
export class BeneficiaryPage {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(EnrollmentService);
  private readonly router = inject(Router);

  @ViewChild(ErrorSummaryComponent) private summary?: ErrorSummaryComponent;

  protected readonly relationships = RELATIONSHIPS;
  protected readonly max = MAX_BENEFICIARIES;
  protected readonly submitted = signal(false);
  protected readonly busy = signal(false);
  protected readonly serverError = signal('');
  /** Polite status message for screen readers when rows are added or removed. */
  protected readonly status = signal('');

  protected readonly rows = this.fb.array([this.row(100)], totalIs100);
  protected readonly form = this.fb.group({ rows: this.rows });

  constructor() {
    const saved = this.service.enrollment()?.beneficiaries ?? [];
    if (saved.length) {
      this.rows.clear();
      saved.forEach((b) => this.rows.push(this.row(b.percentage, b.fullName, b.relationship)));
    }
  }

  private row(percentage: number | null = null, fullName = '', relationship = '') {
    return this.fb.nonNullable.group({
      fullName: [fullName, [Validators.required, Validators.maxLength(120)]],
      relationship: [relationship, Validators.required],
      percentage: [percentage as number | null, [Validators.required, Validators.min(1), Validators.max(100)]],
    });
  }

  protected total(): number {
    return this.rows.controls.reduce((sum, r) => sum + (Number(r.controls.percentage.value) || 0), 0);
  }

  protected add(): void {
    if (this.rows.length >= MAX_BENEFICIARIES) return;
    this.rows.push(this.row());
    this.status.set(`Beneficiary ${this.rows.length} added.`);
    // move focus to the new row's first field
    setTimeout(() => document.getElementById(`name-${this.rows.length - 1}`)?.focus());
  }

  protected remove(i: number): void {
    if (this.rows.length <= 1) return;
    this.rows.removeAt(i);
    this.status.set(`Beneficiary ${i + 1} removed. ${this.rows.length} remaining.`);
    setTimeout(() => document.getElementById('add-beneficiary')?.focus());
  }

  protected errors() {
    const fields = this.rows.controls.flatMap((r, i) => [
      { id: `name-${i}`, label: `Beneficiary ${i + 1} full name`, control: r.controls.fullName },
      { id: `rel-${i}`, label: `Beneficiary ${i + 1} relationship`, control: r.controls.relationship },
      { id: `pct-${i}`, label: `Beneficiary ${i + 1} share`, control: r.controls.percentage },
    ]);
    const items = collectErrors(fields);
    if (this.rows.hasError('total') && !items.length) {
      items.push({ id: 'pct-0', message: `Shares must add up to 100% (currently ${this.total()}%)` });
    }
    return items;
  }

  protected totalInvalid(): boolean {
    return this.rows.hasError('total') && (this.submitted() || this.rows.controls.some((r) => r.controls.percentage.touched));
  }

  protected msg(control: AbstractControl, label: string): string {
    return errorMessage(control, label);
  }

  protected submit(): void {
    this.submitted.set(true);
    this.serverError.set('');
    this.form.markAllAsTouched();
    if (this.errors().length) {
      this.summary?.focus();
      return;
    }
    this.busy.set(true);
    this.service
      .saveBeneficiaries(
        this.rows.getRawValue().map((r) => ({
          fullName: r.fullName.trim(),
          relationship: r.relationship,
          percentage: Number(r.percentage),
        })),
      )
      .subscribe({
        next: () => void this.router.navigateByUrl('/review'),
        error: (err) => {
          this.busy.set(false);
          this.serverError.set(apiErrorMessage(err));
        },
      });
  }
}
