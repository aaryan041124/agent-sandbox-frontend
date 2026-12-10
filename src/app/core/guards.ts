import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService } from './auth.service';
import { Enrollment } from './models';
import { EnrollmentService } from './enrollment.service';

export type Step = 'personal-info' | 'coverage' | 'beneficiary' | 'review' | 'confirmation';

/** Which earlier sections must be complete before a step can be opened. */
function missingPrerequisite(step: Step, e: Enrollment): Step | null {
  const needsCoverage = step === 'beneficiary' || step === 'review';
  const needsBeneficiaries = step === 'review';
  if ((step !== 'personal-info' && !e.personalInfo) || (needsCoverage && !e.coverage)) {
    return !e.personalInfo ? 'personal-info' : 'coverage';
  }
  if (needsBeneficiaries && e.beneficiaries.length === 0) {
    return 'beneficiary';
  }
  return null;
}

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.isAuthenticated() ? true : inject(Router).createUrlTree(['/signin']);
};

/** Guards a step of the enrolment flow: loads the enrolment, blocks skipping ahead and editing after submission. */
export function stepGuard(step: Step): CanActivateFn {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    const service = inject(EnrollmentService);
    if (!auth.isAuthenticated()) {
      return router.createUrlTree(['/signin']);
    }
    return service.load().pipe(
      map((e) => {
        if (step === 'confirmation') {
          return e.status === 'SUBMITTED' ? true : router.createUrlTree(['/personal-info']);
        }
        if (e.status === 'SUBMITTED') {
          return router.createUrlTree(['/confirmation']);
        }
        const missing = missingPrerequisite(step, e);
        return missing ? router.createUrlTree(['/' + missing]) : true;
      }),
      catchError(() => of(router.createUrlTree(['/signin']))),
    );
  };
}
