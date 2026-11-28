import { Fragment, useState } from 'react';
import { Divider, List, Portal, Snackbar, Switch, useTheme } from 'react-native-paper';

import type { AppTheme } from '@/constants/theme';
import { TRACKING_SETTINGS_TEXT } from '@/utils/accessibility-text';

import { setTrackingPreference, useTrackingPreferences, type TrackedSymptom } from '../tracking-preferences';

/** The symptoms the daily form can hide. Flow and notes are always shown. */
export const TRACKING_SWITCHES: readonly { key: TrackedSymptom; label: string }[] = [
  { key: 'mood', label: 'Mood' },
  { key: 'cramps', label: 'Cramps' },
  { key: 'sleep', label: 'Sleep' },
  { key: 'exercise', label: 'Exercise' },
];

/**
 * One switch per symptom. Turning one off only hides it from the daily form;
 * anything already logged for it is kept and shows again when it's turned back on.
 */
export function TrackingSwitches() {
  const theme = useTheme<AppTheme>();
  const { preferences, isLoading } = useTrackingPreferences();
  const [saveFailed, setSaveFailed] = useState(false);

  const titleStyle = [theme.fonts.bodyMedium, { color: theme.colors.onBackground, fontSize: 15 }];

  return (
    <>
      {TRACKING_SWITCHES.map(({ key, label }) => {
        const on = preferences[key];
        const toggle = () => {
          setTrackingPreference(key, !on).catch(() => setSaveFailed(true));
        };
        return (
          <Fragment key={key}>
            <List.Item
              title={label}
              titleStyle={titleStyle}
              style={{ paddingHorizontal: 0 }}
              disabled={isLoading}
              onPress={toggle}
              accessibilityRole="switch"
              accessibilityLabel={TRACKING_SETTINGS_TEXT.switchLabel(label, on)}
              accessibilityState={{ checked: on, disabled: isLoading }}
              right={() => (
                <Switch
                  value={on}
                  disabled={isLoading}
                  onValueChange={toggle}
                  color={theme.colors.primary}
                  // The row above is the one control screen readers announce.
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                />
              )}
            />
            <Divider style={{ backgroundColor: theme.colors.outlineVariant }} />
          </Fragment>
        );
      })}
      <Portal>
        <Snackbar visible={saveFailed} onDismiss={() => setSaveFailed(false)} duration={6000}>
          {TRACKING_SETTINGS_TEXT.SAVE_ERROR}
        </Snackbar>
      </Portal>
    </>
  );
}
