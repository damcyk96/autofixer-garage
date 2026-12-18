import {
  BottomSheetBackdrop,
  type BottomSheetBackdropProps,
  BottomSheetFooter,
  type BottomSheetFooterProps,
  BottomSheetModal,
  BottomSheetScrollView,
  useBottomSheetSpringConfigs,
} from '@gorhom/bottom-sheet';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableScale } from '@/components/pressable-scale';
import { HistoryRow } from '@/components/service-history';
import type { ItemSchedule, ServiceEvent, Vehicle } from '@/domain/types';
import { pickTip } from '@/domain/tips';
import { addRanges, formatDueLabel, formatPriceRange } from '@/utils/format';
import { haptics } from '@/theme/haptics';
import { springs, stagger } from '@/theme/motion';
import { colors, fonts, radius, space, type } from '@/theme/tokens';

import { DiyGuide } from './diy-guide';
import { MechanicTip } from './mechanic-tip';
import { PartFitment } from './part-fitment';
import { PartLocator } from './part-locator';
import { PriceTiersChart } from './price-tiers';

type Props = {
  schedule: ItemSchedule | null;
  vehicle: Vehicle;
  history: ServiceEvent[];
  today: Date;
  onReplaced: (itemId: string) => void;
  onInspected: (itemId: string, result: 'ok' | 'needsReplacement') => void;
  onRemove: (itemId: string) => void;
  onDismiss: () => void;
};

const CONTENT_BASE_MS = 90;
const FOOTER_HEIGHT = 84;
const ITEM_HISTORY_LIMIT = 3;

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
        backgroundColor: primary ? colors.text : colors.sheet,
        borderWidth: primary ? 0 : 1,
        borderColor: 'rgba(255,255,255,0.18)',
      }}
    >
      <Text style={{ fontFamily: fonts.semibold, fontSize: 15, color: primary ? colors.onLight : colors.text }}>{label}</Text>
    </PressableScale>
  );
}

