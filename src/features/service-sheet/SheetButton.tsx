import { Text } from 'react-native';

import { PressableScale } from '@/components/PressableScale';
import { colors, fonts, radius } from '@/theme/tokens';

/** Footer action of the service sheet; primary is filled, secondary outlined. */
export function SheetButton({ label, onPress, variant }: { label: string; onPress: () => void; variant: 'primary' | 'secondary' }) {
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
