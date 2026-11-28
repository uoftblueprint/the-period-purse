import { View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { router} from 'expo-router';

import { AppButton } from '@/constants/button';
import { AppTheme } from '@/constants/theme';

export default function Symptoms() {
    const theme = useTheme<AppTheme>();

    return (
        <View
            style={{
                flex: 1,
                padding: theme.spacing.four,
                backgroundColor: theme.colors.background,
                justifyContent: 'center',
                gap: theme.spacing.three,
            }}
        >
            <Text variant="headlineMedium">Symptoms Page</Text>
         
            <AppButton mode="contained" onPress={() => router.push('/all-set')}>
                Next Page
            </AppButton>

            <AppButton mode="contained" onPress={() => router.back()}>
                Back
            </AppButton>
        </View>
    );
}