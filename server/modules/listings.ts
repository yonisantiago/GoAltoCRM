import type { App, LocationRow, Module } from '../core/app.js';
import { HttpError, bad, html, notFound, str, type Ctx } from '../core/http.js';
import { publicPage } from '../core/page.js';
import { contentLang, homeCountry } from '../core/region.js';
import { escapeHtml } from '../core/template.js';
import { now, token } from '../core/util.js';
import {
  FIELDS, PLATFORMS, STATUS, addressLine, cleanProfile, compareProfiles, compareText, fromGoogle, googlePatch, known, score, searchUrl, splitAddress,
  type FieldKey, type Finding, type Profile, type Status,
} from '../services/listings.js';
import { limiter } from '../services/creator-kit.js';
import { callRoute } from '../services/mobile.js';
import { siteUrl } from '../services/prospect-audit.js';
import { safeFetch } from '../services/net.js';

/**
 * Business listings (docs/listings.md): one business profile per account, the state of every directory (Google, Apple, Bing, Yelp …),
 * what differs there, and a report for the client. Google is read and changed through the connected Business Profile; for all other
 * directories a person opens the listing and pastes what it shows – they offer no open API and forbid reading their pages by machine.
 */
const SQL = `CREATE TABLE listing_profiles (
  location_id TEXT PRIMARY KEY REFERENCES locations(id) ON DELETE CASCADE, data TEXT NOT NULL, report_token TEXT NOT NULL UNIQUE, updated_at TEXT NOT NULL
);
CREATE TABLE listings (
  location_id TEXT NOT NULL REFERENCES locations(id) ON DELETE CASCADE, platform TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'todo', url TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '', seen TEXT, checked_at TEXT, updated_at TEXT NOT NULL, PRIMARY KEY (location_id, platform)
);`;

interface Row {
  platform: string;
  status: Status;
  url: string;
  note: string;
  /** What the listing showed at the last check: {text} pasted, or {google} the profile from the API. Compared again on every read. */
  seen: string | null;
  checked_at: string | null;
}
/** After this long a check says little: directories take over changes from other sources by themselves. */
const STALE_DAYS = 90;

