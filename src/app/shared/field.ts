import {
  AfterContentChecked,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
} from '@angular/core';
import { AbstractControl, Validators } from '@angular/forms';
import { errorMessage } from '../core/form-errors';

/**
 * Label + hint + inline error around a single projected input/select/textarea.
 * Wires id, aria-invalid and aria-describedby onto the control so templates stay small.
 */
@Component({
  selector: 'app-field',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <div class="field" [class.field--invalid]="message()">
      <label [attr.for]="inputId()">
        {{ label() }}
        @if (!required()) {
          <span class="optional">(optional)</span>
        }
      </label>
      @if (hint()) {
        <p class="hint" [id]="inputId() + '-hint'">{{ hint() }}</p>
      }
      <ng-content />
      @if (message()) {
        <p class="field-error" [id]="inputId() + '-error'">
          <span class="visually-hidden">Error:</span> {{ message() }}
        </p>
      }
    </div>
  `,
})
export class FieldComponent implements AfterContentChecked {
  readonly inputId = input.required<string>();
  readonly label = input.required<string>();
  readonly hint = input<string>('');
  readonly control = input.required<AbstractControl>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  required(): boolean {
    return this.control().hasValidator(Validators.required);
  }

  message(): string {
    const c = this.control();
    return c.invalid && c.touched ? errorMessage(c, this.label()) : '';
  }

  ngAfterContentChecked(): void {
    const el = this.host.nativeElement.querySelector('input, select, textarea');
    if (!el) return;
    const id = this.inputId();
    el.id = id;
    const describedBy = [this.hint() ? `${id}-hint` : '', this.message() ? `${id}-error` : '']
      .filter(Boolean)
      .join(' ');
    if (describedBy) el.setAttribute('aria-describedby', describedBy);
    else el.removeAttribute('aria-describedby');
    el.setAttribute('aria-invalid', this.message() ? 'true' : 'false');
    if (this.required()) el.setAttribute('aria-required', 'true');
  }
}
