import { describe, expect, it } from 'vitest';
import { currency, currency0, longDateUtc, mediumDate } from './format';

describe('format (Angular pipe equivalents)', () => {
  it('formats currency like the currency pipe', () => {
    expect(currency0(250000)).toBe('$250,000');
    expect(currency(36)).toBe('$36.00');
    expect(currency(null)).toBe('');
  });

  it('formats dates like the date pipe', () => {
    expect(longDateUtc('1988-05-20')).toBe('May 20, 1988');
    // narrow no-break space before AM/PM, as Angular's en locale
    expect(mediumDate(new Date(2026, 11, 10, 16, 29, 53).toISOString())).toBe(
      'Dec 10, 2026, 4:29:53\u202fPM',
    );
    expect(mediumDate(null)).toBe('');
  });
});
