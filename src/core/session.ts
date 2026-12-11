import { enrollmentStore } from './enrollment-store';
import type { AuthResponse } from './models';
import { createStore } from './store';

const STORAGE_KEY = 'insurance.session';

export interface Session {
  token: string;
  email: string;
  fullName: string;
}

function restore(): Session | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

// sessionStorage: the session ends when the tab closes
export const session = createStore<Session | null>(restore());

export function startSession(r: AuthResponse): void {
  const s: Session = { token: r.token, email: r.email, fullName: r.fullName };
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  enrollmentStore.set(null);
  session.set(s);
}

/** Drops the local session without calling the server, e.g. after a 401. */
export function clearSession(): void {
  sessionStorage.removeItem(STORAGE_KEY);
  session.set(null);
  enrollmentStore.set(null);
}
