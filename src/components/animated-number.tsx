import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Text, type TextStyle } from 'react-native';

import { formatNumber } from '@/utils/format';

const DURATION_MS = 700;

function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3;
}

/** Counts from the previous value to the new one, like an odometer settling. */
export function AnimatedNumber({ value, style }: { value: number; style?: TextStyle }) {
  const [display, setDisplay] = useState(value);
  const fromRef = useRef(value);

  useEffect(() => {
    const from = fromRef.current;
    fromRef.current = value;
    if (from === value) return;

    let frame = 0;
    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (cancelled) return;
      if (reduce) {
        setDisplay(value);
        return;
      }
      const start = Date.now();
      const tick = () => {
        const t = Math.min((Date.now() - start) / DURATION_MS, 1);
        setDisplay(Math.round(from + (value - from) * easeOutCubic(t)));
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return <Text style={style}>{formatNumber(display)}</Text>;
}
