import { Text } from 'react-native';

import type { Forecast, ForecastHorizon } from '@/domain/types';
import { formatPriceRange, plural } from '@/utils/format';
import { colors, type } from '@/theme/tokens';

type Props = { forecast: Forecast; horizon: ForecastHorizon };

/** Supports decisions without competing with the next step. */
export function ForecastLine({ forecast, horizon }: Props) {
  const label =
    forecast.replacements === 0
      ? `Najbliższe ${horizon} mies. · bez planowanych wymian`
      : `Najbliższe ${horizon} mies. · ${forecast.replacements} ${plural(forecast.replacements, 'wymiana', 'wymiany', 'wymian')} · części ok. ${formatPriceRange(forecast.parts)}`;
  return <Text style={{ ...type.small, color: colors.textMuted, lineHeight: 18 }}>{label}</Text>;
}
