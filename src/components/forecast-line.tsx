import { Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import type { Forecast, ForecastHorizon } from '@/domain/types';
import { formatPriceRange, plural } from '@/utils/format';
import { colors, space, type } from '@/theme/tokens';

import { HorizonToggle } from './horizon-toggle';

type Props = { forecast: Forecast; horizon: ForecastHorizon; onHorizonChange: (h: ForecastHorizon) => void };

/** Supports decisions without competing with the next step. */
export function ForecastLine({ forecast, horizon, onHorizonChange }: Props) {
  const summary =
    forecast.replacements === 0
      ? 'Bez planowanych wymian'
      : `${forecast.replacements} ${plural(forecast.replacements, 'wymiana', 'wymiany', 'wymian')} · części ok. ${formatPriceRange(forecast.parts)}`;

  return (
    <View style={{ gap: space.sm, paddingTop: space.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={type.caption}>Prognoza</Text>
        <HorizonToggle value={horizon} onChange={onHorizonChange} />
      </View>
      <Animated.View key={horizon} entering={FadeIn.duration(260)} style={{ gap: 2 }}>
        <Text style={{ ...type.body, fontVariant: ['tabular-nums'] }}>{summary}</Text>
        {forecast.replacements > 0 && (
          <Text style={{ ...type.small, color: colors.textMuted }}>
            Z serwisem ok. {formatPriceRange(forecast.service)} · wg średnio przejeżdżanych km
          </Text>
        )}
      </Animated.View>
    </View>
  );
}
