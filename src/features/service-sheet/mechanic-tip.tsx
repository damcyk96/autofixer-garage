import { Text, View } from 'react-native';

import { colors, space, type } from '@/theme/tokens';

export function MechanicTip({ text }: { text: string }) {
  return (
    <View style={{ borderLeftWidth: 2, borderLeftColor: colors.accent, paddingLeft: space.md, gap: 4 }}>
      <Text style={{ ...type.body, fontSize: 13, lineHeight: 20, color: colors.text }}>{text}</Text>
      <Text style={{ ...type.small, fontSize: 11, color: colors.textMuted }}>Rada mechanika</Text>
    </View>
  );
}
