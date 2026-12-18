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
import type { CustomItemError, CustomItemInput, CustomItemResult } from '@/domain/custom-item';
import { haptics } from '@/theme/haptics';
import { springs } from '@/theme/motion';
import { colors, fonts, radius, space, type } from '@/theme/tokens';

const EMPTY: CustomItemInput = { name: '', intervalKm: '', intervalMonths: '', cost: '' };

const ERRORS: Record<CustomItemError, string> = {
  name: 'Podaj nazwę czynności.',
  interval: 'Podaj co ile km (100–300 000) lub co ile miesięcy (1–120).',
  cost: 'Koszt musi być liczbą do 100 000 zł.',
};

type Props = { onSave: (input: CustomItemInput) => CustomItemResult };

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  numeric,
  suffix,
  invalid,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder: string;
  numeric?: boolean;
  suffix?: string;
  invalid?: boolean;
}) {
  return (
    <View style={{ flex: 1, gap: 6 }}>
      <Text style={{ ...type.small, color: colors.textMuted }}>{label}</Text>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'baseline',
          borderBottomWidth: 1,
          borderBottomColor: invalid ? colors.accent : 'rgba(255,255,255,0.18)',
          paddingBottom: 8,
          gap: 6,
        }}
      >
        <BottomSheetTextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          keyboardType={numeric ? 'number-pad' : 'default'}
          accessibilityLabel={label}
          selectionColor={colors.accent}
          style={{ flex: 1, fontFamily: fonts.regular, fontSize: 17, color: colors.text, padding: 0 }}
        />
        {suffix && <Text style={{ ...type.small, color: colors.textMuted }}>{suffix}</Text>}
      </View>
    </View>
  );
}

/** Lets drivers track their own routine, e.g. washer fluid every month. */
export const CustomItemSheet = forwardRef<BottomSheetModal, Props>(function CustomItemSheet({ onSave }, ref) {
  const insets = useSafeAreaInsets();
  const animationConfigs = useBottomSheetSpringConfigs(springs.sheet);
  const [input, setInput] = useState<CustomItemInput>(EMPTY);
  const [errors, setErrors] = useState<CustomItemError[]>([]);

  const set = (key: keyof CustomItemInput) => (value: string) => {
    setInput((prev) => ({ ...prev, [key]: value }));
    if (errors.length) setErrors([]);
  };

  const save = () => {
    const result = onSave(input);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    haptics.success();
    // A focused input keeps the sheet's keyboard handling active and can block the dismiss.
    Keyboard.dismiss();
    if (ref && 'current' in ref) ref.current?.dismiss();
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
          setInput(EMPTY);
          setErrors([]);
        } else if (from >= 0 && to === -1) haptics.sheetClose();
      }}
      backgroundStyle={{ backgroundColor: colors.sheet, borderRadius: radius.sheet }}
      handleIndicatorStyle={{ backgroundColor: 'rgba(255,255,255,0.25)', width: 36 }}
    >
      <BottomSheetView style={{ paddingHorizontal: space.screen, paddingBottom: insets.bottom + space.lg, gap: space.lg }}>
        <View style={{ gap: 6, paddingTop: space.sm }}>
          <Text style={type.caption}>Własna czynność</Text>
          <Text style={{ ...type.heading, fontSize: 22 }}>Co i jak często?</Text>
          <Text style={type.small}>Podaj kilometry, miesiące albo oba — liczy się to, co nastąpi wcześniej.</Text>
        </View>

        <Field
          label="Nazwa"
          value={input.name}
          onChangeText={set('name')}
          placeholder="np. Płyn do spryskiwaczy"
          invalid={errors.includes('name')}
        />
        <View style={{ flexDirection: 'row', gap: space.lg }}>
          <Field
            label="Co ile km"
            value={input.intervalKm}
            onChangeText={set('intervalKm')}
            placeholder="—"
            numeric
            suffix="km"
            invalid={errors.includes('interval')}
          />
          <Field
            label="Co ile miesięcy"
            value={input.intervalMonths}
            onChangeText={set('intervalMonths')}
            placeholder="np. 1"
            numeric
            suffix="mies."
            invalid={errors.includes('interval')}
          />
        </View>
        <Field
          label="Koszt (opcjonalnie)"
          value={input.cost}
          onChangeText={set('cost')}
          placeholder="0"
          numeric
          suffix="zł"
          invalid={errors.includes('cost')}
        />

        {errors.length > 0 && (
          <Text selectable style={{ ...type.small, color: colors.accent }}>
            {errors.map((e) => ERRORS[e]).join(' ')}
          </Text>
        )}

        <PressableScale
          onPress={save}
          accessibilityRole="button"
          accessibilityLabel="Dodaj czynność"
          style={{
            alignItems: 'center',
            paddingVertical: 15,
            borderRadius: radius.md,
            borderCurve: 'continuous',
            backgroundColor: colors.text,
          }}
        >
          <Text style={{ fontFamily: fonts.semibold, fontSize: 15, color: colors.onLight }}>Dodaj do planu</Text>
        </PressableScale>
      </BottomSheetView>
    </BottomSheetModal>
  );
});
