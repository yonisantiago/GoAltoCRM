import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useTargetAccount } from '../src/account.tsx';
import { errText, useSession } from '../src/session.tsx';
import { Button, Field, Screen, Sub, say } from '../src/ui.tsx';

/** A sentence, typed or dictated with the iPhone's keyboard; the server makes a task or a contact note out of it. */
export default function Capture() {
  const { t, post } = useSession();
  const router = useRouter();
  const target = useTargetAccount();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    try {
      const r = await post<{ kind: 'task' | 'note'; item: { title?: string; contact_name?: string } }>('/api/mobile/capture', { text: text.trim(), location_id: target.id });
      router.back();
      say(r.kind === 'note' ? t('capture_note', { name: r.item.contact_name ?? '' }) : t('capture_task', { title: r.item.title ?? '' }));
    } catch (e) {
      say(errText(e, t));
      setBusy(false);
    }
  };
  return (
    <Screen>
      <Field label={t('capture_title')} placeholder={t('capture_ph')} value={text} onChangeText={setText} multiline autoFocus maxLength={4000} style={{ minHeight: 140 }} />
      <Sub>{t('capture_hint')}</Sub>
      {target.field}
      <Button label={t('save')} busy={busy} disabled={!text.trim() || !target.id} onPress={() => void save()} />
    </Screen>
  );
}
