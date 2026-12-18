import { SymbolView } from 'expo-symbols';
import { Text, View } from 'react-native';

import type { ItemSchedule } from '@/domain/types';
import { addRanges, formatDueLabel, formatPriceRange } from '@/utils/format';
import { colors, space, type } from '@/theme/tokens';

import { PressableScale } from './pressable-scale';

type Props = { schedule: ItemSchedule | null; today: Date; onPress: (itemId: string) => void };

/** The single most important thing to do next — the screen's primary action. */
export function NextStep({ schedule, today, onPress }: Props) {
  if (!schedule) {
    return (
      <View style={{ gap: space.sm }}>
        <Text style={type.caption}>Następny krok</Text>
        <Text style={type.title}>Nic pilnego</Text>
        <Text style={type.small}>Wszystkie terminy są daleko. Zajrzymy tu, gdy coś się zbliży.</Text>
      </View>
    );
  }

  const { item } = schedule;
  const due = formatDueLabel(schedule, today);
  const isCheck = item.kind === 'inspect' && schedule.status !== 'flagged';
  const parts = item.priceTiers.standard;
  const service = addRanges(parts, item.laborCost);

  return (
    <PressableScale
      onPress={() => onPress(item.id)}
      accessibilityRole="button"
      accessibilityHint="Otwiera szczegóły i porównanie cen"
      style={{ gap: space.sm }}
    >
      <Text style={type.caption}>Następny krok</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md }}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={{ ...type.title, fontSize: 20 }}>{isCheck ? `Sprawdź: ${item.name.toLowerCase()}` : item.name}</Text>
          <Text style={type.small}>
            {due.primary}
            {due.secondary ? ` · ${due.secondary}` : ''}
          </Text>
        </View>
        <SymbolView name="chevron.right" size={14} tintColor={colors.textMuted} />
      </View>
      <View style={{ flexDirection: 'row', gap: space.xl, marginTop: 4 }}>
        <View style={{ gap: 2 }}>
          <Text style={{ ...type.small, color: colors.textMuted }}>{isCheck ? 'Jeśli wymiana · części' : 'Części'}</Text>
          <Text style={{ ...type.body, fontVariant: ['tabular-nums'] }}>{formatPriceRange(parts)}</Text>
        </View>
        <View style={{ gap: 2 }}>
          <Text style={{ ...type.small, color: colors.textMuted }}>Z serwisem</Text>
          <Text style={{ ...type.body, fontVariant: ['tabular-nums'] }}>{formatPriceRange(service)}</Text>
        </View>
      </View>
    </PressableScale>
  );
}
