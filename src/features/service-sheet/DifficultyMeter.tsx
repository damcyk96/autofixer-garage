import { View } from 'react-native';

import type { DiyDifficulty } from '@/domain/types';
import { colors } from '@/theme/tokens';

/** Three bars; the hardest level is drawn in the accent colour. */
export function DifficultyMeter({ level }: { level: DiyDifficulty }) {
  return (
    <View style={{ flexDirection: 'row', gap: 3 }}>
      {[1, 2, 3].map((n) => (
        <View
          key={n}
          style={{
            width: 14,
            height: 4,
            borderRadius: 2,
            backgroundColor: n <= level ? (level === 3 ? colors.accent : colors.text) : colors.track,
          }}
        />
      ))}
    </View>
  );
}
