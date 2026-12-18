import { Linking, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import type { PartFitment as Fitment, Vehicle } from '@/domain/types';
import { colors, fonts, radius, space, type } from '@/theme/tokens';

/** Autofixer has no public deep link per part yet, so the button opens the catalogue. */
const CATALOGUE_URL = 'https://pl.autofixer.com/';

/** Ties the decision to Autofixer's core business: the right part for this exact car. */
export function PartFitment({ fitment, vehicle }: { fitment: Fitment; vehicle: Vehicle }) {
  return (
    <View style={{ gap: space.md }}>
      <Text style={type.caption}>Dobór części</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
        <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: '#4ADE80' }} />
        <Text style={type.body}>
          Pasuje do: {vehicle.make} {vehicle.model} {vehicle.engine} · {vehicle.year}
        </Text>
      </View>
      <Text selectable style={{ ...type.small, color: colors.textMuted, fontVariant: ['tabular-nums'] }}>
        Nr OE {fitment.oeNumber}
      </Text>
      <PressableScale
        onPress={() => Linking.openURL(CATALOGUE_URL)}
        accessibilityRole="link"
        accessibilityLabel="Kup w Autofixer"
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: space.lg,
          paddingVertical: 13,
          borderRadius: radius.md,
          borderCurve: 'continuous',
          borderWidth: 1,
          borderColor: 'rgba(234,88,12,0.55)',
        }}
      >
        <Text style={{ fontFamily: fonts.semibold, fontSize: 14, color: colors.text }}>Kup w Autofixer</Text>
        <Icon name="chevron.right" size={13} color={colors.accent} />
      </PressableScale>
    </View>
  );
}
