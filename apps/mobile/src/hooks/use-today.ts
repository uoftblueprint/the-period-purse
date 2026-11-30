import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { toLocalDateKey } from '@/utils/local-date-key';

/** Refresh at local midnight and after suspension, including clock/timezone changes. */
export function watchLocalDate(onChange: (today: string) => void): () => void {
  let timer: ReturnType<typeof setTimeout>;
  const refresh = () => {
    clearTimeout(timer);
    const now = new Date();
    onChange(toLocalDateKey(now));
    const midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0);
    timer = setTimeout(refresh, Math.max(1, midnight.getTime() - now.getTime()));
  };
  const subscription = AppState.addEventListener('change', (state) => {
    if (state === 'active') refresh();
  });
  refresh();
  return () => {
    clearTimeout(timer);
    subscription.remove();
  };
}

export function useToday(): string {
  const [today, setToday] = useState(() => toLocalDateKey(new Date()));
  useEffect(() => watchLocalDate(setToday), []);
  return today;
}