export const listingsModule: Module = {
  name: 'listings',
  migrations: [['001-init', SQL]],
  register(app: App) {
    const { db, router } = app;

    const stored = (loc: string) => db.get<{ data: string; report_token: string; updated_at: string }>('SELECT * FROM listing_profiles WHERE location_id = ?', loc);
    /** The saved profile, or – before the first save – what the account settings know. */
    const profile = (loc: string): { p: Profile; saved: boolean } => {
      const row = stored(loc);
      if (row) return { p: cleanProfile(JSON.parse(row.data)), saved: true };
      const L = app.location(loc)!;
      return { p: cleanProfile({ name: L.name, phone: L.phone, website: L.website, ...splitAddress(L.address ?? '') }), saved: false };
    };
    const save = (loc: string, p: Profile) =>
      db.run(
        'INSERT INTO listing_profiles (location_id, data, report_token, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT(location_id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at',
        loc, JSON.stringify(p), token(18), now(),
      );
    const set = (loc: string, platform: string, patch: Partial<Record<'status' | 'url' | 'note' | 'seen' | 'checked_at', string | null>>) => {
      db.run('INSERT OR IGNORE INTO listings (location_id, platform, updated_at) VALUES (?, ?, ?)', loc, platform, now());
      const keys = Object.keys(patch) as (keyof typeof patch)[];
      db.run(`UPDATE listings SET ${keys.map((k) => `${k} = ?, `).join('')}updated_at = ? WHERE location_id = ? AND platform = ?`, ...keys.map((k) => patch[k] ?? null), now(), loc, platform);
    };
    const findings = (p: Profile, r: Pick<Row, 'seen'> | undefined): Finding[] | null => {
      if (!r?.seen) return null;
      const s = JSON.parse(r.seen);
      return s.google ? compareProfiles(p, cleanProfile(s.google)) : compareText(p, String(s.text ?? ''));
    };

    const overview = (loc: string) => {
      const { p, saved } = profile(loc);
      const rows = new Map(db.all<Row>('SELECT * FROM listings WHERE location_id = ?', loc).map((r) => [r.platform, r]));
      const items = Object.entries(PLATFORMS).map(([key, x]) => {
        const r = rows.get(key);
        const f = findings(p, r);
        return {
          key, name: x.name, manage_url: x.manage, search_url: p.name ? searchUrl(key, p) : '', general: x.general,
          status: (r?.status ?? (x.general ? 'todo' : 'skip')) as Status, url: r?.url ?? '', note: r?.note ?? '', checked_at: r?.checked_at ?? null,
          stale: !!r?.checked_at && Date.now() - Date.parse(r.checked_at) > STALE_DAYS * 864e5, findings: f,
        };
      });
      const on = items.filter((i) => i.status !== 'skip');
      return {
        profile: p, saved, can_compare: known(p), address: addressLine(p), items, score: score(items),
        counts: { active: on.length, live: on.filter((i) => i.status === 'live').length, wrong: on.filter((i) => i.findings?.some((f) => f.state === 'different')).length, todo: on.filter((i) => i.status === 'todo').length },
        google: app.services.googleBusinessStatus?.(loc) ?? null,
        report_url: saved ? `${app.baseUrl()}/listings-report/${stored(loc)!.report_token}` : '',
      };
    };

    router.get('/api/listings', 'location', (ctx) => overview(ctx.locationId));
    router.put('/api/listings/profile', 'location', (ctx) => {
      const p = cleanProfile(ctx.body ?? {});
      if (!p.name) throw bad('Name fehlt');
      save(ctx.locationId, p);
      return overview(ctx.locationId);
    });

    const key = (ctx: Ctx) => {
      if (!Object.hasOwn(PLATFORMS, ctx.params.platform)) throw notFound('Verzeichnis nicht gefunden');
      return ctx.params.platform;
    };
    router.patch('/api/listings/:platform', 'location', (ctx) => {
      const k = key(ctx);
      const b = ctx.body ?? {};
      const patch: Parameters<typeof set>[2] = {};
      if (b.status !== undefined) {
        if (!(STATUS as readonly string[]).includes(b.status)) throw bad('Unbekannter Status');
        patch.status = b.status;
      }
      if (b.url !== undefined) {
        patch.url = siteUrl(b.url);
        if (String(b.url).trim() && !patch.url) throw bad('Der Link zum Eintrag ist keine gültige Adresse');
      }
      if (b.note !== undefined) patch.note = String(b.note).slice(0, 1000);
      set(ctx.locationId, k, patch);
      return overview(ctx.locationId);
    });
    /** Compares what a person copied from the listing. Google has its own route: there the API answers. */
    router.post('/api/listings/:platform/check', 'location', (ctx) => {
      const k = key(ctx);
      const text = str(ctx.body?.text, 'Text', { required: true, max: 20_000 });
      if (!Object.values(known(profile(ctx.locationId).p)).some(Boolean)) throw bad('Trage zuerst die Firmendaten ein');
      set(ctx.locationId, k, { seen: JSON.stringify({ text }), checked_at: now(), status: 'live' });
      return overview(ctx.locationId);
    });

    // --- Google ---------------------------------------------------------------------------------------------------------------
    const google = () => {
      const g = app.services.googleBusinessInfo;
      if (!g) throw new HttpError(409, 'Google-Unternehmensprofil ist nicht verbunden');
      return g as { get(loc: string): Promise<{ location: any; maps_url: string }>; patch(loc: string, mask: string, body: Record<string, unknown>): Promise<any> };
    };
    const readGoogle = async (loc: string) => {
      const { location, maps_url } = await google().get(loc);
      const theirs = fromGoogle(location);
      const url = siteUrl(location?.metadata?.mapsUri || maps_url);
      set(loc, 'google', { seen: JSON.stringify({ google: theirs }), checked_at: now(), status: 'live', ...(url ? { url } : {}) });
      return { theirs, pending: !!location?.metadata?.hasPendingEdits, updated_by_google: !!location?.metadata?.hasGoogleUpdated };
    };
    router.post('/api/listings/google/sync', 'location', async (ctx) => {
      const g = await readGoogle(ctx.locationId);
      return { ...overview(ctx.locationId), google_profile: g.theirs, pending: g.pending, updated_by_google: g.updated_by_google };
    });
    /** Google → business profile: fills in what is empty, or (`all`) takes everything Google has. */
    router.post('/api/listings/google/import', 'location', async (ctx) => {
      const { theirs } = await readGoogle(ctx.locationId);
      const { p } = profile(ctx.locationId);
      const all = ctx.body?.all === true;
      const next: Record<string, unknown> = { ...p };
      for (const k of ['name', 'phone', 'website', 'category', 'description'] as const) if (theirs[k] && (all || !p[k])) next[k] = theirs[k];
      if (theirs.street && (all || !p.street || !p.postal_code)) for (const k of ['street', 'street2', 'city', 'region', 'postal_code'] as const) next[k] = theirs[k];
      if (theirs.hide_address && (all || !p.street)) next.hide_address = true;
      next.hours = Object.fromEntries(Object.entries(p.hours).map(([d, v]) => [d, all ? (theirs.hours as any)[d] ?? v : (v ?? (theirs.hours as any)[d])]));
      save(ctx.locationId, cleanProfile(next));
      return overview(ctx.locationId);
    });
    /** Business profile → Google: exactly the chosen fields. */
    router.post('/api/listings/google/publish', 'location', async (ctx) => {
      const { p, saved } = profile(ctx.locationId);
      if (!saved) throw bad('Speichere zuerst die Firmendaten');
      const fields = (Array.isArray(ctx.body?.fields) ? ctx.body.fields : []).filter((f: unknown): f is FieldKey => (FIELDS as readonly unknown[]).includes(f));
      const { theirs } = await readGoogle(ctx.locationId);
      const patch = googlePatch(p, fields, theirs, homeCountry());
      if (!patch) throw bad('Wähle mindestens eine Angabe, die ausgefüllt ist');
      await google().patch(ctx.locationId, patch.mask, patch.body);
      const g = await readGoogle(ctx.locationId);
      return { ...overview(ctx.locationId), google_profile: g.theirs, pending: g.pending, updated_by_google: g.updated_by_google };
    });

    // --- the business's own website: the one page that may be read automatically ----------------------------------------------------
    const tooMany = limiter(30, 60 * 60_000);
    router.post('/api/listings/website-check', 'location', async (ctx) => {
      const { p } = profile(ctx.locationId);
      if (!p.website) throw bad('In den Firmendaten fehlt die Website');
      if (tooMany(ctx.locationId)) throw new HttpError(429, 'Zu viele Prüfungen – bitte in einer Stunde weitermachen');
      let page;
      try {
        page = await safeFetch(p.website, { headers: { accept: 'text/html' }, timeoutMs: 15_000 });
      } catch (e) {
        throw new HttpError(422, `Die Website ließ sich nicht öffnen: ${(e as Error).message}`);
      }
      if (page.status >= 400) throw new HttpError(422, 'Die Website lässt keine automatische Prüfung zu – bitte selbst ansehen');
      const raw = await page.text();
      // Tap-to-call links and the structured data count too: they are what search engines read.
      const text = `${raw.replace(/<(script|style)\b(?![^>]*ld\+json)[\s\S]*?<\/\1>/gi, ' ').replace(/href="tel:([^"]+)"/gi, '>$1<').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')}`;
      return { url: p.website, findings: compareText({ ...p, website: '' }, text) };
    });

    /** One task per directory that still needs work; known open ones are not doubled. */
    router.post('/api/listings/tasks', 'location', async (ctx) => {
      const o = overview(ctx.locationId);
      const es = contentLang() === 'es';
      const T = TEXT[es ? 'es' : 'en'];
      let created = 0;
      for (const i of o.items) {
        const wrong = i.findings?.filter((f) => f.state !== 'match') ?? [];
        if (i.status === 'skip' || (i.status === 'live' && !wrong.length)) continue;
        const title = i.status === 'todo' ? T.taskClaim(i.name) : i.status === 'claiming' ? T.taskVerify(i.name) : T.taskFix(i.name);
        if (db.get('SELECT 1 AS x FROM tasks WHERE location_id = ? AND title = ? AND done = 0', ctx.locationId, title)) continue;
        const description = [wrong.map((f) => `${T.fields[f.field]}: ${value(o.profile, f.field, o.address)}`).join('\n'), i.url || i.manage_url].filter(Boolean).join('\n\n');
        await callRoute(app, ctx, 'POST', '/api/tasks', { locationId: ctx.locationId, body: { title, description } });
        created++;
      }
      return { created };
    });

    // --- the report for the client ---------------------------------------------------------------------------------------------------
    router.get('/listings-report/:token', 'public', (ctx) => {
      const row = /^[A-Za-z0-9_-]{16,64}$/.test(ctx.params.token) ? db.get<{ location_id: string }>('SELECT location_id FROM listing_profiles WHERE report_token = ?', ctx.params.token) : undefined;
      const L = row ? app.location(row.location_id) : undefined;
      if (!row || !L) return html(publicPage({ title: 'Not found', body: '<div class="wrap"><div class="card"><h1>Not found</h1></div></div>' }), 404);
      const r = html(reportPage(L, overview(row.location_id), contentLang() === 'es' ? 'es' : 'en'));
      r.headers['x-robots-tag'] = 'noindex, nofollow';
      r.headers['cache-control'] = 'no-store';
      r.headers['content-security-policy'] = "default-src 'none'; img-src 'self' https: data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
      return r;
    });
    app.services.listingsOverview = overview;
  },
};

