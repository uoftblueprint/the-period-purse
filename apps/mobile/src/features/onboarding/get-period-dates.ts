import { canLogSymptomDate, shiftSymptomDate } from '@/features/logging/symptoms/symptom-draft';

/**
 * The dates of a period that starts on `start` and lasts `length` days,
 * cut off after `today`. Returns [] for an invalid or future start, or a
 * length that is not a whole number of at least 1.
 */
export function getPeriodDates(start: string, length: number, today: string): string[] {
  if (!canLogSymptomDate(start, today)) return [];
  if (!Number.isInteger(length) || length < 1) return [];

  const dates: string[] = [];
  let current = start;
  while (dates.length < length && current <= today) {
    dates.push(current);
    current = shiftSymptomDate(current, 1);
  }
  return dates;
}