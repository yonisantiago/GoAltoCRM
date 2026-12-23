import { useState } from 'react';
import { api, d } from '../api';
import { useT } from '../i18n';
import { Icon } from '../icons';
import { Badge, Check, Copy, Empty, Field, Input, Link, Modal, PageHead, Select, Spinner, Tabs, Textarea, act, confirmAsk, toast, useLoad } from '../ui';
import './prospects.css';

/**
 * Lead finder (docs/prospects.md, server/modules/prospects.ts): search local businesses, check their websites, send one personal
 * email with a report, and move the interested ones into the CRM.
 */
type Prospect = Record<string, any>;
const TONE: Record<string, 'gray' | 'green' | 'red' | 'blue' | 'yellow'> = { new: 'gray', contacted: 'blue', replied: 'yellow', client: 'green', no: 'red' };
const STATES = 'AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA PR RI SC SD TN TX UT VT VA WA WV WI WY'.split(' ');
const scoreTone = (n: number) => (n >= 80 ? 'green' : n >= 55 ? 'yellow' : 'red');

export function Prospects() {
  const t = useT('sales');
  const [tab, setTab] = useState('list');
  const statusName: Record<string, string> = { new: t('Neu'), contacted: t('Angeschrieben'), replied: t('Hat geantwortet'), client: t('Kunde'), no: t('Kein Interesse') };
  return (
    <div className="prospects">
      <PageHead title={t('Kundensuche')} sub={t('Lokale Betriebe finden, ihre Website prüfen und persönlich anschreiben.')} />
      <Tabs tabs={[['list', t('Meine Liste')], ['search', t('Suchen')], ['import', t('Liste einfügen')]]} value={tab} onChange={setTab} />
      {tab === 'list' && <List statusName={statusName} onSearch={() => setTab('search')} />}
      {tab === 'search' && <Search onSaved={() => setTab('list')} />}
      {tab === 'import' && <Import onSaved={() => setTab('list')} />}
    </div>
  );
}

function Search({ onSaved }: { onSaved: () => void }) {
  const t = useT('sales');
  const industries = useLoad(() => api.get<{ key: string; label: string }[]>('/api/prospects/industries'), []);
  const [f, setF] = useState({ industry: 'plumber', city: '', region: 'FL' });
  const [res, setRes] = useState<{ results: Prospect[]; attribution: string } | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true);
    const r = await act(() => api.post<any>('/api/prospects/search', f));
    setBusy(false);
    if (!r) return;
    setRes(r);
    setPicked(new Set(r.results.filter((x: Prospect) => !x.known).map((x: Prospect) => x.source_id)));
  };
  const save = async () => {
    const items = res!.results.filter((x) => picked.has(x.source_id));
    const r = await act(() => api.post<any>('/api/prospects', { items, industry: f.industry, source: 'osm' }));
    if (r) (toast(t('{n} Betriebe hinzugefügt', { n: r.added })), onSaved());
  };
  const free = res?.results.filter((x) => !x.known) ?? [];
  return (
    <div className="card">
      <div className="grid3">
        <Field label={t('Branche')}>
          <Select value={f.industry} onChange={(v) => setF({ ...f, industry: v })} options={(industries.data ?? []).map((x) => [x.key, x.label] as [string, string])} />
        </Field>
        <Field label={t('Stadt')}>
          <Input value={f.city} onChange={(v) => setF({ ...f, city: v })} placeholder={'Miami' /* i18n-ignore (example) */} onKeyDown={(e: any) => e.key === 'Enter' && f.city.trim() && void run()} />
        </Field>
        <Field label={t('Bundesstaat')}>
          <Select value={f.region} onChange={(v) => setF({ ...f, region: v })} options={STATES.map((s) => [s, s] as [string, string])} />
        </Field>
      </div>
      <button className="btn" disabled={busy || !f.city.trim()} onClick={run}>
        <Icon name="search" /> {busy ? t('Sucht … (bis zu einer Minute)') : t('Suchen')}
      </button>
      <p className="muted small">{t('Die Daten kommen aus OpenStreetMap. Dort ist nicht jeder Betrieb eingetragen und manches ist veraltet; große Ketten lassen wir weg.')}</p>
      {res && !res.results.length && <Empty>{t('Nichts gefunden. Prüfe die Schreibweise der Stadt oder versuche eine größere Stadt in der Nähe.')}</Empty>}
      {res && res.results.length > 0 && (
        <>
          <div className="row prospects-bar">
            <strong className="grow">{t('{n} Betriebe gefunden', { n: res.results.length })}</strong>
            {free.length > 0 && (
              <button className="btn secondary small" onClick={() => setPicked(picked.size === free.length ? new Set() : new Set(free.map((x) => x.source_id)))}>
                {picked.size === free.length ? t('Keine wählen') : t('Alle wählen')}
              </button>
            )}
            <button className="btn small" disabled={!picked.size} onClick={save}>
              {t('{n} in meine Liste', { n: picked.size })}
            </button>
          </div>
          <ul className="prospects-list">
            {res.results.map((x) => (
              <li key={x.source_id}>
                {x.known ? (
                  <span>
                    <strong>{x.name}</strong> <Badge>{t('schon in der Liste')}</Badge>
                  </span>
                ) : (
                  <Check checked={picked.has(x.source_id)} onChange={(on) => setPicked((s) => { const n = new Set(s); if (on) n.add(x.source_id); else n.delete(x.source_id); return n; })} label={<strong>{x.name}</strong>} />
                )}
                <div className="muted small">{[x.street, x.phone, x.website.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '') || t('keine Website eingetragen')].filter(Boolean).join(' · ')}</div>
              </li>
            ))}
          </ul>
          <p className="muted small">
            <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">{res.attribution}</a>
          </p>
        </>
      )}
    </div>
  );
}

