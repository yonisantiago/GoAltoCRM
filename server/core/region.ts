/**
 * Where this installation is at home, and the language each sub-account speaks to its customers.
 *
 *   PGHL_DEFAULT_LANG           en (default) | es | de   language of customer-facing texts when a sub-account chose none, and of
 *                                                        the app for people whose browser asks for no supported language
 *   PGHL_TIMEZONE               America/New_York         time zone of new sub-accounts
 *   PGHL_DEFAULT_CURRENCY       USD                      currency of new prices, invoices and deals
 *   PGHL_DEFAULT_TAX_RATE       0 (19 with EUR)          sales tax of new prices and invoice lines, in percent
 *   PGHL_DEFAULT_COUNTRY_CODE   +1                       country code of phone numbers typed without one
 *
 * A sub-account's own choice is `settings.content_lang` (Settings → Sub-account). While a request runs, the first sub-account
 * it reads decides the language (core/app.ts → noteLocation); background jobs name theirs with withLocationLang.
 *
 * No Node imports here: a few modules the browser shares (core/time.ts, core/template.ts) read the defaults. The server hands
 * in the storage that follows a request through its awaits (core/region-scope.ts).
 */
const env = ((globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {}) as Record<string, string | undefined>;

export const CONTENT_LANGS = ['en', 'es', 'de'] as const;
export type ContentLang = (typeof CONTENT_LANGS)[number];
export const isContentLang = (v: unknown): v is ContentLang => typeof v === 'string' && (CONTENT_LANGS as readonly string[]).includes(v);

const LOCALE: Record<ContentLang, string> = { en: 'en-US', es: 'es-US', de: 'de-DE' };

export const defaultLang = (): ContentLang => (isContentLang(env.PGHL_DEFAULT_LANG) ? env.PGHL_DEFAULT_LANG : 'en');
export const defaultTimezone = (): string => env.PGHL_TIMEZONE || 'America/New_York';
export const DEFAULT_CURRENCY: string = /^[A-Z]{3}$/.test(env.PGHL_DEFAULT_CURRENCY ?? '') ? env.PGHL_DEFAULT_CURRENCY! : 'USD';
/** Sales tax of new lines in percent: none, unless the installation bills in euros (Germany: 19). */
export const defaultTaxRate = (): number => {
  const v = env.PGHL_DEFAULT_TAX_RATE;
  return v && Number(v) >= 0 && Number(v) <= 100 ? Number(v) : DEFAULT_CURRENCY === 'EUR' ? 19 : 0;
};
export const defaultCountryCode = (): string => (/^\+\d{1,3}$/.test(env.PGHL_DEFAULT_COUNTRY_CODE ?? '') ? env.PGHL_DEFAULT_COUNTRY_CODE! : '+1');

export interface Scope {
  lang?: ContentLang;
}
interface ScopeStorage {
  getStore(): Scope | undefined;
  run<T>(store: Scope, fn: () => T): T;
}
let scope: ScopeStorage = { getStore: () => undefined, run: (_store, fn) => fn() };
export const useScopeStorage = (s: ScopeStorage): void => void (scope = s);

/** The language a sub-account uses towards its customers. */
export const locationLang = (loc: { settings?: Record<string, any> | string | null } | null | undefined): ContentLang => {
  const s = loc?.settings;
  const v = s && typeof s === 'object' ? s.content_lang : undefined;
  return isContentLang(v) ? v : defaultLang();
};

/** The customer language of what runs right now, and its locale for dates and money. */
export const contentLang = (): ContentLang => scope.getStore()?.lang ?? defaultLang();
export const contentLocale = (): string => LOCALE[contentLang()];

/** The decimal separator of the customer language. */
export const decimalSign = (): ',' | '.' => (contentLang() === 'de' ? ',' : '.');

/** Runs a request with a language that its first sub-account decides. */
export const runWithScope = <T>(fn: () => T): T => scope.run({}, fn);

/** A request whose language is not decided yet. */
export const languageOpen = (): boolean => {
  const s = scope.getStore();
  return !!s && !s.lang;
};

/** The first sub-account a request reads sets its language. */
export function noteLocation(loc: { settings?: Record<string, any> } | undefined): void {
  const s = scope.getStore();
  if (s && !s.lang && loc) s.lang = locationLang(loc);
}

/** Runs `fn` in the customer language of this sub-account (messages, background jobs). */
export const withLocationLang = <T>(loc: { settings?: Record<string, any> } | null | undefined, fn: () => T): T => scope.run({ lang: locationLang(loc) }, fn);

// --- amounts people type and read ------------------------------------------------------------------------------------------

/** The browser learns the installation's currency with GET /api/me (web/src/region.ts); on the server it is the environment's. */
let home = DEFAULT_CURRENCY;
export const setHomeCurrency = (c: string): void => void (home = c);
export const homeCurrency = (): string => home;
export const euroHome = (): boolean => home === 'EUR';
const SIGN: Record<string, string> = { USD: '$', EUR: '€', GBP: '£', CAD: '$', AUD: '$', MXN: '$' };
export const currencySign = (): string => SIGN[home] ?? home;
/** "1,234.50" → "$1,234.50" (euro: "1.234,50 €"). */
export const withSign = (amount: string): string => (euroHome() ? `${amount} €` : `${amount.startsWith('-') ? '-' : ''}${currencySign()}${amount.replace(/^-/, '')}`);

/** Decimal sign of numbers in fields, texts and exports: a comma at home in the euro area, a point everywhere else. */
export const decimalPoint = (): string => (euroHome() ? ',' : '.');

/** "1,500" → 1500, "1,500.50" → 1500.50, "99,50" → 99.50, "$2,000" → 2000 */
const pointAmount = (raw: string): string => {
  const s = raw.replace(/[\s$€£]/g, '');
  const comma = s.lastIndexOf(',');
  if (comma < 0) return s;
  if (s.lastIndexOf('.') > comma || /^-?\d{1,3}(,\d{3})+$/.test(s)) return s.replace(/,/g, '');
  return s.replace(/\./g, '').replace(/,(?=.*,)/g, '').replace(',', '.');
};
/** For `text.replace(ALL, toDot)`: what somebody typed as a number → a text Number() understands. */
export const ALL = /^[\s\S]*$/;
export const toDot = (s: string): string => (euroHome() ? s.replace(',', '.') : pointAmount(s));
/** The same for fields where a point groups thousands in German ("1.500,50"). */
export const toDotGrouped = (s: string): string => (euroHome() ? s.replace(/\./g, '').replace(',', '.') : pointAmount(s));

/** A translated text that names euros as an example or unit ("Price (€)", "€5,000", "5000 €") in the installation's currency. */
export const homeMoney = (s: string): string => homeTerms(dollarSigns(s));
const dollarSigns = (s: string): string =>
  euroHome() || !s.includes('€') ? s : s.replace(/(\{\w+\}|\d[\d.,]*(?:[–-]\d[\d.,]*)?)[ \u00a0]?€/g, (_, n: string) => `${currencySign()}${n}`).replace(/€/g, () => currencySign());

/** Bank payments run over ACH (United States) instead of SEPA. */
export const achHome = (): boolean => homeCurrency() === 'USD';

/** Swaps SEPA words for ACH words in translated texts; server/core/ach-terms.ts registers it (the web app loads it with the catalogs). */
let homeTerms = (t: string): string => t;
export const setHomeTerms = (fn: (t: string) => string): void => void (homeTerms = fn);

// --- addresses and bank accounts -------------------------------------------------------------------------------------------

/** "10115 Berlin" or "Miami, FL 33101". */
export const placeLine = (postal: unknown, city: unknown): string => (euroHome() ? [postal, city] : [city, postal]).map((x) => String(x ?? '').trim()).filter(Boolean).join(' ');
export const homeCountry = (): string => (euroHome() ? 'DE' : 'US');

/** ABA routing number: nine digits with a check digit (3-7-1 weights). */
export const routingOk = (raw: unknown): boolean => {
  const d = String(raw ?? '').replace(/\D/g, '');
  return d.length === 9 && d !== '000000000' && [...d].reduce((n, c, i) => n + Number(c) * [3, 7, 1][i % 3], 0) % 10 === 0;
};

/** Texts the server stores or mails about bank payments: German at the euro home market, else English or Spanish. */
export const bankSay = (de: string, en: string, es: string): string => (!achHome() ? de : contentLang() === 'es' ? es : en);

/** "2026-12-23" the way people write it here: 23.12.2026, or 12/23/2026 in the United States. */
export const ymdText = (ymd: string): string => {
  const [y, m, d] = ymd.slice(0, 10).split('-');
  return achHome() ? `${m}/${d}/${y}` : `${d}.${m}.${y}`;
};

/** One of three texts by the account's language (without an account: the installation's). For short texts next to their code. */
export const say = (de: string, en: string, es: string): string => (contentLang() === 'es' ? es : contentLang() === 'en' ? en : de);
