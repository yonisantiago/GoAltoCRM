import { useRef, useState } from 'react';
import { Linking, View } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { isInternal } from './core.ts';
import { useSession, VERSION } from './session.tsx';
import { useTheme } from './theme.ts';
import { Button, Sub } from './ui.tsx';

/** Pages of the server stay inside; other websites open in the in-app browser, phone numbers and emails in their apps. */
export function openOutside(url: string) {
  if (/^https?:/.test(url)) void WebBrowser.openBrowserAsync(url).catch(() => undefined);
  else if (/^(tel|mailto|sms|facetime|whatsapp|maps):/.test(url)) void Linking.openURL(url).catch(() => undefined);
}

export function ServerPage({ path, script, onMessage }: { path: string; script?: string; onMessage?: (m: any) => void }) {
  const { server, t } = useSession();
  const c = useTheme();
  const ref = useRef<WebView<object>>(null);
  const [failed, setFailed] = useState(false);
  if (!server) return null;
  const base = server.base;
  const receive = (e: WebViewMessageEvent) => {
    // Only the person's own server may talk to the app.
    if (!onMessage || !isInternal(base, e.nativeEvent.url)) return;
    try {
      onMessage(JSON.parse(e.nativeEvent.data));
    } catch {
      /* not one of our messages */
    }
  };
  if (failed)
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, backgroundColor: c.bg }}>
        <Sub>{t('web_error')}</Sub>
        <Button kind="soft" label={t('retry')} onPress={() => setFailed(false)} />
      </View>
    );
  return (
    <WebView<object>
      ref={ref}
      source={{ uri: `${base}${path}` }}
      // The web app knows this name: it leaves out its own tab bar and the "add to home screen" hints.
      applicationNameForUserAgent={`GoHighApp/${VERSION}`}
      injectedJavaScript={script}
      onMessage={receive}
      onShouldStartLoadWithRequest={(r) => {
        if (r.isTopFrame === false || isInternal(base, r.url)) return true;
        openOutside(r.url);
        return false;
      }}
      onOpenWindow={(e) => {
        const url = e.nativeEvent.targetUrl;
        if (isInternal(base, url)) ref.current?.injectJavaScript(`location.assign(${JSON.stringify(url)});true;`);
        else openOutside(url);
      }}
      onError={() => setFailed(true)}
      // iOS ends the web page when memory runs low: load it again instead of leaving it blank.
      onContentProcessDidTerminate={() => ref.current?.reload()}
      allowsBackForwardNavigationGestures
      allowsInlineMediaPlayback
      mediaCapturePermissionGrantType="grantIfSameHostElsePrompt"
      automaticallyAdjustContentInsets={false}
      startInLoadingState
      style={{ flex: 1, backgroundColor: c.bg }}
    />
  );
}
