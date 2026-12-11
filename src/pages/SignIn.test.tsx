import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { session } from '../core/session';
import { SignInPage } from './SignIn';

function renderSignIn() {
  const router = createMemoryRouter(
    [
      { path: '/signin', element: <SignInPage /> },
      { path: '/personal-info', element: <h1>Personal information</h1> },
    ],
    { initialEntries: ['/signin'] },
  );
  render(<RouterProvider router={router} />);
  return router;
}

const json = (status: number, body: unknown) =>
  Promise.resolve(
    new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }),
  );

afterEach(() => {
  vi.unstubAllGlobals();
  session.set(null);
});

describe('SignInPage', () => {
  it('shows an error summary and inline errors on an empty submit', async () => {
    renderSignIn();
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    const summary = screen.getByRole('alert');
    expect(summary).toHaveTextContent('There is a problem');
    expect(summary).toHaveTextContent('Enter email address');
    expect(summary).toHaveTextContent('Enter password');
    expect(screen.getByLabelText('Email address')).toHaveAttribute('aria-invalid', 'true');
  });

  it('switches to registration, requiring a name and an 8-character password', async () => {
    renderSignIn();
    await userEvent.click(screen.getByRole('button', { name: 'Create an account' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Create your account');
    await userEvent.type(screen.getByLabelText('Email address'), 'a@b.co');
    await userEvent.type(screen.getByLabelText('Password'), 'short');
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Enter full name');
    expect(screen.getByRole('alert')).toHaveTextContent('Password must be at least 8 characters');
  });

  it('shows the server message when sign-in fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        json(401, { status: 401, message: 'Incorrect email or password', fieldErrors: {} }),
      ),
    );
    renderSignIn();
    await userEvent.type(screen.getByLabelText('Email address'), 'demo@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'wrong');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('Incorrect email or password')).toBeInTheDocument();
    expect(session.get()).toBeNull();
  });

  it('stores the session and continues to personal info on success', async () => {
    const fetchMock = vi.fn(() =>
      json(200, { token: 't0k', email: 'demo@example.com', fullName: 'Demo User' }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const router = renderSignIn();
    await userEvent.type(screen.getByLabelText('Email address'), 'demo@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'Password123!');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/personal-info'));
    expect(session.get()?.fullName).toBe('Demo User');
    expect(JSON.parse(sessionStorage.getItem('insurance.session')!).token).toBe('t0k');
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('/api/auth/login');
    expect((init.headers as Record<string, string>)['Authorization']).toBeUndefined();
  });
});