function Import({ onSaved }: { onSaved: () => void }) {
  const t = useT('sales');
  const [csv, setCsv] = useState('');
  const go = async () => {
    const r = await act(() => api.post<any>('/api/prospects/import', { csv }));
    if (r) (toast(t('{n} Betriebe hinzugefügt', { n: r.added })), onSaved());
  };
  return (
    <div className="card">
      <p className="muted" style={{ marginTop: 0 }}>{t('Füge eine Liste als CSV ein oder wähle eine Datei. Die erste Zeile enthält die Spaltennamen: name ist Pflicht, dazu gern phone, email, website, address, city, state, zip.')}</p>
      <input type="file" accept=".csv,text/csv" aria-label={t('CSV-Datei wählen')} onChange={(e) => void e.target.files?.[0]?.text().then(setCsv)} />
      <Field label={t('Liste')}>
        <Textarea value={csv} onChange={setCsv} rows={8} placeholder={/* i18n-ignore (example) */ 'name,phone,website,city,state\nRivera Dental,305-555-0100,riveradental.com,Miami,FL'} />
      </Field>
      <button className="btn" disabled={!csv.trim()} onClick={go}>
        {t('Hinzufügen')}
      </button>
    </div>
  );
}

function List({ statusName, onSearch }: { statusName: Record<string, string>; onSearch: () => void }) {
  const t = useT('sales');
  const [status, setStatus] = useState('');
  const [site, setSite] = useState('');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<Prospect | null>(null);
  const [progress, setProgress] = useState('');
  const list = useLoad(() => api.get<any>(`/api/prospects?${new URLSearchParams({ status, site, q })}`), [status, site, q]);
  if (!list.data) return <Spinner />;
  const items: Prospect[] = list.data.items;
  const total = Object.values<number>(list.data.counts).reduce((a, b) => a + b, 0);
  const todo = items.filter((x) => x.website && !x.audited_at);
  const checkAll = async () => {
    let failed = 0;
    for (const [i, x] of todo.entries()) {
      setProgress(t('Prüft {i} von {n} …', { i: i + 1, n: todo.length }));
      await api.post(`/api/prospects/${x.id}/audit`).catch(() => failed++);
    }
    setProgress('');
    list.reload();
    if (failed) toast(t('{n} Websites ließen sich nicht automatisch prüfen – bitte selbst ansehen.', { n: failed }));
  };
  if (!total)
    return (
      <Empty>
        <p>{t('Noch keine Betriebe. Suche nach einer Branche in deiner Stadt oder füge eine eigene Liste ein.')}</p>
        <button className="btn" onClick={onSearch}>
          {t('Betriebe suchen')}
        </button>
      </Empty>
    );
  return (
    <div className="card">
      <div className="row prospects-bar">
        <Field label={t('Suchen')}>
          <Input value={q} onChange={setQ} placeholder={t('Name, Stadt oder Website')} />
        </Field>
        <Field label={t('Status')}>
          <Select value={status} onChange={setStatus} options={[['', t('Alle')], ...Object.entries(statusName).map(([k, v]) => [k, `${v} (${list.data.counts[k]})`] as [string, string])]} />
        </Field>
        <Field label={t('Website')}>
          <Select value={site} onChange={setSite} options={[['', t('Alle')], ['weak', t('schwach (unter 60)')], ['none', t('keine eingetragen')]]} />
        </Field>
        {(todo.length > 0 || progress) && (
          <button className="btn secondary" disabled={!!progress} onClick={checkAll}>
            {progress || t('{n} Websites prüfen', { n: todo.length })}
          </button>
        )}
      </div>
      {!items.length && <Empty>{t('Nichts passt zu diesem Filter.')}</Empty>}
      <ul className="prospects-list">
        {items.map((x) => (
          <li key={x.id}>
            <button className="prospects-row" onClick={() => setOpen(x)}>
              <span className="grow">
                <strong>{x.name}</strong>
                <span className="muted small">{[x.city, x.phone, x.email].filter(Boolean).join(' · ')}</span>
              </span>
              {x.score !== null ? <Badge tone={scoreTone(x.score)}>{x.score} / 100</Badge> : <Badge>{x.website ? t('nicht geprüft') : t('keine Website')}</Badge>}
              <Badge tone={TONE[x.status]}>{statusName[x.status]}</Badge>
            </button>
          </li>
        ))}
      </ul>
      {open && <Detail p={open} statusName={statusName} emailsLeft={list.data.emails_left} hasAddress={list.data.has_address} onClose={() => (setOpen(null), list.reload())} />}
    </div>
  );
}

