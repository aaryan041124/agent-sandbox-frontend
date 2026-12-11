import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export const STEPS = [
  { key: 'personal-info', label: 'Personal info' },
  { key: 'coverage', label: 'Coverage' },
  { key: 'beneficiary', label: 'Beneficiary' },
  { key: 'review', label: 'Review' },
  { key: 'confirmation', label: 'Confirmation' },
] as const;

/** Mobile: "Step 2 of 5" with a progress bar. Wider screens: full list. Both expose the current step. */
@Component({
  selector: 'app-stepper',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav aria-label="Enrolment progress" class="stepper">
      <p class="stepper-summary">
        Step {{ index() + 1 }} of {{ steps.length }}: <strong>{{ steps[index()].label }}</strong>
      </p>
      <div class="stepper-bar" aria-hidden="true">
        <span [style.width.%]="((index() + 1) / steps.length) * 100"></span>
      </div>
      <ol class="stepper-list">
        @for (s of steps; track s.key; let i = $index) {
          <li [attr.aria-current]="i === index() ? 'step' : null" [class.done]="i < index()" [class.current]="i === index()">
            <span class="stepper-dot" aria-hidden="true">{{ i < index() ? '✓' : i + 1 }}</span>
            <span class="stepper-label">
              {{ s.label }}
              @if (i < index()) {
                <span class="visually-hidden">(completed)</span>
              }
            </span>
          </li>
        }
      </ol>
    </nav>
  `,
})
export class StepperComponent {
  readonly current = input.required<(typeof STEPS)[number]['key']>();
  protected readonly steps = STEPS;
  protected readonly index = computed(() => STEPS.findIndex((s) => s.key === this.current()));
}
