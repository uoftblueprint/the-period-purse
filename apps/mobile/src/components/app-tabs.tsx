import { NativeTabs } from 'expo-router/unstable-native-tabs';
import { usePathname } from 'expo-router';

import { theme } from '@/constants/theme';

export default function AppTabs() {
  const colors = theme.colors;
  // TODO: Remove this demo-only tab hiding when the final app navigation replaces
  // CalendarLogScreen's compact Learn / Settings / Products / Log UI row.
  const isLoggingDemo = usePathname() === '/logging-demo';

  return (
    <NativeTabs
      hidden={isLoggingDemo}
      backgroundColor={colors.background}
      indicatorColor="transparent"
      tintColor={colors.tabActive}
      iconColor={{ default: colors.tabInactive, selected: colors.tabActive }}
      labelStyle={{
        default: { color: colors.tabInactive },
        selected: { color: colors.tabActive },
      }}>
      <NativeTabs.Trigger name="calendar">
        <NativeTabs.Trigger.Label>Calendar</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="calendar" md="calendar_month" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="learn">
        <NativeTabs.Trigger.Label>Learn</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="info.circle" md="info" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="settings">
        <NativeTabs.Trigger.Label>Settings</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="gearshape" md="settings" />
      </NativeTabs.Trigger>

      {/* Temporary Cycle tab entry; remove this when Cycle navigation is finalized. */}
      <NativeTabs.Trigger name="cycle">
        <NativeTabs.Trigger.Label>Cycle</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="calendar" md="calendar_month" />
      </NativeTabs.Trigger>

      {/* Temporarly added this to view the grid. Aim to integrate with Jadyn's learn page */}
      <NativeTabs.Trigger name="product-grid">
        <NativeTabs.Trigger.Label>Products</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={require('@/assets/images/tabIcons/explore.png')}
          renderingMode="template"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
