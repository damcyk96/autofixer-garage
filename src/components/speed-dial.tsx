import { useEffect, useState } from 'react';
import { BackHandler, Pressable, Text, View } from 'react-native';
import Animated, {
  interpolate,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { springs } from '@/theme/motion';
import { colors, fonts, space } from '@/theme/tokens';

import { QUICK_ACTIONS, type QuickAction } from './quick-actions';

const FAB = 56;
export const SPEED_DIAL_CLEARANCE = FAB + space.lg * 2;

function DialAction({
  label,
  index,
  progress,
  onPress,
}: {
  label: string;
  index: number;
  progress: SharedValue<number>;
  onPress: () => void;
}) {
  // The action closest to the FAB appears first.
  const order = QUICK_ACTIONS.length - 1 - index;
  const style = useAnimatedStyle(() => {
    const p = interpolate(progress.value, [order * 0.12, order * 0.12 + 0.7], [0, 1], 'clamp');
    return { opacity: p, transform: [{ translateY: (1 - p) * 16 }, { scale: 0.9 + p * 0.1 }] };
  });

  return (
    <Animated.View style={[{ alignItems: 'flex-end' }, style]}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={label}
        android_ripple={{ color: 'rgba(255,255,255,0.12)', borderless: false }}
        style={{
          paddingHorizontal: space.lg,
          height: 44,
          justifyContent: 'center',
          borderRadius: 16,
          backgroundColor: colors.surface,
          overflow: 'hidden',
          boxShadow: '0 4px 12px rgba(0,0,0,0.35)',
        }}
      >
        <Text style={{ fontFamily: fonts.medium, fontSize: 14, color: colors.text }}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}

/** Android: Material speed dial. Actions spring out of the FAB over a dimmed screen. */
export function SpeedDial({ onAction }: { onAction: (action: QuickAction) => void }) {
  const [open, setOpen] = useState(false);
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.set(open ? withSpring(1, springs.gentle) : withTiming(0, { duration: 160 }));
    if (!open) return;
    // Back closes the dial before leaving the screen.
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setOpen(false);
      return true;
    });
    return () => sub.remove();
  }, [open, progress]);

  const scrim = useAnimatedStyle(() => ({ opacity: progress.value }));
  const icon = useAnimatedStyle(() => ({ transform: [{ rotate: `${progress.value * 45}deg` }] }));

  const choose = (action: QuickAction) => {
    setOpen(false);
    onAction(action);
  };

  return (
    <>
      <Animated.View
        pointerEvents={open ? 'auto' : 'none'}
        style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(8,10,14,0.72)' }, scrim]}
      >
        <Pressable style={{ flex: 1 }} onPress={() => setOpen(false)} accessibilityLabel="Zamknij szybkie akcje" />
      </Animated.View>

      <View
        pointerEvents="box-none"
        style={{ position: 'absolute', right: space.lg, bottom: space.lg, alignItems: 'flex-end', gap: space.md }}
      >
        {/* Always mounted so closing animates out; hidden from touch and screen readers while closed. */}
        <View
          pointerEvents={open ? 'box-none' : 'none'}
          importantForAccessibility={open ? 'auto' : 'no-hide-descendants'}
          style={{ alignItems: 'flex-end', gap: space.md }}
        >
          {QUICK_ACTIONS.map((a, i) => (
            <DialAction key={a.key} label={a.label} index={i} progress={progress} onPress={() => choose(a.key)} />
          ))}
        </View>
        <Pressable
          onPress={() => setOpen((v) => !v)}
          accessibilityRole="button"
          accessibilityLabel={open ? 'Zamknij szybkie akcje' : 'Szybkie akcje'}
          accessibilityState={{ expanded: open }}
          android_ripple={{ color: 'rgba(255,255,255,0.2)', borderless: false }}
          style={{
            width: FAB,
            height: FAB,
            borderRadius: 16,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.accent,
            overflow: 'hidden',
            boxShadow: '0 6px 16px rgba(0,0,0,0.4)',
          }}
        >
          <Animated.Text style={[{ fontFamily: fonts.regular, fontSize: 30, lineHeight: 34, color: '#fff' }, icon]}>+</Animated.Text>
        </Pressable>
      </View>
    </>
  );
}
