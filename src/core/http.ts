import { navigate } from './navigation';
import { clearSession, session } from './session';

/** Mirrors Angular's HttpErrorResponse: status 0 means the server could not be reached; body is the parsed JSON. */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly error: unknown,
  ) {
    super(`HTTP ${status}`);
  }
}

interface Options {
  /** Skip the global 401 handling (used by logout, which always ends on /signout). */
  skipUnauthorizedHandling?: boolean;
}

/**
 * fetch wrapper with the behaviour of the Angular authInterceptor:
 * adds the bearer token (not on login/register) and, on a 401 from any other call
 * while signed in, clears the session and goes to /signin?expired=1.
 */
export async function request<T>(
  method: string,
  url: string,
  body?: unknown,
  options: Options = {},
): Promise<T> {
  const token = session.get()?.token ?? null;
  const isAuthCall = url.endsWith('/api/auth/login') || url.endsWith('/api/auth/register');

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token && !isAuthCall) headers['Authorization'] = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new HttpError(0, null);
  }

  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!res.ok) {
    if (
      res.status === 401 &&
      !isAuthCall &&
      !options.skipUnauthorizedHandling &&
      session.get() !== null
    ) {
      clearSession();
      navigate('/signin?expired=1');
    }
    throw new HttpError(res.status, data);
  }
  return data as T;
}
