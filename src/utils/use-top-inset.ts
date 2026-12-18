import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** iOS insets a ScrollView automatically; Android needs the status bar height explicitly. */
export function useTopInset(): number {
  const insets = useSafeAreaInsets();
  return process.env.EXPO_OS === 'ios' ? 0 : insets.top;
}
