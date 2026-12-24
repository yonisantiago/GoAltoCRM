import type { App, LocationRow, Module } from '../core/app.js';
import { parseCsv } from '../core/csv.js';
import { HttpError, bad, clampLimit, html, notFound, str, type Ctx } from '../core/http.js';
import { publicPage } from '../core/page.js';
import { contentLang } from '../core/region.js';
import { escapeHtml } from '../core/template.js';
import { id, now, token } from '../core/util.js';
import { dataLang, dataText } from '../i18n/data.js';
import { PROSPECT_TEXTS } from '../i18n/data/prospects.js';
import { getContact, upsertContact } from '../services/contacts.js';
import { limiter } from '../services/creator-kit.js';
import { sendToContact } from '../services/messaging.js';
import { createOpportunity } from '../services/opportunities.js';
import { auditSite, siteUrl, type Audit } from '../services/prospect-audit.js';
import { INDUSTRIES, searchBusinesses, type Found } from '../services/prospect-search.js';
import { CHECK_TEXT, draftEmail } from '../services/prospect-texts.js';

/**
 * Lead finder (docs/prospects.md): find local businesses (OpenStreetMap, a pasted list or the API), check their websites, share a
 * report, write to them one at a time and move the interested ones into the CRM.
 *
 * Built for personal outreach, not for blasts: every email is sent by a person for one business, carries the postal address and a
 * working unsubscribe link (CAN-SPAM), stops at a daily limit, and is refused for anybody who unsubscribed. Contacts made here get
 * no marketing consent and no text messages.
 */
const STATUS = ['new', 'contacted', 'replied', 'client', 'no'] as const;
export const DAILY_EMAILS = 40;

const SQL = `CREATE TABLE prospects (
  id TEXT PRIMARY KEY, location_id TEXT NOT NULL REFERENCES locations(id) ON DELETE CASCADE, name TEXT NOT NULL,
  industry TEXT NOT NULL DEFAULT '', phone TEXT NOT NULL DEFAULT '', email TEXT NOT NULL DEFAULT '', website TEXT NOT NULL DEFAULT '',
  street TEXT NOT NULL DEFAULT '', city TEXT NOT NULL DEFAULT '', region TEXT NOT NULL DEFAULT '', postal_code TEXT NOT NULL DEFAULT '',
  source TEXT NOT NULL DEFAULT 'manual', source_id TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new', note TEXT NOT NULL DEFAULT '',
  score INTEGER, audit TEXT, audited_at TEXT, report_token TEXT NOT NULL UNIQUE, report_views INTEGER NOT NULL DEFAULT 0,
  contact_id TEXT, emailed_at TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE UNIQUE INDEX prospects_source ON prospects(location_id, source_id);
CREATE INDEX prospects_loc ON prospects(location_id, status, created_at);
CREATE INDEX prospects_contact ON prospects(contact_id);
CREATE TABLE prospect_sends (id TEXT PRIMARY KEY, location_id TEXT NOT NULL REFERENCES locations(id) ON DELETE CASCADE, prospect_id TEXT NOT NULL, user_id TEXT, sent_at TEXT NOT NULL);
CREATE INDEX prospect_sends_loc ON prospect_sends(location_id, sent_at);`;

interface Row extends Found {
  id: string;
  location_id: string;
  industry: string;
  source: string;
  status: string;
  note: string;
  score: number | null;
  audit: string | null;
  audited_at: string | null;
  report_token: string;
  report_views: number;
  contact_id: string | null;
  emailed_at: string | null;
  created_at: string;
}

const HEAD: Record<string, string[]> = {
  name: ['name', 'business', 'business_name', 'company', 'title', 'nombre', 'empresa', 'firma'],
  phone: ['phone', 'phone_number', 'telephone', 'telefono', 'telefon'],
  email: ['email', 'e_mail', 'correo'],
  website: ['website', 'url', 'site', 'web', 'sitio_web', 'webseite'],
  street: ['street', 'address', 'direccion', 'strasse'],
  city: ['city', 'ciudad', 'ort'],
  region: ['region', 'state', 'estado'],
  postal_code: ['postal_code', 'zip', 'zip_code', 'postcode', 'codigo_postal', 'plz'],
};
const fold = (s: string) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

