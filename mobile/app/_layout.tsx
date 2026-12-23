import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState, Platform, View } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SplashScreen from 'expo-splash-screen';
import { targetOf } from '../src/core.ts';
import { onTap, showInForeground, turnOn } from '../src/push.ts';
import { SessionProvider, useSession } from '../src/session.tsx';
import { useTheme } from '../src/theme.ts';
import { Button, Icon, Txt } from '../src/ui.tsx';

void SplashScreen.preventAutoHideAsync();
showInForeground();

export default function Root() {
  return (
    <SessionProvider>
      <Shell />
    </SessionProvider>
  );
}

function Shell() {
  const { ready, server, signedIn, settings, post, change, t } = useSession();
  const c = useTheme();
  const router = useRouter();
  const first = useSegments()[0] as string | undefined;
  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);
  // Which screens are allowed: address first, then the sign-in, then the app.
  useEffect(() => {
    if (!ready) return;
    if (!server && first !== 'connect') router.replace('/connect');
    else if (server && !signedIn && first !== 'signin' && first !== 'connect') router.replace('/signin');
    else if (signedIn && (first === 'signin' || first === 'connect' || !first)) router.replace('/home');
  }, [ready, server, signedIn, first, router]);
  useEffect(() => {
    if (!ready || !signedIn) return;
    // Apple may hand out a new address for this phone: tell the server at every start.
    if (settings.push) void turnOn(post, false).then((r) => r === 'denied' && change({ push: false })).catch(() => undefined);
    return onTap((link) => {
      const to = targetOf(link);
      if (to.screen === 'conversation') router.push({ pathname: '/conversation/[id]', params: { id: to.id } });
      else if (to.screen === 'web') router.push({ pathname: '/web', params: { path: to.path } });
      else router.navigate(`/${to.screen}`);
    });
    // Once per sign-in; the switch in the settings registers by itself.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, signedIn]);
  if (!ready) return null;
  const modal = { presentation: 'modal' as const };
  return (
    <Lock>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerTintColor: c.tint, headerStyle: { backgroundColor: c.card }, headerTitleStyle: { color: c.text }, contentStyle: { backgroundColor: c.bg }, headerBackTitle: t('back') }}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="connect" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="signin" options={{ title: server?.name ?? '', headerBackVisible: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="conversation/[id]" options={{ title: '' }} />
        <Stack.Screen name="contacts" options={{ title: t('contacts') }} />
        <Stack.Screen name="deals" options={{ title: t('deals') }} />
        <Stack.Screen name="settings" options={{ title: t('settings') }} />
        <Stack.Screen name="new-task" options={{ ...modal, title: t('task_new') }} />
        <Stack.Screen name="new-contact" options={{ ...modal, title: t('contact_new') }} />
        <Stack.Screen name="capture" options={{ ...modal, title: t('capture_title') }} />
        <Stack.Screen name="web" options={{ title: server?.name ?? '' }} />
      </Stack>
    </Lock>
  );
}

/** Covers the app until Face ID, Touch ID or the passcode was given; also hides customer data in the app switcher. */
function Lock({ children }: { children: ReactNode }) {
  const { settings, signedIn, t } = useSession();
  const c = useTheme();
  const on = settings.lock && signedIn && Platform.OS !== 'web';
  const [locked, setLocked] = useState(on);
  const [away, setAway] = useState(false);
  const left = useRef(0);
  const asking = useRef(false);
  const unlock = async () => {
    if (asking.current) return;
    asking.current = true;
    const r = await LocalAuthentication.authenticateAsync({ promptMessage: t('unlock'), cancelLabel: t('cancel') }).catch(() => ({ success: false }));
    asking.current = false;
    if (r.success) setLocked(false);
  };
  useEffect(() => {
    if (!on) return setLocked(false);
    const sub = AppState.addEventListener('change', (a) => {
      // The Face ID window itself makes the app "inactive": that is not leaving it.
      if (asking.current) return;
      if (a === 'background') left.current = Date.now();
      if (a === 'active' && left.current && Date.now() - left.current > 60_000) setLocked(true);
      if (a === 'active') left.current = 0;
      setAway(a !== 'active');
    });
    return () => sub.remove();
  }, [on]);
  useEffect(() => {
    if (locked && !away) void unlock();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locked, away]);
  const cover = on && (locked || away);
  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1 }} accessibilityElementsHidden={cover} importantForAccessibility={cover ? 'no-hide-descendants' : 'auto'}>{children}</View>
      {cover && (
        <View style={{ position: 'absolute', inset: 0, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center', gap: 20, padding: 32 }}>
          <Icon name="lock-closed" size={44} />
          {locked && <Txt weight="600">{t('locked')}</Txt>}
          {locked && <Button label={t('unlock')} onPress={() => void unlock()} style={{ alignSelf: 'stretch', maxWidth: 360 }} />}
        </View>
      )}
    </View>
  );
}
