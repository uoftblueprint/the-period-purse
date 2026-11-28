import AsyncStorage from '@react-native-async-storage/async-storage';

import { getLoggedDays, saveDay } from '@/features/daily-log';

import { deleteAllTrackingData } from './delete-tracking-data';
import {
  DEFAULT_TRACKING_PREFERENCES,
  TRACKING_PREFERENCES_STORAGE_KEY,
  getTrackingPreferences,
  setAllTrackingPreferences,
  setTrackingPreference,
  subscribeToTrackingPreferences,
} from './tracking-preferences';

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('tracking preferences', () => {
  it('tracks everything when nothing is stored', async () => {
    expect(await getTrackingPreferences()).toEqual(DEFAULT_TRACKING_PREFERENCES);
  });

  it.each(['{not json', '[]', 'null', '"on"'])('falls back to the defaults for corrupt storage %p', async (raw) => {
    await AsyncStorage.setItem(TRACKING_PREFERENCES_STORAGE_KEY, raw);
    expect(await getTrackingPreferences()).toEqual(DEFAULT_TRACKING_PREFERENCES);
  });

  it('keeps valid choices and defaults only the bad or missing ones', async () => {
    await AsyncStorage.setItem(TRACKING_PREFERENCES_STORAGE_KEY, JSON.stringify({ sleep: false, mood: 'no' }));
    expect(await getTrackingPreferences()).toEqual({ ...DEFAULT_TRACKING_PREFERENCES, sleep: false });
  });

  it('turns one symptom off without changing the others', async () => {
    await setTrackingPreference('sleep', false);
    await setTrackingPreference('mood', false);
    expect(await getTrackingPreferences()).toEqual({ ...DEFAULT_TRACKING_PREFERENCES, sleep: false, mood: false });
  });

  it('keeps both choices when two switches change at the same time', async () => {
    await Promise.all([setTrackingPreference('sleep', false), setTrackingPreference('cramps', false)]);
    expect(await getTrackingPreferences()).toEqual({ ...DEFAULT_TRACKING_PREFERENCES, sleep: false, cramps: false });
  });

  it('sets every choice at once, including all off', async () => {
    const allOff = { flow: false, mood: false, sleep: false, cramps: false, exercise: false, ovulation: false };
    await setAllTrackingPreferences(allOff);
    expect(await getTrackingPreferences()).toEqual(allOff);
  });

  it('notifies subscribers after each change', async () => {
    const listener = jest.fn();
    const unsubscribe = subscribeToTrackingPreferences(listener);
    await setTrackingPreference('exercise', false);
    unsubscribe();
    await setTrackingPreference('exercise', true);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('keeps logged data when a symptom is turned off and back on', async () => {
    await saveDay({ date: '2026-01-01', sleep: 420, mood: 'Happy' });
    await setTrackingPreference('sleep', false);
    await setTrackingPreference('sleep', true);
    expect(await getLoggedDays()).toEqual([{ date: '2026-01-01', sleep: 420, mood: 'Happy' }]);
  });

  it('is reset by deleting all tracking data', async () => {
    await setTrackingPreference('mood', false);
    await deleteAllTrackingData();
    expect(await AsyncStorage.getItem(TRACKING_PREFERENCES_STORAGE_KEY)).toBeNull();
    expect(await getTrackingPreferences()).toEqual(DEFAULT_TRACKING_PREFERENCES);
  });
});
