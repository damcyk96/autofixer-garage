import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import type { ForecastHorizon } from '@/domain/types';
import { haptics } from '@/theme/haptics';
import { springs } from '@/theme/motion';
import { colors, fonts } from '@/theme/tokens';

const OPTIONS: ForecastHorizon[] = [3, 12];

type Props = { value: ForecastHorizon; onChange: (h: ForecastHorizon) => void };

/** Compact two-option switch; the thumb slides rather than jumps. */
export function HorizonToggle({ value, onChange }: Props) {
  const [segmentWidth, setSegmentWidth] = useState(0);
  const index = OPTIONS.indexOf(value);
  const x = useSharedValue(0);

  useEffect(() => {
    x.value = withSpring(index * segmentWidth, springs.gentle);
  }, [index, segmentWidth, x]);

  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <View
      accessibilityRole="tablist"
      style={{ flexDirection: 'row', padding: 2, borderRadius: 999, backgroundColor: colors.track }}
    >
      {segmentWidth > 0 && (
        <Animated.View
          style={[
            { position: 'absolute', top: 2, left: 2, bottom: 2, width: segmentWidth, borderRadius: 999, backgroundColor: colors.surface },
            thumb,
          ]}
        />
      )}
      {OPTIONS.map((h) => {
        const selected = h === value;
        return (
          <Pressable
            key={h}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={`Prognoza na ${h} miesięcy`}
            onLayout={(e) => setSegmentWidth(e.nativeEvent.layout.width)}
            onPress={() => {
              if (selected) return;
              haptics.select();
              onChange(h);
            }}
            style={{ paddingHorizontal: 12, paddingVertical: 5, minWidth: 64, alignItems: 'center' }}
          >
            <Text style={{ fontFamily: fonts.medium, fontSize: 11, color: selected ? colors.text : colors.textMuted }}>
              {h} mies.
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
