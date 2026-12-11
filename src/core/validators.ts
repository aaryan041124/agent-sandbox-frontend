/**
 * Ports of the Angular built-in validators used by the app, returning the same error objects
 * so that error messages are identical.
 */
export type ValidationErrors = Record<string, unknown>;
export type Validator = (value: unknown) => ValidationErrors | null;

const isEmpty = (v: unknown) =>
  v === null || v === undefined || ((typeof v === 'string' || Array.isArray(v)) && v.length === 0);
const hasLength = (v: unknown): v is { length: number } =>
  v !== null && v !== undefined && typeof (v as { length?: unknown }).length === 'number';

// Same expression as Angular's Validators.email
const EMAIL_REGEXP =
  /^(?=.{1,254}$)(?=.{1,64}@)[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+)*@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

export const Validators = {
  required: ((v) => (isEmpty(v) ? { required: true } : null)) as Validator,
  requiredTrue: ((v) => (v === true ? null : { required: true })) as Validator,
  email: ((v) =>
    isEmpty(v) || EMAIL_REGEXP.test(String(v)) ? null : { email: true }) as Validator,
  minLength:
    (n: number): Validator =>
    (v) =>
      isEmpty(v) || !hasLength(v) || v.length >= n
        ? null
        : { minlength: { requiredLength: n, actualLength: v.length } },
  maxLength:
    (n: number): Validator =>
    (v) =>
      hasLength(v) && v.length > n
        ? { maxlength: { requiredLength: n, actualLength: v.length } }
        : null,
  min:
    (min: number): Validator =>
    (v) => {
      if (isEmpty(v)) return null;
      const n = parseFloat(String(v));
      return !isNaN(n) && n < min ? { min: { min, actual: v } } : null;
    },
  max:
    (max: number): Validator =>
    (v) => {
      if (isEmpty(v)) return null;
      const n = parseFloat(String(v));
      return !isNaN(n) && n > max ? { max: { max, actual: v } } : null;
    },
  pattern:
    (re: RegExp): Validator =>
    (v) =>
      isEmpty(v) || re.test(String(v))
        ? null
        : { pattern: { requiredPattern: String(re), actualValue: v } },
};

export function validate(value: unknown, validators: Validator[]): ValidationErrors | null {
  const merged = validators.reduce<ValidationErrors>(
    (acc, fn) => ({ ...acc, ...(fn(value) ?? {}) }),
    {},
  );
  return Object.keys(merged).length ? merged : null;
}
