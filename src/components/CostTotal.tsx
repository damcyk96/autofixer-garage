import { Text, View } from 'react-native';

import { colors, type } from '@/theme/tokens';

/** Big total with a small label above it. */
export function CostTotal({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1, gap: 4 }}>
      <Text style={{ ...type.small, color: colors.textMuted }}>{label}</Text>
      <Text style={{ ...type.title, fontSize: 22, fontVariant: ['tabular-nums'] }}>{value}</Text>
    </View>
  );
}
