import { Easing, ReduceMotion, type WithSpringConfig, type WithTimingConfig } from 'react-native-reanimated';

/**
 * Shared motion presets so every movement in the app feels related.
 * Critical damping for a spring is 2·√(stiffness·mass); values at or above it never overshoot.
 */
export const springs = {
  /** Bottom sheet open/close: decisive, settles without any bounce. */
  sheet: {
    damping: 34,
    stiffness: 280,
    mass: 1,
    overshootClamping: true,
    reduceMotion: ReduceMotion.System,
  },
  /** Content entering: soft, at critical damping — no wobble. */
  gentle: { damping: 26, stiffness: 170, mass: 1, reduceMotion: ReduceMotion.System },
  /** Press feedback: quick and tight. */
  press: { damping: 22, stiffness: 420, mass: 0.6, reduceMotion: ReduceMotion.System },
} satisfies Record<string, WithSpringConfig>;

/** For values that should glide to a stop (bars, counters). */
export const glide: WithTimingConfig = {
  duration: 650,
  easing: Easing.out(Easing.cubic),
  reduceMotion: ReduceMotion.System,
};

const STAGGER_MS = 60;

/** Delay for the n-th element of a staggered entrance. */
export function stagger(index: number, base = 0): number {
  return base + index * STAGGER_MS;
}
