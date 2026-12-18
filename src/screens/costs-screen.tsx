import { ScrollView, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { HorizonToggle } from '@/components/horizon-toggle';
import { ScreenHeader } from '@/components/screen-header';
import { daysBetween } from '@/domain/dates';
import { useGarageContext } from '@/state/garage-provider';
import { colors, space, type } from '@/theme/tokens';
import { formatPriceRange, formatRelativeDays, plural } from '@/utils/format';
import { useTopInset } from '@/utils/use-top-inset';

function Total({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1, gap: 4 }}>
      <Text style={{ ...type.small, color: colors.textMuted }}>{label}</Text>
      <Text style={{ ...type.title, fontSize: 22, fontVariant: ['tabular-nums'] }}>{value}</Text>
    </View>
  );
}

/** What the coming months will cost, item by item. Parts and service always shown apart. */
export function CostsScreen() {
  const { vehicle, forecast, forecastItems, horizon, setHorizon, today } = useGarageContext();
  const topInset = useTopInset();

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ paddingHorizontal: space.screen, paddingTop: space.lg + topInset, paddingBottom: space.xxl, gap: space.xl }}
    >
      <ScreenHeader title="Koszty" vehicle={vehicle} />

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={type.caption}>Prognoza</Text>
        <HorizonToggle value={horizon} onChange={setHorizon} />
      </View>

      <Animated.View key={`${vehicle.id}-${horizon}`} entering={FadeIn.duration(260)} style={{ gap: space.xl }}>
        <View style={{ gap: space.md }}>
          <View style={{ flexDirection: 'row', gap: space.lg }}>
            <Total label="Same części" value={formatPriceRange(forecast.parts)} />
            <Total label="Z serwisem" value={formatPriceRange(forecast.service)} />
          </View>
          <Text style={type.small}>
            {forecast.replacements === 0
              ? `Brak planowanych wymian w ciągu ${horizon} mies.`
              : `${forecast.replacements} ${plural(forecast.replacements, 'wymiana', 'wymiany', 'wymian')} w ciągu ${horizon} mies. · półka standard, wg średnio przejeżdżanych km`}
          </Text>
        </View>

        {forecastItems.length > 0 && (
          <View>
            <Text style={{ ...type.caption, marginBottom: space.sm }}>Na co</Text>
            {forecastItems.map((f, i) => {
              const days = daysBetween(today, f.firstDate);
              const when = formatRelativeDays(days);
              return (
                <View key={f.itemId}>
                  {i > 0 && <View style={{ height: 1, backgroundColor: colors.hairline }} />}
                  <View style={{ flexDirection: 'row', paddingVertical: 12, gap: space.md }}>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={type.body} numberOfLines={1}>
                        {f.name}
                        {f.count > 1 ? ` ×${f.count}` : ''}
                      </Text>
                      <Text style={{ ...type.small, color: colors.textMuted }}>
                        {when.charAt(0).toUpperCase() + when.slice(1)}
                      </Text>
                    </View>
                    <View style={{ alignItems: 'flex-end', gap: 2 }}>
                      <Text style={{ ...type.body, fontVariant: ['tabular-nums'] }}>{formatPriceRange(f.parts)}</Text>
                      <Text style={{ ...type.small, color: colors.textMuted, fontVariant: ['tabular-nums'] }}>
                        z serwisem {formatPriceRange(f.service)}
                      </Text>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </Animated.View>
    </ScrollView>
  );
}
