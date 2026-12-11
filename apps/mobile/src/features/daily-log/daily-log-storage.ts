import AsyncStorage from '@react-native-async-storage/async-storage';

import { toLocalDateKey } from '@/utils/local-date-key';

import { parseStoredDays, type StoredDays } from './parse-stored-days';
import { DailyLogSchema, type DailyLog } from './types';

// The only module that touches AsyncStorage for logged days.
// Stored shape: a JSON object of DailyLog keyed by date.
export const DAILY_LOG_STORAGE_KEY = 'dailyLog:days:v1';

const listeners = new Set<() => void>();

// Serializes writes so concurrent saves can't overwrite each other's days.
let writeQueue: Promise<void> = Promise.resolve();

async function readStoredDays(): Promise<StoredDays> {
  return parseStoredDays(await AsyncStorage.getItem(DAILY_LOG_STORAGE_KEY));
}

/**
 * Reads the locally stored daily logs.
 *
 * @return A promise resolving to all logged days, ordered from oldest to newest.
 */
export async function getLoggedDays(): Promise<DailyLog[]> {
  const stored = await readStoredDays();
  return Object.values(stored).sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Saves a batch of daily log updates. The batch is rejected if any date is invalid or in the future.
 *
 * @param days An array of updates, each with a local date. Omitted or invalid fields preserve
 * existing values, and null clears a field.
 * @return A promise that resolves after the batch is saved. An empty batch performs no write.
 */
export function saveDays(days: readonly DailyLog[]): Promise<void> {
  const write = writeQueue.then(async () => {
    if (days.length === 0) return;
    const today = toLocalDateKey(new Date());
    const stored = await readStoredDays();
    const next = { ...stored };
    for (const day of days) {
      const { sleep } = day;
      const emptySleep = typeof sleep === 'number' && Number.isFinite(sleep) && sleep <= 0;
      const update = DailyLogSchema.parse({
        ...day,
        sleep: emptySleep ? null : sleep,
      });
      if (update.date > today) throw new Error('Cannot log a future date');

      // Undefined means no update. Null explicitly clears the saved value.
      const fields = Object.fromEntries(Object.entries(update).filter(([, value]) => value !== undefined));
      next[update.date] = { ...next[update.date], ...fields, date: update.date };
    }
    await AsyncStorage.setItem(DAILY_LOG_STORAGE_KEY, JSON.stringify(next));
    listeners.forEach((listener) => listener());
  });
  writeQueue = write.catch(() => { });
  return write;
}

/**
 * Saves one daily log update by merging it into the entry for that date.
 *
 * @param day The local date and fields to update. Pass null to clear a field.
 * @return A promise that resolves after the update is saved.
 */
export function saveDay(day: DailyLog): Promise<void> {
  return saveDays([day]);
}

/**
 * Subscribes to daily log changes.
 *
 * @param listener Callback invoked after logs are saved or deleted.
 * @return A function that unsubscribes the callback.
 */
export function subscribeToDailyLog(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Deletes all locally stored daily logs.
 *
 * The deletion is serialized using the shared write queue, so any save
 * already queued finishes first and cannot restore the deleted logs.
 * @returns A promise that resolves once the logs have been removed and
 * subscribers have been notified.
 */
export function deleteDailyLogs(): Promise<void> {
  //If writeQueue is fulfilled (ensuring Serialization), then remove the daily logs from storage and update all listeners.
  const deletion = writeQueue.then(async () => {
    await AsyncStorage.removeItem(DAILY_LOG_STORAGE_KEY);
    listeners.forEach((listener) => listener());
  });
  //if the deletion fails, keep the queue alive
  writeQueue = deletion.catch(() => { });
  //since deletion is returned, the caller still sees the faliure of deletion if any
  return deletion;
}
