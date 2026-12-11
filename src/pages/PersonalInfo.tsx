import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { enrollmentApi, enrollmentStore } from '../core/enrollment';
import { apiErrorMessage, collectErrors, errorMessage } from '../core/form-errors';
import { useForm } from '../core/use-form';
import { Validators, type ValidationErrors } from '../core/validators';
import { ErrorSummary } from '../shared/ErrorSummary';
import { Field } from '../shared/Field';
import { Stepper } from '../shared/Stepper';

const MIN_AGE = 18;
const MAX_AGE = 70;

function ageOf(iso: string, today = new Date()): number {
  const [y, m, d] = iso.split('-').map(Number);
  let age = today.getFullYear() - y;
  if (today.getMonth() + 1 < m || (today.getMonth() + 1 === m && today.getDate() < d)) age--;
  return age;
}

export function dobValidator(value: unknown): ValidationErrors | null {
  const v = value as string;
  if (!v) return null; // required handles empty
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return { message: 'Enter a valid date of birth' };
  const age = ageOf(v);
  if (age < 0) return { message: 'Date of birth cannot be in the future' };
  if (age < MIN_AGE || age > MAX_AGE)
    return { message: `Applicants must be between ${MIN_AGE} and ${MAX_AGE} years old` };
  return null;
}

const config = {
  firstName: [Validators.required, Validators.maxLength(60)],
  lastName: [Validators.required, Validators.maxLength(60)],
  dateOfBirth: [Validators.required, dobValidator],
  phone: [Validators.required, Validators.pattern(/^[0-9+()\-\s]{7,20}$/)],
  street: [Validators.required, Validators.maxLength(120)],
  city: [Validators.required, Validators.maxLength(80)],
  state: [Validators.required, Validators.pattern(/^[A-Za-z]{2}$/)],
  zip: [Validators.required, Validators.pattern(/^\d{5}(-\d{4})?$/)],
};

function initialValues() {
  const p = enrollmentStore.get()?.personalInfo;
  return {
    firstName: p?.firstName ?? '',
    lastName: p?.lastName ?? '',
    dateOfBirth: p?.dateOfBirth ?? '',
    phone: p?.phone ?? '',
    street: p?.address.street ?? '',
    city: p?.address.city ?? '',
    state: p?.address.state ?? '',
    zip: p?.address.zip ?? '',
  };
}

const LABELS: Record<keyof typeof config, string> = {
  firstName: 'First name',
  lastName: 'Last name',
  dateOfBirth: 'Date of birth',
  phone: 'Phone number',
  street: 'Street address',
  city: 'City',
  state: 'State',
  zip: 'ZIP code',
};

export function PersonalInfoPage() {
  const navigate = useNavigate();
  const form = useForm(initialValues(), config);
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState('');
  const [focusSignal, setFocusSignal] = useState(0);

  const errors = collectErrors(
    (Object.keys(LABELS) as (keyof typeof config)[]).map((k) => ({
      id: k,
      label: LABELS[k],
      errors: form.errors(k),
    })),
  );

  const field = (name: keyof typeof config, hint?: string) => ({
    inputId: name,
    label: LABELS[name],
    hint,
    required: form.isRequired(name),
    message: form.message(name, LABELS[name], errorMessage),
  });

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
    const v = form.values;
    setBusy(true);
    try {
      await enrollmentApi.savePersonalInfo({
        firstName: v.firstName.trim(),
        lastName: v.lastName.trim(),
        dateOfBirth: v.dateOfBirth,
        phone: v.phone.trim(),
        address: {
          street: v.street.trim(),
          city: v.city.trim(),
          state: v.state.toUpperCase(),
          zip: v.zip.trim(),
        },
      });
      navigate('/coverage');
    } catch (err) {
      setBusy(false);
      setServerError(apiErrorMessage(err));
    }
  };

  return (
    <>
      <Stepper current="personal-info" />
      <div className="card">
        <h1>Personal information</h1>
        <p className="lead">
          Tell us about yourself. All fields are required unless marked optional.
        </p>

        {serverError && (
          <div className="alert alert--error" role="alert">
            {serverError}
          </div>
        )}
        {submitted && <ErrorSummary items={errors} focusSignal={focusSignal} />}

        <form onSubmit={submit} noValidate>
          <fieldset>
            <legend>About you</legend>
            <div className="grid">
              <Field {...field('firstName')}>
                <input type="text" {...form.bind('firstName')} autoComplete="given-name" />
              </Field>
              <Field {...field('lastName')}>
                <input type="text" {...form.bind('lastName')} autoComplete="family-name" />
              </Field>
            </div>
            <div className="grid">
              <Field {...field('dateOfBirth', 'You must be 18 to 70 years old')}>
                <input type="date" {...form.bind('dateOfBirth')} autoComplete="bday" />
              </Field>
              <Field {...field('phone')}>
                <input type="tel" {...form.bind('phone')} autoComplete="tel" inputMode="tel" />
              </Field>
            </div>
          </fieldset>

          <fieldset>
            <legend>Home address</legend>
            <Field {...field('street')}>
              <input type="text" {...form.bind('street')} autoComplete="address-line1" />
            </Field>
            <div className="grid grid--3">
              <Field {...field('city')}>
                <input type="text" {...form.bind('city')} autoComplete="address-level2" />
              </Field>
              <Field {...field('state', '2-letter code, e.g. TX')}>
                <input
                  type="text"
                  {...form.bind('state')}
                  autoComplete="address-level1"
                  maxLength={2}
                  autoCapitalize="characters"
                />
              </Field>
              <Field {...field('zip')}>
                <input
                  type="text"
                  {...form.bind('zip')}
                  autoComplete="postal-code"
                  inputMode="numeric"
                />
              </Field>
            </div>
          </fieldset>

          <div className="actions actions--end">
            <button className="btn btn--primary" type="submit" disabled={busy}>
              {busy ? 'Saving…' : 'Save and continue'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
