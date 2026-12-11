export const STEPS = [
  { key: 'personal-info', label: 'Personal info' },
  { key: 'coverage', label: 'Coverage' },
  { key: 'beneficiary', label: 'Beneficiary' },
  { key: 'review', label: 'Review' },
  { key: 'confirmation', label: 'Confirmation' },
] as const;

export type StepKey = (typeof STEPS)[number]['key'];

/** Mobile: "Step 2 of 5" with a progress bar. Wider screens: full list. Both expose the current step. */
export function Stepper({ current }: { current: StepKey }) {
  const index = STEPS.findIndex((s) => s.key === current);
  return (
    <nav aria-label="Enrolment progress" className="stepper">
      <p className="stepper-summary">
        {`Step ${index + 1} of ${STEPS.length}: `}
        <strong>{STEPS[index].label}</strong>
      </p>
      <div className="stepper-bar" aria-hidden="true">
        <span style={{ width: `${((index + 1) / STEPS.length) * 100}%` }}></span>
      </div>
      <ol className="stepper-list">
        {STEPS.map((s, i) => (
          <li
            key={s.key}
            aria-current={i === index ? 'step' : undefined}
            className={i < index ? 'done' : i === index ? 'current' : undefined}
          >
            <span className="stepper-dot" aria-hidden="true">
              {i < index ? '✓' : i + 1}
            </span>
            <span className="stepper-label">
              {i < index ? `${s.label} ` : s.label}
              {i < index && <span className="visually-hidden">(completed)</span>}
            </span>
          </li>
        ))}
      </ol>
    </nav>
  );
}
