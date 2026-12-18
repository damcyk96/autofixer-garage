import { Pressable, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, FadeInRight } from 'react-native-reanimated';

import type { CarBody } from '@/domain/types';
import { springs } from '@/theme/motion';
import { space } from '@/theme/tokens';

import { CarIllustration } from './CarIllustration';
import { Spotlight } from './Spotlight';

/** The car is the hero: it rolls in once, under a soft spotlight. */
type Props = { paint?: string; body?: CarBody; onPress?: () => void };

export function CarHero({ paint, body, onPress }: Props) {
  const { width } = useWindowDimensions();
  const carWidth = width - space.screen * 2 + 16;

  return (
    <View style={{ marginHorizontal: -8, paddingTop: space.md }}>
      <Animated.View entering={FadeIn.duration(900)} pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: -30 }}>
        <Spotlight width={carWidth} />
      </Animated.View>
      <Animated.View
        entering={FadeInRight.springify()
          .damping(springs.gentle.damping)
          .stiffness(springs.gentle.stiffness)
          .withInitialValues({ opacity: 0, transform: [{ translateX: 80 }] })}
      >
        <Pressable
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel="Wygląd samochodu"
          accessibilityHint="Zmień kolor i typ nadwozia"
        >
          <Animated.View key={body} entering={FadeIn.duration(280)}>
            <CarIllustration width={carWidth} paint={paint} body={body} />
          </Animated.View>
        </Pressable>
      </Animated.View>
    </View>
  );
}
