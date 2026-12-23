import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useTargetAccount } from '../src/account.tsx';
import { errText, useSession } from '../src/session.tsx';
import { Button, Field, Screen, say } from '../src/ui.tsx';

export default function NewContact() {
  const { t, post } = useSession();
  const router = useRouter();
  const target = useTargetAccount();
  const [f, setF] = useState({ first_name: '', last_name: '', phone: '', email: '', company: '', note: '' });
  const [busy, setBusy] = useState(false);
  const up = (k: keyof typeof f) => (v: string) => setF((o) => ({ ...o, [k]: v }));
  const save = async () => {
    setBusy(true);
    try {
      await post('/api/mobile/contacts', { ...f, first_name: f.first_name.trim(), email: f.email.trim(), location_id: target.id });
      router.back();
    } catch (e) {
      say(errText(e, t));
      setBusy(false);
    }
  };
  return (
    <Screen>
      <Field label={t('first_name')} value={f.first_name} onChangeText={up('first_name')} autoFocus textContentType="none" autoCapitalize="words" />
      <Field label={t('last_name')} value={f.last_name} onChangeText={up('last_name')} textContentType="none" autoCapitalize="words" />
      <Field label={t('phone')} value={f.phone} onChangeText={up('phone')} keyboardType="phone-pad" textContentType="none" />
      <Field label={t('email')} value={f.email} onChangeText={up('email')} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} textContentType="none" />
      <Field label={t('company')} value={f.company} onChangeText={up('company')} textContentType="none" />
      <Field label={t('note')} value={f.note} onChangeText={up('note')} multiline />
      {target.field}
      <Button label={t('save')} busy={busy} disabled={!f.first_name.trim() || !target.id} onPress={() => void save()} />
    </Screen>
  );
}
