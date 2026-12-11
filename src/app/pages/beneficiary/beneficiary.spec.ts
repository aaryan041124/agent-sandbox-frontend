import { FormControl } from '@angular/forms';
import { describe, expect, it } from 'vitest';
import { totalIs100 } from './beneficiary';

describe('totalIs100', () => {
  it('passes when shares total 100', () =>
    expect(totalIs100(new FormControl([{ percentage: 60 }, { percentage: 40 }]))).toBeNull());
  it('fails otherwise and reports the total', () =>
    expect(totalIs100(new FormControl([{ percentage: 60 }, { percentage: 30 }]))).toEqual({ total: { total: 90 } }));
});
