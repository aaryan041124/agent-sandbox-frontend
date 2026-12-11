import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { enrollmentApi, enrollmentStore } from '../core/enrollment';
import {
  apiErrorMessage,
  collectErrors,
  errorMessage,
  type SummaryItem,
} from '../core/form-errors';
import { validate, Validators, type ValidationErrors } from '../core/validators';
import { ErrorSummary } from '../shared/ErrorSummary';
import { Field } from '../shared/Field';
import { Stepper } from '../shared/Stepper';

export const RELATIONSHIPS = ['Spouse', 'Partner', 'Child', 'Parent', 'Sibling', 'Other'];
const MAX_BENEFICIARIES = 5;

type Key = 'fullName' | 'relationship' | 'percentage';

interface Row {
  key: number;
  fullName: string;
  relationship: string;
  percentage: number | null;
  touched: Partial<Record<Key, boolean>>;
}

const RULES = {
  fullName: [Validators.required, Validators.maxLength(120)],
  relationship: [Validators.required],
  percentage: [Validators.required, Validators.min(1), Validators.max(100)],
};

// Stable React keys for rows, so field state follows the row when an earlier one is removed
let nextKey = 0;
const makeRow = (percentage: number | null = null, fullName = '', relationship = ''): Row => ({
  key: nextKey++,
  fullName,
  relationship,
  percentage,
  touched: {},
});

export function totalIs100(rows: { percentage: number | null }[]): ValidationErrors | null {
  const total = rows.reduce((sum, r) => sum + (Number(r.percentage) || 0), 0);
  return total === 100 ? null : { total: { total } };
}

