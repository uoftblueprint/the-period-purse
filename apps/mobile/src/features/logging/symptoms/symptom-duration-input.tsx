import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { HelperText, Text, TextInput, useTheme } from 'react-native-paper';

import type { AppTheme } from '@/constants/theme';
import { MAX_DAILY_MINUTES } from '@/features/daily-log';

import { SYMPTOMS_ACCESSIBILITY_TEXT } from '@/utils/accessibility-text';

const MAX_HOURS = MAX_DAILY_MINUTES / 60;

type Props = {
  /** Total whole minutes, or null when empty. */
  value: number | null;
  /** Names the fields for screen readers, e.g. "Sleep" reads "Sleep hours". */
  label: string;
  disabled?: boolean;
  onChange: (minutes: number | null) => void;
};

type Fields = { hours: string; minutes: string };

const digits = (text: string) => text.replace(/\D/g, '').slice(0, 2);

function fieldsFromMinutes(total: number | null): Fields {
  return total ? { hours: String(Math.floor(total / 60)), minutes: String(total % 60) } : { hours: '', minutes: '' };
}

/**
 * Keeps hours and minutes in range so the total stays between 0 and 24 hours.
 * Emptying both fields clears the value.
 */
export function clampDuration(hoursText: string, minutesText: string): { fields: Fields; total: number | null; clamped: boolean } {
  let hours = hoursText === '' ? 0 : Number(hoursText);
  let minutes = minutesText === '' ? 0 : Number(minutesText);
  let clamped = false;
  if (hours > MAX_HOURS) { hours = MAX_HOURS; clamped = true; }
  if (minutes > 59) { minutes = 59; clamped = true; }
  if (hours === MAX_HOURS && minutes > 0) { minutes = 0; clamped = true; }
  // Keep what was typed (an empty field, a leading zero) unless it had to change.
  const show = (text: string, number: number) => (text === '' || Number(text) === number ? text : String(number));
  const fields = { hours: show(hoursText, hours), minutes: show(minutesText, minutes) };
  const total = hours * 60 + minutes;
  return { fields, total: total > 0 ? total : null, clamped };
}

/** Hours and minutes typed on a number pad, built from Paper inputs. */
export function SymptomDurationInput({ value, label, disabled = false, onChange }: Props) {
  const theme = useTheme<AppTheme>();
  const styles = createStyles(theme);
  const [fields, setFields] = useState<Fields>(() => fieldsFromMinutes(value));
  const [clamped, setClamped] = useState(false);

  // Follow outside changes (another date, a discard) while keeping what the user is typing.
  const typedTotal = clampDuration(fields.hours, fields.minutes).total;
  if (typedTotal !== value) {
    setFields(fieldsFromMinutes(value));
    setClamped(false);
  }

  function update(next: Fields) {
    const result = clampDuration(digits(next.hours), digits(next.minutes));
    setFields(result.fields);
    setClamped(result.clamped);
    if (result.total !== value) onChange(result.total);
  }

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <TextInput
          mode="outlined"
          dense
          keyboardType="number-pad"
          maxLength={2}
          value={fields.hours}
          placeholder="0"
          disabled={disabled}
          onChangeText={(hours) => update({ ...fields, hours })}
          accessibilityLabel={`${label} ${SYMPTOMS_ACCESSIBILITY_TEXT.HOURS}`}
          style={styles.input}
          contentStyle={styles.inputContent}
        />
        <Text variant="bodyMedium" style={styles.unit}>hours</Text>
        <TextInput
          mode="outlined"
          dense
          keyboardType="number-pad"
          maxLength={2}
          value={fields.minutes}
          placeholder="0"
          disabled={disabled}
          onChangeText={(minutes) => update({ ...fields, minutes })}
          accessibilityLabel={`${label} ${SYMPTOMS_ACCESSIBILITY_TEXT.MINUTES}`}
          style={styles.input}
          contentStyle={styles.inputContent}
        />
        <Text variant="bodyMedium" style={styles.unit}>mins</Text>
      </View>
      <HelperText type="info" visible={clamped} style={styles.helper} accessibilityLiveRegion="polite">
        {`Enter up to ${MAX_HOURS} hours and 59 minutes.`}
      </HelperText>
    </View>
  );
}

const createStyles = (theme: AppTheme) => StyleSheet.create({
  container: { paddingHorizontal: theme.spacing.four, paddingTop: theme.spacing.three, alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.two },
  input: { width: 72, backgroundColor: theme.colors.surface },
  inputContent: { textAlign: 'center' },
  unit: { color: theme.colors.outlineVariant, marginRight: theme.spacing.two },
  helper: { color: theme.colors.outlineVariant, textAlign: 'center' },
});
