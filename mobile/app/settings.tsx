import { useState } from 'react';
import { Platform, Switch } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { PRIVACY_URL, VERSION, errText, useSession } from '../src/session.tsx';
import { openPhoneSettings, turnOn } from '../src/push.ts';
import { useTheme } from '../src/theme.ts';
import { Button, Card, Chevron, Row, Screen, Segments, Sub, choose, say } from '../src/ui.tsx';
import { openOutside } from '../src/webview.tsx';

export default function SettingsScreen() {
  const { t, server, me, settings, change, post, del, signOut } = useSession();
  const c = useTheme();
  const [denied, setDenied] = useState(false);
  const [busy, setBusy] = useState(false);
  const push = async (on: boolean) => {
    setDenied(false);
    try {
      if (!on) {
        change({ push: false });
        await del('/api/mobile/push-token').catch(() => undefined);
        return;
      }
      const r = await turnOn(post, true);
      if (r === 'on') change({ push: true });
      else if (r === 'denied') setDenied(true);
      else say(t('notif_off_server'));
    } catch (e) {
      say(errText(e, t));
    }
  };
  const lock = async (on: boolean) => {
    if (on && Platform.OS !== 'web' && (await LocalAuthentication.getEnrolledLevelAsync()) === LocalAuthentication.SecurityLevel.NONE) return say(t('lock_none'));
    change({ lock: on });
  };
  const track = { true: c.tint, false: undefined };
  return (
    <Screen>
      <Card>
        <Row title={t('notif')} sub={t(server?.push ? 'notif_on' : 'notif_off_server')} subLines={4} right={<Switch accessibilityLabel={t('notif')} value={settings.push} disabled={!server?.push && !settings.push} onValueChange={(v) => void push(v)} trackColor={track} />} />
        {denied && <Row title={t('open_settings')} sub={t('notif_denied')} subLines={3} right={<Chevron />} onPress={openPhoneSettings} />}
        <Row title={t('lock')} sub={t('lock_text')} subLines={3} right={<Switch accessibilityLabel={t('lock')} value={settings.lock} onValueChange={(v) => void lock(v)} trackColor={track} />} last />
      </Card>
      <Sub>{t('language')}</Sub>
      <Segments options={[['auto', t('lang_auto')], ['en', 'English'], ['es', 'Español']]} value={settings.lang ?? 'auto'} onChange={(v) => change({ lang: v === 'auto' ? null : v })} />
      <Card>
        <Row title={me?.user.name || me?.user.email || ''} sub={t('signed_in')} />
        <Row title={server?.base.replace(/^https?:\/\//, '') ?? ''} sub={t('server')} />
        <Row title={VERSION} sub={t('version')} last={!PRIVACY_URL} />
        {!!PRIVACY_URL && <Row title={t('privacy')} right={<Chevron />} onPress={() => openOutside(PRIVACY_URL)} last />}
      </Card>
      <Button kind="danger" busy={busy} label={t('sign_out')} onPress={() => choose([{ label: t('sign_out'), danger: true, run: () => (setBusy(true), void signOut()) }], t('cancel'), t('sign_out_ask'))} />
    </Screen>
  );
}
