import { Text, View } from 'react-native';

import type { ServiceEvent, ServiceEventType } from '@/domain/types';
import { formatDate, formatKm } from '@/utils/format';
import { colors, space, type } from '@/theme/tokens';

export const EVENT_LABEL: Record<ServiceEventType, string> = {
  replaced: 'Wymiana',
  checkedOk: 'Kontrola: OK',
  checkedFlagged: 'Kontrola: do wymiany',
};

export function HistoryRow({ event, showName = true }: { event: ServiceEvent; showName?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline', paddingVertical: 12, gap: space.md }}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={type.body} numberOfLines={1}>
          {showName ? event.itemName : EVENT_LABEL[event.type]}
        </Text>
        {showName && event.type !== 'replaced' && (
          <Text style={{ ...type.small, color: colors.textMuted }}>{EVENT_LABEL[event.type]}</Text>
        )}
      </View>
      <View style={{ alignItems: 'flex-end', gap: 2 }}>
        <Text style={{ ...type.small, color: colors.textSecondary }}>{formatDate(event.date)}</Text>
        <Text style={{ ...type.small, color: colors.textMuted, fontVariant: ['tabular-nums'] }}>{formatKm(event.km)}</Text>
      </View>
    </View>
  );
}
