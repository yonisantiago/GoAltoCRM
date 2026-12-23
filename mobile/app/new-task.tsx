import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useTargetAccount } from '../src/account.tsx';
import { dueDay } from '../src/core.ts';
import { errText, useSession } from '../src/session.tsx';
import { Button, Field, Screen, Segments, Sub, say } from '../src/ui.tsx';

export default function NewTask() {
  const { t, post } = useSession();
  const router = useRouter();
  const target = useTargetAccount();
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [when, setWhen] = useState<'none' | '0' | '1' | '7'>('none');
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    try {
      await post('/api/mobile/tasks', { location_id: target.id, title: title.trim(), description: note.trim(), due_at: when === 'none' ? null : dueDay(Number(when)) });
      router.back();
    } catch (e) {
      say(errText(e, t));
      setBusy(false);
    }
  };
  return (
    <Screen>
      <Field label={t('task_title')} value={title} onChangeText={setTitle} autoFocus maxLength={300} />
      <Sub>{t('task_due')}</Sub>
      <Segments options={[['none', t('due_none')], ['0', t('today')], ['1', t('due_tomorrow')], ['7', t('due_week')]]} value={when} onChange={setWhen} />
      <Field label={t('task_note')} value={note} onChangeText={setNote} multiline maxLength={5000} />
      {target.field}
      <Button label={t('save')} busy={busy} disabled={!title.trim() || !target.id} onPress={() => void save()} />
    </Screen>
  );
}
