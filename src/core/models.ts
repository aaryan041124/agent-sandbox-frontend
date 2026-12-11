export interface AuthResponse {
  token: string;
  email: string;
  fullName: string;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  zip: string;
}

export interface PersonalInfo {
  firstName: string;
  lastName: string;
  dateOfBirth: string; // ISO yyyy-MM-dd
  phone: string;
  address: Address;
}

export interface Coverage {
  planId: string;
  coverageAmount: number;
  termYears: number;
  smoker: boolean;
}

export interface Beneficiary {
  fullName: string;
  relationship: string;
  percentage: number;
}

export interface Plan {
  id: string;
  name: string;
  description: string;
  ratePer1000: number;
  features: string[];
}

export type EnrollmentStatus = 'DRAFT' | 'SUBMITTED';

export interface Enrollment {
  status: EnrollmentStatus;
  personalInfo: PersonalInfo | null;
  coverage: Coverage | null;
  beneficiaries: Beneficiary[];
  monthlyPremium: number | null;
  confirmationNumber: string | null;
  submittedAt: string | null;
}

export interface ApiError {
  status: number;
  message: string;
  fieldErrors: Record<string, string>;
}
