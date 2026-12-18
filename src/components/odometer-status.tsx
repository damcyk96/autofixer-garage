import { SymbolView } from 'expo-symbols';
import { Text, View } from 'react-native';

import { formatAttention } from '@/utils/format';
import { colors, fonts, type } from '@/theme/tokens';

import { AnimatedNumber } from './animated-number';
import { PressableScale } from './pressable-scale';

type Props = { odometerKm: number; attentionCount: number; onEditOdometer: () => void };

/** Answers "is everything OK?" in one glance. Tapping the number updates the mileage. */
export function OdometerStatus({ odometerKm, attentionCount, onEditOdometer }: Props) {
  const needsAttention = attentionCount > 0;
  return (
    <View style={{ gap: 6 }}>
      <PressableScale
        onPress={onEditOdometer}
        accessibilityRole="button"
        accessibilityLabel={`Przebieg ${odometerKm} kilometrów`}
        accessibilityHint="Zaktualizuj przebieg"
        containerStyle={{ alignSelf: 'flex-start' }}
        style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}
      >
        <AnimatedNumber value={odometerKm} style={type.display} />
        <Text style={{ fontFamily: fonts.regular, fontSize: 15, color: colors.textMuted }}>km</Text>
        <SymbolView name="pencil" size={13} tintColor={colors.textMuted} style={{ marginLeft: 2 }} />
      </PressableScale>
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
