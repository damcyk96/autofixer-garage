import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import type { Timeline } from '@/domain/timeline';
import { formatNumber } from '@/utils/format';
import { glide, stagger } from '@/theme/motion';
import { colors, fonts } from '@/theme/tokens';

const DOT = 7;

/** The road ahead: upcoming replacements placed by distance, within the forecast horizon. */
export function KmTimeline({ timeline, horizonMonths }: { timeline: Timeline; horizonMonths: number }) {
  const [width, setWidth] = useState(0);
  const draw = useSharedValue(0);

  useEffect(() => {
    draw.value = 0;
    draw.value = withTiming(1, glide);
  }, [draw, horizonMonths]);

  const lineStyle = useAnimatedStyle(() => ({ width: `${draw.value * 100}%` }));

  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      accessible
      accessibilityLabel={`Najbliższe ${formatNumber(timeline.spanKm)} kilometrów: ${timeline.marks.length} wymian`}
      style={{ height: 34 }}
    >
      <View style={{ position: 'absolute', left: 0, right: 0, top: 6, height: 1, backgroundColor: colors.hairline }} />
      <Animated.View style={[{ position: 'absolute', left: 0, top: 6, height: 1, backgroundColor: 'rgba(255,255,255,0.28)' }, lineStyle]} />

      {width > 0 &&
        timeline.marks.map((m, i) => {
          const isNext = i === 0;
          const left = (m.kmAhead / timeline.spanKm) * width;
          return (
            <Animated.View
              key={`${horizonMonths}-${m.itemId}`}
              entering={FadeIn.delay(stagger(i, 200)).duration(300)}
              style={{
                position: 'absolute',
                top: 6 - DOT / 2 + 0.5,
                left: Math.min(Math.max(left - DOT / 2, 0), width - DOT),
                width: DOT,
                height: DOT,
                borderRadius: DOT / 2,
                backgroundColor: isNext ? colors.accent : colors.background,
                borderWidth: isNext ? 0 : 1,
                borderColor: 'rgba(255,255,255,0.45)',
              }}
            />
          );
        })}

      <Text style={{ position: 'absolute', left: 0, top: 16, fontFamily: fonts.regular, fontSize: 10, color: colors.textMuted }}>
        dziś
      </Text>
      <Text style={{ position: 'absolute', right: 0, top: 16, fontFamily: fonts.regular, fontSize: 10, color: colors.textMuted }}>
        +{formatNumber(timeline.spanKm)} km
      </Text>
    </View>
  );
}
