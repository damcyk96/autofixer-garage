import { Pressable, View } from 'react-native';

import type { Vehicle } from '@/domain/types';
import { haptics } from '@/theme/haptics';
import { space } from '@/theme/tokens';

import { Plate } from './plate';

type Props = {
  cars: Vehicle[];
  activeId: string;
  onSelect: (carId: string) => void;
  onResetDemo: () => void;
};

/** Plates double as the car switcher: the one you're looking at is lit, others are dimmed. */
export function CarSwitcher({ cars, activeId, onSelect, onResetDemo }: Props) {
  return (
    <View style={{ flexDirection: 'row', gap: space.sm }} accessibilityRole="tablist">
      {cars.map((car) => {
        const active = car.id === activeId;
        return (
          <Pressable
            key={car.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`${car.make} ${car.model}, ${car.plate}`}
            accessibilityHint={active ? 'Przytrzymaj, aby przywrócić dane przykładowe' : 'Przełącz samochód'}
            onPress={() => {
              if (active) return;
              haptics.select();
              onSelect(car.id);
            }}
            onLongPress={() => {
              if (!active) return;
              haptics.success();
              onResetDemo();
            }}
            delayLongPress={800}
            hitSlop={6}
            style={{ opacity: active ? 1 : 0.38 }}
          >
            <Plate number={car.plate} />
          </Pressable>
        );
      })}
    </View>
  );
}
