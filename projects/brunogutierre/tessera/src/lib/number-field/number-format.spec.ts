import { tesFormatNumber, tesParseNumber, tesStepNumber } from './number-format';
import type { TesNumberFormat } from './number-format';

const CAD: TesNumberFormat = { style: 'currency', currency: 'CAD' };
const USD: TesNumberFormat = { style: 'currency', currency: 'USD' };
const PERCENT: TesNumberFormat = { style: 'percent', maximumFractionDigits: 1 };

describe('tesParseNumber', () => {
  it('reads plain numbers in English', () => {
    expect(tesParseNumber('1,234.5', 'en-US')).toBe(1234.5);
    expect(tesParseNumber('1234.5', 'en-US')).toBe(1234.5);
    expect(tesParseNumber('  -12 ', 'en-US')).toBe(-12);
    expect(tesParseNumber('−12', 'en-US')).toBe(-12);
  });

  it('reads Canadian French: space groups, comma decimal, and a keypad "."', () => {
    expect(tesParseNumber('1\u202f234,5', 'fr-CA')).toBe(1234.5);
    expect(tesParseNumber('1 234,5', 'fr-CA')).toBe(1234.5);
    expect(tesParseNumber('1234.5', 'fr-CA')).toBe(1234.5);
  });

  it('reads back what the formatter writes', () => {
    for (const [locale, format, value] of [
      ['en-US', USD, -1234.5],
      ['en-CA', CAD, 99.99],
      ['fr-CA', CAD, 1234.56],
      ['fr-CA', PERCENT, 0.125],
      ['en-US', { style: 'unit', unit: 'kilometer' }, 42],
      ['fr-CA', { style: 'unit', unit: 'kilometer-per-hour' }, 90],
    ] as [string, TesNumberFormat, number][]) {
      expect(tesParseNumber(tesFormatNumber(value, locale, format), locale, format)).toBe(value);
    }
  });

  it('accepts the currency symbol or code where people type them', () => {
    expect(tesParseNumber('$12.50', 'en-CA', CAD)).toBe(12.5);
    expect(tesParseNumber('12,50 $', 'fr-CA', CAD)).toBe(12.5);
    expect(tesParseNumber('CAD 12', 'en-CA', CAD)).toBe(12);
  });

  it('turns a percentage into its fraction', () => {
    expect(tesParseNumber('12.5%', 'en-US', PERCENT)).toBe(0.125);
    expect(tesParseNumber('12,5 %', 'fr-CA', PERCENT)).toBe(0.125);
  });

  it('rounds to the digits the format shows', () => {
    expect(tesParseNumber('12.345', 'en-US', USD)).toBe(12.35);
    expect(tesParseNumber('3.7', 'en-US', { maximumFractionDigits: 0 })).toBe(4);
  });

  it('gives null for empty text and NaN for text that is not a number', () => {
    expect(tesParseNumber('', 'en-US')).toBeNull();
    expect(tesParseNumber('   ', 'fr-CA')).toBeNull();
    for (const text of ['abc', '12a', '1.2.3', '-', '1-2', '1,5,5.2.2']) {
      expect(tesParseNumber(text, 'en-US')).toBeNaN();
    }
    expect(tesParseNumber('1,2,3', 'fr-CA')).toBeNaN();
  });
});

describe('tesFormatNumber', () => {
  it('writes the locale form, or nothing for no value', () => {
    expect(tesFormatNumber(1234.5, 'en-US', USD)).toBe('$1,234.50');
    expect(tesFormatNumber(1234.5, 'fr-CA', CAD)).toBe('1\u00a0234,50\u00a0$');
    expect(tesFormatNumber(null, 'en-US')).toBe('');
    expect(tesFormatNumber(Number.NaN, 'en-US')).toBe('');
  });
});

describe('tesStepNumber', () => {
  it('steps without float noise and clamps', () => {
    expect(tesStepNumber(0.1, 1, 0.2)).toBe(0.3);
    expect(tesStepNumber(12.34, 1, 1)).toBe(13.34);
    expect(tesStepNumber(9, 10, 1, 0, 10)).toBe(10);
    expect(tesStepNumber(1, -10, 1, 0, 10)).toBe(0);
  });

  it('starts from the minimum, or 0, when empty', () => {
    expect(tesStepNumber(null, 1, 5, 10)).toBe(15);
    expect(tesStepNumber(null, -1, 1)).toBe(-1);
  });
});
