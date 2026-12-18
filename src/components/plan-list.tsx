import { Text, View } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';

import type { ItemSchedule } from '@/domain/types';
import { formatDueLabel } from '@/utils/format';
import { colors, fonts, space, type } from '@/theme/tokens';

import { PressableScale } from './pressable-scale';

type Props = { schedules: ItemSchedule[]; today: Date; onPress: (itemId: string) => void; onAdd?: () => void };

function Tag({ label }: { label: string }) {
  return (
    <Text
      style={{
        fontFamily: fonts.medium,
        fontSize: 10,
        color: colors.textSecondary,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.18)',
        borderRadius: 4,
        paddingHorizontal: 5,
        paddingVertical: 1,
        overflow: 'hidden',
      }}
    >
      {label}
    </Text>
  );
}

/** Quiet list of what comes after the next step. Rows, not cards. */
export function PlanList({ schedules, today, onPress, onAdd }: Props) {
  return (
    <View style={{ gap: space.sm }}>
      <Text style={type.caption}>Plan</Text>
      <View>
        {schedules.map((s, index) => {
          const due = formatDueLabel(s, today);
          const attention = s.status !== 'ok';
          return (
            <Animated.View key={s.item.id} layout={LinearTransition.springify().damping(20)}>
              {index > 0 && <View style={{ height: 1, backgroundColor: colors.hairline }} />}
              <PressableScale
                onPress={() => onPress(s.item.id)}
                accessibilityRole="button"
                pressedScale={0.985}
                style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 14, gap: space.md }}
              >
                <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
                  <Text style={type.body} numberOfLines={1}>
                    {s.item.name}
                  </Text>
                  {s.item.kind === 'inspect' && <Tag label="kontrola" />}
                  {s.item.custom && <Tag label="własna" />}
                </View>
                <Text style={{ ...type.small, color: attention ? colors.text : colors.textMuted }}>{due.primary}</Text>
              </PressableScale>
            </Animated.View>
          );
        })}
        {onAdd && (
        <Animated.View layout={LinearTransition.springify().damping(20)}>
          {schedules.length > 0 && <View style={{ height: 1, backgroundColor: colors.hairline }} />}
          <PressableScale
            onPress={onAdd}
            accessibilityRole="button"
            accessibilityLabel="Dodaj własną czynność"
            pressedScale={0.985}
            style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 14, gap: space.sm }}
          >
            <Text style={{ fontFamily: fonts.medium, fontSize: 17, lineHeight: 20, color: colors.accent }}>+</Text>
            <Text style={{ ...type.body, color: colors.textSecondary }}>Dodaj własną czynność</Text>
          </PressableScale>
        </Animated.View>
        )}
      </View>
    </View>
  );
}
