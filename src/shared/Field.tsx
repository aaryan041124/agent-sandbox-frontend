import { cloneElement, type ReactElement } from 'react';

interface FieldProps {
  inputId: string;
  label: string;
  hint?: string;
  required: boolean;
  /** Error to show inline ('' when valid or not yet touched). */
  message: string;
  children: ReactElement<Record<string, unknown>>;
}

/**
 * Label + hint + inline error around a single input/select.
 * Wires id, aria-invalid and aria-describedby onto the control so pages stay small.
 */
export function Field({ inputId, label, hint = '', required, message, children }: FieldProps) {
  const describedBy = [hint ? `${inputId}-hint` : '', message ? `${inputId}-error` : '']
    .filter(Boolean)
    .join(' ');
  const control = cloneElement(children, {
    id: inputId,
    'aria-describedby': describedBy || undefined,
    'aria-invalid': message ? 'true' : 'false',
    'aria-required': required ? 'true' : undefined,
  });
  return (
    <div className={message ? 'field field--invalid' : 'field'}>
      <label htmlFor={inputId}>
        {required ? label : `${label} `}
        {!required && <span className="optional">(optional)</span>}
      </label>
      {hint && (
        <p className="hint" id={`${inputId}-hint`}>
          {hint}
        </p>
      )}
      {control}
      {message && (
        <p className="field-error" id={`${inputId}-error`}>
          <span className="visually-hidden">Error:</span>
          {` ${message}`}
        </p>
      )}
    </div>
  );
}
