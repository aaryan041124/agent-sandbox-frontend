import { redirect, type LoaderFunction } from 'react-router';
import { enrollmentApi } from './enrollment';
import { HttpError } from './http';
import type { Enrollment } from './models';
import { session } from './session';

export type Step = 'personal-info' | 'coverage' | 'beneficiary' | 'review' | 'confirmation';

/** Which earlier sections must be complete before a step can be opened. */
export function missingPrerequisite(step: Step, e: Enrollment): Step | null {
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

/** Where a step should redirect to, or null to allow it. Same rules as the Angular stepGuard. */
export function stepRedirect(step: Step, e: Enrollment): string | null {
  if (step === 'confirmation') {
    return e.status === 'SUBMITTED' ? null : '/personal-info';
  }
  if (e.status === 'SUBMITTED') {
    return '/confirmation';
  }
  const missing = missingPrerequisite(step, e);
  return missing ? '/' + missing : null;
}

/** Route loader guarding a step: requires sign-in, loads the enrolment, blocks skipping ahead and editing after submission. */
export function stepLoader(step: Step): LoaderFunction {
  return async () => {
    if (session.get() === null) {
      throw redirect('/signin');
    }
    let e: Enrollment;
    try {
      e = await enrollmentApi.load();
    } catch (err) {
      throw redirect(
        err instanceof HttpError && err.status === 401 ? '/signin?expired=1' : '/signin',
      );
    }
    const target = stepRedirect(step, e);
    if (target) throw redirect(target);
    return null;
  };
}
