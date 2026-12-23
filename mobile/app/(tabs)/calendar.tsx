import { Linking, View } from 'react-native';
import type { Appointment } from '../../src/api.ts';
import { digits, phoneText } from '../../src/core.ts';
import { dayName, time } from '../../src/format.ts';
import { useRefresh } from '../../src/hooks.ts';
import { EN, type Key } from '../../src/i18n.ts';
import { errText, useLoaded, useSession } from '../../src/session.tsx';
import { Card, Empty, Row, Screen, Sub, Tag, Txt, choose, say } from '../../src/ui.tsx';
import { openOutside } from '../../src/webview.tsx';

const DAYS = 14;
export default function Calendar() {
  const { t, lang, post, scoped, settings, me } = useSession();
  const list = useLoaded<Appointment[]>(scoped(`/api/mobile/appointments?days=${DAYS}`));
  useRefresh(list);
  const many = !settings.account && (me?.locations.length ?? 0) > 1;
  const status = async (a: Appointment, s: string) => {
    try {
      const r = await post<Appointment>(`/api/mobile/appointments/${encodeURIComponent(a.id)}/status`, { status: s });
      list.set((list.data ?? []).map((x) => (x.id === a.id ? { ...x, status: r.status } : x)));
    } catch (e) {
      say(errText(e, t));
    }
  };
  const menu = (a: Appointment) =>
    choose(
      [
        ...(a.meeting_url ? [{ label: t('join'), run: () => openOutside(a.meeting_url!) }] : []),
        ...(a.phone ? [{ label: `${t('call')} ${phoneText(a.phone)}`, run: () => void Linking.openURL(`tel:${digits(a.phone!)}`) }] : []),
        ...(a.status !== 'confirmed' ? [{ label: t('confirm'), run: () => void status(a, 'confirmed') }] : []),
        ...(new Date(a.start) < new Date() ? [{ label: t('showed'), run: () => void status(a, 'showed') }, { label: t('noshow'), run: () => void status(a, 'noshow') }] : []),
        // Asked a second time: the customer may get a message.
        ...(a.status !== 'cancelled' ? [{ label: t('cancel_appt'), danger: true, run: () => setTimeout(() => choose([{ label: t('cancel_appt'), danger: true, run: () => void status(a, 'cancelled') }], t('keep'), t('cancel_ask')), 350) }] : []),
      ],
      t('close'),
      `${a.title}\n${time(a.start, lang)}–${time(a.end, lang)}`,
    );
  const days = new Map<string, Appointment[]>();
  for (const a of list.data ?? []) {
    const k = new Date(a.start).toDateString();
    days.set(k, [...(days.get(k) ?? []), a]);
  }
  const heading = (k: string) => {
    const now = new Date();
    if (k === now.toDateString()) return t('today');
    if (k === new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).toDateString()) return t('tomorrow');
    return dayName(k, lang);
  };
  return (
    <Screen loads={[list]}>
      {!days.size && <Empty>{t('cal_empty', { n: DAYS })}</Empty>}
      {[...days].map(([k, items]) => (
        <Card key={k} title={heading(k)}>
          {items.map((a, i) => (
            <Row
              key={a.id}
              last={i === items.length - 1}
              left={<View style={{ minWidth: 74 }}><Txt size={15} weight="600">{time(a.start, lang)}</Txt><Sub size={13}>{time(a.end, lang)}</Sub></View>}
              title={a.contact_name || a.title}
              sub={
                <>
                  <Sub lines={2}>{[a.contact_name ? a.title : '', many ? a.location_name : '', a.address].filter(Boolean).join(' · ') || a.calendar_name}</Sub>
                  <Tag tone={a.status === 'cancelled' || a.status === 'noshow' ? 'red' : a.status === 'confirmed' || a.status === 'showed' ? 'green' : 'amber'}>{`st_${a.status}` in EN ? t(`st_${a.status}` as Key) : a.status}</Tag>
                </>
              }
              onPress={() => menu(a)}
            />
          ))}
        </Card>
      ))}
    </Screen>
  );
}
