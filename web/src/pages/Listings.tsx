import { useEffect, useState } from 'react';
import { api, d } from '../api';
import { useT } from '../i18n';
import { Icon } from '../icons';
import { Badge, Check, Copy, Field, Input, Link, Modal, PageHead, Select, Spinner, Tabs, Textarea, act, toast, useLoad } from '../ui';
import './listings.css';

/**
 * Business listings (docs/listings.md, server/modules/listings.ts): the correct business facts once, the state of every directory,
 * what differs there, publishing to Google, and a report for the client.
 */
type Finding = { field: string; state: 'match' | 'different' | 'missing'; found: string };
type Item = { key: string; name: string; manage_url: string; search_url: string; status: string; url: string; note: string; checked_at: string | null; stale: boolean; findings: Finding[] | null };
type Data = { profile: any; saved: boolean; can_compare: Record<string, boolean>; address: string; items: Item[]; score: number | null; counts: Record<string, number>; google: any; report_url: string };
const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

const useNames = () => {
  const t = useT('reviewsources');
  return {
    field: { name: t('Name'), phone: t('Telefon'), address: t('Adresse'), website: t('Website'), hours: t('Öffnungszeiten'), description: t('Beschreibung') } as Record<string, string>,
    status: { todo: t('Noch nicht eingetragen'), claiming: t('Wartet auf Bestätigung'), live: t('Eingetragen'), skip: t('Nicht verwendet') } as Record<string, string>,
    day: { mon: t('Montag'), tue: t('Dienstag'), wed: t('Mittwoch'), thu: t('Donnerstag'), fri: t('Freitag'), sat: t('Samstag'), sun: t('Sonntag') } as Record<string, string>,
  };
};
const valueOf = (data: Data, f: string) => (f === 'address' ? data.address : f === 'hours' ? '' : String(data.profile[f] ?? ''));
const problems = (i: Item) => (i.findings ?? []).filter((f) => f.state !== 'match');

