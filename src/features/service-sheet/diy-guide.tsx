import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import type { DiyDifficulty, DiyGuide as Guide } from '@/domain/types';
import { colors, fonts, space, type } from '@/theme/tokens';

const DIFFICULTY: Record<DiyDifficulty, { label: string; hint: string }> = {
  1: { label: 'Łatwe', hint: 'Dasz radę sam, bez specjalnych narzędzi.' },
  2: { label: 'Średnie', hint: 'Do zrobienia w garażu, jeśli masz narzędzia.' },
  3: { label: 'Dla warsztatu', hint: 'Lepiej zlecić — łatwo o kosztowny błąd.' },
};

function DifficultyMeter({ level }: { level: DiyDifficulty }) {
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

/** Helps the driver judge whether to do the job themselves: difficulty, time, tools, steps. */
export function DiyGuide({ guide }: { guide: Guide }) {
  const [open, setOpen] = useState(false);
  const difficulty = DIFFICULTY[guide.difficulty];

  return (
    <View style={{ gap: space.md }}>
      <Text style={type.caption}>Samodzielna wymiana</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
          <DifficultyMeter level={guide.difficulty} />
          <Text style={{ ...type.body, color: guide.difficulty === 3 ? colors.accent : colors.text }}>{difficulty.label}</Text>
        </View>
        <Text style={{ ...type.small, color: colors.textSecondary }}>ok. {guide.minutes} min</Text>
      </View>
      <Text style={type.small}>{difficulty.hint}</Text>
      <Text style={{ ...type.small, color: colors.textMuted }}>Narzędzia: {guide.tools.join(', ')}</Text>

      {open && (
        <Animated.View entering={FadeIn.duration(220)} style={{ gap: space.sm }}>
          {guide.steps.map((step, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: space.sm }}>
              <Text style={{ ...type.small, width: 16, color: colors.textMuted, fontVariant: ['tabular-nums'] }}>{i + 1}.</Text>
              <Text style={{ ...type.small, flex: 1, color: colors.textSecondary, lineHeight: 19 }}>{step}</Text>
            </View>
          ))}
        </Animated.View>
      )}
      <Pressable
        onPress={() => setOpen((v) => !v)}
        accessibilityRole="button"
        hitSlop={8}
        style={({ pressed }) => ({ alignSelf: 'flex-start', opacity: pressed ? 0.6 : 1 })}
      >
        <Text style={{ fontFamily: fonts.medium, fontSize: 13, color: colors.textSecondary }}>
          {open ? 'Ukryj kroki' : `Pokaż kroki (${guide.steps.length})`}
        </Text>
      </Pressable>
    </View>
  );
}
