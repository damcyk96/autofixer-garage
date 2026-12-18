import { useEffect, useState } from 'react';
import { BackHandler, Pressable, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { springs } from '@/theme/motion';
import { colors, fonts, space } from '@/theme/tokens';

import { QUICK_ACTIONS, type QuickAction } from './quick-actions';
import { SpeedDialAction } from './SpeedDialAction';

const FAB = 56;
export const SPEED_DIAL_CLEARANCE = FAB + space.lg * 2;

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
            <SpeedDialAction key={a.key} label={a.label} index={i} progress={progress} onPress={() => choose(a.key)} />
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
