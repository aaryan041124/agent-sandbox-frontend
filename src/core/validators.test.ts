import { describe, expect, it } from 'vitest';
import { validate, Validators } from './validators';

// Same semantics as Angular's built-in validators
describe('Validators', () => {
  it('required treats empty strings and null as missing, but not 0', () => {
    expect(Validators.required('')).toEqual({ required: true });
    expect(Validators.required(null)).toEqual({ required: true });
    expect(Validators.required(0)).toBeNull();
  });

  it('length, pattern, email and range validators ignore empty values', () => {
    for (const v of [
      Validators.email,
      Validators.minLength(8),
      Validators.pattern(/^x$/),
      Validators.min(1),
      Validators.max(5),
    ]) {
      expect(v('')).toBeNull();
      expect(v(null)).toBeNull();
    }
  });

  it('email uses the Angular expression', () => {
    expect(Validators.email('demo@example.com')).toBeNull();
    expect(Validators.email('a@b')).toBeNull(); // Angular accepts dotless domains
    expect(Validators.email('not-an-email')).toEqual({ email: true });
  });

  it('min/max compare numerically', () => {
    expect(Validators.min(1)(0)).toEqual({ min: { min: 1, actual: 0 } });
    expect(Validators.max(100)(101)).toEqual({ max: { max: 100, actual: 101 } });
    expect(Validators.max(100)(100)).toBeNull();
  });

  it('requiredTrue only accepts true', () => {
    expect(Validators.requiredTrue(false)).toEqual({ required: true });
    expect(Validators.requiredTrue(true)).toBeNull();
  });

  it('validate merges errors and returns null when valid', () => {
    expect(validate('', [Validators.required, Validators.minLength(2)])).toEqual({
      required: true,
    });
    expect(validate('ok', [Validators.required])).toBeNull();
  });
});
