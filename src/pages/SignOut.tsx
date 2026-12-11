import { Link } from 'react-router';

export function SignOutPage() {
  return (
    <div className="card card--narrow">
      <h1>You have been signed out</h1>
      <p className="lead">
        For your security, your session has ended and no personal details are kept in this browser.
      </p>
      <Link className="btn btn--primary btn--block" to="/signin">
        Sign in again
      </Link>
    </div>
  );
}
