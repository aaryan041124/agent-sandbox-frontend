import { request } from './http';
import type { Beneficiary, Coverage, Enrollment, PersonalInfo, Plan } from './models';
import { enrollmentStore } from './enrollment-store';
import { useStore } from './store';

export { enrollmentStore };

const save = (e: Enrollment) => {
  enrollmentStore.set(e);
  return e;
};

export const enrollmentApi = {
  load: () => request<Enrollment>('GET', '/api/enrollment').then(save),
  plans: () => request<Plan[]>('GET', '/api/plans'),
  savePersonalInfo: (body: PersonalInfo) =>
    request<Enrollment>('PUT', '/api/enrollment/personal-info', body).then(save),
  saveCoverage: (body: Coverage) =>
    request<Enrollment>('PUT', '/api/enrollment/coverage', body).then(save),
  saveBeneficiaries: (beneficiaries: Beneficiary[]) =>
    request<Enrollment>('PUT', '/api/enrollment/beneficiaries', { beneficiaries }).then(save),
  submit: () => request<Enrollment>('POST', '/api/enrollment/submit').then(save),
};

export function useEnrollment(): Enrollment | null {
  return useStore(enrollmentStore);
}