export function Listings() {
  const t = useT('reviewsources');
  const load = useLoad(() => api.get<Data>('/api/listings'), []);
  const [data, setData] = useState<Data | null>(null);
  const [tab, setTab] = useState('');
  const [open, setOpen] = useState('');
  const [report, setReport] = useState(false);
  useEffect(() => {
    if (!load.data) return;
    setData(load.data);
    setTab((x) => x || (load.data!.saved ? 'list' : 'profile'));
  }, [load.data]);
  if (!data) return <Spinner />;
  const active = data.items.filter((i) => i.status !== 'skip');
  const rest = data.items.filter((i) => i.status === 'skip');
  const item = data.items.find((i) => i.key === open);
  const tasks = async () => {
    const r = await act(() => api.post<{ created: number }>('/api/listings/tasks'));
    if (r) toast(r.created ? t('{n} Aufgaben angelegt', { n: r.created }) : t('Keine neuen Aufgaben nötig'));
  };
  return (
    <div className="listings">
      <PageHead title={t('Brancheneinträge')} sub={t('Name, Adresse, Telefon und Öffnungszeiten überall gleich: bei Google, Yelp, Apple und anderen Verzeichnissen.')}>
        {data.saved && (
          <button className="btn secondary" onClick={tasks}>
            <Icon name="tasks" /> {t('Aufgaben anlegen')}
          </button>
        )}
        {data.saved && (
          <button className="btn secondary" onClick={() => setReport(true)}>
            {t('Bericht für den Kunden')}
          </button>
        )}
      </PageHead>
      <Tabs tabs={[['list', t('Verzeichnisse')], ['profile', t('Firmendaten')]]} value={tab} onChange={setTab} />
      {tab === 'profile' && <Profile data={data} onSaved={(x) => (setData(x), setTab('list'))} />}
      {tab === 'list' && (
        <>
          {!data.saved && (
            <div className="card listings-start">
              <p>{t('Trage zuerst die richtigen Firmendaten ein. Damit wird jeder Eintrag verglichen.')}</p>
              <button className="btn" onClick={() => setTab('profile')}>
                {t('Firmendaten eintragen')}
              </button>
            </div>
          )}
          <div className="card">
            <div className="listings-score">
              <div>
                <strong className="listings-number">{data.score ?? 0}</strong> <span className="muted">/ 100</span>
              </div>
              <p>
                {t('{live} von {active} Verzeichnissen eingetragen', { live: data.counts.live, active: data.counts.active })}
                {data.counts.wrong > 0 && <> · <span className="listings-bad">{t('{n} mit falschen Angaben', { n: data.counts.wrong })}</span></>}
              </p>
            </div>
            <ul className="listings-list">
              {active.map((i) => (
                <li key={i.key}>
                  <button className="listings-row" onClick={() => setOpen(i.key)}>
                    <strong>{i.name}</strong>
                    <Result i={i} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
          {rest.length > 0 && (
            <div className="card">
              <h3>{t('Weitere Verzeichnisse')}</h3>
              <p className="muted">{t('Füge hinzu, was zur Branche passt.')}</p>
              <div className="listings-more">
                {rest.map((i) => (
                  <button key={i.key} className="btn secondary small" onClick={async () => { const r = await act(() => api.patch<Data>(`/api/listings/${i.key}`, { status: 'todo' })); if (r) setData(r); }}>
                    <Icon name="plus" /> {i.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      )}
      {item && <Detail key={item.key} data={data} item={item} setData={setData} onClose={() => setOpen('')} />}
      {report && (
        <Modal title={t('Bericht für den Kunden')} onClose={() => setReport(false)}>
          <p>{t('Diese Seite zeigt immer den aktuellen Stand. Jeder mit dem Link kann sie öffnen; Suchmaschinen nehmen sie nicht auf.')}</p>
          <div className="row listings-link">
            <code>{data.report_url}</code>
            <Copy text={data.report_url} />
            <a className="btn secondary small" href={data.report_url} target="_blank" rel="noopener noreferrer">{t('Ansehen')}</a>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Result({ i }: { i: Item }) {
  const t = useT('reviewsources');
  const names = useNames();
  const p = problems(i);
  const wrong = p.filter((f) => f.state === 'different');
  if (i.status !== 'live') return <Badge tone={i.status === 'claiming' ? 'blue' : 'gray'}>{names.status[i.status]}</Badge>;
  return (
    <span className="listings-result">
      {i.stale && <span className="muted small">{t('Prüfung ist über 90 Tage alt')}</span>}
      {!i.findings ? <Badge tone="yellow">{t('Noch nicht verglichen')}</Badge> : wrong.length ? <Badge tone="red">{t('Falsch: {list}', { list: wrong.map((f) => names.field[f.field]).join(', ') })}</Badge> : p.length ? <Badge tone="yellow">{t('Fehlt: {list}', { list: p.map((f) => names.field[f.field]).join(', ') })}</Badge> : <Badge tone="green">{t('Stimmt')}</Badge>}
    </span>
  );
}

function Detail({ data, item, setData, onClose }: { data: Data; item: Item; setData: (d: Data) => void; onClose: () => void }) {
  const t = useT('reviewsources');
  const names = useNames();
  const [text, setText] = useState('');
  const [url, setUrl] = useState(item.url);
  const [note, setNote] = useState(item.note);
  const [busy, setBusy] = useState(false);
  const [pick, setPick] = useState<string[] | null>(null);
  const isGoogle = item.key === 'google';
  const linked = isGoogle && data.google?.ready && !data.google?.needs_reconnect;
  const run = async (fn: () => Promise<Data>, ok?: string) => {
    setBusy(true);
    const r = await act(fn, ok);
    setBusy(false);
    if (r) (setData(r), setUrl(r.items.find((x) => x.key === item.key)?.url ?? ''));
    return r as any;
  };
  const patch = (b: object, ok?: string) => run(() => api.patch<Data>(`/api/listings/${item.key}`, b), ok);
  const diff = problems(item);
  const copyable = ['name', 'phone', 'address', 'website', 'description'].filter((f) => valueOf(data, f) && !(f === 'address' && data.profile.hide_address));
  const publish = async () => {
    const r = await run(() => api.post<Data>('/api/listings/google/publish', { fields: pick }), t('An Google gesendet'));
    if (r) setPick(null);
    if (r?.pending) toast(t('Google prüft die Änderung noch. Das kann einige Tage dauern.'));
  };
  if (pick)
    return (
      <Modal
        title={t('Google aktualisieren')}
        onClose={() => setPick(null)}
        footer={
          <button className="btn" disabled={busy || !pick.length} onClick={publish}>
            {t('Bei Google veröffentlichen')}
          </button>
        }
      >
        <p>{t('Diese Angaben werden im öffentlichen Google-Eintrag von {name} überschrieben:', { name: data.google?.location_title || data.profile.name })}</p>
        {diff.map((f) => (
          <div key={f.field} className="listings-change">
            <Check checked={pick.includes(f.field)} onChange={(on) => setPick(on ? [...pick, f.field] : pick.filter((x) => x !== f.field))} label={<strong>{names.field[f.field]}</strong>} />
            <p className="small">
              <span className="muted">{t('Jetzt')}: {f.found || '–'}</span>
              <br />
              {t('Neu')}: {f.field === 'hours' ? t('wie in den Firmendaten') : valueOf(data, f.field)}
            </p>
          </div>
        ))}
      </Modal>
    );
  return (
    <Modal
      title={item.name}
      onClose={onClose}
      wide
      footer={
        <button className="btn secondary" disabled={busy} onClick={() => patch({ url, note }, t('Gespeichert'))}>
          {t('Speichern')}
        </button>
      }
    >
      <div className="row listings-bar">
        {item.search_url && (
          <a className="btn secondary" href={item.search_url} target="_blank" rel="noopener noreferrer">
            <Icon name="search" /> {t('Eintrag suchen')}
          </a>
        )}
        <a className="btn secondary" href={item.manage_url} target="_blank" rel="noopener noreferrer">
          {t('Bei {name} verwalten', { name: item.name })}
        </a>
      </div>
      <Field label={t('Status')}>
        <Select value={item.status} onChange={(v) => void patch({ status: v })} options={Object.entries(names.status)} />
      </Field>

      {isGoogle && !linked && (
        <p className="listings-note">
          {t('Verbinde das Google-Unternehmensprofil, dann liest und ändert die App den Eintrag direkt.')} <Link to="settings/reviews">{t('Jetzt verbinden')}</Link>
        </p>
      )}
      {linked && (
        <div className="row listings-bar">
          <button className="btn" disabled={busy} onClick={() => run(() => api.post<Data>('/api/listings/google/sync'), t('Mit Google verglichen'))}>
            {busy ? t('Moment …') : t('Mit Google vergleichen')}
          </button>
          {item.findings && diff.length > 0 && (
            <button className="btn secondary" disabled={busy} onClick={() => setPick(diff.map((f) => f.field))}>
              {t('Google aktualisieren …')}
            </button>
          )}
        </div>
      )}

      {item.findings && (
        <>
          <h4>
            {t('Vergleich')} {item.checked_at && <span className="muted small">{d(item.checked_at)}</span>}
          </h4>
          <ul className="listings-checks">
            {item.findings.map((f) => (
              <li key={f.field} className={f.state}>
                <span aria-hidden>{f.state === 'match' ? '✓' : f.state === 'different' ? '✕' : '?'}</span>
                <span>
                  <strong>{names.field[f.field]}</strong>{' '}
                  {f.state === 'match' ? <span className="muted">{t('stimmt')}</span> : f.state === 'missing' ? <span className="muted">{t('nicht gefunden')}</span> : null}
                  {f.found && <span className="listings-found">{t('Dort steht: {text}', { text: f.found })}</span>}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}

      {!linked && (
        <>
          <Field label={t('Vergleichen')} hint={t('Öffne den Eintrag, markiere alles auf der Seite, kopiere es und füge es hier ein. Die App sucht darin Name, Telefon, Adresse und Website.')}>
            <Textarea value={text} onChange={setText} rows={4} />
          </Field>
          <button className="btn" disabled={busy || !text.trim() || !data.saved} onClick={async () => (await run(() => api.post<Data>(`/api/listings/${item.key}/check`, { text }))) && setText('')}>
            {t('Vergleichen')}
          </button>
          {!data.saved && <p className="muted small">{t('Speichere zuerst die Firmendaten.')}</p>}
        </>
      )}

      {copyable.length > 0 && (
        <>
          <h4>{t('Zum Kopieren')}</h4>
          <ul className="listings-copy">
            {copyable.map((f) => (
              <li key={f}>
                <span>
                  <span className="muted small">{names.field[f]}</span>
                  <br />
                  {valueOf(data, f)}
                </span>
                <Copy text={valueOf(data, f)} />
              </li>
            ))}
          </ul>
        </>
      )}
      <Field label={t('Link zum Eintrag')}>
        <Input value={url} onChange={setUrl} placeholder="https://" />
      </Field>
      <Field label={t('Notiz')} hint={t('Zum Beispiel, wem das Konto gehört. Keine Passwörter eintragen.')}>
        <Textarea value={note} onChange={setNote} rows={2} />
      </Field>
    </Modal>
  );
}

function Profile({ data, onSaved }: { data: Data; onSaved: (d: Data) => void }) {
  const t = useT('reviewsources');
  const names = useNames();
  const [f, setF] = useState<any>(data.profile);
  const [busy, setBusy] = useState(false);
  const [site, setSite] = useState<Finding[] | null>(null);
  const up = (k: string) => (v: unknown) => setF({ ...f, [k]: v });
  const setDay = (k: string, v: [string, string][] | null) => setF({ ...f, hours: { ...f.hours, [k]: v } });
  const run = async (fn: () => Promise<any>, ok?: string) => {
    setBusy(true);
    const r = await act(fn, ok);
    setBusy(false);
    return r;
  };
  const copyMonday = () => setF({ ...f, hours: { ...f.hours, ...Object.fromEntries(DAYS.slice(1, 5).map((k) => [k, f.hours.mon])) } });
  return (
    <div className="card">
      {data.google?.ready && (
        <div className="row listings-bar">
          <button className="btn secondary" disabled={busy} onClick={async () => { const r = await run(() => api.post('/api/listings/google/import', {}), t('Leere Felder aus Google ausgefüllt')); if (r) setF(r.profile); }}>
            {t('Leere Felder aus Google ausfüllen')}
          </button>
        </div>
      )}
      <div className="grid2">
        <Field label={t('Name')} hint={t('Genau so, wie er am Laden und auf Rechnungen steht, ohne Werbezusätze.')}>
          <Input value={f.name} onChange={up('name')} />
        </Field>
        <Field label={t('Kategorie')}>
          <Input value={f.category} onChange={up('category')} />
        </Field>
        <Field label={t('Telefon')}>
          <Input value={f.phone} onChange={up('phone')} type="tel" />
        </Field>
        <Field label={t('Website')}>
          <Input value={f.website} onChange={up('website')} />
        </Field>
        <Field label={t('Straße und Hausnummer')}>
          <Input value={f.street} onChange={up('street')} />
        </Field>
        <Field label={t('Adresszusatz')}>
          <Input value={f.street2} onChange={up('street2')} />
        </Field>
        <Field label={t('Stadt')}>
          <Input value={f.city} onChange={up('city')} />
        </Field>
        <div className="grid2">
          <Field label={t('Bundesstaat')}>
            <Input value={f.region} onChange={up('region')} maxLength={40} />
          </Field>
          <Field label={t('Postleitzahl')}>
            <Input value={f.postal_code} onChange={up('postal_code')} maxLength={12} />
          </Field>
        </div>
      </div>
      <Check checked={f.hide_address} onChange={up('hide_address')} label={t('Arbeitet beim Kunden vor Ort: Adresse nicht anzeigen')} />
      <Field label={t('Beschreibung')} hint={t('{n} von 750 Zeichen', { n: f.description.length })}>
        <Textarea value={f.description} onChange={up('description')} rows={5} maxLength={750} />
      </Field>
      <h4>{t('Öffnungszeiten')}</h4>
      <ul className="listings-hours">
        {DAYS.map((k) => {
          const v: [string, string][] | null = f.hours[k];
          const mode = v === null ? '' : !v.length ? 'closed' : v[0][0] === '00:00' && v[0][1] === '24:00' ? 'all' : 'open';
          return (
            <li key={k}>
              <span className="listings-day">{names.day[k]}</span>
              <Select aria={names.day[k]} value={mode} onChange={(m) => setDay(k, m === '' ? null : m === 'closed' ? [] : m === 'all' ? [['00:00', '24:00']] : [['09:00', '17:00']])} options={[['', t('nicht angegeben')], ['open', t('geöffnet')], ['closed', t('geschlossen')], ['all', t('24 Stunden')]]} />
              {mode === 'open' &&
                v!.map((x, n) => (
                  <span key={n} className="listings-time">
                    <input type="time" aria-label={t('{day}, von', { day: names.day[k] })} value={x[0]} onChange={(e) => setDay(k, v!.map((y, m) => (m === n ? [e.target.value, y[1]] : y)))} />–
                    <input type="time" aria-label={t('{day}, bis', { day: names.day[k] })} value={x[1]} onChange={(e) => setDay(k, v!.map((y, m) => (m === n ? [y[0], e.target.value] : y)))} />
                  </span>
                ))}
              {mode === 'open' && v!.length === 1 && (
                <button className="btn ghost small" onClick={() => setDay(k, [...v!, ['18:00', '21:00']])}>
                  {t('+ zweite Zeit')}
                </button>
              )}
              {mode === 'open' && v!.length > 1 && (
                <button className="btn ghost small" onClick={() => setDay(k, v!.slice(0, 1))}>
                  {t('zweite Zeit entfernen')}
                </button>
              )}
              {k === 'mon' && mode && (
                <button className="btn ghost small" onClick={copyMonday}>
                  {t('für Dienstag bis Freitag übernehmen')}
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <div className="row listings-bar">
        <button className="btn" disabled={busy || !f.name.trim()} onClick={async () => { const r = await run(() => api.put('/api/listings/profile', f), t('Gespeichert')); if (r) onSaved(r); }}>
          {t('Speichern')}
        </button>
        {data.saved && data.profile.website && (
          <button className="btn secondary" disabled={busy} onClick={async () => { const r = await run(() => api.post('/api/listings/website-check')); if (r) setSite(r.findings); }}>
            {t('Eigene Website prüfen')}
          </button>
        )}
      </div>
      {site && (
        <>
          <ul className="listings-checks">
            {site.map((x) => (
              <li key={x.field} className={x.state}>
                <span aria-hidden>{x.state === 'match' ? '✓' : x.state === 'different' ? '✕' : '?'}</span>
                <span>
                  <strong>{names.field[x.field]}</strong> <span className="muted">{x.state === 'match' ? t('stimmt') : x.found ? t('Dort steht: {text}', { text: x.found }) : t('nicht gefunden')}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="muted small">{t('Geprüft wird die Startseite. Angaben, die erst im Browser geladen werden oder auf einer anderen Seite stehen, findet die Prüfung nicht.')}</p>
        </>
      )}
    </div>
  );
}
