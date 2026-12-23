import { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import type { Conversation } from '../../src/api.ts';
import { ago } from '../../src/format.ts';
import { useRefresh } from '../../src/hooks.ts';
import { useLoaded, useSession } from '../../src/session.tsx';
import { useTheme } from '../../src/theme.ts';
import { Avatar, Card, Empty, Row, Screen, Segments, Sub, Txt } from '../../src/ui.tsx';

export default function Inbox() {
  const { t, lang, scoped, settings, me } = useSession();
  const c = useTheme();
  const router = useRouter();
  const [only, setOnly] = useState<'all' | 'unread'>('all');
  const list = useLoaded<Conversation[]>(scoped(`/api/mobile/inbox?limit=50${only === 'unread' ? '&unread=1' : ''}`));
  useRefresh(list);
  const many = !settings.account && (me?.locations.length ?? 0) > 1;
  return (
    <Screen loads={[list]}>
      <Segments options={[['all', t('filter_all')], ['unread', t('filter_unread')]]} value={only} onChange={setOnly} />
      {!list.data?.length ? (
        <Empty>{t(only === 'unread' ? 'inbox_empty_unread' : 'inbox_empty')}</Empty>
      ) : (
        <Card>
          {list.data.map((v, i) => (
            <Row
              key={v.conversation_id}
              last={i === list.data!.length - 1}
              label={`${v.contact_name}. ${v.last_message}${v.unread ? `. ${t('filter_unread')}` : ''}`}
              left={<Avatar name={v.contact_name} />}
              title={
                <View style={{ flexDirection: 'row', gap: 8, alignItems: 'baseline' }}>
                  <Txt weight={v.unread ? '700' : '500'} lines={1} style={{ flex: 1 }}>{v.contact_name}</Txt>
                  <Sub size={13}>{ago(v.last_at, lang)}</Sub>
                </View>
              }
              sub={
                <>
                  <Txt size={15} lines={2} color={v.unread ? c.text : c.sub}>{`${v.last_direction === 'out' ? `${t('you')}: ` : ''}${v.last_message}`}</Txt>
                  {many && <Sub size={13} lines={1}>{v.location_name}</Sub>}
                </>
              }
              right={v.unread ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: c.tint }} /> : undefined}
              onPress={() => router.push({ pathname: '/conversation/[id]', params: { id: v.conversation_id } })}
            />
          ))}
        </Card>
      )}
    </Screen>
  );
}
