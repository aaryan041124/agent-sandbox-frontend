import { logout } from '../core/auth';
import { useEnrollment } from '../core/enrollment';
import { currency, currency0, mediumDate } from '../core/format';
import { Stepper } from '../shared/Stepper';

export function ConfirmationPage() {
  const en = useEnrollment();
  return (
    <>
      <Stepper current="confirmation" />
      <div className="card">
        <h1>Application submitted</h1>
        {en && (
          <>
            <div className="alert alert--success" role="status">
              {`Thank you, ${en.personalInfo?.firstName ?? ''}. We have received your application.`}
            </div>

            <div className="confirmation-number">
              <span id="conf-label">Confirmation number</span>
              <strong aria-labelledby="conf-label">{en.confirmationNumber}</strong>
            </div>

            <dl className="facts">
              <div>
                <dt>Submitted</dt>
                <dd>{mediumDate(en.submittedAt)}</dd>
              </div>
              <div>
                <dt>Plan</dt>
                <dd className="cap">{`${en.coverage?.planId ?? ''}, ${en.coverage?.termYears ?? ''}-year term`}</dd>
              </div>
              <div>
                <dt>Coverage amount</dt>
                <dd>{currency0(en.coverage?.coverageAmount)}</dd>
              </div>
              <div>
                <dt>Monthly premium</dt>
                <dd>{currency(en.monthlyPremium)}</dd>
              </div>
              <div>
                <dt>Beneficiaries</dt>
                <dd>{en.beneficiaries.length}</dd>
              </div>
            </dl>

            <h2>What happens next</h2>
            <ol className="next">
              <li>We review your application, usually within 2 business days.</li>
              <li>You will receive our decision at your account email.</li>
              <li>Keep your confirmation number for any questions.</li>
            </ol>
          </>
        )}
        <div className="actions">
          <button type="button" className="btn btn--secondary" onClick={() => window.print()}>
            Print this page
          </button>
          <button type="button" className="btn btn--primary" onClick={() => void logout()}>
            Sign out
          </button>
        </div>
      </div>
    </>
  );
}
