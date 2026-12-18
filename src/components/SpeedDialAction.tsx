import { Pressable, Text } from 'react-native';
import Animated, { interpolate, type SharedValue, useAnimatedStyle } from 'react-native-reanimated';

import { colors, fonts, space } from '@/theme/tokens';

import { QUICK_ACTIONS } from './quick-actions';

/** One labelled action of the speed dial; staggers in with the dial's progress. */
export function SpeedDialAction({
  label,
  index,
  progress,
  onPress,
}: {
  label: string;
  index: number;
  progress: SharedValue<number>;
  onPress: () => void;
}) {
  // The action closest to the FAB appears first.
  const order = QUICK_ACTIONS.length - 1 - index;
  const style = useAnimatedStyle(() => {
    const p = interpolate(progress.value, [order * 0.12, order * 0.12 + 0.7], [0, 1], 'clamp');
    return { opacity: p, transform: [{ translateY: (1 - p) * 16 }, { scale: 0.9 + p * 0.1 }] };
  });

  return (
    <Animated.View style={[{ alignItems: 'flex-end' }, style]}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={label}
        android_ripple={{ color: 'rgba(255,255,255,0.12)', borderless: false }}
        style={{
          paddingHorizontal: space.lg,
          height: 44,
          justifyContent: 'center',
          borderRadius: 16,
          backgroundColor: colors.surface,
          overflow: 'hidden',
          boxShadow: '0 4px 12px rgba(0,0,0,0.35)',
        }}
      >
        <Text style={{ fontFamily: fonts.medium, fontSize: 14, color: colors.text }}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}
