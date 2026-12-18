import { Text } from 'react-native';

import { colors, fonts } from '@/theme/tokens';

/** Small outlined label next to a row title, e.g. "kontrola". */
export function Tag({ label }: { label: string }) {
  return (
    <Text
      style={{
        fontFamily: fonts.medium,
        fontSize: 10,
        color: colors.textSecondary,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.18)',
        borderRadius: 4,
        paddingHorizontal: 5,
        paddingVertical: 1,
        overflow: 'hidden',
      }}
    >
      {label}
    </Text>
  );
}
