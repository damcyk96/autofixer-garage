import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useCallback, useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CarHero } from '@/components/car-hero';
import { CarSwitcher } from '@/components/car-switcher';
import { ForecastLine } from '@/components/forecast-line';
import { KmTimeline } from '@/components/km-timeline';
import { NextStep } from '@/components/next-step';
import { OdometerStatus } from '@/components/odometer-status';
import { PlanList } from '@/components/plan-list';
import { ServiceHistory } from '@/components/service-history';
import { type UndoNotice, UndoToast } from '@/components/undo-toast';
import type { ForecastHorizon } from '@/domain/types';
import { CustomItemSheet } from '@/features/custom-item-sheet/custom-item-sheet';
import { OdometerSheet } from '@/features/odometer-sheet/odometer-sheet';
import { ServiceSheet } from '@/features/service-sheet/service-sheet';
import { useGarage } from '@/state/use-garage';
import { haptics } from '@/theme/haptics';
import { springs, stagger } from '@/theme/motion';
import { colors, space, type } from '@/theme/tokens';

const ENTRY_BASE_MS = 280;

function enter(index: number) {
  return FadeInDown.delay(stagger(index, ENTRY_BASE_MS))
    .springify()
    .damping(springs.gentle.damping)
    .stiffness(springs.gentle.stiffness);
}

export function HomeScreen() {
  const [horizon, setHorizon] = useState<ForecastHorizon>(12);
  const garage = useGarage(horizon);
  const { cars, vehicle, schedules, nextStep, attentionCount, forecast, timeline, history, today } = garage;
  const [openItemId, setOpenItemId] = useState<string | null>(null);
  const [notice, setNotice] = useState<UndoNotice | null>(null);
  const odometerSheet = useRef<BottomSheetModal>(null);
  const customItemSheet = useRef<BottomSheetModal>(null);
  const insets = useSafeAreaInsets();
  // iOS insets the ScrollView automatically; Android needs the status bar height explicitly.
  const topInset = process.env.EXPO_OS === 'ios' ? 0 : insets.top;

  const rest = schedules.filter((s) => s.item.id !== nextStep?.item.id);
  const openSchedule = schedules.find((s) => s.item.id === openItemId) ?? null;
  const nameOf = (itemId: string) => schedules.find((s) => s.item.id === itemId)?.item.name ?? '';

  const { markReplaced, markInspected, undo, canUndo } = garage;
  const handleReplaced = useCallback(
    (itemId: string) => {
      const eventId = markReplaced(itemId);
      setNotice({ eventId, message: `Zapisano wymianę: ${nameOf(itemId).toLowerCase()}` });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [markReplaced, schedules],
  );
  const handleInspected = useCallback(
    (itemId: string, result: 'ok' | 'needsReplacement') => {
      const eventId = markInspected(itemId, result);
      setNotice({ eventId, message: result === 'ok' ? 'Zapisano kontrolę: OK' : 'Oznaczono do wymiany' });
    },
    [markInspected],
  );
  const handleUndo = useCallback(
    (eventId: string) => {
      if (canUndo(eventId)) {
        haptics.select();
        undo(eventId);
      }
      setNotice(null);
    },
    [canUndo, undo],
  );
  const hideNotice = useCallback(() => setNotice(null), []);

  return (
    <>
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.background }}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ paddingHorizontal: space.screen, paddingTop: space.lg + topInset, paddingBottom: space.xxl * 2, gap: space.xl }}
      >
        <Animated.View entering={enter(-4)} style={{ gap: space.sm }}>
          <CarSwitcher
            cars={cars}
            activeId={vehicle.id}
            onSelect={(id) => {
              setNotice(null);
              garage.selectCar(id);
            }}
            onResetDemo={garage.resetDemo}
          />
          <Animated.View key={vehicle.id} entering={FadeIn.duration(320)} style={{ gap: 2 }}>
            <Text style={type.heading}>
              {vehicle.make} {vehicle.model}
            </Text>
            <Text style={type.small}>
              {vehicle.engine} · {vehicle.year}
            </Text>
          </Animated.View>
        </Animated.View>

        <View style={{ gap: space.md }}>
          {/* Re-keyed per car: switching cars rolls the new one in. */}
          <CarHero key={vehicle.id} paint={vehicle.paint} />
          <Animated.View entering={enter(-1)}>
            <KmTimeline key={vehicle.id} timeline={timeline} horizonMonths={horizon} />
          </Animated.View>
        </View>

        <Animated.View entering={enter(0)}>
          <OdometerStatus
            key={vehicle.id}
            odometerKm={vehicle.odometerKm}
            attentionCount={attentionCount}
            onEditOdometer={() => odometerSheet.current?.present()}
          />
        </Animated.View>

        <Animated.View entering={enter(1)}>
          {/* Re-keyed per item: when the next step changes, the new one eases in. */}
          <Animated.View key={`${vehicle.id}-${nextStep?.item.id ?? 'none'}`} entering={FadeIn.duration(420).delay(120)}>
            <NextStep schedule={nextStep} today={today} onPress={setOpenItemId} />
          </Animated.View>
        </Animated.View>

        <Animated.View entering={enter(2)} style={{ gap: space.md }}>
          <PlanList schedules={rest} today={today} onPress={setOpenItemId} onAdd={() => customItemSheet.current?.present()} />
          <ForecastLine forecast={forecast} horizon={horizon} onHorizonChange={setHorizon} />
        </Animated.View>

        <Animated.View entering={enter(3)}>
          <ServiceHistory key={vehicle.id} events={history} />
        </Animated.View>
      </ScrollView>

      <UndoToast notice={notice} onUndo={handleUndo} onHide={hideNotice} />

      <ServiceSheet
        schedule={openSchedule}
        vehicle={vehicle}
        history={history}
        today={today}
        onReplaced={handleReplaced}
        onInspected={handleInspected}
        onRemove={garage.removeItem}
        onDismiss={() => setOpenItemId(null)}
      />
      <OdometerSheet ref={odometerSheet} currentKm={vehicle.odometerKm} onSave={garage.updateOdometer} />
      <CustomItemSheet ref={customItemSheet} onSave={garage.addCustomItem} />
    </>
  );
}
