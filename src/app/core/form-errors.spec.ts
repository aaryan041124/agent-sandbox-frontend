import { FormControl, Validators } from '@angular/forms';
import { describe, expect, it } from 'vitest';
import { apiErrorMessage, collectErrors, errorMessage } from './form-errors';

describe('form-errors', () => {
  it('describes a required error with the field label', () => {
    expect(errorMessage(new FormControl('', Validators.required), 'First name')).toBe('Enter first name');
  });

  it('returns an empty string for a valid control', () => {
    expect(errorMessage(new FormControl('x', Validators.required), 'Name')).toBe('');
  });

  it('collects only invalid fields', () => {
    const items = collectErrors([
      { id: 'a', label: 'A', control: new FormControl('', Validators.required) },
      { id: 'b', label: 'B', control: new FormControl('ok', Validators.required) },
    ]);
    expect(items).toEqual([{ id: 'a', message: 'Enter a' }]);
  });

  it('prefers the server message and handles offline', () => {
    expect(apiErrorMessage({ status: 400, error: { message: 'Bad' } })).toBe('Bad');
    expect(apiErrorMessage({ status: 0 })).toContain('could not reach the server');
  });
});
