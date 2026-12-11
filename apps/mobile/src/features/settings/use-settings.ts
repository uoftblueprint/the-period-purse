import { useEffect, useState } from 'react';

import { getSettings, subscribeToSettings } from './settings-storage';
import type { Settings } from './settings-types';

export type SettingsStatus = 'loading' | 'ready' | 'error';

/**
 * Loads the stored settings and reloads after every save or delete.
 * `settings` is null until the first load succeeds, so check `status`
 * before reading it. Never treat a missing value as "not set up".
 */
export function useSettings() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [attempt, setAttempt] = useState(0);
  const reload = () => setAttempt((count) => count + 1);

  useEffect(() => {
    let active = true;
    let latestRequest = 0;
    const load = () => {
      const request = ++latestRequest;
      getSettings().then(
        (loaded) => {
          if (!active || request !== latestRequest) return;
          setSettings(loaded);
          setError(null);
        },
        (reason: unknown) => {
          if (!active || request !== latestRequest) return;
          setError(reason instanceof Error ? reason : new Error(String(reason)));
        },
      );
    };

    load();
    const unsubscribe = subscribeToSettings(load);
    return () => {
      active = false;
      unsubscribe();
    };
  }, [attempt]);

  const status: SettingsStatus = error ? 'error' : settings ? 'ready' : 'loading';

  return { status, settings, error, reload };
}