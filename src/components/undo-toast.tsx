import { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { springs } from '@/theme/motion';
import { colors, fonts, radius, space, type } from '@/theme/tokens';

const VISIBLE_MS = 7000;

export type UndoNotice = { eventId: string; message: string };

type Props = {
  notice: UndoNotice | null;
  onUndo: (eventId: string) => void;
  onHide: () => void;
  /** Extra space to keep clear at the bottom, e.g. a tab bar or a FAB. */
  bottomOffset?: number;
};

/** Short-lived confirmation with an undo, so a mis-tap never costs the driver their schedule. */
export function UndoToast({ notice, onUndo, onHide, bottomOffset = 0 }: Props) {
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(onHide, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [notice, onHide]);

  if (!notice) return null;

  return (
    <Animated.View
      key={notice.eventId}
      entering={FadeInDown.springify().damping(springs.gentle.damping).stiffness(springs.gentle.stiffness)}
      exiting={FadeOutDown.duration(200)}
      accessibilityLiveRegion="polite"
      style={{
        position: 'absolute',
        left: space.screen,
        right: space.screen,
        bottom: insets.bottom + bottomOffset + space.md,
        flexDirection: 'row',
        alignItems: 'center',
        gap: space.md,
        paddingLeft: space.lg,
        paddingRight: space.sm,
        paddingVertical: space.sm,
        borderRadius: radius.md,
        borderCurve: 'continuous',
        backgroundColor: colors.surface,
        boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
      }}
    >
      <View style={{ flex: 1 }}>
        <Text style={type.body} numberOfLines={2}>
          {notice.message}
        </Text>
      </View>
      <Pressable
        onPress={() => onUndo(notice.eventId)}
        accessibilityRole="button"
        accessibilityLabel="Cofnij"
        hitSlop={8}
        style={({ pressed }) => ({ paddingHorizontal: space.md, paddingVertical: 10, opacity: pressed ? 0.6 : 1 })}
      >
        <Text style={{ fontFamily: fonts.semibold, fontSize: 14, color: colors.accent }}>Cofnij</Text>
      </Pressable>
    </Animated.View>
  );
}
