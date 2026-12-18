import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useCallback, useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { CarHero } from '@/components/CarHero';
import { CarSwitcher } from '@/components/CarSwitcher';
import { KmTimeline } from '@/components/KmTimeline';
import { NextStep } from '@/components/NextStep';
import { OdometerStatus } from '@/components/OdometerStatus';
import { PlanList } from '@/components/PlanList';
import type { QuickAction } from '@/components/quick-actions';
import { QuickActionsMenu } from '@/components/QuickActionsMenu';
import { SPEED_DIAL_CLEARANCE, SpeedDial } from '@/components/SpeedDial';
import { type UndoNotice, UndoToast } from '@/components/UndoToast';
import { AppearanceSheet } from '@/features/appearance-sheet/AppearanceSheet';
import { CustomItemSheet } from '@/features/custom-item-sheet/CustomItemSheet';
import { ItemPickerSheet } from '@/features/item-picker-sheet/ItemPickerSheet';
import { OdometerSheet } from '@/features/odometer-sheet/OdometerSheet';
import { ServiceSheet } from '@/features/service-sheet/ServiceSheet';
import { useGarageContext } from '@/state/GarageProvider';
import { haptics } from '@/theme/haptics';
import { springs, stagger } from '@/theme/motion';
import { colors, space, type } from '@/theme/tokens';
import { useTopInset } from '@/utils/use-top-inset';

const ENTRY_BASE_MS = 280;
const IS_IOS = process.env.EXPO_OS === 'ios';
/** iOS tab bar floats over content; Android's sits below it, but the FAB needs room. */
const TOAST_OFFSET = IS_IOS ? 56 : SPEED_DIAL_CLEARANCE - space.md;

function enter(index: number) {
  return FadeInDown.delay(stagger(index, ENTRY_BASE_MS))
    .springify()
    .damping(springs.gentle.damping)
    .stiffness(springs.gentle.stiffness);
}

/** Garage tab: is the car OK, what's next, what's planned. */
export function HomeScreen() {
  const garage = useGarageContext();
  const { cars, vehicle, schedules, nextStep, attentionCount, timeline, history, today, horizon } = garage;
  const [openItemId, setOpenItemId] = useState<string | null>(null);
  const [notice, setNotice] = useState<UndoNotice | null>(null);
  const odometerSheet = useRef<BottomSheetModal>(null);
  const customItemSheet = useRef<BottomSheetModal>(null);
  const itemPicker = useRef<BottomSheetModal>(null);
  const appearanceSheet = useRef<BottomSheetModal>(null);
  const topInset = useTopInset();

  const rest = schedules.filter((s) => s.item.id !== nextStep?.item.id);
  const openSchedule = schedules.find((s) => s.item.id === openItemId) ?? null;

  const { markReplaced, markInspected, undo, canUndo } = garage;
  const handleReplaced = useCallback(
    (itemId: string) => {
      const name = schedules.find((s) => s.item.id === itemId)?.item.name ?? '';
      const eventId = markReplaced(itemId);
      setNotice({ eventId, message: `Zapisano wymianę: ${name.toLowerCase()}` });
    },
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

  const runQuickAction = useCallback((action: QuickAction) => {
    if (action === 'odometer') odometerSheet.current?.present();
    else if (action === 'logService') itemPicker.current?.present();
    else customItemSheet.current?.present();
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        style={{ flex: 1 }}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{
          paddingHorizontal: space.screen,
          paddingTop: space.lg + topInset,
          paddingBottom: IS_IOS ? space.xxl : SPEED_DIAL_CLEARANCE + space.lg,
          gap: space.xl,
        }}
      >
        <Animated.View entering={enter(-4)} style={{ gap: space.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <CarSwitcher
              cars={cars}
              activeId={vehicle.id}
              onSelect={(id) => {
                setNotice(null);
                garage.selectCar(id);
              }}
              onResetDemo={garage.resetDemo}
            />
            {IS_IOS && <QuickActionsMenu onAction={runQuickAction} />}
          </View>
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
          <CarHero
            key={vehicle.id}
            paint={vehicle.paint}
            body={vehicle.body}
            onPress={() => appearanceSheet.current?.present()}
          />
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

        <Animated.View entering={enter(2)}>
          <PlanList schedules={rest} today={today} onPress={setOpenItemId} />
        </Animated.View>
      </ScrollView>

      {!IS_IOS && <SpeedDial onAction={runQuickAction} />}
      <UndoToast notice={notice} onUndo={handleUndo} onHide={hideNotice} bottomOffset={TOAST_OFFSET} />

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
      <OdometerSheet
        ref={odometerSheet}
        currentKm={vehicle.odometerKm}
        floorKm={garage.odometerFloorKm}
        onSave={garage.updateOdometer}
      />
      <CustomItemSheet ref={customItemSheet} onSave={garage.addCustomItem} />
      <AppearanceSheet ref={appearanceSheet} vehicle={vehicle} onChange={garage.updateAppearance} />
      <ItemPickerSheet
        ref={itemPicker}
        schedules={schedules}
        today={today}
        onSelect={(id) => {
          itemPicker.current?.dismiss();
          setOpenItemId(id);
        }}
      />
    </View>
  );
}
