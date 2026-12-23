import { useEffect } from 'react';
import { AppState } from 'react-native';
import { Tabs } from 'expo-router';
import type { Summary } from '../../src/api.ts';
import { setBadge } from '../../src/push.ts';
import { useLoaded, useSession } from '../../src/session.tsx';
import { useTheme } from '../../src/theme.ts';
import { Icon, IconButton, choose, type IconName } from '../../src/ui.tsx';

const ICONS: Record<string, [IconName, IconName]> = {
  home: ['home', 'home-outline'], inbox: ['chatbubbles', 'chatbubbles-outline'], tasks: ['checkbox', 'checkbox-outline'], calendar: ['calendar', 'calendar-outline'], more: ['grid', 'grid-outline'],
};
export default function TabsLayout() {
  const c = useTheme();
  const { t, me, settings, change, scoped } = useSession();
  const { data, reload } = useLoaded<Summary>(scoped('/api/mobile/summary'));
  const unread = data?.unread_conversations ?? 0;
  useEffect(() => {
    if (data && !settings.account) setBadge(unread);
  }, [data, unread, settings.account]);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (a) => a === 'active' && void reload());
    return () => sub.remove();
  }, [reload]);
  const accounts = me?.locations ?? [];
  const current = accounts.find((a) => a.id === settings.account);
  const pick = () =>
    choose(
      [{ label: t('all_accounts'), run: () => change({ account: null }) }, ...accounts.map((a) => ({ label: a.name, run: () => change({ account: a.id }) }))],
      t('cancel'),
      t('account'),
    );
  return (
    <Tabs
      screenOptions={({ route }) => ({
        title: t(`tab_${route.name}` as 'tab_home'),
        // With one account there is nothing to choose, so nothing is shown.
        headerTitle: accounts.length > 1 && current ? current.name : t(`tab_${route.name}` as 'tab_home'),
        headerRight: accounts.length > 1 ? () => <IconButton name="business-outline" label={`${t('account')}: ${current?.name ?? t('all_accounts')}`} onPress={pick} /> : undefined,
        headerStyle: { backgroundColor: c.card }, headerTitleStyle: { color: c.text }, headerShadowVisible: false,
        tabBarStyle: { backgroundColor: c.card, borderTopColor: c.line }, tabBarActiveTintColor: c.tint, tabBarInactiveTintColor: c.sub,
        tabBarIcon: ({ focused, color, size }) => <Icon name={ICONS[route.name]?.[focused ? 0 : 1] ?? 'ellipse'} size={size} color={typeof color === 'string' ? color : undefined} />,
        sceneStyle: { backgroundColor: c.bg },
      })}
    >
      <Tabs.Screen name="home" />
      <Tabs.Screen name="inbox" options={{ tabBarBadge: unread ? (unread > 99 ? '99+' : unread) : undefined }} />
      <Tabs.Screen name="tasks" />
      <Tabs.Screen name="calendar" />
      <Tabs.Screen name="more" />
    </Tabs>
  );
}
