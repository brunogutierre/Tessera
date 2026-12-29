// A copy of the Angular library's number-format.ts: the packages share no runtime code, and
// contract/number-cases.ts runs the same cases against both copies.
/**
 * The `Intl.NumberFormat` options a number field accepts: the formats whose text can be read back
 * into the same number. Compact notation and sign display are left out on purpose.
 */
export type NumberFormat = Pick<
  Intl.NumberFormatOptions,
  | 'style'
  | 'currency'
  | 'currencyDisplay'
  | 'unit'
  | 'unitDisplay'
  | 'minimumFractionDigits'
  | 'maximumFractionDigits'
  | 'useGrouping'
>;

/** `value` as the locale writes it, or `''` for no value. */
export function formatNumber(
  value: number | null,
  locale: string,
  format: NumberFormat = {},
): string {
  if (value === null || !Number.isFinite(value)) return '';
  return new Intl.NumberFormat(locale, format).format(value);
}

/**
 * Reads text typed in `locale` back into a number: `null` for empty text, `NaN` when it is not a
 * number. Accepts what the formatter writes ("1 234,50 $", "12 %", "5 km") and what people type:
 * no grouping, any spaces, "-" or "−" for minus, the currency symbol or code, and in a locale with
 * a comma decimal and a space group (fr-CA), a "." decimal from a numeric keypad.
 */
export function parseNumber(
  text: string,
  locale: string,
  format: NumberFormat = {},
): number | null {
  const formatter = new Intl.NumberFormat(locale, format);
  // The separators belong to the locale; a sample with a fraction always shows the decimal, which
  // the field's own format may not (a whole percentage).
  let group = '';
  let decimal = '.';
  let minus = '-';
  const sample = new Intl.NumberFormat(locale, { minimumFractionDigits: 1, useGrouping: true });
  for (const part of sample.formatToParts(-12345.6)) {
    if (part.type === 'group') group = part.value;
    else if (part.type === 'decimal') decimal = part.value;
    else if (part.type === 'minusSign') minus = part.value;
  }
  const affixes = new Set<string>();
  for (const part of formatter.formatToParts(-12345.6)) {
    if (['currency', 'percentSign', 'unit', 'literal'].includes(part.type)) {
      affixes.add(part.value.replace(/\s/g, ''));
    }
  }
  if (format.currency) {
    affixes.add(format.currency);
    affixes.add('$');
  }

  // JavaScript's \s covers the no-break spaces Intl uses (U+00A0, U+202F).
  let clean = text.replace(/\s/g, '');
  if (!clean) return null;
  for (const affix of [...affixes].filter(Boolean).sort((a, b) => b.length - a.length)) {
    clean = clean.split(affix).join('').split(affix.toLowerCase()).join('');
  }
  clean = clean
    .split(minus)
    .join('-')
    .replace(/\u2212/g, '-');
  if (group && !/\s/.test(group)) clean = clean.split(group).join('');
  if (decimal !== '.') {
    // A "." is only a decimal where it cannot be a group separator.
    if (/\s/.test(group) || group === '') clean = clean.replace(/\./g, decimal);
    clean = clean.split(decimal).join('.');
  }
  if (!/^-?\d*\.?\d*$/.test(clean) || !/\d/.test(clean)) return NaN;

  const percent = format.style === 'percent';
  const { maximumFractionDigits = 0 } = formatter.resolvedOptions();
  // What is stored is what is shown: round to the digits the format displays, half away from
  // zero. Shifting the decimal text by exponents keeps 1.005 from rounding down as a float would;
  // a percentage is then divided by 100.
  const sign = clean.startsWith('-') ? -1 : 1;
  const shifted = Math.round(Math.abs(Number(`${clean}e${String(maximumFractionDigits)}`)));
  const exponent = maximumFractionDigits + (percent ? 2 : 0);
  return sign * Number(`${String(shifted)}e-${String(exponent)}`) + 0; // + 0 turns -0 into 0
}

/** Decimal places of `value` as written in JavaScript ("0.25" has 2). */
function places(value: number): number {
  return (String(value).split('.')[1] ?? '').length;
}

/**
 * `value` moved by `count` steps, clamped to `min` and `max`. An empty value starts from `min`,
 * or 0. Rounded to the decimals of the value and step, so 0.1 + 0.2 stays 0.3.
 */
export function stepNumber(
  value: number | null,
  count: number,
  step: number,
  min?: number | null,
  max?: number | null,
): number {
  const start = value ?? min ?? 0;
  const raw = start + count * step;
  const rounded = Number(raw.toFixed(Math.max(places(start), places(step))));
  return clampNumber(rounded, min, max);
}

export function clampNumber(value: number, min?: number | null, max?: number | null): number {
  if (min != null && value < min) return min;
  if (max != null && value > max) return max;
  return value;
}
