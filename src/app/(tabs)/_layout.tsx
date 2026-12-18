import { NativeTabs } from 'expo-router/native-tabs';

import { colors, fonts } from '@/theme/tokens';

/** Three sections: what to do now (Garage), what was done (History), what it will cost (Costs). */
export default function TabsLayout() {
  return (
    <NativeTabs
      tintColor={colors.accent}
      backgroundColor={colors.sheet}
      labelStyle={{ fontFamily: fonts.medium, fontSize: 11 }}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Icon sf={{ default: 'car', selected: 'car.fill' }} md="directions_car" />
        <NativeTabs.Trigger.Label>Garaż</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="history">
        <NativeTabs.Trigger.Icon sf="clock.arrow.circlepath" md="history" />
        <NativeTabs.Trigger.Label>Historia</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="costs">
        <NativeTabs.Trigger.Icon sf={{ default: 'chart.bar', selected: 'chart.bar.fill' }} md="payments" />
        <NativeTabs.Trigger.Label>Koszty</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
