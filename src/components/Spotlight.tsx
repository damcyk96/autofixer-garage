import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';

/** Soft light pool behind the hero car. */
export function Spotlight({ width }: { width: number }) {
  return (
    <Svg width={width} height={width * 0.55} viewBox="0 0 400 220">
      <Defs>
        <RadialGradient id="spot" cx="0.5" cy="0.45" r="0.5">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.085} />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Ellipse cx={200} cy={100} rx={200} ry={110} fill="url(#spot)" />
    </Svg>
  );
}
