import { Linking, Platform } from 'react-native';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';

/**
 * Notifications come straight from the person's own server through Apple – no third service in between. The server only sends the
 * kind ("New message") and an unread number unless its admin chose previews.
 */
export function showInForeground() {
  if (Platform.OS === 'web') return;
  Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: true }) });
}
export type PushResult = 'on' | 'denied' | 'unavailable';
export async function turnOn(post: (path: string, body?: unknown) => Promise<any>, ask: boolean): Promise<PushResult> {
  if (Platform.OS !== 'ios' || !Device.isDevice) return 'unavailable';
  let p = await Notifications.getPermissionsAsync();
  if (!p.granted && ask && p.canAskAgain) p = await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowBadge: true, allowSound: true } });
  if (!p.granted) return 'denied';
  const { data } = await Notifications.getDevicePushTokenAsync();
  const r = await post('/api/mobile/push-token', { provider: 'apns', token: String(data), app_id: Constants.expoConfig?.ios?.bundleIdentifier ?? '' });
  return r?.ok ? 'on' : 'unavailable';
}
export const setBadge = (n: number) => (Platform.OS === 'ios' ? void Notifications.setBadgeCountAsync(n).catch(() => undefined) : undefined);

const linkOf = (r: Notifications.NotificationResponse | null | undefined): unknown => {
  const req = r?.notification.request;
  const trigger = req?.trigger as { payload?: Record<string, unknown> } | null | undefined;
  return trigger?.payload?.url ?? req?.content.data?.url;
};
/** Calls `open` with the link of the notification the person tapped – also the one that started the app. */
export function onTap(open: (link: unknown) => void): () => void {
  if (Platform.OS === 'web') return () => undefined;
  const first = Notifications.getLastNotificationResponse();
  if (first) {
    open(linkOf(first));
    Notifications.clearLastNotificationResponse();
  }
  const sub = Notifications.addNotificationResponseReceivedListener((r) => open(linkOf(r)));
  return () => sub.remove();
}
export const openPhoneSettings = () => void Linking.openSettings();