const value = (p: Profile, f: FieldKey, address: string) => (f === 'address' ? address : f === 'hours' ? '' : p[f]);

const TEXT = {
  en: {
    fields: { name: 'Name', phone: 'Phone', address: 'Address', website: 'Website', hours: 'Opening hours', description: 'Description' } as Record<FieldKey, string>,
    title: 'Business listings report', intro: 'How your business appears in the directories where customers look.', live: 'Listed', claiming: 'Waiting for verification', todo: 'Not listed yet',
    fine: 'Everything we compared matches', unchecked: 'Not compared yet', wrong: 'Shows something different', missing: 'Not shown', facts: 'The correct information', checked: (d: string) => `checked ${d}`,
    of: (a: number, b: number) => `Listed in ${a} of ${b} directories`, foot: 'The score covers the directories listed here on the dates shown. It does not predict search rankings.',
    taskClaim: (n: string) => `Set up the ${n} listing`, taskVerify: (n: string) => `Finish verifying the ${n} listing`, taskFix: (n: string) => `Correct the ${n} listing`,
  },
  es: {
    fields: { name: 'Nombre', phone: 'Teléfono', address: 'Dirección', website: 'Sitio web', hours: 'Horario', description: 'Descripción' } as Record<FieldKey, string>,
    title: 'Informe de directorios', intro: 'Cómo aparece tu negocio en los directorios donde buscan los clientes.', live: 'Publicado', claiming: 'Pendiente de verificación', todo: 'Aún no publicado',
    fine: 'Todo lo que comparamos coincide', unchecked: 'Aún sin comparar', wrong: 'Muestra otra cosa', missing: 'No aparece', facts: 'La información correcta', checked: (d: string) => `revisado el ${d}`,
    of: (a: number, b: number) => `Publicado en ${a} de ${b} directorios`, foot: 'La puntuación cubre los directorios de esta lista en las fechas indicadas. No predice la posición en los buscadores.',
    taskClaim: (n: string) => `Crear la ficha en ${n}`, taskVerify: (n: string) => `Terminar la verificación en ${n}`, taskFix: (n: string) => `Corregir la ficha en ${n}`,
  },
};

