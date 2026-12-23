import { describe, expect, it } from 'vitest';
import '../server/core/region-scope.js';
import { withLocationLang } from '../server/core/region.js';
import { STARTER } from '../server/i18n/starter-dict.js';
import { STARTER_WEB } from '../server/i18n/starter-dict-web.js';
import { starter, starterSite } from '../server/i18n/starter.js';
import { STARTERS as BOARDS } from '../server/services/boards-templates.js';
import { TEMPLATES as CANVAS, buildTemplate } from '../server/services/canvas-templates.js';
import { STARTERS as EMAILS } from '../server/services/email-starters.js';
import { TEMPLATES as FORMS } from '../server/services/form-templates.js';
import { TEMPLATES as GALLERY } from '../server/services/mk-gallery.js';
import { BUILTIN_TEMPLATES as PROJECTS } from '../server/services/pm-templates.js';
import { TEMPLATES as AGENTS } from '../server/services/agent-templates.js';
import { TEMPLATES as SITES, settingsOf } from '../server/services/site-templates.js';
import { TEMPLATES as REPORTS } from '../server/services/report-templates.js';
import { WIKI_TEMPLATES } from '../server/services/wiki-templates.js';
import { EMPTY_FACTS, SERVICES, cleanProfile, docToText, splitAddress } from '../server/services/legal-texts.js';
import { accessibilityUs, businessInfoUs, dpaUs, inventoryUs, privacyUs, refundsUs, termsUs } from '../server/services/legal-us.js';

