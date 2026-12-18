import { Text, View } from 'react-native';

import type { Vehicle } from '@/domain/types';
import { type } from '@/theme/tokens';

/** Section title plus which car the data belongs to. */
export function ScreenHeader({ title, vehicle }: { title: string; vehicle: Vehicle }) {
  return (
    <View style={{ gap: 4 }}>
      <Text accessibilityRole="header" style={{ ...type.heading, fontSize: 30 }}>
        {title}
      </Text>
      <Text style={type.small}>
        {vehicle.make} {vehicle.model} · {vehicle.plate}
      </Text>
    </View>
  );
}
