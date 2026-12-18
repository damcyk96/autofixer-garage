import {
  BottomSheetBackdrop,
  type BottomSheetBackdropProps,
  BottomSheetModal,
  BottomSheetView,
  useBottomSheetSpringConfigs,
} from '@gorhom/bottom-sheet';
import { forwardRef, useCallback } from 'react';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CAR_BODIES, CAR_BODY_ORDER, CAR_PAINTS } from '@/components/car-bodies';
import { CarIllustration } from '@/components/car-illustration';
import type { CarBody, Vehicle } from '@/domain/types';
import { haptics } from '@/theme/haptics';
import { springs } from '@/theme/motion';
import { colors, fonts, radius, space, type } from '@/theme/tokens';

type Props = { vehicle: Vehicle; onChange: (change: { paint?: string; body?: CarBody }) => void };

const SWATCH = 36;

/** Make the drawing look like the driver's own car. Changes apply live. */
export const AppearanceSheet = forwardRef<BottomSheetModal, Props>(function AppearanceSheet({ vehicle, onChange }, ref) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const animationConfigs = useBottomSheetSpringConfigs(springs.sheet);
  const body = vehicle.body ?? 'liftback';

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
      <BottomSheetView style={{ paddingHorizontal: space.screen, paddingBottom: insets.bottom + space.lg, gap: space.xl }}>
        <View style={{ gap: 6, paddingTop: space.sm }}>
          <Text style={type.caption}>Wygląd</Text>
          <Text style={{ ...type.heading, fontSize: 22 }}>
            {vehicle.make} {vehicle.model}
          </Text>
        </View>

        <Animated.View key={body} entering={FadeIn.duration(240)} style={{ alignItems: 'center' }}>
          <CarIllustration width={(width - space.screen * 2) * 0.9} paint={vehicle.paint} body={body} />
        </Animated.View>

        <View style={{ gap: space.md }}>
          <Text style={type.caption}>Nadwozie</Text>
          <View style={{ flexDirection: 'row', gap: space.sm }} accessibilityRole="radiogroup">
            {CAR_BODY_ORDER.map((key) => {
              const selected = key === body;
              return (
                <Pressable
                  key={key}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  onPress={() => {
                    if (selected) return;
                    haptics.select();
                    onChange({ body: key });
                  }}
                  style={{
                    flex: 1,
                    alignItems: 'center',
                    paddingVertical: 10,
                    borderRadius: radius.md,
                    borderCurve: 'continuous',
                    backgroundColor: selected ? colors.text : colors.surface,
                  }}
                >
                  <Text style={{ fontFamily: fonts.medium, fontSize: 13, color: selected ? colors.onLight : colors.textSecondary }}>
                    {CAR_BODIES[key].label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={{ gap: space.md }}>
          <Text style={type.caption}>Kolor</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }} accessibilityRole="radiogroup">
            {CAR_PAINTS.map((p) => {
              const selected = p.hex.toLowerCase() === vehicle.paint?.toLowerCase();
              return (
                <Pressable
                  key={p.hex}
                  accessibilityRole="radio"
                  accessibilityLabel={p.name}
                  accessibilityState={{ selected }}
                  hitSlop={6}
                  onPress={() => {
                    if (selected) return;
                    haptics.select();
                    onChange({ paint: p.hex });
                  }}
                  style={{
                    width: SWATCH + 8,
                    height: SWATCH + 8,
                    borderRadius: (SWATCH + 8) / 2,
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderWidth: 2,
                    borderColor: selected ? colors.accent : 'transparent',
                  }}
                >
                  <View
                    style={{
                      width: SWATCH,
                      height: SWATCH,
                      borderRadius: SWATCH / 2,
                      backgroundColor: p.hex,
                      borderWidth: 1,
                      borderColor: 'rgba(255,255,255,0.18)',
                    }}
                  />
                </Pressable>
              );
            })}
          </View>
        </View>
      </BottomSheetView>
    </BottomSheetModal>
  );
});
