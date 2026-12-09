import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { z } from 'zod';

/**
 * Module that touches AsyncStorage for tracking choices.
 * Uses key 'trackingPreferences:v1'
*/
export const TRACKING_PREFERENCES_STORAGE_KEY = 'trackingPreferences:v1';

export const TRACKED_SYMPTOMS = ['flow', 'mood', 'sleep', 'cramps', 'exercise', 'ovulation'] as const;
export type TrackedSymptom = (typeof TRACKED_SYMPTOMS)[number];
export type TrackingPreferences = Record<TrackedSymptom, boolean>;

/** For tracking preferences, nothing stored means everything is tracked */
export const DEFAULT_TRACKING_PREFERENCES: TrackingPreferences = Object.freeze({
  flow: true, mood: true, sleep: true, cramps: true, exercise: true, ovulation: true,
});

const TrackingPreferencesSchema = z.object(Object.fromEntries(
  TRACKED_SYMPTOMS.map((symptom) => [symptom, z.boolean().catch(DEFAULT_TRACKING_PREFERENCES[symptom])]),
) as Record<TrackedSymptom, z.ZodCatch<z.ZodBoolean>>);

const listeners = new Set<() => void>();
let writeQueue: Promise<void> = Promise.resolve();

function parsePreferences(raw: string | null): TrackingPreferences {
  if (!raw) return { ...DEFAULT_TRACKING_PREFERENCES };
  try {
    const parsed = TrackingPreferencesSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : { ...DEFAULT_TRACKING_PREFERENCES };
  } catch {
    return { ...DEFAULT_TRACKING_PREFERENCES };
  }
}

function enqueue(write: () => Promise<void>): Promise<void> {
  const next = writeQueue.then(async () => {
    await write();
    listeners.forEach((listener) => listener());
  });
  writeQueue = next.catch(() => { });
  return next;
}


async function readPreferences(): Promise<TrackingPreferences> {
  return parsePreferences(await AsyncStorage.getItem(TRACKING_PREFERENCES_STORAGE_KEY));
}

/**
 * Reads the stored tracking choices.
 *
 * @return A promise resolving to the choices, with defaults for missing or invalid values.
 * An unreadable store resolves to all defaults.
 */
export async function getTrackingPreferences(): Promise<TrackingPreferences> {
  try {
    return await readPreferences();
  } catch {
    return { ...DEFAULT_TRACKING_PREFERENCES };
  }
}

/**
 * Changes one tracking choice and preserves the others.
 *
 * @param symptom The symptom whose tracking choice to change.
 * @param on Whether tracking is enabled for that symptom.
 * @return A promise that resolves after the change is saved and subscribers are notified.
 */
export function setTrackingPreference(symptom: TrackedSymptom, on: boolean): Promise<void> {
  return enqueue(async () => {
    const current = await readPreferences();
    await AsyncStorage.setItem(TRACKING_PREFERENCES_STORAGE_KEY, JSON.stringify({ ...current, [symptom]: on }));
  });
}

/**
 * Replaces all tracking choices in one write.
 *
 * @param next The complete set of choices to store.
 * @return A promise that resolves after the choices are saved and subscribers are notified.
 */
export function setAllTrackingPreferences(next: TrackingPreferences): Promise<void> {
  return enqueue(() => AsyncStorage.setItem(TRACKING_PREFERENCES_STORAGE_KEY, JSON.stringify(next)));
}

/**
 * Removes the stored choices so subsequent reads use the defaults.
 *
 * @return A promise that resolves after the choices are removed and subscribers are notified.
 */
export function deleteTrackingPreferences(): Promise<void> {
  return enqueue(() => AsyncStorage.removeItem(TRACKING_PREFERENCES_STORAGE_KEY));
}

/**
 * Subscribes to tracking preference changes.
 *
 * @param listener Callback invoked after preferences are saved or deleted.
 * @return A function that unsubscribes the callback.
 */
export function subscribeToTrackingPreferences(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Reads tracking preferences and refreshes them when they change.
 *
 * @return The current preferences and a flag indicating whether the initial read is pending.
 */
export function useTrackingPreferences(): { preferences: TrackingPreferences; isLoading: boolean } {
  const [state, setState] = useState({ preferences: DEFAULT_TRACKING_PREFERENCES, isLoading: true });
  useEffect(() => {
    let active = true;
    let latest = 0;
    const load = () => {
      const request = ++latest;
      getTrackingPreferences().then((preferences) => {
        if (active && request === latest) setState({ preferences, isLoading: false });
      });
    };
    load();
    const unsubscribe = subscribeToTrackingPreferences(load);
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);
  return state;
}
