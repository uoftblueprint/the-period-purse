import { canLogSymptomDate } from '@/features/logging/symptoms/symptom-draft';
import { logPeriodDates } from '@/features/periods';
import { setAllTrackingPreferences, type TrackingPreferences } from '@/features/settings';
import { saveSettings } from '@/features/settings/settings-storage';

import { getPeriodDates } from './get-period-dates';

// TODO(D3): replace with the shared default once the team decides where it lives.
const DEFAULT_PERIOD_LENGTH = 5;

export type OnboardingAnswers = {
  periodLength?: number;
  lastPeriodStart?: string;
  /** Which optional symptoms to track. Flow is always tracked, so it isn't here. */
  symptoms: Omit<TrackingPreferences, 'flow'>;
};

/**
 * Saves everything the intro collected and marks setup as done.
 * Validates first, then writes in order: period dates, tracking preferences,
 * and last the setup flag, so a failure earlier leaves setup not done.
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

  // flow goes last so a caller can never turn it off.
  await setAllTrackingPreferences({ ...symptoms, flow: true });

  await saveSettings({ periodLength, setupDone: true });
}