import { getPeriodDates } from './get-period-dates';

const TODAY = '2026-12-03';

describe('getPeriodDates', () => {
  it('returns the requested number of days for a period in the past', () => {
    expect(getPeriodDates('2024-09-10', 5, TODAY)).toEqual([
      '2024-09-10',
      '2024-09-11',
      '2024-09-12',
      '2024-09-13',
      '2024-09-14',
    ]);
  });

  it('cuts a range that would run past today at today', () => {
    expect(getPeriodDates('2026-12-01', 5, TODAY)).toEqual(['2026-12-01', '2026-12-02', '2026-12-03']);
  });

  it('returns only the start date for a length of 1', () => {
    expect(getPeriodDates('2026-12-01', 1, TODAY)).toEqual(['2026-12-01']);
  });

  it('returns only today when the start is today', () => {
    expect(getPeriodDates(TODAY, 5, TODAY)).toEqual([TODAY]);
  });

  it('returns [] for an invalid length', () => {
    expect(getPeriodDates('2026-12-01', 0, TODAY)).toEqual([]);
    expect(getPeriodDates('2026-12-01', 2.5, TODAY)).toEqual([]);
    expect(getPeriodDates('2026-12-01', -1, TODAY)).toEqual([]);
  });

  it('returns [] for an invalid or future start', () => {
    expect(getPeriodDates('2026-12-4', 4, TODAY)).toEqual([]);
    expect(getPeriodDates('abc', 4, TODAY)).toEqual([]);
    expect(getPeriodDates('2026-02-30', 4, TODAY)).toEqual([]);
    expect(getPeriodDates('2026-12-10', 4, TODAY)).toEqual([]);
  });

  it('continues across a month boundary', () => {
    expect(getPeriodDates('2026-01-30', 5, TODAY)).toEqual([
      '2026-01-30',
      '2026-01-31',
      '2026-02-01',
      '2026-02-02',
      '2026-02-03',
    ]);
  });

  it('continues across a year boundary', () => {
    expect(getPeriodDates('2025-12-30', 5, TODAY)).toEqual([
      '2025-12-30',
      '2025-12-31',
      '2026-01-01',
      '2026-01-02',
      '2026-01-03',
    ]);
  });
});