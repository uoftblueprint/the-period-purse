import { View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { router} from 'expo-router';

import { AppButton } from '@/constants/button';
import { AppTheme } from '@/constants/theme';

export default function PeriodLength() {
    const theme = useTheme<AppTheme>();

    return (
        <View>
            <Text>Period Length Page</Text>

            <AppButton mode="contained" onPress={() => router.push('/last-period')}>
                Next Page
            </AppButton>

            <AppButton mode="contained" onPress={() => router.back()}>
                Back
            </AppButton>
        </View>
    );
}