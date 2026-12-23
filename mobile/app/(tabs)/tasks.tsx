import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import type { Task } from '../../src/api.ts';
import { dueState } from '../../src/core.ts';
import { due } from '../../src/format.ts';
import { useRefresh } from '../../src/hooks.ts';
import { errText, useLoaded, useSession } from '../../src/session.tsx';
import { useTheme } from '../../src/theme.ts';
import { Button, Card, Empty, Icon, Row, Screen, Segments, Sub, Tag, Txt, say } from '../../src/ui.tsx';

export default function Tasks() {
  const { t, lang, post, scoped, settings, me } = useSession();
  const c = useTheme();
  const router = useRouter();
  const [filter, setFilter] = useState<'open' | 'today' | 'done'>('open');
  const list = useLoaded<Task[]>(scoped(`/api/mobile/tasks?filter=${filter}&limit=100`));
  useRefresh(list);
  const many = !settings.account && (me?.locations.length ?? 0) > 1;
  const toggle = async (task: Task) => {
    const before = list.data ?? [];
    // Shown at once; taken back when the server says no.
    list.set(before.map((x) => (x.id === task.id ? { ...x, done: !x.done } : x)));
    try {
      await post(`/api/mobile/tasks/${encodeURIComponent(task.id)}/${task.done ? 'reopen' : 'complete'}`);
    } catch (e) {
      list.set(before);
      say(errText(e, t));
    }
  };
  return (
    <Screen loads={[list]}>
      <Segments options={[['open', t('tasks_open')], ['today', t('tasks_today')], ['done', t('tasks_done')]]} value={filter} onChange={setFilter} />
      <Button icon="add" label={t('task_new')} onPress={() => router.push('/new-task')} />
      {!list.data?.length ? (
        <Empty>{t('tasks_empty')}</Empty>
      ) : (
        <Card>
          {list.data.map((x, i) => {
            const st = x.done ? 'none' : dueState(x.due_at);
            const sub = [x.contact_name, many ? x.location_name : ''].filter(Boolean).join(' · ');
            return (
              <Row
                key={x.id}
                last={i === list.data!.length - 1}
                left={
                  <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: x.done }} accessibilityLabel={`${t(x.done ? 'reopen' : 'complete')}: ${x.title}`} hitSlop={10} onPress={() => void toggle(x)}>
                    <Icon name={x.done ? 'checkmark-circle' : 'ellipse-outline'} size={27} color={x.done ? c.green : c.sub} />
                  </Pressable>
                }
                title={<Txt color={x.done ? c.sub : c.text} style={x.done ? { textDecorationLine: 'line-through' } : undefined}>{x.title}</Txt>}
                sub={
                  sub || x.due_at ? (
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 10 }}>
                      {x.due_at && (st === 'overdue' || st === 'today' ? <Tag tone={st === 'overdue' ? 'red' : 'amber'}>{`${st === 'overdue' ? t('overdue') : t('today')} · ${due(x.due_at, lang)}`}</Tag> : <Sub size={13}>{due(x.due_at, lang)}</Sub>)}
                      {!!sub && <Sub size={13} lines={1}>{sub}</Sub>}
                    </View>
                  ) : undefined
                }
              />
            );
          })}
        </Card>
      )}
    </Screen>
  );
}
