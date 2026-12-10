import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { AuthService } from '../../core/auth.service';
import { EnrollmentService } from '../../core/enrollment.service';
import { StepperComponent } from '../../shared/stepper';

@Component({
  selector: 'app-confirmation',
  imports: [CurrencyPipe, DatePipe, StepperComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './confirmation.html',
})
export class ConfirmationPage {
  protected readonly auth = inject(AuthService);
  private readonly service = inject(EnrollmentService);
  protected readonly e = computed(() => this.service.enrollment());

  protected print(): void {
    window.print();
  }
}
