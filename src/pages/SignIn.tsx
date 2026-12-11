import { useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { login, register } from '../core/auth';
import { apiErrorMessage, collectErrors, errorMessage } from '../core/form-errors';
import { useForm } from '../core/use-form';
import { Validators } from '../core/validators';
import { ErrorSummary } from '../shared/ErrorSummary';
import { Field } from '../shared/Field';

type Mode = 'signin' | 'register';

export function SignInPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [expired] = useState(() => params.has('expired'));

  const [mode, setModeState] = useState<Mode>('signin');
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState('');
  const [focusSignal, setFocusSignal] = useState(0);

  const form = useForm(
    { fullName: '', email: '', password: '' },
    {
      fullName: mode === 'register' ? [Validators.required] : [],
      email: [Validators.required, Validators.email],
      password:
        mode === 'register'
          ? [Validators.required, Validators.minLength(8)]
          : [Validators.required],
    },
  );

  const setMode = (m: Mode) => {
    setModeState(m);
    setSubmitted(false);
    setServerError('');
    form.markAsUntouched();
  };

  const errors = collectErrors([
    ...(mode === 'register'
      ? [{ id: 'fullName', label: 'Full name', errors: form.errors('fullName') }]
      : []),
    { id: 'email', label: 'Email address', errors: form.errors('email') },
    { id: 'password', label: 'Password', errors: form.errors('password') },
  ]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    setServerError('');
    form.markAllAsTouched();
    if (errors.length) {
      // Strict parity with the Angular app: the summary only receives focus if it was already
      // shown before this submit (i.e. from the second failed submit on).
      if (submitted) setFocusSignal((n) => n + 1);
      return;
    }
    const { fullName, email, password } = form.values;
    setBusy(true);
    try {
      if (mode === 'register') await register(fullName.trim(), email, password);
      else await login(email, password);
      navigate('/personal-info');
    } catch (err) {
      setBusy(false);
      setServerError(apiErrorMessage(err));
    }
  };

  return (
    <div className="card card--narrow">
      <h1>{mode === 'signin' ? 'Sign in' : 'Create your account'}</h1>
      <p className="lead">
        {mode === 'signin'
          ? 'Sign in to start or continue your life insurance enrolment.'
          : 'It takes about five minutes to enrol. We save your progress as you go.'}
      </p>

      {expired && (
        <div className="alert alert--info" role="status">
          Your session has expired. Please sign in again.
        </div>
      )}
      {serverError && (
        <div className="alert alert--error" role="alert">
          {serverError}
        </div>
      )}
      {submitted && <ErrorSummary items={errors} focusSignal={focusSignal} />}

      <form onSubmit={submit} noValidate>
        {mode === 'register' && (
          <Field
            inputId="fullName"
            label="Full name"
            required={form.isRequired('fullName')}
            message={form.message('fullName', 'Full name', errorMessage)}
          >
            <input type="text" {...form.bind('fullName')} autoComplete="name" />
          </Field>
        )}
        <Field
          inputId="email"
          label="Email address"
          required={form.isRequired('email')}
          message={form.message('email', 'Email address', errorMessage)}
        >
          <input
            type="email"
            {...form.bind('email')}
            autoComplete="email"
            inputMode="email"
            autoCapitalize="none"
            spellCheck={false}
          />
        </Field>
        <Field
          inputId="password"
          label="Password"
          hint={mode === 'register' ? 'At least 8 characters' : ''}
          required={form.isRequired('password')}
          message={form.message('password', 'Password', errorMessage)}
        >
          <input
            type="password"
            {...form.bind('password')}
            autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
          />
        </Field>

        <button className="btn btn--primary btn--block" type="submit" disabled={busy}>
          {busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}
        </button>
      </form>

      <p className="switch">
        {/* Distinct keys so the clicked button is replaced and focus drops to <body>, as in the Angular app */}
        {mode === 'signin' ? (
          <>
            {'New here? '}
            <button
              key="to-register"
              type="button"
              className="link"
              onClick={() => setMode('register')}
            >
              Create an account
            </button>
          </>
        ) : (
          <>
            {'Already registered? '}
            <button
              key="to-signin"
              type="button"
              className="link"
              onClick={() => setMode('signin')}
            >
              Sign in
            </button>
          </>
        )}
      </p>
      <p className="hint demo">Demo account: demo@example.com / Password123!</p>
    </div>
  );
}
