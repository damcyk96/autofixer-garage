import {
  BottomSheetBackdrop,
  type BottomSheetBackdropProps,
  BottomSheetModal,
  BottomSheetTextInput,
  BottomSheetView,
  useBottomSheetSpringConfigs,
} from '@gorhom/bottom-sheet';
import { forwardRef, useCallback, useState } from 'react';
import { Keyboard, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableScale } from '@/components/pressable-scale';
import { MAX_ODOMETER_JUMP_KM, type OdometerInputError, parseOdometerInput } from '@/domain/odometer';
import { formatKm, formatNumber } from '@/utils/format';
import { haptics } from '@/theme/haptics';
import { springs } from '@/theme/motion';
import { colors, fonts, radius, space, type } from '@/theme/tokens';

const ERRORS: Record<OdometerInputError, string> = {
  empty: 'Wpisz aktualny przebieg.',
  lower: 'Przebieg nie może być niższy niż poprzedni.',
  tooHigh: `To więcej niż ${formatKm(MAX_ODOMETER_JUMP_KM)} od ostatniego odczytu. Sprawdź liczbę.`,
};

type Props = { currentKm: number; onSave: (km: number) => void };

/** Small sheet to update the mileage — every forecast depends on it. */
export const OdometerSheet = forwardRef<BottomSheetModal, Props>(function OdometerSheet({ currentKm, onSave }, ref) {
  const insets = useSafeAreaInsets();
  const animationConfigs = useBottomSheetSpringConfigs(springs.sheet);
  const [value, setValue] = useState('');
  const [error, setError] = useState<OdometerInputError | null>(null);

  const dismiss = () => (ref && 'current' in ref ? ref.current?.dismiss() : undefined);

  const save = () => {
    const result = parseOdometerInput(value, currentKm);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    haptics.success();
    // A focused input keeps the sheet's keyboard handling active and can block the dismiss.
    Keyboard.dismiss();
    onSave(result.km);
    dismiss();
  };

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
      keyboardBehavior="interactive"
      keyboardBlurBehavior="restore"
      onAnimate={(from, to) => {
        if (from === -1 && to >= 0) {
          haptics.sheetOpen();
          setValue(String(currentKm));
          setError(null);
        } else if (from >= 0 && to === -1) haptics.sheetClose();
      }}
      backgroundStyle={{ backgroundColor: colors.sheet, borderRadius: radius.sheet }}
      handleIndicatorStyle={{ backgroundColor: 'rgba(255,255,255,0.25)', width: 36 }}
    >
      <BottomSheetView style={{ paddingHorizontal: space.screen, paddingBottom: insets.bottom + space.lg, gap: space.lg }}>
        <View style={{ gap: 6, paddingTop: space.sm }}>
          <Text style={type.caption}>Przebieg</Text>
          <Text style={{ ...type.heading, fontSize: 22 }}>Ile pokazuje licznik?</Text>
          <Text style={type.small}>Od przebiegu zależą terminy i prognoza wydatków.</Text>
        </View>

        <View style={{ gap: space.sm }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'baseline',
              borderBottomWidth: 1,
              borderBottomColor: error ? colors.accent : 'rgba(255,255,255,0.18)',
              paddingBottom: space.sm,
            }}
          >
            <BottomSheetTextInput
              value={value}
              onChangeText={(text) => {
                setValue(text);
                if (error) setError(null);
              }}
              onSubmitEditing={save}
              keyboardType="number-pad"
              returnKeyType="done"
              selectTextOnFocus
              accessibilityLabel="Aktualny przebieg w kilometrach"
              style={{ flex: 1, ...type.display, padding: 0 }}
              selectionColor={colors.accent}
            />
            <Text style={{ fontFamily: fonts.regular, fontSize: 15, color: colors.textMuted }}>km</Text>
          </View>
          <Text style={{ ...type.small, color: error ? colors.accent : colors.textMuted }}>
            {error ? ERRORS[error] : `Ostatni odczyt: ${formatNumber(currentKm)} km`}
          </Text>
        </View>

        <PressableScale
          onPress={save}
          accessibilityRole="button"
          accessibilityLabel="Zapisz przebieg"
          style={{
            alignItems: 'center',
            paddingVertical: 15,
            borderRadius: radius.md,
            borderCurve: 'continuous',
            backgroundColor: colors.text,
          }}
        >
          <Text style={{ fontFamily: fonts.semibold, fontSize: 15, color: colors.onLight }}>Zapisz</Text>
        </PressableScale>
      </BottomSheetView>
    </BottomSheetModal>
  );
});
