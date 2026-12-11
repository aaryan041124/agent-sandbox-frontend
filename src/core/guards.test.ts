import { describe, expect, it } from 'vitest';
import { stepRedirect } from './guards';
import type { Enrollment } from './models';

const base: Enrollment = {
  status: 'DRAFT',
  personalInfo: null,
  coverage: null,
  beneficiaries: [],
  monthlyPremium: null,
  confirmationNumber: null,
  submittedAt: null,
};
const person = {
  firstName: 'A',
  lastName: 'B',
  dateOfBirth: '1990-01-01',
  phone: '5550100',
  address: { street: 's', city: 'c', state: 'TX', zip: '78701' },
};
const coverage = { planId: 'plus', coverageAmount: 250000, termYears: 20, smoker: false };
const ben = [{ fullName: 'X', relationship: 'Spouse', percentage: 100 }];

describe('stepRedirect (same rules as the Angular stepGuard)', () => {
  it('sends a new applicant back to personal info', () => {
    expect(stepRedirect('personal-info', base)).toBeNull();
    expect(stepRedirect('coverage', base)).toBe('/personal-info');
    expect(stepRedirect('review', base)).toBe('/personal-info');
    expect(stepRedirect('confirmation', base)).toBe('/personal-info');
  });

  it('requires coverage before beneficiaries and beneficiaries before review', () => {
    expect(stepRedirect('beneficiary', { ...base, personalInfo: person })).toBe('/coverage');
    expect(stepRedirect('review', { ...base, personalInfo: person, coverage })).toBe(
      '/beneficiary',
    );
    expect(
      stepRedirect('review', { ...base, personalInfo: person, coverage, beneficiaries: ben }),
    ).toBeNull();
  });

  it('locks every step after submission except confirmation', () => {
    const done: Enrollment = {
      ...base,
      personalInfo: person,
      coverage,
      beneficiaries: ben,
      status: 'SUBMITTED',
    };
    expect(stepRedirect('coverage', done)).toBe('/confirmation');
    expect(stepRedirect('confirmation', done)).toBeNull();
  });
});
