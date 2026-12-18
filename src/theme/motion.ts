import { ReduceMotion, type WithSpringConfig } from 'react-native-reanimated';

/** Shared spring presets so every movement in the app feels related. */
export const springs = {
  /** Bottom sheet open/close: confident, minimal overshoot. */
  sheet: { damping: 22, stiffness: 210, mass: 1, reduceMotion: ReduceMotion.System },
  /** Content entering: soft and slow to settle. */
  gentle: { damping: 18, stiffness: 140, mass: 1, reduceMotion: ReduceMotion.System },
  /** Press feedback: quick and tight. */
  press: { damping: 20, stiffness: 400, mass: 0.6, reduceMotion: ReduceMotion.System },
} satisfies Record<string, WithSpringConfig>;

const STAGGER_MS = 60;

/** Delay for the n-th element of a staggered entrance. */
export function stagger(index: number, base = 0): number {
  return base + index * STAGGER_MS;
}
