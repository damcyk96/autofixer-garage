import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import {
  Montserrat_300Light,
  Montserrat_400Regular,
  Montserrat_500Medium,
  Montserrat_600SemiBold,
  useFonts,
} from '@expo-google-fonts/montserrat';
import { StatusBar } from 'expo-status-bar';
import { LogBox, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { HomeScreen } from '@/screens/home-screen';
import { colors } from '@/theme/tokens';

// @gorhom/bottom-sheet passes dependency arrays to Reanimated hooks; on native they are
// ignored and only produce a dev warning. Our own code never does this.
LogBox.ignoreLogs(['[Reanimated] Dependencies should only be used on the web']);

export default function App() {
  const [fontsLoaded] = useFonts({
    Montserrat_300Light,
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_600SemiBold,
  });

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
      <SafeAreaProvider>
        <BottomSheetModalProvider>
          <StatusBar style="light" />
          {fontsLoaded ? <HomeScreen /> : <View style={{ flex: 1, backgroundColor: colors.background }} />}
        </BottomSheetModalProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
