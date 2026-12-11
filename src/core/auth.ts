import { request } from './http';
import type { AuthResponse } from './models';
import { navigate } from './navigation';
import { clearSession, session, startSession } from './session';
import { useStore } from './store';

export async function login(email: string, password: string): Promise<AuthResponse> {
  const r = await request<AuthResponse>('POST', '/api/auth/login', { email, password });
  startSession(r);
  return r;
}

export async function register(
  fullName: string,
  email: string,
  password: string,
): Promise<AuthResponse> {
  const r = await request<AuthResponse>('POST', '/api/auth/register', {
    fullName,
    email,
    password,
  });
  startSession(r);
  return r;
}

/** Revokes the token on the server (best effort), clears local state and shows the sign-out page. */
export async function logout(): Promise<void> {
  try {
    await request('POST', '/api/auth/logout', undefined, { skipUnauthorizedHandling: true });
  } catch {
    // best effort
  } finally {
    clearSession();
    navigate('/signout');
  }
}

export function useSession() {
  const s = useStore(session);
  return { isAuthenticated: s !== null, fullName: s?.fullName ?? '' };
}
