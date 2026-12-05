import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Icon, Text, useTheme } from 'react-native-paper';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/constants/button';
import type { AppTheme } from '@/constants/theme';

type SymptomKey = 'sleep' | 'mood' | 'cramps' | 'exercise' | 'ovulation';

const SYMPTOMS: { key: SymptomKey; label: string; icon: string }[] = [
  { key: 'sleep', label: 'Sleep', icon: 'sleep' },
  { key: 'mood', label: 'Mood', icon: 'emoticon-happy-outline' },
  { key: 'cramps', label: 'Cramps', icon: 'lightning-bolt' },
  { key: 'exercise', label: 'Exercise', icon: 'run' },
  { key: 'ovulation', label: 'Ovulation', icon: 'egg-outline' },
];

export default function Symptoms() {
  const theme = useTheme<AppTheme>();
  const insets = useSafeAreaInsets();

  // Local only for now: nothing is saved anywhere.
  // TO BE CHANGED TO INTEGRATE WITH BACKEND
  const [selected, setSelected] = useState<Record<SymptomKey, boolean>>({
    sleep: false,
    mood: false,
    cramps: false,
    exercise: false,
    ovulation: false,
  });

  const toggle = (key: SymptomKey) =>
    setSelected((prev) => ({ ...prev, [key]: !prev[key] }));

  // One tile. Flow uses this too, with locked = true.
  const renderTile = (
    key: string,
    label: string,
    icon: string,
    isOn: boolean,
    locked: boolean,
    onPress?: () => void,
  ) => (
    <Pressable
      key={key}
      onPress={onPress}
      disabled={locked}
      accessibilityRole="switch"
      accessibilityLabel={locked ? `${label}, always tracked` : `Track ${label}`}
      accessibilityState={{ checked: isOn, disabled: locked }}
      style={{ width: '28%', alignItems: 'center', gap: theme.spacing.one }}
    >
      <View
        style={{
          width: '100%',
          aspectRatio: 1,
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: theme.radii.lg,
          backgroundColor: isOn ? theme.colors.primary : theme.colors.secondaryContainer,
        }}
      >
        <Icon source={icon} size={32} color={theme.colors.onPrimary} />
        {locked && (
          <View style={{ position: 'absolute', top: theme.spacing.one, right: theme.spacing.one }}>
            <Icon source="lock" size={14} color={theme.colors.onPrimary} />
          </View>
        )}
      </View>
      <Text variant="bodyMedium" style={{ textAlign: 'center' }}>
        {label}
      </Text>
    </Pressable>
  );

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: theme.colors.surface,
        paddingTop: insets.top + theme.spacing.four,
        paddingBottom: insets.bottom + theme.spacing.four,
        paddingHorizontal: theme.spacing.four, // left and right margins
      }}
    >
      {/* Title, note and toggles */}
      <View style={{ flex: 1, justifyContent: 'center', gap: theme.spacing.four }}>
        <Text variant="headlineMedium" style={{ textAlign: 'center' }}>
          What symptoms do you want to track?
        </Text>

        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'center',
            rowGap: theme.spacing.four,
            columnGap: theme.spacing.three,
          }}
        >
          {/* Flow: always on and locked */}
          {renderTile('flow', 'Flow', 'water', true, true)}

          {SYMPTOMS.map((s) =>
            renderTile(s.key, s.label, s.icon, selected[s.key], false, () => toggle(s.key)),
          )}
        </View>
      </View>

      {/* Back & Next buttons side by side */}
      <View
        style={{
          flexDirection: 'row',
          gap: theme.spacing.five,
          paddingHorizontal: theme.spacing.three,
        }}
      >
        <AppButton
          mode="text"
          textColor={theme.colors.majorButton}
          style={{ flex: 1 }}
          labelStyle={{ fontSize: 15, fontWeight: '800' }}
          onPress={() => router.back()}
        >
          Back
        </AppButton>

        <AppButton
          mode="contained"
          buttonColor={theme.colors.majorButton}
          textColor={theme.colors.surface}
          style={{ flex: 1, borderRadius: 8 }}
          contentStyle={{ paddingVertical: 4 }}
          labelStyle={{ fontSize: 15, fontWeight: '800' }}
          onPress={() => router.push('/all-set')}
        >
          Next
        </AppButton>
      </View>
    </View>
  );
}