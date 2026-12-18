import { Text, View } from 'react-native';

import { formatAttention, formatNumber } from '@/utils/format';
import { colors, fonts, type } from '@/theme/tokens';

type Props = { odometerKm: number; attentionCount: number };

/** Answers "is everything OK?" in one glance. */
export function OdometerStatus({ odometerKm, attentionCount }: Props) {
  const needsAttention = attentionCount > 0;
  return (
    <View style={{ gap: 6 }}>
      <Text style={type.display} selectable accessibilityLabel={`Przebieg ${odometerKm} kilometrów`}>
        {formatNumber(odometerKm)}
        <Text style={{ fontFamily: fonts.regular, fontSize: 15, color: colors.textMuted }}> km</Text>
      </Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View
          style={{
            width: 7,
            height: 7,
            borderRadius: 4,
            backgroundColor: needsAttention ? colors.accent : colors.textMuted,
          }}
        />
        <Text style={{ ...type.body, color: needsAttention ? colors.text : colors.textSecondary }}>
          {formatAttention(attentionCount)}
        </Text>
      </View>
    </View>
  );
}
