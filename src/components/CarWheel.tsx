import { Circle, G, Rect } from 'react-native-svg';

const SPOKES = [0, 72, 144, 216, 288];

/** Tyre and five-spoke rim. Uses the `rim` gradient defined by the parent Svg. */
export function CarWheel({ cx, cy }: { cx: number; cy: number }) {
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
