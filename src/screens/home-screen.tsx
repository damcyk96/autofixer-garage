import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CarHero } from '@/components/car-hero';
import { ForecastLine } from '@/components/forecast-line';
import { KmTimeline } from '@/components/km-timeline';
import { NextStep } from '@/components/next-step';
import { OdometerStatus } from '@/components/odometer-status';
import { PlanList } from '@/components/plan-list';
import { Plate } from '@/components/plate';
import type { ForecastHorizon } from '@/domain/types';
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
  const { vehicle, schedules, nextStep, attentionCount, forecast, timeline, today } = garage;
  const [openItemId, setOpenItemId] = useState<string | null>(null);
  const odometerSheet = useRef<BottomSheetModal>(null);
  const insets = useSafeAreaInsets();
  // iOS insets the ScrollView automatically; Android needs the status bar height explicitly.
  const topInset = process.env.EXPO_OS === 'ios' ? 0 : insets.top;

  const rest = schedules.filter((s) => s.item.id !== nextStep?.item.id);
  const openSchedule = schedules.find((s) => s.item.id === openItemId) ?? null;

  return (
    <>
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.background }}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ paddingHorizontal: space.screen, paddingTop: space.lg + topInset, paddingBottom: space.xxl * 2, gap: space.xl }}
      >
        <Animated.View entering={enter(-4)} style={{ gap: space.sm }}>
          <Pressable
            onLongPress={() => {
              haptics.success();
              garage.resetDemo();
            }}
            delayLongPress={800}
            accessibilityHint="Przytrzymaj, aby przywrócić dane przykładowe"
            style={{ alignSelf: 'flex-start' }}
          >
            <Plate number={vehicle.plate} />
          </Pressable>
          <View style={{ gap: 2 }}>
            <Text style={type.heading}>
              {vehicle.make} {vehicle.model}
            </Text>
            <Text style={type.small}>
              {vehicle.engine} · {vehicle.year}
            </Text>
          </View>
        </Animated.View>

        <View style={{ gap: space.md }}>
          <CarHero />
          <Animated.View entering={enter(-1)}>
            <KmTimeline timeline={timeline} horizonMonths={horizon} />
          </Animated.View>
        </View>

        <Animated.View entering={enter(0)}>
          <OdometerStatus
            odometerKm={vehicle.odometerKm}
            attentionCount={attentionCount}
            onEditOdometer={() => odometerSheet.current?.present()}
          />
        </Animated.View>

        <Animated.View entering={enter(1)}>
          {/* Re-keyed per item: when the next step changes, the new one eases in. */}
          <Animated.View key={nextStep?.item.id ?? 'none'} entering={FadeIn.duration(420).delay(120)}>
            <NextStep schedule={nextStep} today={today} onPress={setOpenItemId} />
          </Animated.View>
        </Animated.View>

        <Animated.View entering={enter(2)} style={{ gap: space.md }}>
          <PlanList schedules={rest} today={today} onPress={setOpenItemId} />
          <ForecastLine forecast={forecast} horizon={horizon} onHorizonChange={setHorizon} />
        </Animated.View>
      </ScrollView>

      <ServiceSheet
        schedule={openSchedule}
        today={today}
        onReplaced={garage.markReplaced}
        onInspected={garage.markInspected}
        onDismiss={() => setOpenItemId(null)}
      />
      <OdometerSheet ref={odometerSheet} currentKm={vehicle.odometerKm} onSave={garage.updateOdometer} />
    </>
  );
}
