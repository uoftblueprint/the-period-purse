import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { z } from 'zod';

/**
 * The only module that touches AsyncStorage for tracking choices: which
 * symptoms the user logs. Turning a symptom off only hides it; days already
 * logged keep their values.
 */
export const TRACKING_PREFERENCES_STORAGE_KEY = 'trackingPreferences:v1';

export const TRACKED_SYMPTOMS = ['flow', 'mood', 'sleep', 'cramps', 'exercise', 'ovulation'] as const;
export type TrackedSymptom = (typeof TRACKED_SYMPTOMS)[number];
export type TrackingPreferences = Record<TrackedSymptom, boolean>;

/** Nothing stored means everything is tracked, so existing users see no change. */
export const DEFAULT_TRACKING_PREFERENCES: TrackingPreferences = Object.freeze({
  flow: true, mood: true, sleep: true, cramps: true, exercise: true, ovulation: true,
});

// Each choice falls back to its default on its own, so one bad value keeps the rest.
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

/** Reads the stored choices. Missing or corrupt storage returns the defaults and never throws. */
export async function getTrackingPreferences(): Promise<TrackingPreferences> {
  try {
    return parsePreferences(await AsyncStorage.getItem(TRACKING_PREFERENCES_STORAGE_KEY));
  } catch {
    return { ...DEFAULT_TRACKING_PREFERENCES };
  }
}

function enqueue(write: () => Promise<void>): Promise<void> {
  const next = writeQueue.then(async () => {
    await write();
    listeners.forEach((listener) => listener());
  });
  // Keep the queue alive if this write fails; the caller still sees the error.
  writeQueue = next.catch(() => { });
  return next;
}

/** Turns one symptom on or off, keeping the others. */
export function setTrackingPreference(symptom: TrackedSymptom, on: boolean): Promise<void> {
  return enqueue(async () => {
    const current = await getTrackingPreferences();
    await AsyncStorage.setItem(TRACKING_PREFERENCES_STORAGE_KEY, JSON.stringify({ ...current, [symptom]: on }));
  });
}

/** Replaces every choice at once (used by onboarding). Turning everything off is allowed. */
export function setAllTrackingPreferences(next: TrackingPreferences): Promise<void> {
  return enqueue(() => AsyncStorage.setItem(TRACKING_PREFERENCES_STORAGE_KEY, JSON.stringify(next)));
}

/** Removes the stored choices, so the defaults apply again. Registered in DATA_DELETERS. */
export function deleteTrackingPreferences(): Promise<void> {
  return enqueue(() => AsyncStorage.removeItem(TRACKING_PREFERENCES_STORAGE_KEY));
}

/** Calls `listener` after every successful write. Returns an unsubscribe function. */
export function subscribeToTrackingPreferences(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Current choices, updated right away whenever any screen changes them. */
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
