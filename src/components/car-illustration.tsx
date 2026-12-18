import Svg, { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import type { CarBody } from '@/domain/types';

import { CAR_BODIES } from './car-bodies';

const SPOKES = [0, 72, 144, 216, 288];

function Wheel({ cx, cy }: { cx: number; cy: number }) {
  return (
    <G>
      <Circle cx={cx} cy={cy} r={27} fill="#07090C" />
      <Circle cx={cx} cy={cy} r={24} fill="#111418" />
      <Circle cx={cx} cy={cy} r={16.5} fill="url(#rim)" />
      {SPOKES.map((deg) => (
        <Rect
          key={deg}
          x={cx - 1.6}
          y={cy - 15}
          width={3.2}
          height={11}
          rx={1.2}
          fill="#5B636E"
          transform={`rotate(${deg} ${cx} ${cy})`}
        />
      ))}
      <Circle cx={cx} cy={cy} r={4} fill="#2A2F36" />
      <Circle cx={cx} cy={cy} r={16.5} fill="none" stroke="#000" strokeOpacity={0.35} />
    </G>
  );
}

/**
 * Side-profile liftback, drawn in SVG so it stays crisp and themable.
 * Intentionally badge-free: it represents "your car", not a brand asset.
 */
export const CAR_VIEWBOX = { width: 400, height: 150 } as const;

export function carHeight(width: number): number {
  return (width * CAR_VIEWBOX.height) / CAR_VIEWBOX.width;
}

const DEFAULT_PAINT = '#B9BFC8';

function channel(hex: string, i: number): number {
  return parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
}

/** Linear mix of two #RRGGBB colours. */
function mix(a: string, b: string, t: number): string {
  const out = [0, 1, 2].map((i) => Math.round(channel(a, i) + (channel(b, i) - channel(a, i)) * t));
  return `#${out.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

type Props = { width: number; paint?: string; body?: CarBody };

export function CarIllustration({ width, paint = DEFAULT_PAINT, body = 'liftback' }: Props) {
  const shape = CAR_BODIES[body];
  const top = mix(paint, '#FFFFFF', 0.6);
  const bottom = mix(paint, '#000000', 0.45);
  return (
    <Svg width={width} height={carHeight(width)} viewBox="0 0 400 150">
      <Defs>
        <LinearGradient id="body" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={top} />
          <Stop offset="0.45" stopColor={paint} />
          <Stop offset="1" stopColor={bottom} />
        </LinearGradient>
        <LinearGradient id="glass" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#3A4452" />
          <Stop offset="1" stopColor="#0C1016" />
        </LinearGradient>
        <RadialGradient id="rim" cx="0.4" cy="0.35" r="0.75">
          <Stop offset="0" stopColor="#D9DEE5" />
          <Stop offset="1" stopColor="#7D8693" />
        </RadialGradient>
        <RadialGradient id="floor" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#000" stopOpacity={0.7} />
          <Stop offset="1" stopColor="#000" stopOpacity={0} />
        </RadialGradient>
      </Defs>

      <Ellipse cx={204} cy={134} rx={196} ry={12} fill="url(#floor)" />

      {/* body */}
      <Path d={shape.body} fill="url(#body)" />
      {/* lower sill shade (plastic trim on SUVs) */}
      <Path d={shape.sill} fill={shape.cladding ? '#14171C' : '#000'} opacity={shape.cladding ? 0.85 : 0.28} />
      {/* shoulder highlight */}
      <Path d={shape.shoulder} stroke="#FFFFFF" strokeOpacity={0.45} strokeWidth={1} fill="none" />
      {shape.roofRail && <Path d={shape.roofRail} stroke="#0B0E12" strokeWidth={2.5} strokeLinecap="round" />}

      {/* greenhouse */}
      <Path d={shape.glass} fill="url(#glass)" />
      {shape.pillars.map(([x, y, h]) => (
        <Rect key={x} x={x} y={y} width={2.5} height={h} fill="#1A2029" />
      ))}

      {/* door shut lines and handles */}
      <Line x1={154} y1={80} x2={150} y2={110} stroke="#000" strokeOpacity={0.22} />
      <Line x1={226} y1={80} x2={228} y2={110} stroke="#000" strokeOpacity={0.22} />
      <Rect x={192} y={88} width={14} height={2.5} rx={1.2} fill="#000" opacity={0.3} />
      <Rect x={262} y={88} width={14} height={2.5} rx={1.2} fill="#000" opacity={0.3} />

      {/* mirror */}
      <Path d="M116 76 L128 72 L130 79 L118 81 Z" fill="#9CA3AE" transform={`translate(0 ${shape.mirrorOffsetY ?? 0})`} />

      {/* lights */}
      <Path d={shape.headlight} fill="#F1F5F9" opacity={0.95} />
      <Path d={shape.taillight} fill="#C2410C" />

      {/* wheel arches */}
      {shape.cladding && (
        <>
          <Path d="M52 116 A36 36 0 0 1 124 116 Z" fill="#14171C" />
          <Path d="M282 116 A36 36 0 0 1 354 116 Z" fill="#14171C" />
        </>
      )}
      <Path d="M58 116 A30 30 0 0 1 118 116 Z" fill="#0B0E12" />
      <Path d="M288 116 A30 30 0 0 1 348 116 Z" fill="#0B0E12" />

      <Wheel cx={88} cy={116} />
      <Wheel cx={318} cy={116} />
    </Svg>
  );
}
