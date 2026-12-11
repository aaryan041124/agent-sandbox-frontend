import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, finalize, of, tap } from 'rxjs';
import { EnrollmentService } from './enrollment.service';
import { AuthResponse } from './models';

const STORAGE_KEY = 'insurance.session';

interface Session {
  token: string;
  email: string;
  fullName: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly enrollment = inject(EnrollmentService);

  // sessionStorage: the session ends when the tab closes
  private readonly session = signal<Session | null>(this.restore());

  readonly isAuthenticated = computed(() => this.session() !== null);
  readonly fullName = computed(() => this.session()?.fullName ?? '');
  readonly token = computed(() => this.session()?.token ?? null);

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>('/api/auth/login', { email, password }).pipe(tap((r) => this.start(r)));
  }

  register(fullName: string, email: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>('/api/auth/register', { fullName, email, password })
      .pipe(tap((r) => this.start(r)));
  }

  /** Revokes the token on the server (best effort), clears local state and shows the sign-out page. */
  logout(): void {
    this.http
      .post('/api/auth/logout', null)
      .pipe(
        catchError(() => of(null)),
        finalize(() => {
          this.clear();
          void this.router.navigateByUrl('/signout');
        }),
      )
      .subscribe();
  }

  /** Drops the local session without calling the server, e.g. after a 401. */
  clear(): void {
    sessionStorage.removeItem(STORAGE_KEY);
    this.session.set(null);
    this.enrollment.reset();
  }

  private start(r: AuthResponse): void {
    const s: Session = { token: r.token, email: r.email, fullName: r.fullName };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    this.enrollment.reset();
    this.session.set(s);
  }

  private restore(): Session | null {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Session) : null;
    } catch {
      return null;
    }
  }
}
