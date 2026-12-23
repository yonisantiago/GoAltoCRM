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
