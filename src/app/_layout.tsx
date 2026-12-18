import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import {
  Montserrat_300Light,
  Montserrat_400Regular,
  Montserrat_500Medium,
  Montserrat_600SemiBold,
  useFonts,
} from '@expo-google-fonts/montserrat';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { LogBox, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { GarageProvider } from '@/state/GarageProvider';
import { colors } from '@/theme/tokens';

// @gorhom/bottom-sheet passes dependency arrays to Reanimated hooks; on native they are
// ignored and only produce a dev warning. Our own code never does this.
LogBox.ignoreLogs(['[Reanimated] Dependencies should only be used on the web']);

// Keep the splash up until fonts are in, so the first frame is the finished garage, not a blank screen.
SplashScreen.preventAutoHideAsync();
SplashScreen.setOptions({ duration: 350, fade: true });

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Montserrat_300Light,
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_600SemiBold,
  });

  useEffect(() => {
    if (fontsLoaded) SplashScreen.hide();
  }, [fontsLoaded]);

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
      <SafeAreaProvider>
        <GarageProvider>
          {/* Sheets are presented from here, above the tab bar. */}
          <BottomSheetModalProvider>
            <StatusBar style="light" />
            {fontsLoaded ? (
              <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
                <Stack.Screen name="(tabs)" />
              </Stack>
            ) : (
              <View style={{ flex: 1, backgroundColor: colors.background }} />
            )}
          </BottomSheetModalProvider>
        </GarageProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
