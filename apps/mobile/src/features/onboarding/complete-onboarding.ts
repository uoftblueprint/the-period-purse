import { canLogSymptomDate } from '@/features/logging/symptoms/symptom-draft';
import { logPeriodDates } from '@/features/periods';
import { saveSettings } from '@/features/settings/settings-storage';
import type { SymptomPreference } from '@/features/settings/settings-types';

import { getPeriodDates } from './get-period-dates';

// TODO(D3): replace with the shared default once the team decides where it lives.
const DEFAULT_PERIOD_LENGTH = 5;

export type OnboardingAnswers = {
  periodLength?: number;
  lastPeriodStart?: string;
  symptoms: SymptomPreference[];
};

/**
 * Saves everything the intro collected and marks setup as done.
 * Validates first, logs the last period's dates, and sets the setup flag
 * in the final write, so a failure earlier leaves setup not done.
 */
export async function completeOnboarding(answers: OnboardingAnswers, today: string): Promise<void> {
  const { periodLength, lastPeriodStart, symptoms } = answers;

  // Validate everything before writing anything.
  if (lastPeriodStart !== undefined && !canLogSymptomDate(lastPeriodStart, today)) {
    throw new Error('The last period start date cannot be logged');
  }
  if (
    periodLength !== undefined &&
    (!Number.isInteger(periodLength) || periodLength < 1 || periodLength > 31)
  ) {
    throw new Error('The period length must be a whole number from 1 to 31');
  }

  if (lastPeriodStart !== undefined) {
    const dates = getPeriodDates(lastPeriodStart, periodLength ?? DEFAULT_PERIOD_LENGTH, today);
    await logPeriodDates(dates, []);
  }

  await saveSettings({ periodLength, symptoms: [...new Set(symptoms)], setupDone: true });
}