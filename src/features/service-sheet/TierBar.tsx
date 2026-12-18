import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { glide } from '@/theme/motion';
import { colors } from '@/theme/tokens';

/** Price bar that grows to its share of the most expensive tier. */
export function TierBar({ fraction, highlighted, delay }: { fraction: number; highlighted: boolean; delay: number }) {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.set(withDelay(delay, withTiming(fraction, glide)));
  }, [delay, fraction, progress]);
  const fill = useAnimatedStyle(() => ({ width: `${Math.max(progress.value, 0) * 100}%` }));

  return (
    <View style={{ height: 6, borderRadius: 3, backgroundColor: colors.track, overflow: 'hidden' }}>
      <Animated.View
        style={[{ height: 6, borderRadius: 3, backgroundColor: highlighted ? colors.accent : colors.trackFill }, fill]}
      />
    </View>
  );
}
