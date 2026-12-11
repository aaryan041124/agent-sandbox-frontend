import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { enrollmentApi, useEnrollment } from '../core/enrollment';
import { apiErrorMessage } from '../core/form-errors';
import { currency, currency0, longDateUtc } from '../core/format';
import { ErrorSummary } from '../shared/ErrorSummary';
import { Stepper } from '../shared/Stepper';

export function ReviewPage() {
  const navigate = useNavigate();
  const en = useEnrollment();
  const [consent, setConsent] = useState(false);
  const [consentTouched, setConsentTouched] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState('');
  const [focusSignal, setFocusSignal] = useState(0);

  const consentInvalid = !consent;
  const showConsentError = consentInvalid && (consentTouched || submitted);
  const errors = consentInvalid
    ? [{ id: 'consent', message: 'Confirm that the information is accurate before submitting' }]
    : [];

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    setServerError('');
    setConsentTouched(true);
    if (consentInvalid) {
      // Strict parity with the Angular app: the summary only receives focus if it was already
      // shown before this submit (i.e. from the second failed submit on).
      if (submitted) setFocusSignal((n) => n + 1);
      return;
    }
    setBusy(true);
    try {
      await enrollmentApi.submit();
      navigate('/confirmation');
    } catch (err) {
      setBusy(false);
      setServerError(apiErrorMessage(err));
    }
  };

  const p = en?.personalInfo;
  const c = en?.coverage;

  return (
    <>
      <Stepper current="review" />
      <div className="card">
        <h1>Review your application</h1>
        <p className="lead">
          Check everything below. You can change any section before you submit.
        </p>

        {serverError && (
          <div className="alert alert--error" role="alert">
            {serverError}
          </div>
        )}
        {submitted && <ErrorSummary items={errors} focusSignal={focusSignal} />}

        {en && (
          <>
            <section className="summary" aria-labelledby="h-personal">
              <div className="summary-head">
                <h2 id="h-personal">Personal information</h2>
                <Link to="/personal-info">
                  Change<span className="visually-hidden"> personal information</span>
                </Link>
              </div>
              <dl>
                <div>
                  <dt>Name</dt>
                  <dd>{`${p?.firstName ?? ''} ${p?.lastName ?? ''}`}</dd>
                </div>
                <div>
                  <dt>Date of birth</dt>
                  <dd>{longDateUtc(p?.dateOfBirth)}</dd>
                </div>
                <div>
                  <dt>Phone</dt>
                  <dd>{p?.phone}</dd>
                </div>
                <div>
                  <dt>Address</dt>
                  <dd>{`${p?.address?.street ?? ''}, ${p?.address?.city ?? ''}, ${p?.address?.state ?? ''} ${p?.address?.zip ?? ''}`}</dd>
                </div>
              </dl>
            </section>

            <section className="summary" aria-labelledby="h-coverage">
              <div className="summary-head">
                <h2 id="h-coverage">Coverage</h2>
                <Link to="/coverage">
                  Change<span className="visually-hidden"> coverage</span>
                </Link>
              </div>
              <dl>
                <div>
                  <dt>Plan</dt>
                  <dd className="cap">{c?.planId}</dd>
                </div>
                <div>
                  <dt>Coverage amount</dt>
                  <dd>{currency0(c?.coverageAmount)}</dd>
                </div>
                <div>
                  <dt>Term</dt>
                  <dd>{`${c?.termYears ?? ''} years`}</dd>
                </div>
                <div>
                  <dt>Tobacco use</dt>
                  <dd>{c?.smoker ? 'Yes' : 'No'}</dd>
                </div>
              </dl>
            </section>

            <section className="summary" aria-labelledby="h-ben">
              <div className="summary-head">
                <h2 id="h-ben">Beneficiaries</h2>
                <Link to="/beneficiary">
                  Change<span className="visually-hidden"> beneficiaries</span>
                </Link>
              </div>
              <dl>
                {en.beneficiaries.map((b, i) => (
                  <div key={i}>
                    <dt>{`${b.fullName} (${b.relationship})`}</dt>
                    <dd>{`${b.percentage}%`}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <div className="premium" aria-live="polite">
              <span>Estimated monthly premium</span>
              <strong>{currency(en.monthlyPremium)}</strong>
            </div>
          </>
        )}

        <form onSubmit={submit} noValidate>
          <div className={showConsentError ? 'check check--invalid' : 'check'}>
            <input
              type="checkbox"
              id="consent"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              onBlur={() => setConsentTouched(true)}
              aria-required="true"
              aria-invalid={showConsentError}
              aria-describedby={showConsentError ? 'consent-error' : undefined}
            />
            <label htmlFor="consent">
              I confirm that the information provided is accurate and complete.
            </label>
          </div>
          {showConsentError && (
            <p className="field-error" id="consent-error">
              <span className="visually-hidden">Error:</span>
              {' Confirm that the information is accurate before submitting'}
            </p>
          )}
          <div className="actions">
            <Link className="btn btn--secondary" to="/beneficiary">
              Back
            </Link>
            <button className="btn btn--primary" type="submit" disabled={busy}>
              {busy ? 'Submitting…' : 'Submit application'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
