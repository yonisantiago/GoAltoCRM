import { afterAll, beforeAll, describe, expect, it } from 'vitest';

/** Industry starter kits: data, and loading each one into a new English and Spanish account. */
Object.assign(process.env, { PGHL_DEFAULT_LANG: 'en', PGHL_DEFAULT_CURRENCY: 'USD', PGHL_DEFAULT_COUNTRY_CODE: '+1' });
const { startTestApp } = await import('./helpers.js');
const { setHomeCurrency } = await import('../server/core/region.js');
const { industryKits, kitSite } = await import('../server/services/industry-kits.js');
const { KITS } = await import('../server/services/industry-kits-data.js');
const { validateSnapshot } = await import('../server/services/snapshots.js');

let t: Awaited<ReturnType<typeof startTestApp>>;
beforeAll(async () => {
  setHomeCurrency('USD');
  t = await startTestApp();
  await t.setup();
  setHomeCurrency('USD');
});
afterAll(async () => {
  setHomeCurrency('EUR');
  await t.close();
});
const strings = (v: unknown, out: string[] = []): string[] => {
  if (typeof v === 'string') out.push(v);
  else if (v && typeof v === 'object') Object.values(v).forEach((x) => strings(x, out));
  return out;
};

describe('kit data', () => {
  it('has both languages, valid references and no claims an owner could not stand behind', () => {
    expect(new Set(KITS.map((k) => k.key)).size).toBe(10);
    for (const lang of ['en', 'es'] as const)
      for (const k of industryKits(lang)) {
        const s = validateSnapshot(structuredClone(k.snapshot));
        const stages = new Set(s.pipelines[0].stages.map((x) => x.id));
        for (const w of s.workflows) {
          if (w.trigger.config.stage_id) expect(stages.has(w.trigger.config.stage_id), w.name).toBe(true);
          for (const st of w.steps) if (st.stage_id) expect(stages.has(st.stage_id), w.name).toBe(true);
          expect(new Set(w.steps.map((x: any) => x.id)).size).toBe(w.steps.length);
        }
        const all = strings([k.snapshot, k.extras, kitSite(k.site!)?.pages.slice(0, 3)]).join('\n');
        expect(all).not.toMatch(/undefined|\bund\b|\bnicht\b|ß/);
        expect(strings([k.snapshot, kitSite(k.site!)?.pages.slice(0, 3)]).join('\n')).not.toMatch(/\b24\/7\b|licensed|insured|guarantee|#1\b|best in|years of experience|garantiz|licenciad/i);
      }
    for (const k of KITS) if (['dental', 'med-spa', 'law-firm'].includes(k.key)) expect(k.note, k.key).toBeTruthy();
  });
});

describe('loading a kit', () => {
  it('lists the kits in the language of the app', async () => {
    const en = (await t.api.get('/api/snapshot-templates', { 'x-pghl-lang': 'en' })).data;
    const es = (await t.api.get('/api/snapshot-templates', { 'x-pghl-lang': 'es' })).data;
    expect(en.filter((x: any) => x.group === 'industry')).toHaveLength(10);
    expect(en[0].name).toContain('HVAC');
    expect(es[0].name).toContain('Plomería'.toLowerCase());
  });

  it('builds a complete account from every kit, in English and Spanish', async () => {
    for (const lang of ['en', 'es'])
      for (const k of KITS) {
        const loc = (await t.api.post('/api/locations', { name: `${k.key} ${lang}`, content_lang: lang, settings: { content_lang: lang } })).data.id;
        t.app.db.run(`UPDATE locations SET settings = json_set(settings, '$.content_lang', ?) WHERE id = ?`, lang, loc);
        const r = await t.api.post(`/api/snapshot-templates/kit-${k.key}/apply`, { location_id: loc });
        const at = `${k.key} ${lang}`;
        expect(r.status, `${at} ${JSON.stringify(r.data)}`).toBe(200);
        expect(r.data.warnings, at).toEqual([]);
        expect(r.data.created).toMatchObject({ pipelines: 1, forms: 1, website: 1 });
        const h = { 'x-location-id': loc, 'x-pghl-lang': lang };
        const flows = (await t.api.get('/api/workflows', h)).data;
        const list = Array.isArray(flows) ? flows : flows.workflows;
        expect(list.length, at).toBe(k.pipeline.quote === undefined ? 5 : 6);
        for (const w of list) {
          const full = (await t.api.get(`/api/workflows/${w.id}`, h)).data;
          expect(full.status).toBe('draft');
          expect(full.issues ?? [], `${at} ${w.name}`).toEqual([]);
          expect(JSON.stringify(full)).not.toContain('kit.book_url');
        }
        const page = await (await t.api.raw(new URL(r.data.site.url).pathname)).text();
        expect(page, at).toContain(k.hero[lang === 'en' ? 0 : 1].replace(/&/g, '&amp;'));
        expect(page).not.toMatch(/Impressum|Datenschutz|{{firma}}/i);
        const book = /\/book\/([a-z0-9-]+)/.exec(JSON.stringify(t.app.db.all('SELECT steps FROM workflows WHERE location_id = ?', loc)))![1];
        expect((await t.api.raw(`/book/${book}`)).status, at).toBe(200);
      }
  }, 120_000);
});
