import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { Beneficiary, Coverage, Enrollment, PersonalInfo, Plan } from './models';

@Injectable({ providedIn: 'root' })
export class EnrollmentService {
  private readonly http = inject(HttpClient);

  private readonly state = signal<Enrollment | null>(null);
  readonly enrollment = this.state.asReadonly();
  readonly submitted = computed(() => this.state()?.status === 'SUBMITTED');

  load(): Observable<Enrollment> {
    return this.http.get<Enrollment>('/api/enrollment').pipe(tap((e) => this.state.set(e)));
  }

  plans(): Observable<Plan[]> {
    return this.http.get<Plan[]>('/api/plans');
  }

  savePersonalInfo(body: PersonalInfo): Observable<Enrollment> {
    return this.http.put<Enrollment>('/api/enrollment/personal-info', body).pipe(tap((e) => this.state.set(e)));
  }

  saveCoverage(body: Coverage): Observable<Enrollment> {
    return this.http.put<Enrollment>('/api/enrollment/coverage', body).pipe(tap((e) => this.state.set(e)));
  }

  saveBeneficiaries(beneficiaries: Beneficiary[]): Observable<Enrollment> {
    return this.http
      .put<Enrollment>('/api/enrollment/beneficiaries', { beneficiaries })
      .pipe(tap((e) => this.state.set(e)));
  }

  submit(): Observable<Enrollment> {
    return this.http.post<Enrollment>('/api/enrollment/submit', null).pipe(tap((e) => this.state.set(e)));
  }

  reset(): void {
    this.state.set(null);
  }
}
