import { Pressable, Text } from 'react-native';

import { colors, fonts } from '@/theme/tokens';

/** Pill that filters a list; the selected one is filled. */
export function FilterChip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={{
        paddingHorizontal: 14,
        paddingVertical: 7,
        borderRadius: 999,
        backgroundColor: selected ? colors.text : colors.surface,
      }}
    >
      <Text style={{ fontFamily: fonts.medium, fontSize: 13, color: selected ? colors.onLight : colors.textSecondary }}>
        {label}
      </Text>
    </Pressable>
  );
}
