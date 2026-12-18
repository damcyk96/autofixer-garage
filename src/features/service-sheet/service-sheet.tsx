import {
  BottomSheetBackdrop,
  type BottomSheetBackdropProps,
  BottomSheetModal,
  BottomSheetView,
  useBottomSheetSpringConfigs,
} from '@gorhom/bottom-sheet';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableScale } from '@/components/pressable-scale';
import type { ItemSchedule } from '@/domain/types';
import { pickTip } from '@/domain/tips';
import { addRanges, formatDueLabel, formatPriceRange } from '@/utils/format';
import { haptics } from '@/theme/haptics';
import { springs, stagger } from '@/theme/motion';
import { colors, fonts, radius, space, type } from '@/theme/tokens';

import { MechanicTip } from './mechanic-tip';
import { PartLocator } from './part-locator';
import { PriceTiersChart } from './price-tiers';

type Props = {
  schedule: ItemSchedule | null;
  today: Date;
  onReplaced: (itemId: string) => void;
  onInspected: (itemId: string, result: 'ok' | 'needsReplacement') => void;
  onDismiss: () => void;
};

const CONTENT_BASE_MS = 90;

function appear(index: number) {
  return FadeInDown.delay(stagger(index, CONTENT_BASE_MS))
    .springify()
    .damping(springs.gentle.damping)
    .stiffness(springs.gentle.stiffness);
}

function SheetButton({ label, onPress, variant }: { label: string; onPress: () => void; variant: 'primary' | 'secondary' }) {
  const primary = variant === 'primary';
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      containerStyle={{ flex: 1 }}
      style={{
        alignItems: 'center',
        paddingVertical: 15,
        borderRadius: radius.md,
        borderCurve: 'continuous',
        backgroundColor: primary ? colors.text : 'transparent',
        borderWidth: primary ? 0 : 1,
        borderColor: 'rgba(255,255,255,0.18)',
      }}
    >
      <Text style={{ fontFamily: fonts.semibold, fontSize: 15, color: primary ? colors.onLight : colors.text }}>{label}</Text>
    </PressableScale>
  );
}

/** Decision card for one service item: where it is, what it costs, a tip, and the action. */
export function ServiceSheet({ schedule, today, onReplaced, onInspected, onDismiss }: Props) {
  const ref = useRef<BottomSheetModal>(null);
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const lastTipByItem = useRef(new Map<string, number>());
  const [openCount, setOpenCount] = useState(0);
  const [tipIndex, setTipIndex] = useState(0);
  // Keep rendering the last item while the sheet animates out.
  const [shown, setShown] = useState<ItemSchedule | null>(null);

  const animationConfigs = useBottomSheetSpringConfigs(springs.sheet);

  const openId = schedule?.item.id ?? null;
  useEffect(() => {
    if (!schedule) return;
    const previous = lastTipByItem.current.get(schedule.item.id) ?? null;
    const next = pickTip(schedule.item.tips, previous);
    lastTipByItem.current.set(schedule.item.id, next);
    setTipIndex(next);
    setShown(schedule);
    setOpenCount((c) => c + 1);
    ref.current?.present();
    // Re-run only when a different item is opened, not on every schedule recalculation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openId]);

  const handleAnimate = useCallback((fromIndex: number, toIndex: number) => {
    if (fromIndex === -1 && toIndex >= 0) haptics.sheetOpen();
    else if (fromIndex >= 0 && toIndex === -1) haptics.sheetClose();
  }, []);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop {...props} appearsOnIndex={0} disappearsOnIndex={-1} opacity={0.6} pressBehavior="close" />
    ),
    [],
  );

  const complete = (action: () => void) => {
    haptics.success();
    action();
    ref.current?.dismiss();
  };

  const item = shown?.item;
  const due = shown ? formatDueLabel(shown, today) : null;
  const isInspect = item?.kind === 'inspect';
  const isFlagged = shown?.status === 'flagged';
  const service = item ? addRanges(item.priceTiers.standard, item.laborCost) : null;
  const caption = isInspect ? (isFlagged ? 'Do wymiany' : 'Kontrola') : 'Wymiana';

  return (
    <BottomSheetModal
      ref={ref}
      onDismiss={onDismiss}
      onAnimate={handleAnimate}
      animationConfigs={animationConfigs}
      backdropComponent={renderBackdrop}
      backgroundStyle={{ backgroundColor: colors.sheet, borderRadius: radius.sheet }}
      handleIndicatorStyle={{ backgroundColor: 'rgba(255,255,255,0.25)', width: 36 }}
    >
      <BottomSheetView style={{ paddingHorizontal: space.screen, paddingBottom: insets.bottom + space.lg }}>
        {item && due && service && (
          <View key={openCount} style={{ gap: space.xl, paddingTop: space.sm }}>
            <Animated.View entering={appear(0)} style={{ gap: 6 }}>
              <Text style={type.caption}>
                {caption} · {due.primary.toLowerCase()}
              </Text>
              <Text style={{ ...type.heading, fontSize: 22 }}>{item.name}</Text>
              <Text style={type.small}>{item.partSpec}</Text>
            </Animated.View>

            <Animated.View entering={appear(1)} style={{ alignItems: 'center' }}>
              <PartLocator image={item.image} width={(width - space.screen * 2) * 0.82} />
            </Animated.View>

            <Animated.View entering={appear(2)} style={{ gap: space.md }}>
              <Text style={type.caption}>{isInspect ? 'Jeśli wymiana · same części' : 'Półki cenowe · same części'}</Text>
              <PriceTiersChart tiers={item.priceTiers} baseDelay={stagger(3, CONTENT_BASE_MS)} />
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingTop: space.xs }}>
                <Text style={{ ...type.small, color: colors.textMuted }}>
                  Robocizna ok. {formatPriceRange(item.laborCost)}
                </Text>
                <Text style={{ ...type.small, color: colors.textSecondary }}>
                  Z serwisem ok. {formatPriceRange(service)}
                </Text>
              </View>
            </Animated.View>

            <Animated.View entering={appear(3)}>
              <MechanicTip text={item.tips[tipIndex] ?? item.tips[0]} />
            </Animated.View>

            <Animated.View entering={appear(4)} style={{ flexDirection: 'row', gap: space.sm }}>
              {isInspect && !isFlagged ? (
                <>
                  <SheetButton
                    label="Do wymiany"
                    variant="secondary"
                    onPress={() => complete(() => onInspected(item.id, 'needsReplacement'))}
                  />
                  <SheetButton
                    label="Sprawdziłem: OK"
                    variant="primary"
                    onPress={() => complete(() => onInspected(item.id, 'ok'))}
                  />
                </>
              ) : (
                <SheetButton
                  label="Oznacz jako wymienione"
                  variant="primary"
                  onPress={() => complete(() => onReplaced(item.id))}
                />
              )}
            </Animated.View>
          </View>
        )}
      </BottomSheetView>
    </BottomSheetModal>
  );
}
