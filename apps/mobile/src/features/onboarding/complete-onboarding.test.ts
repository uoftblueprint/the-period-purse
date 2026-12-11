import AsyncStorage from '@react-native-async-storage/async-storage';

import { getLoggedDays } from '@/features/daily-log';
import { DEFAULT_TRACKING_PREFERENCES, getTrackingPreferences } from '@/features/settings';
import { getSettings } from '@/features/settings/settings-storage';
import { DEFAULT_SETTINGS } from '@/features/settings/settings-types';

import { completeOnboarding, type OnboardingAnswers } from './complete-onboarding';

const TODAY = '2026-12-03';

const NONE: OnboardingAnswers['symptoms'] = {
  mood: false,
  sleep: false,
  cramps: false,
  exercise: false,
  ovulation: false,
};

const loggedDates = async () => (await getLoggedDays()).map((day) => day.date);

// Fresh fake storage for every test (the mock is set up in jest.setup.ts).
beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('completeOnboarding', () => {
  it('logs the period dates, saves the answers and marks setup done', async () => {
    await completeOnboarding(
      { periodLength: 3, lastPeriodStart: '2026-12-01', symptoms: { ...NONE, mood: true } },
      TODAY,
    );

    expect(await loggedDates()).toEqual(['2026-12-01', '2026-12-02', '2026-12-03']);
    expect(await getSettings()).toEqual({ setupDone: true, periodLength: 3 });
    expect(await getTrackingPreferences()).toEqual({ ...NONE, flow: true, mood: true });
  });

  it('logs nothing but still marks setup done when no start date is given', async () => {
    await completeOnboarding({ symptoms: { ...NONE, sleep: true, cramps: true } }, TODAY);

    expect(await loggedDates()).toEqual([]);
    expect(await getSettings()).toEqual({ setupDone: true });
    expect(await getTrackingPreferences()).toEqual({ ...NONE, flow: true, sleep: true, cramps: true });
  });

  it('always tracks flow, even if the caller passes flow: false', async () => {
    const answers = { symptoms: { ...NONE, flow: false } } as unknown as OnboardingAnswers;
    await completeOnboarding(answers, TODAY);

    expect((await getTrackingPreferences()).flow).toBe(true);
  });

  it('uses the default length of 5 days when the length was skipped, without storing it', async () => {
    await completeOnboarding({ lastPeriodStart: '2026-11-20', symptoms: NONE }, TODAY);

    expect(await loggedDates()).toEqual([
      '2026-11-20',
      '2026-11-21',
      '2026-11-22',
      '2026-11-23',
      '2026-11-24',
    ]);
    expect(await getSettings()).toEqual({ setupDone: true });
  });

  it('cuts a period that would run past today at today', async () => {
    await completeOnboarding({ periodLength: 5, lastPeriodStart: '2026-12-02', symptoms: NONE }, TODAY);

    expect(await loggedDates()).toEqual(['2026-12-02', '2026-12-03']);
  });

  it('rejects a start date in the future and writes nothing', async () => {
    await expect(
      completeOnboarding({ lastPeriodStart: '2026-12-10', symptoms: NONE }, TODAY),
    ).rejects.toThrow();

    expect(await loggedDates()).toEqual([]);
    expect(await getSettings()).toEqual(DEFAULT_SETTINGS);
    expect(await getTrackingPreferences()).toEqual(DEFAULT_TRACKING_PREFERENCES);
  });

  it('rejects an invalid start date and writes nothing', async () => {
    await expect(
      completeOnboarding({ lastPeriodStart: '2026-02-30', symptoms: NONE }, TODAY),
    ).rejects.toThrow();

    expect(await getSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it.each([0, -1, 2.5, 32])('rejects the period length %p and writes nothing', async (periodLength) => {
    await expect(
      completeOnboarding({ periodLength, lastPeriodStart: '2026-12-01', symptoms: NONE }, TODAY),
    ).rejects.toThrow();

    expect(await loggedDates()).toEqual([]);
    expect(await getSettings()).toEqual(DEFAULT_SETTINGS);
    expect(await getTrackingPreferences()).toEqual(DEFAULT_TRACKING_PREFERENCES);
  });

  it('leaves setup not done when logging the dates fails', async () => {
    // With a start date, the first AsyncStorage write is the daily log.
    jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('disk full'));

    await expect(
      completeOnboarding({ lastPeriodStart: '2026-12-01', symptoms: NONE }, TODAY),
    ).rejects.toThrow('disk full');

    expect(await getSettings()).toEqual(DEFAULT_SETTINGS);
    expect(await getTrackingPreferences()).toEqual(DEFAULT_TRACKING_PREFERENCES);
  });

  it('leaves setup not done when saving the tracking preferences fails', async () => {
    const setItem = jest.mocked(AsyncStorage.setItem);
    const realSetItem = setItem.getMockImplementation()!;
    // Writes in order: daily log (allowed), tracking preferences (fails), settings (never reached).
    setItem.mockImplementationOnce(realSetItem).mockRejectedValueOnce(new Error('disk full'));

    await expect(
      completeOnboarding({ lastPeriodStart: '2026-12-01', symptoms: NONE }, TODAY),
    ).rejects.toThrow('disk full');

    expect((await getSettings()).setupDone).toBe(false);
  });

  it('leaves setup not done when saving the settings fails, and a retry completes it', async () => {
    const setItem = jest.mocked(AsyncStorage.setItem);
    const realSetItem = setItem.getMockImplementation()!;
    // Writes in order: daily log and tracking preferences (allowed), settings (fails).
    setItem
      .mockImplementationOnce(realSetItem)
      .mockImplementationOnce(realSetItem)
      .mockRejectedValueOnce(new Error('disk full'));
    const answers: OnboardingAnswers = {
      periodLength: 3,
      lastPeriodStart: '2026-12-01',
      symptoms: { ...NONE, mood: true },
    };

    await expect(completeOnboarding(answers, TODAY)).rejects.toThrow('disk full');
    expect((await getSettings()).setupDone).toBe(false);
    expect(await loggedDates()).toEqual(['2026-12-01', '2026-12-02', '2026-12-03']);

    // Retrying finishes the job and doesn't duplicate the days that were already logged.
    await completeOnboarding(answers, TODAY);
    expect((await getSettings()).setupDone).toBe(true);
    expect(await loggedDates()).toEqual(['2026-12-01', '2026-12-02', '2026-12-03']);
    expect((await getTrackingPreferences()).mood).toBe(true);
  });
});