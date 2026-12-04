import { useState } from 'react';
import { View, Image } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/constants/button';
import type { AppTheme } from '@/constants/theme';
import { DatePickerField } from '@/features/onboarding/components/date-picker-field';

export default function LastPeriod() {
  const theme = useTheme<AppTheme>();
  const insets = useSafeAreaInsets();

  // Local only for now: nothing is saved anywhere.
  // TO BE CHANGED TO INTEGRATE WITH BACKEND
  const [lastPeriod, setLastPeriod] = useState<string | null>(null);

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
      {/* Centered logo */}
      <View
        style={{
          alignItems: 'center',
          paddingTop: 200,
          paddingBottom: theme.spacing.three,
        }}
      >
        <Image
          source={require('@/assets/images/onboarding/last-period-image.png')}
          style={{ width: 193.5, height: 200 }}
          resizeMode="contain"
          accessibilityLabel="Last Period Image"
        />
      </View>

      {/* Prompt text, date picker, then Skip */}
      <View
        style={{
          flex: 1,
          justifyContent: 'flex-start',
          marginLeft: 25,
          marginRight: 25,
          gap: theme.spacing.three,
        }}
      >
        <Text variant="headlineMedium" 
              style={{ 
                textAlign: 'center',
                marginHorizontal: theme.spacing.six
              }}>
          When did your period last start?
        </Text>

        <Text variant="bodyMedium" 
              style={{ 
                textAlign: 'center',
              }}>
          Record your last period or skip if unsure
        </Text>

        {/* Date picker, under the two prompt texts */}
        <DatePickerField value={lastPeriod} onChange={setLastPeriod} />

        {/* Skip */}
        <Text
          variant="bodyMedium"
          accessibilityRole="button"
          onPress={() => router.push('/symptoms')}
          style={{
            textAlign: 'center',
            color: theme.colors.outlineVariant,
            textDecorationLine: 'underline',
          }}
        >
          Skip
        </Text>
      </View>

      {/* Back & Next buttons side by side */}
      <View
        style={{
          flexDirection: 'row',
          gap: theme.spacing.five,
          paddingHorizontal: theme.spacing.three,
        }}
      >
        {/* Back button */}
        <AppButton
          mode="text"
          textColor={theme.colors.majorButton}
          style={{ flex: 1 }}
          labelStyle={{ fontSize: 15, fontWeight: '800' }}
          onPress={() => router.back()}
        >
          Back
        </AppButton>

        {/* Next button */}
        <AppButton
          mode="contained"
          buttonColor={theme.colors.majorButton}
          textColor={theme.colors.surface}
          style={{ flex: 1, borderRadius: 8 }}
          contentStyle={{ paddingVertical: 4 }}
          labelStyle={{ fontSize: 15, fontWeight: '800' }}
          onPress={() => router.push('/symptoms')}
        >
          Next
        </AppButton>
      </View>
    </View>
  );
}