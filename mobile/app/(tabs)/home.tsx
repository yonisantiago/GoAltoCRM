import { View } from 'react-native';
import { useRouter } from 'expo-router';
import type { Appointment, Summary } from '../../src/api.ts';
import { money, time } from '../../src/format.ts';
import { useRefresh } from '../../src/hooks.ts';
import { useLoaded, useSession } from '../../src/session.tsx';
import { useTheme } from '../../src/theme.ts';
import { Button, Card, Chevron, Row, Screen, Sub, Txt } from '../../src/ui.tsx';

export default function Home() {
  const { t, lang, scoped } = useSession();
  const c = useTheme();
  const router = useRouter();
  const sum = useLoaded<Summary>(scoped('/api/mobile/summary'));
  const next = useLoaded<Appointment[]>(scoped('/api/mobile/appointments?days=2'));
  useRefresh(sum, next);
  const d = sum.data;
  const right = (v: string | number, alarm = false) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Txt weight="600" color={alarm ? c.red : c.text} style={{ fontVariant: ['tabular-nums'] }}>{v}</Txt>
      <Chevron />
    </View>
  );
  const plain = (v: string | number) => <Txt weight="600" style={{ fontVariant: ['tabular-nums'] }}>{v}</Txt>;
  const soon = (next.data ?? []).filter((a) => new Date(a.end) > new Date() && a.status !== 'cancelled').slice(0, 3);
  return (
    <Screen loads={[sum]}>
      {d && (
        <>
          <Card>
            <Row title={t('unread')} right={right(d.unread_conversations)} onPress={() => router.navigate('/inbox')} />
            <Row title={t('due_today')} right={right(d.tasks_due_today)} onPress={() => router.navigate('/tasks')} />
            {d.tasks_overdue > 0 && <Row title={t('overdue')} right={right(d.tasks_overdue, true)} onPress={() => router.navigate('/tasks')} />}
            <Row title={t('appointments_today')} right={right(d.appointments_today)} onPress={() => router.navigate('/calendar')} last={!d.missed_calls_today} />
            {d.missed_calls_today > 0 && <Row title={t('missed_calls')} right={right(d.missed_calls_today, true)} onPress={() => router.push({ pathname: '/web', params: { path: '/app/calls' } })} last />}
          </Card>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Button kind="soft" icon="mic-outline" label={t('capture_title')} onPress={() => router.push('/capture')} style={{ flex: 1, backgroundColor: c.card }} />
            <Button kind="soft" icon="person-add-outline" label={t('contact_new')} onPress={() => router.push('/new-contact')} style={{ flex: 1, backgroundColor: c.card }} />
          </View>
          {soon.length > 0 && (
            <Card title={t('next_up')}>
              {soon.map((a, i) => (
                <Row key={a.id} title={a.contact_name || a.title} sub={a.title} left={<View style={{ minWidth: 74 }}><Txt size={15} weight="600">{time(a.start, lang)}</Txt></View>} onPress={() => router.navigate('/calendar')} last={i === soon.length - 1} />
              ))}
            </Card>
          )}
          <Card>
            <Row title={t('leads_today')} sub={t('leads_week', { n: d.leads_7d })} right={plain(d.leads_today)} />
            <Row title={t('open_deals')} sub={t('open_deals_n', { n: d.open_deals_count })} right={right(money(d.open_deals_value_cents, d.currency, lang))} onPress={() => router.push('/deals')} />
            <Row title={t('revenue_month')} right={plain(money(d.revenue_month_cents, d.currency, lang))} />
            <Row title={t('open_invoices')} right={plain(money(d.open_invoices_cents, d.currency, lang))} last={!d.rating?.count} />
            {!!d.rating?.count && <Row title={t('rating')} sub={t('rating_n', { n: d.rating.count })} right={plain(d.rating.avg.toFixed(1))} last />}
          </Card>
          <Sub size={13} style={{ textAlign: 'center' }}>{t('updated', { time: time(d.updated_at, lang) })}</Sub>
        </>
      )}
    </Screen>
  );
}
