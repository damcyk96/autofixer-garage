import {
  BottomSheetBackdrop,
  type BottomSheetBackdropProps,
  BottomSheetModal,
  BottomSheetView,
  useBottomSheetSpringConfigs,
} from '@gorhom/bottom-sheet';
import { forwardRef, useCallback } from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableScale } from '@/components/pressable-scale';
import type { ItemSchedule } from '@/domain/types';
import { formatDueLabel } from '@/utils/format';
import { haptics } from '@/theme/haptics';
import { springs } from '@/theme/motion';
import { colors, radius, space, type } from '@/theme/tokens';

type Props = { schedules: ItemSchedule[]; today: Date; onSelect: (itemId: string) => void };

/** "What did you have done?" — picks the item, then the decision card records it. */
export const ItemPickerSheet = forwardRef<BottomSheetModal, Props>(function ItemPickerSheet(
  { schedules, today, onSelect },
  ref,
) {
  const insets = useSafeAreaInsets();
  const animationConfigs = useBottomSheetSpringConfigs(springs.sheet);
  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop {...props} appearsOnIndex={0} disappearsOnIndex={-1} opacity={0.6} pressBehavior="close" />
    ),
    [],
  );

  return (
    <BottomSheetModal
      ref={ref}
      animationConfigs={animationConfigs}
      backdropComponent={renderBackdrop}
      onAnimate={(from, to) => {
        if (from === -1 && to >= 0) haptics.sheetOpen();
        else if (from >= 0 && to === -1) haptics.sheetClose();
      }}
      backgroundStyle={{ backgroundColor: colors.sheet, borderRadius: radius.sheet }}
      handleIndicatorStyle={{ backgroundColor: 'rgba(255,255,255,0.25)', width: 36 }}
    >
      <BottomSheetView style={{ paddingHorizontal: space.screen, paddingBottom: insets.bottom + space.lg, gap: space.md }}>
        <View style={{ gap: 6, paddingTop: space.sm }}>
          <Text style={type.caption}>Zapisz serwis</Text>
          <Text style={{ ...type.heading, fontSize: 22 }}>Co zostało zrobione?</Text>
        </View>
        <View>
          {schedules.map((s, i) => (
            <View key={s.item.id}>
              {i > 0 && <View style={{ height: 1, backgroundColor: colors.hairline }} />}
              <PressableScale
                onPress={() => onSelect(s.item.id)}
                accessibilityRole="button"
                pressedScale={0.985}
                style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 14, gap: space.md }}
              >
                <Text style={{ ...type.body, flex: 1 }} numberOfLines={1}>
                  {s.item.name}
                </Text>
                <Text style={{ ...type.small, color: colors.textMuted }}>{formatDueLabel(s, today).primary}</Text>
              </PressableScale>
            </View>
          ))}
        </View>
      </BottomSheetView>
    </BottomSheetModal>
  );
});
