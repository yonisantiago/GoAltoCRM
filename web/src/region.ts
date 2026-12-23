import { setHomeCurrency } from '../../server/core/region';

/**
 * The installation's own currency, sales tax and time zone for new prices, deals and sub-accounts (server/core/region.ts sends
 * them with GET /api/me). Until then – and in tests – the same defaults as the server.
 */
const env = ((globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {}) as Record<string, string | undefined>;
let currency = env.PGHL_DEFAULT_CURRENCY || 'USD';
let tax = env.PGHL_DEFAULT_TAX_RATE ? Number(env.PGHL_DEFAULT_TAX_RATE) : currency === 'EUR' ? 19 : 0;
let timezone = env.PGHL_TIMEZONE || 'America/New_York';

setHomeCurrency(currency);

export const defaultCurrency = (): string => currency;
export const defaultTax = (): number => tax;
export const defaultTimezone = (): string => timezone;

export function setRegion(r: unknown): void {
  const x = (r ?? {}) as { currency?: unknown; tax_rate?: unknown; timezone?: unknown };
  if (typeof x.currency === 'string' && /^[A-Z]{3}$/.test(x.currency)) setHomeCurrency((currency = x.currency));
  if (typeof x.tax_rate === 'number' && x.tax_rate >= 0) tax = x.tax_rate;
  if (typeof x.timezone === 'string' && x.timezone) timezone = x.timezone;
}

/** Where people who use this version get its source (AGPL-3.0, section 13). */
export const SOURCE_URL = 'https://github.com/yonisantiago/GoAltoCRM';
