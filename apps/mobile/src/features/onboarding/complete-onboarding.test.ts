import AsyncStorage from '@react-native-async-storage/async-storage';

import { getLoggedDays } from '@/features/daily-log';
import { getSettings } from '@/features/settings/settings-storage';
import { DEFAULT_SETTINGS } from '@/features/settings/settings-types';

import { completeOnboarding, type OnboardingAnswers } from './complete-onboarding';

const TODAY = '2026-12-03';

const loggedDates = async () => (await getLoggedDays()).map((day) => day.date);

// Fresh fake storage for every test (the mock is set up in jest.setup.ts).
beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('completeOnboarding', () => {
  it('logs the period dates, saves the answers and marks setup done', async () => {
    await completeOnboarding(
      { periodLength: 3, lastPeriodStart: '2026-12-01', symptoms: ['mood'] },
      TODAY,
    );

    expect(await loggedDates()).toEqual(['2026-12-01', '2026-12-02', '2026-12-03']);
    expect(await getSettings()).toEqual({ setupDone: true, periodLength: 3, symptoms: ['mood'] });
  });

  it('logs nothing but still marks setup done when no start date is given', async () => {
    await completeOnboarding({ symptoms: ['sleep', 'cramps'] }, TODAY);

    expect(await loggedDates()).toEqual([]);
    expect(await getSettings()).toEqual({ setupDone: true, symptoms: ['sleep', 'cramps'] });
  });

  it('uses the default length of 5 days when the length was skipped, without storing it', async () => {
    await completeOnboarding({ lastPeriodStart: '2026-11-20', symptoms: [] }, TODAY);

    expect(await loggedDates()).toEqual([
      '2026-11-20',
      '2026-11-21',
      '2026-11-22',
      '2026-11-23',
      '2026-11-24',
    ]);
    expect(await getSettings()).toEqual({ setupDone: true, symptoms: [] });
  });

  it('cuts a period that would run past today at today', async () => {
    await completeOnboarding(
      { periodLength: 5, lastPeriodStart: '2026-12-02', symptoms: [] },
      TODAY,
    );

    expect(await loggedDates()).toEqual(['2026-12-02', '2026-12-03']);
  });

  it('removes duplicate symptoms', async () => {
    await completeOnboarding({ symptoms: ['mood', 'sleep', 'mood'] }, TODAY);

    expect((await getSettings()).symptoms).toEqual(['mood', 'sleep']);
  });

  it('rejects a start date in the future and writes nothing', async () => {
    await expect(
      completeOnboarding({ lastPeriodStart: '2026-12-10', symptoms: ['mood'] }, TODAY),
    ).rejects.toThrow();

    expect(await loggedDates()).toEqual([]);
    expect(await getSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it('rejects an invalid start date and writes nothing', async () => {
    await expect(
      completeOnboarding({ lastPeriodStart: '2026-02-30', symptoms: [] }, TODAY),
    ).rejects.toThrow();

    expect(await getSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it.each([0, -1, 2.5, 32])('rejects the period length %p and writes nothing', async (periodLength) => {
    await expect(
      completeOnboarding({ periodLength, lastPeriodStart: '2026-12-01', symptoms: [] }, TODAY),
    ).rejects.toThrow();

    expect(await loggedDates()).toEqual([]);
    expect(await getSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it('leaves setup not done when logging the dates fails', async () => {
    // The first AsyncStorage write is the daily log, so this fails the logging step.
    jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('disk full'));

    await expect(
      completeOnboarding({ lastPeriodStart: '2026-12-01', symptoms: ['mood'] }, TODAY),
    ).rejects.toThrow('disk full');

    expect(await getSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it('leaves setup not done when saving the settings fails, and a retry completes it', async () => {
    const setItem = jest.mocked(AsyncStorage.setItem);
    const realSetItem = setItem.getMockImplementation()!;
    // First write (the daily log) goes through; second write (the settings) fails.
    setItem.mockImplementationOnce(realSetItem).mockRejectedValueOnce(new Error('disk full'));
    const answers: OnboardingAnswers = { periodLength: 3, lastPeriodStart: '2026-12-01', symptoms: [] };

    await expect(completeOnboarding(answers, TODAY)).rejects.toThrow('disk full');
    expect((await getSettings()).setupDone).toBe(false);
    expect(await loggedDates()).toEqual(['2026-12-01', '2026-12-02', '2026-12-03']);

    // Retrying finishes the job and doesn't duplicate the days that were already logged.
    await completeOnboarding(answers, TODAY);
    expect((await getSettings()).setupDone).toBe(true);
    expect(await loggedDates()).toEqual(['2026-12-01', '2026-12-02', '2026-12-03']);
  });
});