export function BeneficiaryPage() {
  const navigate = useNavigate();
  const [rows, setRows] = useState<Row[]>(() => {
    const saved = enrollmentStore.get()?.beneficiaries ?? [];
    return saved.length
      ? saved.map((b) => makeRow(b.percentage, b.fullName, b.relationship))
      : [makeRow(100)];
  });
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState('');
  /** Polite status message for screen readers when rows are added or removed. */
  const [status, setStatus] = useState('');
  const [focusSignal, setFocusSignal] = useState(0);

  const errorsOf = (row: Row, k: Key) => validate(row[k], RULES[k]);
  const update = (i: number, patch: Partial<Row>) =>
    setRows((rs) => rs.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const touch = (i: number, k: Key) =>
    setRows((rs) =>
      rs.map((r, j) => (j === i ? { ...r, touched: { ...r.touched, [k]: true } } : r)),
    );

  const total = rows.reduce((sum, r) => sum + (Number(r.percentage) || 0), 0);
  const totalError = totalIs100(rows) !== null;

  const add = () => {
    if (rows.length >= MAX_BENEFICIARIES) return;
    const count = rows.length + 1;
    setRows((rs) => [...rs, makeRow()]);
    setStatus(`Beneficiary ${count} added.`);
    // move focus to the new row's first field
    setTimeout(() => document.getElementById(`name-${count - 1}`)?.focus());
  };

  const remove = (i: number) => {
    if (rows.length <= 1) return;
    setRows((rs) => rs.filter((_, j) => j !== i));
    setStatus(`Beneficiary ${i + 1} removed. ${rows.length - 1} remaining.`);
    setTimeout(() => document.getElementById('add-beneficiary')?.focus());
  };

  const errors: SummaryItem[] = collectErrors(
    rows.flatMap((r, i) => [
      { id: `name-${i}`, label: `Beneficiary ${i + 1} full name`, errors: errorsOf(r, 'fullName') },
      {
        id: `rel-${i}`,
        label: `Beneficiary ${i + 1} relationship`,
        errors: errorsOf(r, 'relationship'),
      },
      { id: `pct-${i}`, label: `Beneficiary ${i + 1} share`, errors: errorsOf(r, 'percentage') },
    ]),
  );
  if (totalError && !errors.length) {
    errors.push({ id: 'pct-0', message: `Shares must add up to 100% (currently ${total}%)` });
  }

  const totalInvalid = totalError && (submitted || rows.some((r) => r.touched.percentage));
  const msg = (r: Row, k: Key, label: string) =>
    r.touched[k] ? errorMessage(errorsOf(r, k), label) : '';

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    setServerError('');
    setRows((rs) =>
      rs.map((r) => ({ ...r, touched: { fullName: true, relationship: true, percentage: true } })),
    );
    if (errors.length) {
      // Strict parity with the Angular app: the summary only receives focus if it was already
      // shown before this submit (i.e. from the second failed submit on).
      if (submitted) setFocusSignal((n) => n + 1);
      return;
    }
    setBusy(true);
    try {
      await enrollmentApi.saveBeneficiaries(
        rows.map((r) => ({
          fullName: r.fullName.trim(),
          relationship: r.relationship,
          percentage: Number(r.percentage),
        })),
      );
      navigate('/review');
    } catch (err) {
      setBusy(false);
      setServerError(apiErrorMessage(err));
    }
  };

  return (
    <>
      <Stepper current="beneficiary" />
      <div className="card">
        <h1>Beneficiaries</h1>
        <p className="lead">
          {`Who should receive the benefit? You can name up to ${MAX_BENEFICIARIES} people. Shares must add up to 100%.`}
        </p>

        {serverError && (
          <div className="alert alert--error" role="alert">
            {serverError}
          </div>
        )}
        {submitted && <ErrorSummary items={errors} focusSignal={focusSignal} />}

        <form onSubmit={submit} noValidate>
          <div>
            {rows.map((row, i) => (
              <fieldset className="beneficiary" key={row.key}>
                <legend>{`Beneficiary ${i + 1}`}</legend>
                <Field
                  inputId={'name-' + i}
                  label="Full name"
                  required
                  message={msg(row, 'fullName', 'Full name')}
                >
                  <input
                    type="text"
                    name="fullName"
                    value={row.fullName}
                    onChange={(e) => update(i, { fullName: e.target.value })}
                    onBlur={() => touch(i, 'fullName')}
                    autoComplete="off"
                  />
                </Field>
                <div className="grid">
                  <Field
                    inputId={'rel-' + i}
                    label="Relationship"
                    required
                    message={msg(row, 'relationship', 'Relationship')}
                  >
                    <select
                      name="relationship"
                      value={row.relationship}
                      onChange={(e) => update(i, { relationship: e.target.value })}
                      onBlur={() => touch(i, 'relationship')}
                    >
                      <option value="">Select…</option>
                      {RELATIONSHIPS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field
                    inputId={'pct-' + i}
                    label="Share (%)"
                    required
                    message={msg(row, 'percentage', 'Share (%)')}
                  >
                    <input
                      type="number"
                      name="percentage"
                      value={row.percentage ?? ''}
                      onChange={(e) =>
                        update(i, {
                          percentage: e.target.value === '' ? null : parseFloat(e.target.value),
                        })
                      }
                      onBlur={() => touch(i, 'percentage')}
                      min="1"
                      max="100"
                      step="1"
                      inputMode="numeric"
                    />
                  </Field>
                </div>
                {rows.length > 1 && (
                  <button type="button" className="btn btn--text" onClick={() => remove(i)}>
                    Remove<span className="visually-hidden">{` beneficiary ${i + 1}`}</span>
                  </button>
                )}
              </fieldset>
            ))}
          </div>

          <button
            type="button"
            id="add-beneficiary"
            className="btn btn--secondary"
            onClick={add}
            disabled={rows.length >= MAX_BENEFICIARIES}
          >
            Add another beneficiary
          </button>

          <p
            className={
              'total' + (totalInvalid ? ' total--bad' : '') + (total === 100 ? ' total--ok' : '')
            }
          >
            Total allocated: <strong>{`${total}%`}</strong>
            {total === 100 ? (
              <span> – complete</span>
            ) : (
              <span>{` – ${total < 100 ? 100 - total + '% left to allocate' : total - 100 + '% over'}`}</span>
            )}
          </p>
          <p className="visually-hidden" role="status">
            {status}
          </p>

          <div className="actions">
            <Link className="btn btn--secondary" to="/coverage">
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
