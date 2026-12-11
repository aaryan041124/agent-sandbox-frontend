/** Equivalents of the Angular currency/date pipes as used in the templates (en-US). */
const usd0 = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
});
const usd2 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

/** `| currency: 'USD' : 'symbol' : '1.0-0'` */
export const currency0 = (v: number | null | undefined) =>
  v === null || v === undefined ? '' : usd0.format(v);
/** `| currency: 'USD'` */
export const currency = (v: number | null | undefined) =>
  v === null || v === undefined ? '' : usd2.format(v);

/** `| date: 'longDate' : 'UTC'`, e.g. May 20, 1988 */
export const longDateUtc = (iso: string | null | undefined) =>
  iso
    ? new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(iso))
    : '';

const mediumFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'medium' });

/**
 * `| date: 'medium'`, e.g. Dec 10, 2026, 4:29:53 PM (local time).
 * Angular's en locale puts a narrow no-break space (U+202F) before AM/PM; browsers' Intl differ, so normalise to it.
 */
export const mediumDate = (iso: string | null | undefined) => {
  if (!iso) return '';
  const parts = mediumFormat.formatToParts(new Date(iso));
  return parts
    .map((p, i) =>
      p.type === 'literal' && parts[i + 1]?.type === 'dayPeriod' ? '\u202f' : p.value,
    )
    .join('');
};
