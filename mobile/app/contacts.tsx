import { useEffect, useState } from 'react';
import { Linking } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import type { Contact } from '../src/api.ts';
import { digits, phoneText } from '../src/core.ts';
import { useRefresh } from '../src/hooks.ts';
import { useLoaded, useSession } from '../src/session.tsx';
import { Avatar, Card, Chevron, Empty, Field, IconButton, Row, Screen, choose } from '../src/ui.tsx';

export default function Contacts() {
  const { t, scoped, settings, me } = useSession();
  const router = useRouter();
  const [text, setText] = useState('');
  const [q, setQ] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => setQ(text.trim()), 300);
    return () => clearTimeout(timer);
  }, [text]);
  const list = useLoaded<Contact[]>(scoped(`/api/mobile/contacts?limit=50&q=${encodeURIComponent(q)}`));
  useRefresh(list);
  const many = !settings.account && (me?.locations.length ?? 0) > 1;
  const menu = (x: Contact) =>
    choose(
      [
        ...(x.phone ? [{ label: `${t('call')} ${phoneText(x.phone)}`, run: () => void Linking.openURL(`tel:${digits(x.phone!)}`) }] : []),
        ...(x.email ? [{ label: `${t('email')} ${x.email}`, run: () => void Linking.openURL(`mailto:${x.email}`) }] : []),
        { label: t('open_contact'), run: () => router.push({ pathname: '/web', params: { path: `/app/contacts/${x.id}?loc=${encodeURIComponent(x.location_id)}` } }) },
      ],
      t('cancel'),
      x.name,
    );
  return (
    <>
      <Stack.Screen options={{ headerRight: () => <IconButton name="add" label={t('contact_new')} onPress={() => router.push('/new-contact')} /> }} />
      <Screen loads={list.data || list.error ? [list] : []}>
        <Field label={t('contacts_ph')} value={text} onChangeText={setText} autoCorrect={false} autoCapitalize="none" returnKeyType="search" clearButtonMode="while-editing" />
        {list.data && !list.data.length && <Empty>{t('contacts_empty')}</Empty>}
        {!!list.data?.length && (
          <Card>
            {list.data.map((x, i) => (
              <Row key={x.id} last={i === list.data!.length - 1} left={<Avatar name={x.name} />} title={x.name} sub={[x.company, x.phone ? phoneText(x.phone) : x.email, many ? x.location_name : ''].filter(Boolean).join(' · ')} right={<Chevron />} onPress={() => menu(x)} />
            ))}
          </Card>
        )}
      </Screen>
    </>
  );
}
