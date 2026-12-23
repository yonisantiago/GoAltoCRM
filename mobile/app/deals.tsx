import { useRouter } from 'expo-router';
import type { Deals, Summary } from '../src/api.ts';
import { money } from '../src/format.ts';
import { useRefresh } from '../src/hooks.ts';
import { useLoaded, useSession } from '../src/session.tsx';
import { Card, Empty, Row, Screen, Txt } from '../src/ui.tsx';

export default function DealsScreen() {
  const { t, lang, scoped, settings, me } = useSession();
  const router = useRouter();
  const load = useLoaded<Deals>(scoped('/api/mobile/deals'));
  const sum = useLoaded<Summary>(scoped('/api/mobile/summary'));
  useRefresh(load);
  const many = !settings.account && (me?.locations.length ?? 0) > 1;
  const amount = (cents: number) => <Txt weight="600" style={{ fontVariant: ['tabular-nums'] }}>{money(cents, sum.data?.currency ?? 'USD', lang)}</Txt>;
  const top = load.data?.top.slice(0, 20) ?? [];
  return (
    <Screen loads={[load, sum]}>
      {!top.length && <Empty>{t('deals_empty')}</Empty>}
      {(load.data?.pipelines ?? []).filter((p) => p.stages.some((s) => s.count)).map((p) => (
        <Card key={p.id} title={many ? `${p.name} · ${p.location_name}` : p.name}>
          {p.stages.map((s, i) => (
            <Row key={s.id} title={s.name} sub={t('open_deals_n', { n: s.count })} right={amount(s.value_cents)} last={i === p.stages.length - 1} />
          ))}
        </Card>
      ))}
      {top.length > 0 && (
        <Card title={t('deals_top')}>
          {top.map((d, i) => (
            <Row key={d.id} title={d.name} sub={[d.contact_name, d.stage_name].filter(Boolean).join(' · ')} right={amount(d.value_cents)} onPress={() => router.push({ pathname: '/web', params: { path: `/app/opportunities?loc=${encodeURIComponent(d.location_id)}` } })} last={i === top.length - 1} />
          ))}
        </Card>
      )}
    </Screen>
  );
}
