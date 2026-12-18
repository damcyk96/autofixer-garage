import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';

import type { ServiceEvent, ServiceEventType } from '@/domain/types';
import { formatDate, formatKm } from '@/utils/format';
import { colors, fonts, space, type } from '@/theme/tokens';

const COLLAPSED = 3;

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

/** What was done to this car, newest first, with date and mileage. */
export function ServiceHistory({ events }: { events: ServiceEvent[] }) {
  const [expanded, setExpanded] = useState(false);
  if (events.length === 0) return null;
  const visible = expanded ? events : events.slice(0, COLLAPSED);

  return (
    <View style={{ gap: space.sm }}>
      <Text style={type.caption}>Historia serwisowa</Text>
      <View>
        {visible.map((event, index) => (
          <Animated.View key={event.id} entering={FadeIn.duration(260)} layout={LinearTransition.duration(220)}>
            {index > 0 && <View style={{ height: 1, backgroundColor: colors.hairline }} />}
            <HistoryRow event={event} />
          </Animated.View>
        ))}
      </View>
      {events.length > COLLAPSED && (
        <Pressable
          onPress={() => setExpanded((v) => !v)}
          accessibilityRole="button"
          hitSlop={8}
          style={({ pressed }) => ({ alignSelf: 'flex-start', paddingVertical: 4, opacity: pressed ? 0.6 : 1 })}
        >
          <Text style={{ fontFamily: fonts.medium, fontSize: 13, color: colors.textSecondary }}>
            {expanded ? 'Pokaż mniej' : `Pokaż wszystkie (${events.length})`}
          </Text>
        </Pressable>
      )}
    </View>
  );
}