export const prospectsModule: Module = {
  name: 'prospects',
  migrations: [['001-init', SQL]],
  register(app: App) {
    const { db, router } = app;
    const must = (ctx: Ctx, pid = ctx.params.id): Row => {
      const p = db.get<Row>('SELECT * FROM prospects WHERE id = ? AND location_id = ?', pid, ctx.locationId);
      if (!p) throw notFound('Betrieb nicht gefunden');
      return p;
    };
    const auditOf = (p: Pick<Row, 'audit'>): Audit | null => {
      try {
        return p.audit ? (JSON.parse(p.audit) as Audit) : null;
      } catch {
        return null;
      }
    };
    const reportUrl = (p: Pick<Row, 'report_token'>) => `${app.baseUrl()}/website-report/${p.report_token}`;
    const out = (p: Row) => ({ ...p, audit: auditOf(p), report_url: p.audit ? reportUrl(p) : '' });

    const clean = (b: Record<string, unknown>): Found => {
      const s = (k: string, max: number) => String(b[k] ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
      const email = s('email', 160).toLowerCase();
      const f: Found = { source_id: '', name: s('name', 160), phone: s('phone', 40), email: /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? email : '', website: siteUrl(b.website), street: s('street', 160), city: s('city', 80), region: s('region', 40), postal_code: s('postal_code', 16) };
      f.source_id = /^(node|way|relation)\/\d+$/.test(String(b.source_id ?? '')) ? String(b.source_id) : `own:${f.website ? new URL(f.website).hostname.replace(/^www\./, '') : fold(f.name)}:${f.phone.replace(/\D/g, '').slice(-10)}`;
      return f;
    };
    /** Adds businesses; ones that are already on the list are left as they are. */
    const add = (loc: string, list: Found[], source: string, industry: string) => {
      const t = now();
      let added = 0;
      db.tx(() => {
        for (const f of list) {
          if (!f.name) continue;
          added += db.run(
            `INSERT OR IGNORE INTO prospects (id, location_id, name, industry, phone, email, website, street, city, region, postal_code, source, source_id, report_token, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            id(), loc, f.name, industry, f.phone, f.email, f.website, f.street, f.city, f.region, f.postal_code, source, f.source_id, token(18), t, t,
          ).changes;
        }
      });
      return { added, known: list.filter((f) => f.name).length - added };
    };

    // --- search ---------------------------------------------------------------------------------------------------------------
    const cache = new Map<string, { at: number; list: Found[] }>();
    const tooMany = limiter(20, 60 * 60_000);
    let busy: Promise<unknown> = Promise.resolve();
    router.get('/api/prospects/industries', 'location', (ctx) => Object.entries(INDUSTRIES).map(([key, v]) => ({ key, label: dataText(v.label, dataLang(ctx.req), PROSPECT_TEXTS) })));
    router.post('/api/prospects/search', 'location', async (ctx) => {
      const industry = str(ctx.body?.industry, 'Branche', { required: true, max: 40 });
      const city = str(ctx.body?.city, 'Stadt', { required: true, max: 80 });
      const region = str(ctx.body?.region, 'Bundesstaat', { required: true, max: 2 }).toUpperCase();
      if (!INDUSTRIES[industry]) throw bad('Bitte eine Branche wählen');
      if (!/^[A-Z]{2}$/.test(region)) throw bad('Bitte den Bundesstaat mit zwei Buchstaben angeben (z. B. FL)');
      const key = `${industry}|${city.toLowerCase()}|${region}`;
      let hit = cache.get(key);
      if (!hit || Date.now() - hit.at > 24 * 3600_000) {
        if (tooMany(ctx.locationId)) throw new HttpError(429, 'Zu viele Suchen – bitte in einer Stunde weitermachen');
        // One request at a time for the whole installation: the search server is shared and free.
        const job = busy.then(() => searchBusinesses(industry, city, region));
        busy = job.catch(() => undefined);
        try {
          hit = { at: Date.now(), list: await job };
        } catch (e) {
          // yesterday's result is better than none
          if (!hit) throw new HttpError(502, (e as Error).message);
        }
        if (cache.size > 200) cache.clear();
        cache.set(key, hit!);
      }
      const known = new Set(db.all<{ source_id: string }>('SELECT source_id FROM prospects WHERE location_id = ?', ctx.locationId).map((r) => r.source_id));
      return { results: hit.list.map((f) => ({ ...f, known: known.has(f.source_id) })), attribution: '© OpenStreetMap contributors' };
    });

    // --- the list ---------------------------------------------------------------------------------------------------------------
    router.get('/api/prospects', 'location', (ctx) => {
      const where = ['location_id = ?'];
      const args: (string | number)[] = [ctx.locationId];
      const status = ctx.query.get('status') ?? '';
      if ((STATUS as readonly string[]).includes(status)) (where.push('status = ?'), args.push(status));
      if (ctx.query.get('site') === 'none') where.push(`website = ''`);
      if (ctx.query.get('site') === 'weak') where.push('score IS NOT NULL AND score < 60');
      const q = (ctx.query.get('q') ?? '').trim().toLowerCase();
      if (q) (where.push(`(lower(name) LIKE ? OR lower(city) LIKE ? OR lower(website) LIKE ?)`), args.push(...Array(3).fill(`%${q}%`)));
      const items = db.all<Row>(`SELECT * FROM prospects WHERE ${where.join(' AND ')} ORDER BY created_at DESC, name LIMIT ?`, ...args, clampLimit(ctx.query.get('limit'), 200, 500)).map(out);
      const n = Object.fromEntries(db.all<{ status: string; n: number }>('SELECT status, COUNT(*) AS n FROM prospects WHERE location_id = ? GROUP BY status', ctx.locationId).map((r) => [r.status, r.n]));
      return { items, counts: Object.fromEntries(STATUS.map((s) => [s, n[s] ?? 0])), emails_left: Math.max(0, DAILY_EMAILS - sentToday(ctx.locationId)), has_address: !!app.location(ctx.locationId)?.address?.trim() };
    });
    router.post('/api/prospects', 'location', (ctx) => {
      const list = (Array.isArray(ctx.body?.items) ? ctx.body.items : [ctx.body ?? {}]).slice(0, 500).map(clean);
      if (!list.some((f: Found) => f.name)) throw bad('Bitte mindestens einen Betrieb wählen');
      const industry = INDUSTRIES[String(ctx.body?.industry ?? '')] ? String(ctx.body.industry) : '';
      return add(ctx.locationId, list, ctx.body?.source === 'osm' ? 'osm' : 'manual', industry);
    });
    /** A pasted or uploaded list (CSV with a header row). Other tools send JSON to POST /api/prospects {items: [...]}. */
    router.post('/api/prospects/import', 'location', (ctx) => {
      const rows = parseCsv(String(ctx.body?.csv ?? '').replace(/^\ufeff/, ''));
      const head = (rows[0] ?? []).map(fold);
      const col = Object.fromEntries(Object.entries(HEAD).map(([k, names]) => [k, head.findIndex((h) => names.includes(h))]));
      if (col.name < 0) throw bad('Die erste Zeile braucht Spaltennamen, mindestens „name“ (dazu gern phone, email, website, city, state)');
      const list = rows.slice(1, 2001).map((r) => clean(Object.fromEntries(Object.entries(col).map(([k, i]) => [k, i < 0 ? '' : r[i]]))));
      return add(ctx.locationId, list, 'import', '');
    });
    router.patch('/api/prospects/:id', 'location', (ctx) => {
      const p = must(ctx);
      const patch: Record<string, unknown> = { updated_at: now() };
      if (ctx.body?.status !== undefined) {
        if (!(STATUS as readonly string[]).includes(ctx.body.status)) throw bad('Unbekannter Status');
        patch.status = ctx.body.status;
      }
      if (ctx.body?.note !== undefined) patch.note = String(ctx.body.note).slice(0, 2000);
      for (const k of ['name', 'phone', 'email', 'website'] as const) if (ctx.body?.[k] !== undefined) patch[k] = clean({ ...p, [k]: ctx.body[k] })[k];
      if (patch.name === '') throw bad('Name fehlt');
      if (patch.website !== undefined && patch.website !== p.website) Object.assign(patch, { audit: null, score: null, audited_at: null });
      db.update('prospects', p.id, patch, ctx.locationId);
      return out(must(ctx));
    });
    router.delete('/api/prospects/:id', 'location', (ctx) => {
      db.run('DELETE FROM prospects WHERE id = ? AND location_id = ?', must(ctx).id, ctx.locationId);
      return { ok: true };
    });

    // --- website check -----------------------------------------------------------------------------------------------------------
    const tooManyAudits = limiter(300, 60 * 60_000);
    router.post('/api/prospects/:id/audit', 'location', async (ctx) => {
      const p = must(ctx);
      if (!p.website) throw bad('Für diesen Betrieb ist keine Website eingetragen');
      if (tooManyAudits(ctx.locationId)) throw new HttpError(429, 'Zu viele Prüfungen – bitte in einer Stunde weitermachen');
      let a: Audit;
      try {
        a = await auditSite(p.website);
      } catch (e) {
        throw new HttpError(422, (e as Error).message);
      }
      db.update('prospects', p.id, { audit: JSON.stringify(a), score: a.score, audited_at: a.at, ...(!p.email && a.email ? { email: a.email } : {}), ...(!p.phone && a.phone ? { phone: a.phone } : {}), updated_at: now() }, ctx.locationId);
      return out(must(ctx));
    });

    // --- into the CRM, and the first email ------------------------------------------------------------------------------------------
    const toContact = (ctx: Ctx, p: Row): string => {
      const had = p.contact_id ? getContact(app, ctx.locationId, p.contact_id) : undefined;
      if (had) {
        if (!had.email && p.email) upsertContact(app, ctx.locationId, { id: had.id, email: p.email });
        return had.id;
      }
      const { contact } = upsertContact(app, ctx.locationId, { company: p.name, email: p.email, phone: p.phone, website: p.website, address: p.street, city: p.city, postal_code: p.postal_code, country: 'US' }, { source: contentLang() === 'es' ? 'Búsqueda de clientes' : 'Lead finder', tags: ['prospect'] });
      db.run('UPDATE prospects SET contact_id = ?, updated_at = ? WHERE id = ?', contact.id, now(), p.id);
      return contact.id;
    };
    router.post('/api/prospects/:id/contact', 'location', (ctx) => {
      const p = must(ctx);
      const cid = toContact(ctx, p);
      let deal = null;
      const pipe = db.get<{ id: string }>('SELECT id FROM pipelines WHERE location_id = ? ORDER BY created_at LIMIT 1', ctx.locationId);
      if (ctx.body?.deal && pipe && !db.get(`SELECT 1 AS x FROM opportunities WHERE contact_id = ? AND status = 'open'`, cid)) deal = createOpportunity(app, ctx.locationId, { pipeline_id: pipe.id, contact_id: cid, name: p.name, source: 'Lead finder' }).id;
      return { ...out(must(ctx)), deal_id: deal };
    });

    const sentToday = (loc: string) => db.get<{ n: number }>('SELECT COUNT(*) AS n FROM prospect_sends WHERE location_id = ? AND sent_at > ?', loc, new Date(Date.now() - 864e5).toISOString())!.n;
    const lang = (): 'en' | 'es' => (contentLang() === 'es' ? 'es' : 'en');
    router.get('/api/prospects/:id/email', 'location', (ctx) => {
      const p = must(ctx);
      const L = app.location(ctx.locationId)!;
      if (p.website && !p.audit) throw bad('Bitte zuerst die Website prüfen – die E-Mail nennt, was dabei auffiel');
      return { to: p.email, ...draftEmail({ lang: lang(), business: p.name, audit: auditOf(p), website: p.website, report: reportUrl(p), me: ctx.user?.name || L.name, agency: L.name }), emails_left: Math.max(0, DAILY_EMAILS - sentToday(ctx.locationId)) };
    });
    router.post('/api/prospects/:id/email', 'location', async (ctx) => {
      const p = must(ctx);
      const L = app.location(ctx.locationId)!;
      const subject = str(ctx.body?.subject, 'Betreff', { required: true, max: 200 });
      const body = str(ctx.body?.body, 'Text', { required: true, max: 5000 });
      if (!p.email) throw bad('Für diesen Betrieb ist keine E-Mail-Adresse eingetragen');
      if (p.status === 'no') throw new HttpError(409, 'Dieser Betrieb möchte keine Nachrichten');
      if (!L.address?.trim()) throw bad('Trage zuerst eure Postanschrift ein (Einstellungen → Firma): Werbe-E-Mails müssen sie in den USA enthalten');
      if (sentToday(ctx.locationId) >= DAILY_EMAILS) throw new HttpError(429, `Tageslimit erreicht (${DAILY_EMAILS} E-Mails) – das schützt den Ruf eurer Domain`);
      const cid = toContact(ctx, p);
      const m = await sendToContact(app, ctx.locationId, { contactId: cid, channel: 'email', subject, body, userId: ctx.user?.id, source: 'Lead finder', bulk: true, purpose: 'marketing' });
      if (m.status === 'failed') throw new HttpError(422, String(m.error || 'Versand fehlgeschlagen'));
      const t = now();
      db.insert('prospect_sends', { id: id(), location_id: ctx.locationId, prospect_id: p.id, user_id: ctx.user?.id ?? null, sent_at: t });
      db.run(`UPDATE prospects SET emailed_at = ?, status = CASE WHEN status = 'new' THEN 'contacted' ELSE status END, updated_at = ? WHERE id = ?`, t, t, p.id);
      return out(must(ctx));
    });
    // An answer moves the business on by itself; whoever unsubscribes is never written to again.
    app.events.on('message.inbound', (e) => {
      if (e.data?.contactId) db.run(`UPDATE prospects SET status = 'replied', updated_at = ? WHERE location_id = ? AND contact_id = ? AND status = 'contacted'`, now(), e.locationId, e.data.contactId);
    });

    // --- the report the business gets ---------------------------------------------------------------------------------------------------
    router.get('/website-report/:token', 'public', (ctx) => {
      const p = /^[A-Za-z0-9_-]{16,64}$/.test(ctx.params.token) ? db.get<Row>('SELECT * FROM prospects WHERE report_token = ?', ctx.params.token) : undefined;
      const a = p && auditOf(p);
      const L = p ? app.location(p.location_id) : undefined;
      if (!p || !a || !L) return html(publicPage({ title: 'Not found', body: '<div class="wrap"><div class="card"><h1>Not found</h1></div></div>' }), 404);
      if (!ctx.user) db.run('UPDATE prospects SET report_views = report_views + 1 WHERE id = ?', p.id);
      const r = html(reportPage(L, p, a, lang()));
      r.headers['x-robots-tag'] = 'noindex, nofollow';
      r.headers['cache-control'] = 'no-store';
      r.headers['content-security-policy'] = "default-src 'none'; img-src 'self' https: data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
      return r;
    });

    app.services.privacyErase = [...(app.services.privacyErase ?? []), (_a: App, loc: string, contact: { id: string }) => db.run('DELETE FROM prospects WHERE location_id = ? AND contact_id = ?', loc, contact.id)];
  },
};

function reportPage(L: LocationRow, p: Row, a: Audit, lang: 'en' | 'es'): string {
  const es = lang === 'es';
  const T = CHECK_TEXT[lang];
  const known = a.checks.filter((c) => c.state !== 'unknown');
  const bad = known.filter((c) => c.state === 'fail');
  const good = known.filter((c) => c.state === 'pass');
  const e = escapeHtml;
  const color = String(L.settings?.branding?.color ?? '');
  const tone = a.score >= 80 ? '#047857' : a.score >= 55 ? '#b45309' : '#b91c1c';
  const date = new Intl.DateTimeFormat(es ? 'es-US' : 'en-US', { dateStyle: 'long', timeZone: L.timezone || 'America/New_York' }).format(new Date(a.at));
  const item = (icon: string, c: string, title: string, why = '') => `<li><span style="color:${c};font-weight:700">${icon}</span><div><strong>${e(title)}</strong>${why ? `<br><span class="muted">${e(why)}</span>` : ''}</div></li>`;
  return publicPage({
    title: es ? `Informe del sitio web de ${p.name}` : `Website report for ${p.name}`,
    color: /^#[0-9a-f]{3,8}$/i.test(color) ? color : undefined,
    head: '<style>.rep ul{list-style:none;padding:0;margin:0 0 20px}.rep li{display:flex;gap:12px;padding:12px 0;border-bottom:1px solid var(--line)}.score{font-size:56px;font-weight:800;line-height:1}</style>',
    body: `<div class="wrap rep"><div class="card">
${L.logo_url && /^https?:\/\//i.test(L.logo_url) ? `<img src="${e(L.logo_url)}" alt="${e(L.name)}" style="max-height:44px;margin-bottom:16px">` : `<p class="muted" style="margin:0 0 8px">${e(L.name)}</p>`}
<h1>${es ? 'Informe del sitio web' : 'Website report'}</h1>
<p class="muted">${e(p.name)} · ${e(new URL(a.url).hostname)} · ${e(date)}</p>
<p class="score" style="color:${tone}">${a.score}<span style="font-size:22px;color:var(--muted)"> / 100</span></p>
${bad.length ? `<h2>${es ? 'Lo que puede mejorar' : 'What could be better'}</h2><ul>${bad.map((c) => item('✕', '#b91c1c', T[c.key].bad, T[c.key].why)).join('')}</ul>` : ''}
${good.length ? `<h2>${es ? 'Lo que ya está bien' : 'What already works'}</h2><ul>${good.map((c) => item('✓', '#047857', T[c.key].good)).join('')}</ul>` : ''}
<h2>${es ? '¿Hablamos?' : 'Want to talk about it?'}</h2>
<p>${e(L.name)}${L.phone ? ` · <a href="tel:${e(L.phone.replace(/[^\d+]/g, ''))}">${e(L.phone)}</a>` : ''}${L.email ? ` · <a href="mailto:${e(L.email)}">${e(L.email)}</a>` : ''}</p>
<p class="muted" style="font-size:12px">${es ? 'Revisión automática de la página de inicio en la fecha indicada. No revisa todo el sitio y algún punto puede ser distinto para una persona.' : 'Automated check of the home page on the date shown. It does not cover the whole website, and a person may judge some points differently.'}</p>
</div></div>`,
  });
}
