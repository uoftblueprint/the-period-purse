import AsyncStorage from "@react-native-async-storage/async-storage";

import { parseStoredSettings } from "./parse-stored-settings";
import type { Settings } from "./settings-types";

export const SETTINGS_STORAGE_KEY = "settings:v1";

const listeners = new Set<() => void>();

let writeQueue: Promise<void> = Promise.resolve();

/** The stored settings, or the defaults if nothing valid is stored. */
export async function getSettings(): Promise<Settings> {
  return parseStoredSettings(await AsyncStorage.getItem(SETTINGS_STORAGE_KEY));
}

/**
 * Saves the given fields and keeps the rest as they are. To clear an
 * optional field (periodLength), pass undefined.
 */
export function saveSettings(changes: Partial<Settings>): Promise<void> {
  const write = writeQueue.then(async () => {
    const stored = await getSettings();
    const next: Settings = { ...stored, ...changes };
    await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
    listeners.forEach((listener) => listener());
  });
  // Keep the queue alive if this write fails; the caller still sees the error.
  writeQueue = write.catch(() => {});
  return write;
}

/** Calls `listener` after every successful save or delete. Returns an unsubscribe function. */
export function subscribeToSettings(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Deletes all stored settings, including the setup flag. Goes through the
 * write queue, so a save already queued finishes first and can't restore
 * the deleted settings.
 */
export function deleteSettings(): Promise<void> {
  const deletion = writeQueue.then(async () => {
    await AsyncStorage.removeItem(SETTINGS_STORAGE_KEY);
    listeners.forEach((listener) => listener());
  });
  writeQueue = deletion.catch(() => {});
  return deletion;
}
