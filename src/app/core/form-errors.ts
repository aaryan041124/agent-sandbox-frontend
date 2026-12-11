import { AbstractControl } from '@angular/forms';

/** Human-readable message for the first error on a control, or '' if valid. */
export function errorMessage(control: AbstractControl, label: string): string {
  const e = control.errors;
  if (!e) return '';
  if (e['required']) return `Enter ${label.toLowerCase()}`;
  if (e['email']) return `Enter ${label.toLowerCase()} in the format name@example.com`;
  if (e['minlength']) return `${label} must be at least ${e['minlength'].requiredLength} characters`;
  if (e['maxlength']) return `${label} must be at most ${e['maxlength'].requiredLength} characters`;
  if (e['min']) return `${label} must be at least ${e['min'].min}`;
  if (e['max']) return `${label} must be at most ${e['max'].max}`;
  if (e['pattern'] || e['message']) return e['message'] ?? `Enter a valid ${label.toLowerCase()}`;
  return `${label} is not valid`;
}

export interface FieldDef {
  id: string;
  label: string;
  control: AbstractControl;
}

export interface SummaryItem {
  id: string;
  message: string;
}

export function collectErrors(fields: FieldDef[]): SummaryItem[] {
  return fields
    .filter((f) => f.control.invalid)
    .map((f) => ({ id: f.id, message: errorMessage(f.control, f.label) }));
}

export function apiErrorMessage(err: unknown): string {
  const e = err as { status?: number; error?: { message?: string } };
  if (e?.status === 0) return 'We could not reach the server. Check your connection and try again.';
  return e?.error?.message ?? 'Something went wrong. Please try again.';
}
