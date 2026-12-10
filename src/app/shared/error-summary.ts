import { ChangeDetectionStrategy, Component, ElementRef, inject, input } from '@angular/core';
import { SummaryItem } from '../core/form-errors';

/** "There is a problem" box listing every error with links to the fields. Call focus() after a failed submit. */
@Component({
  selector: 'app-error-summary',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    @if (items().length) {
      <div class="alert alert--error" role="alert" tabindex="-1" aria-labelledby="error-summary-title" #box>
        <h2 id="error-summary-title">There is a problem</h2>
        <ul>
          @for (item of items(); track item.id) {
            <li>
              <a [href]="'#' + item.id" (click)="go($event, item.id)">{{ item.message }}</a>
            </li>
          }
        </ul>
      </div>
    }
  `,
})
export class ErrorSummaryComponent {
  readonly items = input.required<SummaryItem[]>();
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  focus(): void {
    // wait one frame so the summary has been rendered
    requestAnimationFrame(() => this.host.nativeElement.querySelector<HTMLElement>('[role=alert]')?.focus());
  }

  go(event: Event, id: string): void {
    event.preventDefault();
    const target = document.getElementById(id);
    target?.focus();
    target?.scrollIntoView({ block: 'center' });
  }
}