const LANGS = ['en', 'es'] as const;
const fields = (s: string) => [...s.matchAll(/\{\{\s*([\w.]+)/g)].map((m) => m[1]).sort().join();
/** Words that only occur in German. */
const GERMAN = /[äöüß]|\b(und|oder|nicht|deine?r?|Ihre?r?|wir|für|ist|eine?n?|das|der|dem|mit|auf|dich|dir|Angebot|Termin|Rechnung|Kunden?|kostenlos|jetzt)\b/;
const texts = (v: unknown, skip: string[], out: string[] = [], key = ''): string[] => {
  if (typeof v === 'string') {
    if (!skip.includes(key) && !v.startsWith('http')) out.push(v.replace(/<[^>]*>/g, ' ').replace(/\{\{[^}|]*/g, ' '));
  } else if (Array.isArray(v)) v.forEach((x) => texts(x, skip, out, key));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) texts(x, skip, out, k);
  return out;
};

describe('starter content', () => {
  it('has every text once, in both languages, with its merge fields', () => {
    const seen = new Set<string>();
    for (const [de, en, es] of [...STARTER, ...STARTER_WEB]) {
      expect(seen.has(de), de).toBe(false);
      seen.add(de);
      expect(en && es, de).toBeTruthy();
      if (!de.startsWith('Was {{contact.first_name|andere}}')) for (const to of [en, es]) expect(fields(to), de).toBe(fields(de));
      expect(`${en} ${es}`, de).not.toContain('€');
    }
  });

  it('leaves no German in anything a gallery creates', () => {
    let n = 0;
    const all: [string, unknown, string[]][] = [
      ['forms', FORMS, ['id', 'key', 'name', 'category', 'description', 'var', 'tag', 'tags', 'formula']],
      ['sites', SITES.map((t) => ({ pages: t.pages, settings: settingsOf(t, { firma: 'X', pages: new Map() }) })), ['id', 'type', 'preset', 'collection_id']],
      ['emails', EMAILS.map((s) => [s.subject, s.build()]), ['id', 'type']],
      ['gallery', GALLERY.map((t) => [t.subject, t.preheader, t.build()]), ['id', 'type', 'fontFamily']],
      ['agents', AGENTS, ['key', 'icon', 'knowledge', 'tools', 'color']],
      ['boards', BOARDS.map((b) => b.widgets), ['type', 'id', 'key']],
      ['canvas', CANVAS.map((t) => buildTemplate(t.key, () => `e${n++}`)), ['id', 'type']],
      ['projects', PROJECTS, ['key', 'id', 'description']],
      ['reports', REPORTS, ['key', 'source', 'metric', 'group']],
      ['wiki', WIKI_TEMPLATES, ['key', 'icon']],
    ];
    for (const lang of LANGS) {
      for (const [name, value, skip] of all) {
        const left = texts(starter(value, lang), skip).filter((s) => (lang === 'en' ? GERMAN : /[äöß]|\b(und|oder|nicht|deine?r?|Ihre?r?|wir|für|ist|mit|dich|dir|kostenlos|jetzt)\b/).test(s));
        expect(left, `${name} ${lang}`).toEqual([]);
      }
    }
  });

  it('gives website templates English addresses and keeps their links', () => {
    for (const t of SITES) {
      const en = starterSite(t, 'en');
      const slugs = en.pages.map((p) => p.slug);
      expect(new Set(slugs).size, t.id).toBe(slugs.length);
      const from = [...JSON.stringify(t).matchAll(/"page:([a-z0-9-]+)"/g)].map((m) => t.pages.findIndex((p) => p.slug === m[1]));
      const to = [...JSON.stringify(en).matchAll(/"page:([a-z0-9-]+)"/g)].map((m) => slugs.indexOf(m[1]));
      expect(to, t.id).toEqual(from);
      expect(en.legal).toEqual(t.legal);
      expect(slugs.join()).not.toMatch(/kontakt|leistungen|datenschutz|impressum|ueber/);
    }
    expect(starterSite(SITES[0], 'de')).toBe(SITES[0]);
  });
});

describe('US legal drafts', () => {
  const p = cleanProfile({ form: 'llc', company: 'Alto Agency LLC', street: '100 Main St', city: 'Miami', state: 'FL', zip: '33101', email: 'hi@example.com', phone: '+1 305 555 0100', hosting: 'Hostinger' });
  const on = SERVICES.map((s) => s.id);
  const facts = { ...EMPTY_FACTS, sms_provider: 'twilio', email_provider: 'postmark', ai_provider: 'claude' };
  const all = () => [businessInfoUs(p), privacyUs(p, facts, on), termsUs(p, facts, on), refundsUs(p, 'digital'), refundsUs(p, 'service'), refundsUs(p, 'physical'), dpaUs(p, {}, facts, on), inventoryUs(p, on), accessibilityUs({ company: p.company, email: p.email, phone: '', website: '', address: '', date: 'x', findings: [] })];

  it('are written for the US in English and Spanish, with a notice and marked gaps', () => {
    for (const lang of LANGS)
      withLocationLang({ settings: { content_lang: lang } }, () => {
        for (const d of all()) {
          const text = docToText(d, { notice: true });
          expect(text, d.kind).not.toMatch(/DSGVO|GDPR|BGB|DDG|TDDDG|undefined|\[object/);
          expect(text, d.kind).not.toMatch(/[äöß]/);
          expect(text).toContain(lang === 'en' ? 'not legal advice' : 'no es asesoría legal');
          expect(d.sections.length).toBeGreaterThan(1);
        }
      });
  });

  it('carry the wording carriers require for text messages, without a loophole', () => {
    withLocationLang({ settings: { content_lang: 'en' } }, () => {
      const privacy = docToText(privacyUs(p, facts, on));
      expect(privacy).toContain('No mobile information will be shared with third parties or affiliates for marketing or promotional purposes.');
      const terms = docToText(termsUs(p, facts, on));
      for (const s of ['Message and data rates may apply', 'STOP', 'HELP', 'Message frequency varies', 'Carriers'.toLowerCase()]) expect(terms).toContain(s);
      // a business that sends no texts promises nothing about them
      expect(docToText(privacyUs(p, EMPTY_FACTS, ['forms']))).not.toContain('SMS');
      expect(docToText(privacyUs(p, EMPTY_FACTS, ['forms']))).toContain('We do not sell personal information');
    });
  });

  it('reads US addresses', () => {
    expect(splitAddress('100 Main St, Miami, FL 33101')).toEqual({ street: '100 Main St', city: 'Miami', state: 'FL', zip: '33101' });
    expect(splitAddress('100 Main St\nSuite 4\nMiami, FL 33101-1234')).toMatchObject({ street: '100 Main St, Suite 4', city: 'Miami', state: 'FL' });
    expect(splitAddress('Musterweg 1\n10115 Berlin')).toEqual({ street: 'Musterweg 1', zip: '10115', city: 'Berlin' });
  });
});
