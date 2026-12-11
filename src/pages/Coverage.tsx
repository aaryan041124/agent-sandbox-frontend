import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { enrollmentApi, enrollmentStore } from '../core/enrollment';
import { apiErrorMessage, collectErrors, errorMessage } from '../core/form-errors';
import { currency0 } from '../core/format';
import type { Plan } from '../core/models';
import { useForm } from '../core/use-form';
import { Validators } from '../core/validators';
import { ErrorSummary } from '../shared/ErrorSummary';
import { Field } from '../shared/Field';
import { Stepper } from '../shared/Stepper';

const AMOUNTS = [100_000, 250_000, 500_000, 750_000, 1_000_000];
const TERMS = [10, 15, 20, 30];

const config = {
  planId: [Validators.required],
  coverageAmount: [Validators.required],
  termYears: [Validators.required],
  smoker: [Validators.required], // 'yes' | 'no', so that "not answered" is distinguishable
};

function initialValues() {
  const c = enrollmentStore.get()?.coverage;
  return c
    ? {
        planId: c.planId,
        coverageAmount: c.coverageAmount,
        termYears: c.termYears,
        smoker: c.smoker ? 'yes' : 'no',
      }
    : { planId: '', coverageAmount: 250_000, termYears: 20, smoker: '' };
}

export function CoveragePage() {
  const navigate = useNavigate();
  const form = useForm(initialValues(), config);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loadError, setLoadError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState('');
  const [focusSignal, setFocusSignal] = useState(0);

  useEffect(() => {
    let active = true;
    enrollmentApi.plans().then(
      (p) => active && setPlans(p),
      (err) => active && setLoadError(apiErrorMessage(err)),
    );
    return () => {
      active = false;
    };
  }, []);

  const errors = collectErrors([
    { id: 'plan-' + (plans[0]?.id ?? 'essential'), label: 'Plan', errors: form.errors('planId') },
    { id: 'coverageAmount', label: 'Coverage amount', errors: form.errors('coverageAmount') },
    { id: 'termYears', label: 'Term length', errors: form.errors('termYears') },
    { id: 'smoker-no', label: 'Tobacco use answer', errors: form.errors('smoker') },
  ]).map((i) =>
    i.id.startsWith('plan-')
      ? { ...i, message: 'Choose a plan' }
      : i.id === 'smoker-no'
        ? { ...i, message: 'Select whether you have used tobacco in the last 12 months' }
        : i,
  );

  const showError = (name: 'planId' | 'smoker') =>
    form.invalid(name) && (form.touched(name) || submitted);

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
      await enrollmentApi.saveCoverage({
        planId: v.planId,
        coverageAmount: Number(v.coverageAmount),
        termYears: Number(v.termYears),
        smoker: v.smoker === 'yes',
      });
      navigate('/beneficiary');
    } catch (err) {
      setBusy(false);
      setServerError(apiErrorMessage(err));
    }
  };

  return (
    <>
      <Stepper current="coverage" />
      <div className="card">
        <h1>Choose your coverage</h1>
        <p className="lead">
          Pick a plan, how much cover you need and for how long. Your monthly premium is shown on
          the review page.
        </p>

        {loadError && (
          <div className="alert alert--error" role="alert">
            {loadError}
          </div>
        )}
        {serverError && (
          <div className="alert alert--error" role="alert">
            {serverError}
          </div>
        )}
        {submitted && <ErrorSummary items={errors} focusSignal={focusSignal} />}

        <form onSubmit={submit} noValidate>
          <fieldset aria-describedby={showError('planId') ? 'planId-error' : undefined}>
            <legend>Plan</legend>
            <div className="choices">
              {plans.map((plan) => (
                <label
                  key={plan.id}
                  className={form.values.planId === plan.id ? 'choice choice--selected' : 'choice'}
                >
                  <input
                    type="radio"
                    name="planId"
                    value={plan.id}
                    id={'plan-' + plan.id}
                    checked={form.values.planId === plan.id}
                    onChange={() => form.setValue('planId', plan.id)}
                    onBlur={() => form.touch('planId')}
                  />
                  <span className="choice-body">
                    <span className="choice-title">{plan.name}</span>
                    <span className="choice-text">{plan.description}</span>
                    <ul className="features">
                      {plan.features.map((f) => (
                        <li key={f}>{f}</li>
                      ))}
                    </ul>
                  </span>
                </label>
              ))}
            </div>
            {showError('planId') && (
              <p className="field-error" id="planId-error">
                <span className="visually-hidden">Error:</span>
                {' Choose a plan'}
              </p>
            )}
          </fieldset>

          <div className="grid">
            <Field
              inputId="coverageAmount"
              label="Coverage amount"
              required={form.isRequired('coverageAmount')}
              message={form.message('coverageAmount', 'Coverage amount', errorMessage)}
            >
              <select
                name="coverageAmount"
                value={String(form.values.coverageAmount)}
                onChange={(e) => form.setValue('coverageAmount', Number(e.target.value))}
                onBlur={() => form.touch('coverageAmount')}
              >
                {AMOUNTS.map((a) => (
                  <option key={a} value={a}>
                    {currency0(a)}
                  </option>
                ))}
              </select>
            </Field>
            <Field
              inputId="termYears"
              label="Term length"
              required={form.isRequired('termYears')}
              message={form.message('termYears', 'Term length', errorMessage)}
            >
              <select
                name="termYears"
                value={String(form.values.termYears)}
                onChange={(e) => form.setValue('termYears', Number(e.target.value))}
                onBlur={() => form.touch('termYears')}
              >
                {TERMS.map((t) => (
                  <option key={t} value={t}>
                    {`${t} years`}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <fieldset aria-describedby={showError('smoker') ? 'smoker-error' : undefined}>
            <legend>Have you used tobacco or nicotine products in the last 12 months?</legend>
            <div className="inline-choices">
              {(['no', 'yes'] as const).map((v) => (
                <label className="radio" key={v}>
                  <input
                    type="radio"
                    name="smoker"
                    value={v}
                    id={'smoker-' + v}
                    checked={form.values.smoker === v}
                    onChange={() => form.setValue('smoker', v)}
                    onBlur={() => form.touch('smoker')}
                  />
                  {v === 'no' ? ' No' : ' Yes'}
                </label>
              ))}
            </div>
            {showError('smoker') && (
              <p className="field-error" id="smoker-error">
                <span className="visually-hidden">Error:</span>
                {' Select whether you have used tobacco in the last 12 months'}
              </p>
            )}
          </fieldset>

          <div className="actions">
            <Link className="btn btn--secondary" to="/personal-info">
              Back
            </Link>
            <button className="btn btn--primary" type="submit" disabled={busy}>
              {busy ? 'Saving…' : 'Save and continue'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
