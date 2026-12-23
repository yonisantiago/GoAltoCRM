import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { normalizePhone } from '../server/core/util.js';
import { pickedDay } from '../server/core/time.js';
import { contentLang, locationLang, withLocationLang } from '../server/core/region.js';
import '../server/core/region-scope.js';
import { render } from '../server/core/template.js';
import { CONTENT } from '../server/i18n/content-dict.js';
import { ct, localizeAnswer, localizePage } from '../server/i18n/content.js';
import { localizeData } from '../server/i18n/data.js';
import { ACTIVITY_TEXTS } from '../server/i18n/data/activities.js';
import { invoicePages } from '../server/services/invoice-pdf.js';

const holes = (s: string) => (s.match(/\{v\d\}/g) ?? []).sort().join();
const fields = (s: string) => [...s.matchAll(/\{\{\s*([\w.]+)/g)].map((m) => m[1]).sort().join();

describe('texts customers see', () => {
  it('every entry keeps its values and merge fields in both languages', () => {
    const seen = new Set<string>();
    for (const [de, en, es] of CONTENT) {
      expect(seen.has(de), de).toBe(false);
      seen.add(de);
      for (const to of [en, es]) {
        expect(holes(to), de).toBe(holes(de));
        expect(fields(to), de).toBe(fields(de));
      }
    }
    expect(Object.keys(ACTIVITY_TEXTS.en)).toEqual(Object.keys(ACTIVITY_TEXTS.es));
    for (const lang of ['en', 'es'] as const) for (const [de, to] of Object.entries(ACTIVITY_TEXTS[lang])) expect(holes(to), de).toBe(holes(de));
  });

  it('translates known texts as a whole and leaves what people wrote', () => {
    expect(ct('Termin buchen', 'en')).toBe('Book appointment');
    expect(ct('  Termin buchen ', 'es')).toBe('  Reservar cita ');
    expect(ct('Rechnung RE-7', 'en')).toBe('Invoice RE-7');
    expect(ct('Unser Termin buchen Sommerfest', 'en')).toBe('Unser Termin buchen Sommerfest');
    expect(ct('I am excited about our summer sale', 'es')).toBe('I am excited about our summer sale');
    expect(ct('Termin buchen', 'de')).toBe('Termin buchen');
  });

  it('localizes text, attributes and script strings of a page – and nothing executable changes', () => {
    const page = `<!doctype html><html lang="de"><body><h1>Müller &amp; Co</h1><button>Termin buchen</button><input placeholder="Dein Name"><script>// it's a comment
const a = 'Lade freie Termine…'; const b = "x.y('z')"; d.toLocaleString('de-DE');</script><script type="application/json">{"a":"Termin buchen"}</script></body></html>`;
    const en = localizePage(page, 'en');
    expect(en).toContain('<html lang="en">');
    expect(en).toContain('<button>Book appointment</button>');
    expect(en).toContain('placeholder="Your name"');
    expect(en).toContain("const a = 'Loading available times…'");
    expect(en).toContain("toLocaleString('en-US')");
    expect(en).toContain('Müller &amp; Co');
    expect(en).toContain(`const b = "x.y('z')"`);
    expect(en).toContain('{"a":"Termin buchen"}');
    expect(localizePage(page, 'de')).toBe(page);
  });

  it('keeps a translated script string inside its quotes and values escaped', () => {
    expect(localizePage(`<script>x('Du stehst auf der Warteliste.')</script>`, 'en')).toBe(`<script>x('You’re on the waiting list.')</script>`);
    expect(localizePage('<p>Rechnung &lt;script&gt;</p>', 'en')).toBe('<p>Invoice &lt;script&gt;</p>');
  });

  it('public JSON: errors and sentences only', () => {
    expect(localizeAnswer({ error: 'Dieser Termin ist leider nicht mehr frei', name: 'Termin buchen', text: 'Danke!' }, 'en')).toMatchObject({ name: 'Termin buchen', text: 'Thank you!' });
    expect(localizeAnswer({ error: 'Dieser Termin ist leider nicht mehr frei' }, 'en').error).not.toMatch(/Termin/);
  });

  it('timeline entries read from the database (rows without a prototype) follow the reader', () => {
    const row = Object.assign(Object.create(null), { summary: 'Kontakt angelegt (manuell)', type: 'contact.created' });
    expect(localizeData([row], 'en', ACTIVITY_TEXTS, ['summary'])[0].summary).toBe('Contact created (manual)');
    expect(localizeData([row], null, ACTIVITY_TEXTS, ['summary'])[0].summary).toBe('Kontakt angelegt (manuell)');
  });

  it('the sub-account decides, templates included', () => {
    const es = { settings: { content_lang: 'es' } };
    expect(locationLang(es)).toBe('es');
    expect(contentLang()).toBe('de'); // vitest.config.ts
    withLocationLang(es, () => expect(contentLang()).toBe('es'));
    expect(render('Termin bestätigt: {{calendar.name}}', { calendar: { name: 'Demo' }, location: es })).toBe('Cita confirmada: Demo');
    expect(render('Termin bestätigt: {{calendar.name}}', { calendar: { name: 'Demo' }, location: { settings: {} } })).toBe('Termin bestätigt: Demo');
  });

  it('prints an invoice in the language of the sub-account', () => {
    const doc: any = {
      kind: 'invoice', inv_type: 'standard', number: 'INV-1', issued_ymd: '2026-12-23', supply_auto: true, due_ymd: '2027-01-15', currency: 'USD', tax_mode: 'standard', title: '', notes: '',
      seller: { name: 'Oak Street Dental', street: '12 Main St', postal_code: '10001', city: 'New York' }, buyer: { name: 'Riley Carter' }, bank: {}, deductions: [], deducted_cents: 0,
      items: [{ name: 'Design', qty: 2, price_cents: 125000, tax_rate: 8.5 }], totals: { subtotal_cents: 250000, tax_cents: 21250, total_cents: 271250, groups: [{ rate: 8.5, net_cents: 250000, tax_cents: 21250 }] },
    };
    const text = JSON.stringify(withLocationLang({ settings: { content_lang: 'en' } }, () => invoicePages(doc).pages));
    for (const s of ['Invoice INV-1', 'Dec 23, 2026', 'Jan 15, 2027', '$2,712.50', '8.5', 'Description', 'Page 1 of 1']) expect(text).toContain(s);
    expect(text).not.toMatch(/Rechnung|Datum|Menge|Gesamt|USt/);
  });
});

describe('regional defaults', () => {
  it('ten-digit US numbers get +1, others keep their country', () => {
    for (const n of ['(404) 555-0119', '404-555-0119', '1 404 555 0119', '+1 404 555 0119']) expect(normalizePhone(n, '+1')).toBe('+14045550119');
    expect(normalizePhone('+44 20 7946 0958', '+1')).toBe('+442079460958');
    expect(normalizePhone('030 1234567', '+49')).toBe('+49301234567');
  });

  it('a picked day stays that day west of Greenwich', () => {
    expect(pickedDay('2027-01-15', 'America/New_York')).toBe('2027-01-15T05:00:00.000Z');
    expect(pickedDay('2027-01-15', 'Europe/Berlin')).toBe('2027-01-15T00:00:00.000Z');
    expect(pickedDay('2027-01-15T14:30:00.000Z', 'America/New_York')).toBe('2027-01-15T14:30:00.000Z');
  });

  describe('of a fresh installation', () => {
    const KEYS = ['PGHL_DEFAULT_LANG', 'PGHL_DEFAULT_CURRENCY', 'PGHL_DEFAULT_COUNTRY_CODE', 'PGHL_DEFAULT_TAX_RATE', 'PGHL_TIMEZONE'];
    const before = Object.fromEntries(KEYS.map((k) => [k, process.env[k]]));
    let R: typeof import('../server/core/region.js');
    beforeAll(async () => {
      for (const k of KEYS) delete process.env[k];
      const { vi } = await import('vitest');
      vi.resetModules();
      R = await import('../server/core/region.js');
    });
    afterAll(() => {
      for (const k of KEYS) if (before[k] !== undefined) process.env[k] = before[k];
    });
    it('is English, in dollars, without VAT', () => {
      expect([R.defaultLang(), R.DEFAULT_CURRENCY, R.defaultTaxRate(), R.defaultCountryCode(), R.defaultTimezone()]).toEqual(['en', 'USD', 0, '+1', 'America/New_York']);
    });
  });
});
