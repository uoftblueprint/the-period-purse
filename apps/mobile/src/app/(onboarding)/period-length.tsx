import { useState } from 'react';
import { View } from 'react-native';
import { Text, TextInput, useTheme } from 'react-native-paper';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/constants/button';
import type { AppTheme } from '@/constants/theme';

export default function PeriodLength() {
  const theme = useTheme<AppTheme>();
  const insets = useSafeAreaInsets();

  // Local only for now: nothing is saved anywhere.
  // TO BE CHANGED TO INTEGRATE WITH BACKEND
  const [days, setDays] = useState('');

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
      {/* Prompt text */}
      <View style={{ flex: 1, justifyContent: 'center', 
                     marginLeft: 20, marginRight: 20, gap: theme.spacing.three }}>
        <Text variant="headlineMedium" style={{ textAlign: 'center' }}>
          How long does your period usually last?
        </Text>

        {/* Number input, under the title */}
        <TextInput
          mode="outlined"
          value={days}
          onChangeText={(t) => setDays(t.replace(/[^0-9]/g, ''))} // digits only
          keyboardType="number-pad"
          placeholder="Tap to input"
          right={<TextInput.Affix text="days" />}
          outlineColor={theme.colors.outline}
          activeOutlineColor={theme.colors.primary}
          style={{
            alignSelf: 'center',
            width: '50%',
            backgroundColor: theme.colors.surface,
            textAlign: 'center',
          }}
        />

        {/* Skip: grey, underlined, small, under the input */}
        <Text
          variant="bodyMedium"
          accessibilityRole="button"
          onPress={() => router.push('/last-period')}
          style={{
            textAlign: 'center',
            color: theme.colors.outlineVariant, // dark grey in theme.ts
            textDecorationLine: 'underline',
          }}
        >
          Skip
        </Text>
      </View>

      {/* Back & Next buttons side by side */}
      <View 
        style={{ flexDirection: 'row', 
                     gap: theme.spacing.five,
                     paddingHorizontal: theme.spacing.three 
            }}
      > 
        
        {/* Back button */}
        <AppButton
          mode="text"
          textColor={theme.colors.majorButton}
          style={{ flex: 1 }}
          labelStyle={{ fontSize: 15, fontWeight: 800 }}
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
          labelStyle={{ fontSize: 15, fontWeight: 800 }}
          onPress={() => router.push('/last-period')}
        >
          Next
        </AppButton>
        
      </View>
    </View>
  );
}