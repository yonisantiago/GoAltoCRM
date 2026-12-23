import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import * as Device from 'expo-device';
import * as WebBrowser from 'expo-web-browser';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FIXED_SERVER, VERSION, useSession } from '../src/session.tsx';
import { load, store } from '../src/store.ts';
import { useTheme } from '../src/theme.ts';
import { Button, Sub, Txt } from '../src/ui.tsx';
import { ServerPage } from '../src/webview.tsx';

/**
 * The server's own sign-in page, so every way to sign in works (password, two-factor code, passkey, Google or Microsoft). The app
 * never sees the password: once the page is signed in, it asks the server for a token for this device and hands over only that.
 */
const script = (endOld: boolean, device: string) => `(async function () {
  if (window.__goalto) return; window.__goalto = true;
  var say = function (m) { window.ReactNativeWebView.postMessage(JSON.stringify(m)); };
  var head = { 'content-type': 'application/json', 'x-pghl': '1' };
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  try {
    if (${endOld}) { await fetch('/api/auth/logout', { method: 'POST', headers: head, body: '{}' }); say({ type: 'ended' }); return; }
    for (;;) {
      var me = await fetch('/api/me', { headers: head }).catch(function () { return null; });
      if (me && me.ok) break;
      await wait(1500);
    }
    var r = await fetch('/api/mobile/pair', { method: 'POST', headers: head, body: ${JSON.stringify(device)} });
    var d = await r.json();
    if (r.ok && d.token) say({ type: 'token', token: d.token }); else say({ type: 'failed', error: d.error || '' });
  } catch (e) { say({ type: 'failed', error: '' }); }
})(); true;`;

export default function SignIn() {
  const { server, setServer, signIn, ended, t } = useSession();
  const c = useTheme();
  const router = useRouter();
  const inset = useSafeAreaInsets();
  const [endOld, setEndOld] = useState<boolean | null>(null);
  const [err, setErr] = useState('');
  const [round, setRound] = useState(0);
  useEffect(() => void load<boolean>('web_signed_in').then((v) => setEndOld(!!v)), []);
  const device = JSON.stringify({ device_name: Device.deviceName || Device.modelName || 'iPhone', platform: 'ios', app_version: VERSION });
  return (
    <View style={{ flex: 1, backgroundColor: c.bg, paddingBottom: inset.bottom }}>
      <Stack.Screen options={{ title: server?.name ?? '' }} />
      {(ended || !!err) && (
        <View style={{ padding: 16, gap: 10 }}>
          <Txt size={15} color={err ? c.red : c.text}>{err || t('signed_out')}</Txt>
          {!!err && <Button kind="soft" label={t('retry')} onPress={() => (setErr(''), setRound(round + 1))} />}
        </View>
      )}
      {endOld !== null && (
        <ServerPage
          key={`${endOld}-${round}`}
          path="/app"
          script={script(endOld, device)}
          onMessage={(m) => {
            if (m?.type === 'ended') void store('web_signed_in', null).then(() => setEndOld(false));
            if (m?.type === 'failed') setErr(m.error || t('signin_failed'));
            if (m?.type === 'token' && /^ghm_[\w-]{20,200}$/.test(m.token)) {
              void WebBrowser.dismissBrowser();
              void signIn(m.token);
            }
          }}
        />
      )}
      {!FIXED_SERVER && (
        <View style={{ padding: 12, alignItems: 'center', gap: 6 }}>
          <Sub size={13}>{t('signin_help')}</Sub>
          <Button kind="soft" label={t('signin_other')} onPress={() => void setServer(null).then(() => router.replace('/connect'))} />
        </View>
      )}
    </View>
  );
}
