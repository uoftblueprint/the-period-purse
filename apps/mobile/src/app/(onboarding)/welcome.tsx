import { View, Image } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { router } from 'expo-router';

import { AppButton } from '@/constants/button';
import type { AppTheme } from '@/constants/theme';

export default function Welcome() {
  const theme = useTheme<AppTheme>();

  return (
    <View
      style={{
        flex: 1,
        padding: theme.spacing.four,
        backgroundColor: '#FFFFFF',
      }}
    >
      {/* Centered logo */}
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          gap: theme.spacing.three,
        }}
      >

        <Image
          source={require('@/assets/images/onboarding/tpp-logo.png')}
          style={{ width: 250, height: 250 }}
          resizeMode="contain"
          accessibilityLabel="TPP logo"
        />
      </View>

      {/* 'Next' button */}
      <AppButton
        mode="contained"
        buttonColor={theme.colors.error}
        textColor="#FFFFFF"
        style={{ alignSelf: 'stretch', marginHorizontal: 30, marginBottom: 40 }}
        contentStyle={{ paddingVertical: 6 }}
        labelStyle={{ fontSize: 30, fontWeight: '400' }}
        onPress={() => router.push('/period-length')}
      >
        Continue
      </AppButton>
    </View>
  );
}