function reportPage(L: LocationRow, o: any, lang: 'en' | 'es'): string {
  const T = TEXT[lang];
  const e = escapeHtml;
  const p: Profile = o.profile;
  const date = (s: string) => new Intl.DateTimeFormat(lang === 'es' ? 'es-US' : 'en-US', { dateStyle: 'medium', timeZone: L.timezone || 'America/New_York' }).format(new Date(s));
  const color = String(L.settings?.branding?.color ?? '');
  const n: number = o.score ?? 0;
  const tone = n >= 80 ? '#047857' : n >= 50 ? '#b45309' : '#b91c1c';
  const item = (i: any) => {
    const wrong = (i.findings ?? []).filter((f: Finding) => f.state !== 'match');
    const [icon, c] = i.status !== 'live' ? ['○', 'var(--muted)'] : wrong.some((f: Finding) => f.state === 'different') ? ['✕', '#b91c1c'] : wrong.length || !i.findings ? ['!', '#b45309'] : ['✓', '#047857'];
    const sub = i.status !== 'live' ? T[i.status as 'todo' | 'claiming'] : !i.findings ? `${T.live} · ${T.unchecked}` : wrong.length ? wrong.map((f: Finding) => `${T.fields[f.field]}: ${f.state === 'missing' ? T.missing : T.wrong}${f.field !== 'hours' && f.field !== 'description' && f.found ? ` – ${f.found}` : ''}`).join(' · ') : T.fine;
    const name = i.url ? `<a href="${e(i.url)}" rel="nofollow noopener">${e(i.name)}</a>` : e(i.name);
    return `<li><span style="color:${c};font-weight:700;width:1em">${icon}</span><div><strong>${name}</strong><br><span class="muted">${e(sub)}${i.checked_at ? ` · ${e(T.checked(date(i.checked_at)))}` : ''}</span></div></li>`;
  };
  const facts = (['name', 'phone', 'address', 'website'] as const).map((f) => [T.fields[f], p.hide_address && f === 'address' ? '' : value(p, f, o.address)]).filter(([, v]) => v);
  return publicPage({
    title: `${T.title} – ${p.name}`,
    color: /^#[0-9a-f]{3,8}$/i.test(color) ? color : undefined,
    head: '<style>.rep ul{list-style:none;padding:0;margin:0 0 20px}.rep li{display:flex;gap:12px;padding:12px 0;border-bottom:1px solid var(--line);overflow-wrap:anywhere}.rep li>div{min-width:0}.score{font-size:56px;font-weight:800;line-height:1;margin:16px 0 4px}</style>',
    body: `<div class="wrap rep"><div class="card">
<h1>${e(T.title)}</h1><p class="muted">${e(p.name)}</p><p>${e(T.intro)}</p>
<p class="score" style="color:${tone}">${n}<span style="font-size:22px;color:var(--muted)"> / 100</span></p><p class="muted">${e(T.of(o.counts.live, o.counts.active))}</p>
<ul>${o.items.filter((i: any) => i.status !== 'skip').map(item).join('')}</ul>
<h2>${e(T.facts)}</h2><p>${facts.map(([k, v]) => `<span class="muted">${e(k)}:</span> ${e(v)}`).join('<br>')}</p>
<p class="muted" style="font-size:12px">${e(T.foot)}</p></div></div>`,
  });
}
