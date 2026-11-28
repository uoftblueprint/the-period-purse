// TEMPORARY: swap for the real flag from the setup context later.
// false = show the intro, true = show the main tabs.
const setupDone: boolean = false;


import '@/global.css';

import { DefaultTheme, ThemeProvider, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { PaperProvider } from 'react-native-paper';
import { useFonts } from 'expo-font';
import { LeagueSpartan_400Regular } from '@expo-google-fonts/league-spartan';
import { WorkSans_400Regular } from '@expo-google-fonts/work-sans';
import { NunitoSans_400Regular, NunitoSans_700Bold } from '@expo-google-fonts/nunito-sans';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import { theme } from '@/constants/theme';

SplashScreen.preventAutoHideAsync();

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: theme.colors.primary,
    background: theme.colors.background,
    card: theme.colors.surface,
    text: theme.colors.onSurface,
    border: theme.colors.outline,
  },
};

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    LeagueSpartan_400Regular,
    WorkSans_400Regular,
    NunitoSans_400Regular,
    NunitoSans_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync();
  }, [fontsLoaded]);

  if (fontError) throw fontError;
  if (!fontsLoaded) return null;

// TEMPORARY: DELETE AFTER TESTING ALL WELCOME/ONBOARDING
  
  return (
    <ThemeProvider value={navigationTheme}>
      <PaperProvider theme={theme}>
        <AnimatedSplashOverlay />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Protected guard={!setupDone}>
            <Stack.Screen name="(onboarding)" />
          </Stack.Protected>
          <Stack.Protected guard={setupDone}>
            <Stack.Screen name="(tabs)" />
          </Stack.Protected>
          <Stack.Screen
            name="terms-and-conditions"
            options={{ headerShown: true, title: 'Terms and Conditions' }}
          />
          <Stack.Screen
            name="privacy-policy"
            options={{ headerShown: true, title: 'Privacy Policy' }}
          />
        </Stack>
      </PaperProvider>
    </ThemeProvider>
  );
}
  
// TEMPORARILY COMMENTED OUT TO TEST WELCOME PAGE

//   return (
//     <ThemeProvider value={navigationTheme}>
//       <PaperProvider theme={theme}>
//         <AnimatedSplashOverlay />
//         <Stack screenOptions={{ headerShown: false }}>
//           <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
//           <Stack.Screen
//             name="terms-and-conditions"
//             options={{ headerShown: true, title: 'Terms and Conditions' }}
//           />
//           <Stack.Screen
//             name="privacy-policy"
//             options={{ headerShown: true, title: 'Privacy Policy' }}
//           />
//         </Stack>
//       </PaperProvider>
//     </ThemeProvider>
//   );
// }
