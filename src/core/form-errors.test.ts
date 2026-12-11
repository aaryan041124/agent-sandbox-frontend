import { describe, expect, it } from 'vitest';
import { apiErrorMessage, collectErrors, errorMessage } from './form-errors';
import { validate, Validators } from './validators';

// Ported from the Angular form-errors.spec.ts
describe('form-errors', () => {
  it('describes a required error with the field label', () => {
    expect(errorMessage(validate('', [Validators.required]), 'First name')).toBe(
      'Enter first name',
    );
  });

  it('returns an empty string for a valid control', () => {
    expect(errorMessage(validate('x', [Validators.required]), 'Name')).toBe('');
  });

  it('collects only invalid fields', () => {
    const items = collectErrors([
      { id: 'a', label: 'A', errors: validate('', [Validators.required]) },
      { id: 'b', label: 'B', errors: validate('ok', [Validators.required]) },
    ]);
    expect(items).toEqual([{ id: 'a', message: 'Enter a' }]);
  });

  it('prefers the server message and handles offline', () => {
    expect(apiErrorMessage({ status: 400, error: { message: 'Bad' } })).toBe('Bad');
    expect(apiErrorMessage({ status: 0 })).toContain('could not reach the server');
  });

  it('uses the same wording as the Angular app for every error kind', () => {
    expect(errorMessage(validate('nope', [Validators.email]), 'Email address')).toBe(
      'Enter email address in the format name@example.com',
    );
    expect(errorMessage(validate('short', [Validators.minLength(8)]), 'Password')).toBe(
      'Password must be at least 8 characters',
    );
    expect(errorMessage(validate(0, [Validators.min(1)]), 'Share (%)')).toBe(
      'Share (%) must be at least 1',
    );
    expect(errorMessage(validate(150, [Validators.max(100)]), 'Share (%)')).toBe(
      'Share (%) must be at most 100',
    );
    expect(errorMessage(validate('123', [Validators.pattern(/^\d{5}$/)]), 'ZIP code')).toBe(
      'Enter a valid zip code',
    );
    expect(errorMessage({ message: 'Custom' }, 'X')).toBe('Custom');
  });
});
