import { View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import { AppButton } from '@/constants/button';
import type { AppTheme } from '@/constants/theme';

type Props = {
  onRetry: () => void;
};

/**
 * Shown by the root layout when the stored settings cannot be read. It must
 * not guess that setup is not done, or a returning user would be sent back
 * to the intro, so it offers a retry instead.
 */
export function SettingsLoadError({ onRetry }: Props) {
  const theme = useTheme<AppTheme>();

  return (
    <View
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: theme.spacing.four,
        gap: theme.spacing.three,
        backgroundColor: theme.colors.background,
      }}
    >
      <Text variant="headlineMedium" style={{ textAlign: 'center' }}>
        Something went wrong
      </Text>
      <Text variant="bodyMedium" style={{ textAlign: 'center' }}>
        We couldn't load your saved information. Your data hasn't been changed.
      </Text>
      <AppButton mode="contained" onPress={onRetry}>
        Try again
      </AppButton>
    </View>
  );
}