import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ApiError, probe } from '../src/api.ts';
import { candidates } from '../src/core.ts';
import { FIXED_SERVER, useSession } from '../src/session.tsx';
import { useTheme } from '../src/theme.ts';
import { Button, Field, Sub, Txt } from '../src/ui.tsx';

export default function Connect() {
  const { setServer, t } = useSession();
  const c = useTheme();
  const router = useRouter();
  const inset = useSafeAreaInsets();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const go = async (input: string) => {
    setBusy(true);
    setErr('');
    const list = candidates(input);
    let reached = false;
    for (const base of list) {
      try {
        const found = await probe(base);
        reached = true;
        if (found) {
          await setServer(found);
          router.replace('/signin');
          return;
        }
      } catch (e) {
        if (!(e instanceof ApiError)) throw e;
      }
    }
    setBusy(false);
    setErr(t(list.length && !reached ? 'connect_offline' : 'connect_none'));
  };
  useEffect(() => {
    if (FIXED_SERVER) void go(FIXED_SERVER);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: c.bg }}>
      <View style={{ flex: 1, justifyContent: 'center', gap: 20, padding: 24, paddingTop: inset.top + 24, paddingBottom: inset.bottom + 24, width: '100%', maxWidth: 480, alignSelf: 'center' }}>
        <View style={{ gap: 8 }}>
          <Txt size={30} weight="700" role="header">{t('connect_title')}</Txt>
          {!FIXED_SERVER && <Sub size={17}>{t('connect_text')}</Sub>}
        </View>
        {!FIXED_SERVER && (
          <Field label={t('connect_field')} value={text} onChangeText={setText} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" textContentType="emailAddress" returnKeyType="go" onSubmitEditing={() => text.trim() && void go(text)} />
        )}
        {!!err && <Txt size={15} color={c.red}>{err}</Txt>}
        <Button label={FIXED_SERVER && err ? t('retry') : t('connect_go')} busy={busy} disabled={!FIXED_SERVER && !text.trim()} onPress={() => void go(FIXED_SERVER || text)} />
      </View>
    </KeyboardAvoidingView>
  );
}
