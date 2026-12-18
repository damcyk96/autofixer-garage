import { useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';

import { FilterChip } from '@/components/FilterChip';
import { ScreenHeader } from '@/components/ScreenHeader';
import { HistoryRow } from '@/components/HistoryRow';
import type { ServiceEvent } from '@/domain/types';
import { useGarageContext } from '@/state/GarageProvider';
import { haptics } from '@/theme/haptics';
import { colors, space, type } from '@/theme/tokens';
import { useTopInset } from '@/utils/use-top-inset';

const ALL = 'all';

function groupByYear(events: ServiceEvent[]): [string, ServiceEvent[]][] {
  const groups = new Map<string, ServiceEvent[]>();
  for (const e of events) {
    const year = e.date.slice(0, 4);
    groups.set(year, [...(groups.get(year) ?? []), e]);
  }
  return [...groups.entries()];
}

/** Everything done to the active car, newest first, grouped by year. */
export function HistoryScreen() {
  const { vehicle, history } = useGarageContext();
  const topInset = useTopInset();
  const [filter, setFilter] = useState(ALL);

  const parts = useMemo(() => {
    const seen = new Map<string, string>();
    for (const e of history) if (!seen.has(e.itemId)) seen.set(e.itemId, e.itemName);
    return [...seen.entries()];
  }, [history]);

  // A filter for an item that no longer has history (other car, undone) falls back to all.
  const active = parts.some(([id]) => id === filter) ? filter : ALL;
  const visible = active === ALL ? history : history.filter((e) => e.itemId === active);
  const years = groupByYear(visible);

  const choose = (id: string) => {
    if (id === active) return;
    haptics.select();
    setFilter(id);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ paddingTop: space.lg + topInset, paddingBottom: space.xxl, gap: space.xl }}
    >
      <View style={{ paddingHorizontal: space.screen }}>
        <ScreenHeader title="Historia" vehicle={vehicle} />
      </View>

      {parts.length > 1 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: space.screen, gap: space.sm }}
        >
          <FilterChip label="Wszystko" selected={active === ALL} onPress={() => choose(ALL)} />
          {parts.map(([id, name]) => (
            <FilterChip key={id} label={name} selected={active === id} onPress={() => choose(id)} />
          ))}
        </ScrollView>
      )}

      <View style={{ paddingHorizontal: space.screen, gap: space.xl }}>
        {years.length === 0 && (
          <Text style={{ ...type.body, color: colors.textSecondary }}>
            Brak wpisów. Oznacz wymianę w Garażu, a pojawi się tutaj z datą i przebiegiem.
          </Text>
        )}
        {years.map(([year, events]) => (
          <Animated.View key={`${active}-${year}`} entering={FadeIn.duration(240)} layout={LinearTransition.duration(220)}>
            <Text style={type.caption}>{year}</Text>
            {events.map((event, i) => (
              <View key={event.id}>
                {i > 0 && <View style={{ height: 1, backgroundColor: colors.hairline }} />}
                <HistoryRow event={event} />
              </View>
            ))}
          </Animated.View>
        ))}
      </View>
    </ScrollView>
  );
}
