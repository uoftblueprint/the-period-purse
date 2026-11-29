import { Image, type ImageProps } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import type { AppTheme } from '@/constants/theme';

export type SymptomOption<T extends string> = {
  value: T;
  icon: NonNullable<ImageProps['source']>;
  /** Single-colour icons follow the theme; full-colour emoji keep their own colours. */
  tint?: boolean;
};

type Props<T extends string> = {
  options: readonly SymptomOption<T>[];
  value: T | null;
  /** Read after each option's name, e.g. "Happy mood". */
  accessibilitySuffix: string;
  disabled?: boolean;
  onChange: (value: T | null) => void;
};

/** The old app's OptionPicker: icon tiles with a text label; tap the selected tile again to clear it. */
export function SymptomOptionPicker<T extends string>({ options, value, accessibilitySuffix, disabled = false, onChange }: Props<T>) {
  const theme = useTheme<AppTheme>();
  const styles = createStyles(theme);
  return (
    <View style={styles.options}>
      {options.map((option) => {
        const selected = value === option.value;
        return (
          <View key={option.value} style={styles.option}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${option.value} ${accessibilitySuffix}`}
              accessibilityState={{ selected, disabled }}
              disabled={disabled}
              onPress={() => onChange(selected ? null : option.value)}
              style={({ pressed }) => [styles.tile, selected && styles.selected, disabled && styles.disabled, pressed && styles.pressed]}>
              <Image
                source={option.icon}
                tintColor={option.tint ? theme.colors.onSurface : undefined}
                contentFit="contain"
                style={styles.icon}
                accessible={false}
              />
            </Pressable>
            <Text variant="bodyMedium" numberOfLines={2} style={styles.label}>{option.value}</Text>
          </View>
        );
      })}
    </View>
  );
}

const createStyles = (theme: AppTheme) => StyleSheet.create({
  options: { flexDirection: 'row', flexWrap: 'wrap', maxWidth: 327, alignSelf: 'center', paddingBottom: 10 },
  option: { width: 75, alignItems: 'center', marginHorizontal: 17, marginTop: 25, marginBottom: 12 },
  tile: { width: 75, height: 75, borderRadius: theme.radii.lg, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'transparent', backgroundColor: theme.colors.surfaceVariant },
  selected: { backgroundColor: theme.colors.primary, borderColor: theme.colors.onSurface },
  disabled: { opacity: 0.4 },
  pressed: { opacity: 0.65 },
  icon: { width: 32, height: 32 },
  label: { marginTop: theme.spacing.two, color: theme.colors.onSurface, textAlign: 'center' },
});
