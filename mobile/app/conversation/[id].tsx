import { useEffect, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Linking, Pressable, TextInput, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Message, Thread } from '../../src/api.ts';
import { digits } from '../../src/core.ts';
import { ago, time } from '../../src/format.ts';
import { useRefresh } from '../../src/hooks.ts';
import type { Key } from '../../src/i18n.ts';
import { EN } from '../../src/i18n.ts';
import { errText, useLoaded, useSession } from '../../src/session.tsx';
import { useTheme } from '../../src/theme.ts';
import { Button, Empty, Icon, IconButton, Sub, Txt, choose, say } from '../../src/ui.tsx';

export default function ConversationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang, post } = useSession();
  const c = useTheme();
  const inset = useSafeAreaInsets();
  const path = `/api/mobile/conversations/${encodeURIComponent(id)}`;
  const th = useLoaded<Thread>(path);
  useRefresh(th);
  const d = th.data;
  const [text, setText] = useState('');
  const [channel, setChannel] = useState('');
  const [busy, setBusy] = useState(false);
  const marked = useRef('');
  const chName = (k: string) => (`ch_${k}` in EN ? t(`ch_${k}` as Key) : k);
  const usable = (d?.channels ?? []).filter((k) => k !== 'call');
  const lastIn = d && [...d.messages].reverse().find((m) => m.direction === 'in' && usable.includes(m.channel));
  const via = channel || lastIn?.channel || usable[0] || '';

  useEffect(() => {
    if (!d?.unread || marked.current === id) return;
    marked.current = id;
    void post(`${path}/read`).catch(() => undefined);
  }, [d, id, path, post]);
  // New messages while the conversation is open.
  const { reload } = th;
  useEffect(() => {
    const timer = setInterval(() => void reload(), 20_000);
    return () => clearInterval(timer);
  }, [reload]);

  const send = async () => {
    const body = text.trim();
    if (!body || !d) return;
    setBusy(true);
    try {
      const m = await post<Message>(`${path}/reply`, { body, channel: via });
      setText('');
      th.set({ ...d, messages: [...d.messages, m] });
      if (m.status === 'failed') say(t('msg_failed', { error: m.error ?? '' }));
      void reload();
    } catch (e) {
      say(errText(e, t));
    }
    setBusy(false);
  };
  const phone = d?.contact.phone;
  return (
    <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={inset.top + 44} style={{ flex: 1, backgroundColor: c.bg }}>
      <Stack.Screen
        options={{ title: d?.contact.name ?? '', headerRight: phone ? () => <IconButton name="call-outline" label={`${t('call')}: ${d.contact.name}`} onPress={() => void Linking.openURL(`tel:${digits(phone)}`)} /> : undefined }}
      />
      {!d ? (
        th.error ? <View style={{ padding: 24, gap: 12 }}><Sub>{th.error}</Sub><Button kind="soft" label={t('retry')} onPress={() => void reload()} /></View> : null
      ) : (
        <>
          <FlatList
            data={[...d.messages].reverse()}
            inverted
            keyExtractor={(m) => m.id}
            keyboardDismissMode="interactive"
            contentContainerStyle={{ padding: 16, gap: 10, width: '100%', maxWidth: 720, alignSelf: 'center' }}
            ListEmptyComponent={<Empty>{t('inbox_empty')}</Empty>}
            renderItem={({ item: m }) => {
              const out = m.direction === 'out';
              return (
                <View style={{ alignItems: out ? 'flex-end' : 'flex-start', gap: 3 }}>
                  <View style={{ maxWidth: '84%', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 9, backgroundColor: out ? c.brand : c.card, gap: 4 }}>
                    {!!m.subject && <Txt size={15} weight="600" color={out ? c.onBrand : c.text}>{m.subject}</Txt>}
                    <Txt size={16} color={out ? c.onBrand : c.text}>{m.body || chName(m.channel)}</Txt>
                  </View>
                  <Sub size={13}>{`${chName(m.channel)} · ${ago(m.at, lang) === time(m.at, lang) ? '' : `${ago(m.at, lang)}, `}${time(m.at, lang)}`}</Sub>
                  {m.status === 'failed' && <Txt size={13} color={c.red}>{t('msg_failed', { error: m.error ?? '' })}</Txt>}
                </View>
              );
            }}
          />
          <View style={{ borderTopWidth: 1, borderTopColor: c.line, backgroundColor: c.card, paddingBottom: inset.bottom }}>
            <View style={{ padding: 10, gap: 6, width: '100%', maxWidth: 720, alignSelf: 'center' }}>
              {!usable.length ? (
                <Sub style={{ padding: 6 }}>{t('no_reply')}</Sub>
              ) : (
                <>
                  <Pressable
                    accessibilityRole="button"
                    disabled={usable.length < 2}
                    hitSlop={8}
                    onPress={() => choose(usable.map((k) => ({ label: chName(k), run: () => setChannel(k) })), t('cancel'))}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 6 }}
                  >
                    <Sub>{t('reply_via', { channel: chName(via) })}</Sub>
                    {usable.length > 1 && <Icon name="chevron-down" size={15} />}
                  </Pressable>
                  <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
                    <TextInput accessibilityLabel={t('reply_ph')} placeholder={t('reply_ph')} placeholderTextColor={c.sub} value={text} onChangeText={setText} multiline maxFontSizeMultiplier={1.8} style={{ flex: 1, minHeight: 44, maxHeight: 140, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 11, fontSize: 17, backgroundColor: c.fill, color: c.text }} />
                    <Pressable accessibilityRole="button" accessibilityLabel={t('send')} disabled={busy || !text.trim()} onPress={() => void send()} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: c.brand, opacity: busy || !text.trim() ? 0.4 : 1 }}>
                      <Icon name="arrow-up" size={24} color={c.onBrand} />
                    </Pressable>
                  </View>
                </>
              )}
            </View>
          </View>
        </>
      )}
    </KeyboardAvoidingView>
  );
}
