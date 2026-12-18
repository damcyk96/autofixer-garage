import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { CAR_VIEWBOX, CarIllustration, carHeight } from '@/components/car-illustration';
import type { CarBody } from '@/domain/types';
import { colors } from '@/theme/tokens';

/** Where each part sits on the side-profile illustration (viewBox units). */
const PART_LOCATIONS: Record<string, { x: number; y: number }> = {
  oil: { x: 68, y: 87 },
  'air-filter': { x: 52, y: 88 },
  'spark-plugs': { x: 84, y: 85 },
  'brake-fluid': { x: 104, y: 82 },
  'cabin-filter': { x: 132, y: 86 },
  'brake-pads': { x: 88, y: 116 },
};

const DOT = 10;
const HALO = 34;

/** The drawer's image: your car, with the part's location pulsing in the accent colour. */
type Props = { image: string; width: number; paint?: string; body?: CarBody };

export function PartLocator({ image, width, paint, body }: Props) {
  const height = carHeight(width);
  const location = PART_LOCATIONS[image];
  const pulse = useSharedValue(0);

  useEffect(() => {
    pulse.value = withRepeat(
      withTiming(1, { duration: 1600, easing: Easing.out(Easing.quad), reduceMotion: ReduceMotion.System }),
      -1,
      false,
    );
  }, [pulse]);

  const haloStyle = useAnimatedStyle(() => ({
    opacity: 0.55 * (1 - pulse.value),
    transform: [{ scale: 0.4 + pulse.value * 0.9 }],
  }));

  const left = location ? (location.x / CAR_VIEWBOX.width) * width : 0;
  const top = location ? (location.y / CAR_VIEWBOX.height) * height : 0;

  return (
    <View style={{ width, height }} accessibilityLabel="Położenie części w samochodzie" accessible>
      <CarIllustration width={width} paint={paint} body={body} />
      {location && (
        <>
          <Animated.View
            style={[
              {
                position: 'absolute',
                left: left - HALO / 2,
                top: top - HALO / 2,
                width: HALO,
                height: HALO,
                borderRadius: HALO / 2,
                backgroundColor: colors.accent,
              },
              haloStyle,
            ]}
          />
          <View
            style={{
              position: 'absolute',
              left: left - DOT / 2,
              top: top - DOT / 2,
              width: DOT,
              height: DOT,
              borderRadius: DOT / 2,
              backgroundColor: colors.accent,
              borderWidth: 2,
              borderColor: '#FFE4D3',
            }}
          />
        </>
      )}
    </View>
  );
}