/** Decision card for one service item: where it is, what it costs, whether to DIY, and the action. */
export function ServiceSheet({ schedule, vehicle, history, today, onReplaced, onInspected, onRemove, onDismiss }: Props) {
  const ref = useRef<BottomSheetModal>(null);
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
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

  const item = shown?.item;
  const isInspect = item?.kind === 'inspect';
  const isFlagged = shown?.status === 'flagged';
  const isCustom = item?.custom === true;

  const complete = useCallback((action: () => void) => {
    haptics.success();
    action();
    ref.current?.dismiss();
  }, []);

  const confirmRemove = useCallback(() => {
    if (!item) return;
    Alert.alert('Usunąć czynność?', `„${item.name}” zniknie z planu. Historia wykonanych czynności zostanie.`, [
      { text: 'Anuluj', style: 'cancel' },
      { text: 'Usuń', style: 'destructive', onPress: () => complete(() => onRemove(item.id)) },
    ]);
  }, [item, complete, onRemove]);

  const renderFooter = useCallback(
    (props: BottomSheetFooterProps) => (
      <BottomSheetFooter {...props} bottomInset={0}>
        {item && (
          <View
            style={{
              flexDirection: 'row',
              gap: space.sm,
              paddingHorizontal: space.screen,
              paddingTop: space.md,
              paddingBottom: insets.bottom + space.md,
              backgroundColor: colors.sheet,
              borderTopWidth: 1,
              borderTopColor: colors.hairline,
            }}
          >
            {isInspect && !isFlagged ? (
              <>
                <SheetButton
                  label="Do wymiany"
                  variant="secondary"
                  onPress={() => complete(() => onInspected(item.id, 'needsReplacement'))}
                />
                <SheetButton label="Sprawdziłem: OK" variant="primary" onPress={() => complete(() => onInspected(item.id, 'ok'))} />
              </>
            ) : (
              <>
                {isCustom && <SheetButton label="Usuń" variant="secondary" onPress={confirmRemove} />}
                <SheetButton
                  label={isCustom ? 'Oznacz jako wykonane' : 'Oznacz jako wymienione'}
                  variant="primary"
                  onPress={() => complete(() => onReplaced(item.id))}
                />
              </>
            )}
          </View>
        )}
      </BottomSheetFooter>
    ),
    [item, isInspect, isFlagged, isCustom, insets.bottom, complete, confirmRemove, onInspected, onReplaced],
  );

  const due = shown ? formatDueLabel(shown, today) : null;
  const service = item ? addRanges(item.priceTiers.standard, item.laborCost) : null;
  const caption = isInspect ? (isFlagged ? 'Do wymiany' : 'Kontrola') : isCustom ? 'Własna czynność' : 'Wymiana';
  const tip = item?.tips[tipIndex] ?? item?.tips[0];
  const itemHistory = item ? history.filter((e) => e.itemId === item.id).slice(0, ITEM_HISTORY_LIMIT) : [];

  let section = 0;
  const next = () => appear(section++);

  return (
    <BottomSheetModal
      ref={ref}
      onDismiss={onDismiss}
      onAnimate={handleAnimate}
      animationConfigs={animationConfigs}
      backdropComponent={renderBackdrop}
      footerComponent={renderFooter}
      maxDynamicContentSize={height - insets.top - space.lg}
      backgroundStyle={{ backgroundColor: colors.sheet, borderRadius: radius.sheet }}
      handleIndicatorStyle={{ backgroundColor: 'rgba(255,255,255,0.25)', width: 36 }}
    >
      <BottomSheetScrollView
        contentContainerStyle={{ paddingHorizontal: space.screen, paddingBottom: insets.bottom + FOOTER_HEIGHT + space.lg }}
      >
        {item && due && service && (
          <View key={openCount} style={{ gap: space.xl, paddingTop: space.sm }}>
            <Animated.View entering={next()} style={{ gap: 6 }}>
              <Text style={type.caption}>
                {caption} · {due.primary.toLowerCase()}
              </Text>
              <Text style={{ ...type.heading, fontSize: 22 }}>{item.name}</Text>
              <Text style={type.small}>{item.partSpec}</Text>
            </Animated.View>

            {!isCustom && (
              <Animated.View entering={next()} style={{ alignItems: 'center' }}>
                <PartLocator image={item.image} paint={vehicle.paint} body={vehicle.body} width={(width - space.screen * 2) * 0.82} />
              </Animated.View>
            )}

            {isCustom ? (
              <Animated.View entering={next()} style={{ gap: 4 }}>
                <Text style={type.caption}>Koszt</Text>
                <Text style={{ ...type.body, fontVariant: ['tabular-nums'] }}>
                  {item.priceTiers.standard.max > 0 ? `ok. ${formatPriceRange(item.priceTiers.standard)}` : 'Bez kosztów'}
                </Text>
              </Animated.View>
            ) : (
              <Animated.View entering={next()} style={{ gap: space.md }}>
                <Text style={type.caption}>{isInspect ? 'Jeśli wymiana · same części' : 'Półki cenowe · same części'}</Text>
                <PriceTiersChart tiers={item.priceTiers} baseDelay={stagger(3, CONTENT_BASE_MS)} />
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingTop: space.xs }}>
                  <Text style={{ ...type.small, color: colors.textMuted }}>Robocizna ok. {formatPriceRange(item.laborCost)}</Text>
                  <Text style={{ ...type.small, color: colors.textSecondary }}>Z serwisem ok. {formatPriceRange(service)}</Text>
                </View>
              </Animated.View>
            )}

            {tip && (
              <Animated.View entering={next()}>
                <MechanicTip text={tip} />
              </Animated.View>
            )}

            {item.fitment && (
              <Animated.View entering={next()}>
                <PartFitment fitment={item.fitment} vehicle={vehicle} />
              </Animated.View>
            )}

            {item.diy && (
              <Animated.View entering={next()}>
                <DiyGuide guide={item.diy} />
              </Animated.View>
            )}

            {itemHistory.length > 0 && (
              <Animated.View entering={next()} style={{ gap: space.xs }}>
                <Text style={type.caption}>Historia</Text>
                {itemHistory.map((event, i) => (
                  <View key={event.id}>
                    {i > 0 && <View style={{ height: 1, backgroundColor: colors.hairline }} />}
                    <HistoryRow event={event} showName={false} />
                  </View>
                ))}
              </Animated.View>
            )}
          </View>
        )}
      </BottomSheetScrollView>
    </BottomSheetModal>
  );
}
