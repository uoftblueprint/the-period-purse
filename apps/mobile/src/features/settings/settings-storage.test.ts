import AsyncStorage from '@react-native-async-storage/async-storage';

import { DEFAULT_SETTINGS } from './settings-types';
import {
  deleteSettings,
  getSettings,
  saveSettings,
  SETTINGS_STORAGE_KEY,
  subscribeToSettings,
} from './settings-storage';

// Fresh fake storage for every test (the mock is set up in jest.setup.ts).
beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('settings storage', () => {
  it('returns the defaults when nothing is stored', async () => {
    expect(await getSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it('keeps fields that were not passed to a later save', async () => {
    await saveSettings({ periodLength: 5 });
    await saveSettings({ setupDone: true });
    expect(await getSettings()).toEqual({ setupDone: true, periodLength: 5, symptoms: [] });
  });

  it('clears an optional field when it is saved as undefined', async () => {
    await saveSettings({ periodLength: 5 });
    await saveSettings({ periodLength: undefined });
    expect(await getSettings()).toEqual(DEFAULT_SETTINGS);
    const raw = JSON.parse((await AsyncStorage.getItem(SETTINGS_STORAGE_KEY))!);
    expect(raw).not.toHaveProperty('periodLength');
  });

  it('keeps both fields when two saves start together', async () => {
    await Promise.all([saveSettings({ symptoms: ['mood'] }), saveSettings({ setupDone: true })]);
    expect(await getSettings()).toEqual({ setupDone: true, symptoms: ['mood'] });
  });

  it('notifies listeners on save and delete, and stops after unsubscribe', async () => {
    const listener = jest.fn();
    const unsubscribe = subscribeToSettings(listener);
    await saveSettings({ setupDone: true });
    await deleteSettings();
    expect(listener).toHaveBeenCalledTimes(2);
    unsubscribe();
    await saveSettings({ setupDone: true });
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('resets to the defaults after delete', async () => {
    await saveSettings({ setupDone: true, symptoms: ['sleep'] });
    await deleteSettings();
    expect(await getSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it('returns the defaults when the stored data is corrupted', async () => {
    await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, '{not json');
    expect(await getSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it('a failed save does not block later saves', async () => {
    jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('disk full'));
    await expect(saveSettings({ setupDone: true })).rejects.toThrow('disk full');
    await saveSettings({ periodLength: 4 });
    expect(await getSettings()).toEqual({ ...DEFAULT_SETTINGS, periodLength: 4 });
  });
});