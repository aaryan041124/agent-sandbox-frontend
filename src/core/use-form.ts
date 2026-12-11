import { useCallback, useState } from 'react';
import { validate, Validators, type ValidationErrors, type Validator } from './validators';

export type FormConfig<T> = { [K in keyof T]: Validator[] };

/**
 * Small reactive-forms equivalent: values, "touched" (set on blur or on submit) and validation
 * derived on every render, so validators may change between renders (as in the sign-in mode switch).
 */
export function useForm<T extends Record<string, unknown>>(initial: T, config: FormConfig<T>) {
  const [values, setValues] = useState<T>(initial);
  const [touched, setTouched] = useState<Partial<Record<keyof T, boolean>>>({});

  const errors = (name: keyof T): ValidationErrors | null => validate(values[name], config[name]);
  const names = Object.keys(config) as (keyof T)[];

  const setValue = useCallback(<K extends keyof T>(name: K, value: T[K]) => {
    setValues((v) => ({ ...v, [name]: value }));
  }, []);

  return {
    values,
    setValue,
    patch: (partial: Partial<T>) => setValues((v) => ({ ...v, ...partial })),
    errors,
    invalid: (name: keyof T) => errors(name) !== null,
    isRequired: (name: keyof T) => config[name].includes(Validators.required),
    touched: (name: keyof T) => !!touched[name],
    touch: (name: keyof T) => setTouched((t) => ({ ...t, [name]: true })),
    markAllAsTouched: () =>
      setTouched(Object.fromEntries(names.map((n) => [n, true])) as Record<keyof T, boolean>),
    markAsUntouched: () => setTouched({}),
    /** Message to show inline: only once the field has been touched. */
    message: (
      name: keyof T,
      label: string,
      messageOf: (e: ValidationErrors | null, l: string) => string,
    ) => (touched[name] ? messageOf(errors(name), label) : ''),
    /** Props for a text-like input or select bound to a string field. */
    bind: (name: keyof T) => ({
      name: String(name),
      value: (values[name] ?? '') as string,
      onChange: (e: { target: { value: string } }) => setValue(name, e.target.value as T[keyof T]),
      onBlur: () => setTouched((t) => ({ ...t, [name]: true })),
    }),
  };
}