function Detail({ p: first, statusName, emailsLeft, hasAddress, onClose }: { p: Prospect; statusName: Record<string, string>; emailsLeft: number; hasAddress: boolean; onClose: () => void }) {
  const t = useT('sales');
  const [p, setP] = useState(first);
  const [f, setF] = useState({ email: first.email, phone: first.phone, website: first.website, note: first.note });
  const [mail, setMail] = useState<{ subject: string; body: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const checkName: Record<string, string> = {
    online: t('Website erreichbar'), https: t('Sichere Verbindung (https)'), mobile: t('Für Handys gemacht'), speed: t('Antwortet schnell'), title: t('Titel für Suchmaschinen'), description: t('Beschreibung für Suchmaschinen'),
    phone_link: t('Telefonnummer zum Antippen'), contact_form: t('Kontaktformular'), booking: t('Online-Buchung'), chat: t('Chat'), schema: t('Firmendaten für Suchmaschinen'), analytics: t('Besuche werden gemessen'), social: t('Soziale Profile verlinkt'), fresh: t('Aktuelles Jahr im Fuß'),
  };
  const run = async (fn: () => Promise<any>, ok?: string) => {
    setBusy(true);
    const r = await act(fn, ok);
    setBusy(false);
    if (r) (setP(r), setF({ email: r.email, phone: r.phone, website: r.website, note: r.note }));
    return r;
  };
  const save = () => run(() => api.patch(`/api/prospects/${p.id}`, f), t('Gespeichert'));
  if (mail)
    return (
      <Modal
        title={t('E-Mail an {name}', { name: p.name })}
        onClose={() => setMail(null)}
        wide
        footer={
          <button className="btn" disabled={busy || !hasAddress || emailsLeft <= 0} onClick={async () => (await run(() => api.post(`/api/prospects/${p.id}/email`, mail), t('E-Mail gesendet'))) && setMail(null)}>
            {t('Senden an {email}', { email: p.email })}
          </button>
        }
      >
        {!hasAddress && <p className="prospects-note">{t('Trage zuerst eure Postanschrift ein (Einstellungen → Firma): Werbe-E-Mails müssen sie in den USA enthalten.')} <Link to="settings">{t('Zu den Einstellungen')}</Link></p>}
        <Field label={t('Betreff')}>
          <Input value={mail.subject} onChange={(v) => setMail({ ...mail, subject: v })} />
        </Field>
        <Field label={t('Text')} hint={t('Lies und ändere den Text, bevor er rausgeht. Postanschrift und Abmelde-Link kommen automatisch dazu.')}>
          <Textarea value={mail.body} onChange={(v) => setMail({ ...mail, body: v })} rows={14} />
        </Field>
        <p className="muted small">{t('Heute noch {n} E-Mails möglich.', { n: emailsLeft })}</p>
      </Modal>
    );
  return (
    <Modal
      title={p.name}
      onClose={onClose}
      wide
      footer={
        <>
          <button className="btn danger" onClick={() => confirmAsk(t('Diesen Betrieb aus der Liste löschen?')) && void act(() => api.del(`/api/prospects/${p.id}`)).then((r) => r && onClose())}>
            {t('Löschen')}
          </button>
          <button className="btn secondary" disabled={busy} onClick={save}>
            {t('Speichern')}
          </button>
        </>
      }
    >
      <div className="grid3">
        <Field label={t('E-Mail')}>
          <Input value={f.email} onChange={(v) => setF({ ...f, email: v })} />
        </Field>
        <Field label={t('Telefon')}>
          <Input value={f.phone} onChange={(v) => setF({ ...f, phone: v })} />
        </Field>
        <Field label={t('Website')}>
          <Input value={f.website} onChange={(v) => setF({ ...f, website: v })} />
        </Field>
      </div>
      <Field label={t('Status')}>
        <Select value={p.status} onChange={(v) => void run(() => api.patch(`/api/prospects/${p.id}`, { status: v }))} options={Object.entries(statusName)} />
      </Field>
      <Field label={t('Notiz')}>
        <Textarea value={f.note} onChange={(v) => setF({ ...f, note: v })} rows={2} />
      </Field>
      <div className="row prospects-bar">
        {p.website && (
          <button className="btn secondary" disabled={busy} onClick={() => run(() => api.post(`/api/prospects/${p.id}/audit`))}>
            {busy ? t('Moment …') : p.audit ? t('Noch einmal prüfen') : t('Website prüfen')}
          </button>
        )}
        <button className="btn" disabled={busy || !p.email || (p.website && !p.audit) || p.status === 'no'} onClick={async () => { const r = await act(() => api.get<any>(`/api/prospects/${p.id}/email`)); if (r) setMail({ subject: r.subject, body: r.body }); }}>
          <Icon name="email" /> {t('E-Mail schreiben')}
        </button>
        {p.contact_id ? (
          <Link className="btn secondary" to={`contacts/${p.contact_id}`}>{t('Kontakt öffnen')}</Link>
        ) : (
          <button className="btn secondary" disabled={busy} onClick={() => run(() => api.post(`/api/prospects/${p.id}/contact`, { deal: true }), t('Als Kontakt mit Deal angelegt'))}>
            {t('Als Kontakt mit Deal anlegen')}
          </button>
        )}
      </div>
      {!p.email && <p className="muted small">{t('Ohne E-Mail-Adresse: Ruf an oder trage oben eine Adresse ein, die der Betrieb selbst veröffentlicht.')}</p>}
      {!p.website && <p className="muted small">{t('Es ist keine Website eingetragen. Das heißt nicht, dass es keine gibt – kurz selbst nachsehen.')}</p>}
      {p.audit && (
        <div className="prospects-audit">
          <h4>
            {t('Website-Prüfung')} <Badge tone={scoreTone(p.score)}>{p.score} / 100</Badge> <span className="muted small">{d(p.audited_at)}{p.report_views ? ` · ${t('Bericht {n}× geöffnet', { n: p.report_views })}` : ''}</span>
          </h4>
          <ul className="prospects-checks">
            {p.audit.checks.map((c: any) => (
              <li key={c.key} className={c.state}>
                <span aria-hidden>{c.state === 'pass' ? '✓' : c.state === 'fail' ? '✕' : '?'}</span> {checkName[c.key]} {c.state === 'unknown' && <span className="muted small">{t('nicht erkennbar')}</span>}
              </li>
            ))}
          </ul>
          <div className="row prospects-link">
            <code>{p.report_url}</code>
            <Copy text={p.report_url} />
            <a className="btn secondary small" href={p.report_url} target="_blank" rel="noopener noreferrer">{t('Bericht ansehen')}</a>
          </div>
        </div>
      )}
    </Modal>
  );
}
