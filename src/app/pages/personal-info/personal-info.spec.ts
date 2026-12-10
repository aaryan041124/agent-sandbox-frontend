import { FormControl } from '@angular/forms';
import { describe, expect, it } from 'vitest';
import { dobValidator } from './personal-info';

const yearsAgo = (n: number) => {
  const d = new Date();
  d.setFullYear(d.getFullYear() - n);
  return d.toISOString().slice(0, 10);
};

describe('dobValidator', () => {
  it('accepts a 35 year old', () => expect(dobValidator(new FormControl(yearsAgo(35)))).toBeNull());
  it('rejects under 18', () => expect(dobValidator(new FormControl(yearsAgo(10)))?.['message']).toContain('between 18 and 70'));
  it('rejects over 70', () => expect(dobValidator(new FormControl(yearsAgo(90)))).not.toBeNull());
  it('rejects future dates', () => expect(dobValidator(new FormControl(yearsAgo(-1)))?.['message']).toContain('future'));
  it('leaves empty to the required validator', () => expect(dobValidator(new FormControl(''))).toBeNull());
});
