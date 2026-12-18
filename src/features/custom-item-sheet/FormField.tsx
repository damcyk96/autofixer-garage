import { BottomSheetTextInput } from '@gorhom/bottom-sheet';
import { Text, View } from 'react-native';

import { colors, fonts, type } from '@/theme/tokens';

/** Underlined text input with a label and an optional unit suffix. */
export function FormField({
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
