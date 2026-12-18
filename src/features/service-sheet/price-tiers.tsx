import { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSpring } from 'react-native-reanimated';

import type { PriceRange, PriceTiers, TierKey } from '@/domain/types';
import { formatPriceRange } from '@/utils/format';
import { springs, stagger } from '@/theme/motion';
import { colors, fonts, space, type } from '@/theme/tokens';

const TIERS: { key: TierKey; label: string }[] = [
  { key: 'economy', label: 'Ekonomiczna' },
  { key: 'standard', label: 'Standard' },
  { key: 'premium', label: 'Premium' },
];

const RECOMMENDED: TierKey = 'standard';

function TierBar({ fraction, highlighted, delay }: { fraction: number; highlighted: boolean; delay: number }) {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withDelay(delay, withSpring(fraction, springs.gentle));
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

/** Part prices only, per quality tier. Labour is shown separately by the sheet. */
export function PriceTiersChart({ tiers, baseDelay }: { tiers: PriceTiers; baseDelay: number }) {
  const scaleMax = Math.max(...TIERS.map((t) => tiers[t.key].max));

  return (
    <View style={{ gap: space.md }}>
      {TIERS.map((tier, index) => {
        const range: PriceRange = tiers[tier.key];
        const highlighted = tier.key === RECOMMENDED;
        return (
          <View key={tier.key} style={{ gap: 6 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <Text style={{ ...type.body, fontSize: 13, color: highlighted ? colors.text : colors.textSecondary }}>
                {tier.label}
                {highlighted && (
                  <Text style={{ fontFamily: fonts.medium, fontSize: 11, color: colors.accent }}>  polecana</Text>
                )}
              </Text>
              <Text style={{ ...type.body, fontSize: 13, fontVariant: ['tabular-nums'] }}>{formatPriceRange(range)}</Text>
            </View>
            <TierBar fraction={range.max / scaleMax} highlighted={highlighted} delay={stagger(index, baseDelay)} />
          </View>
        );
      })}
    </View>
  );
}
