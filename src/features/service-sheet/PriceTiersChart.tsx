import { Text, View } from 'react-native';

import type { PriceRange, PriceTiers, TierKey } from '@/domain/types';
import { formatPriceRange } from '@/utils/format';
import { stagger } from '@/theme/motion';
import { colors, fonts, space, type } from '@/theme/tokens';

import { TierBar } from './TierBar';

const TIERS: { key: TierKey; label: string }[] = [
  { key: 'economy', label: 'Ekonomiczna' },
  { key: 'standard', label: 'Standard' },
  { key: 'premium', label: 'Premium' },
];

const RECOMMENDED: TierKey = 'standard';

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
