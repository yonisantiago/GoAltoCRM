/** Pure logic without React Native, so `npm test` runs it in plain Node. */

export interface ServerInfo {
  /** https origin the app talks to. */
  base: string;
  name: string;
  logo: string | null;
  logoDark: string | null;
  primary: string;
  onPrimary: string;
  /** Push works only when the server sends it itself with this app's Apple key. */
  push: boolean;
}

const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\]|[\w-]+\.local)(:\d+)?$/;

/** What a person typed (address or email) → the server addresses to try, in order. */
export function candidates(input: string): string[] {
  const raw = input.trim().toLowerCase();
  if (!raw || /\s/.test(raw)) return [];
  if (/^[\w.+-]+@[^@/]+$/.test(raw)) {
    const domain = raw.split('@')[1];
    if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(domain) || PUBLIC_MAIL.has(domain)) return [];
    return [`https://${domain}`, `https://app.${domain}`, `https://crm.${domain}`];
  }
  const m = /^(https?):\/\/(.+)$/.exec(raw);
  const host = (m ? m[2] : raw).split(/[/?#]/)[0];
  if (/^[^\s@/]+$/.test(host) && LOCAL.test(host)) return [`${m?.[1] ?? 'http'}://${host}`];
  // Never over an unprotected connection: sign-in and customer data travel here.
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?$/.test(host) ? [`https://${host}`] : [];
}
/** Nobody's server lives at gmail.com: ask for the address instead of trying. */
const PUBLIC_MAIL = new Set(['gmail.com', 'googlemail.com', 'outlook.com', 'hotmail.com', 'live.com', 'yahoo.com', 'icloud.com', 'me.com', 'aol.com', 'proton.me', 'protonmail.com', 'gmx.com', 'msn.com']);

const hex = (v: unknown, fallback: string) => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : fallback);
const url = (v: unknown) => (typeof v === 'string' && /^https?:\/\//.test(v) ? v : null);

/** The answer of /.well-known/gohyperlevel-app.json; null when it is some other website. */
export function readServerInfo(json: any, asked: string): ServerInfo | null {
  if (!json || json.schema !== 1 || typeof json.name !== 'string') return null;
  // The server may name its real address, but it cannot take the app from https to http.
  let base = asked;
  try {
    const u = new URL(String(json.api_base));
    if (u.protocol === 'https:' || new URL(asked).protocol === 'http:') base = u.origin;
  } catch {
    /* keep the address that answered */
  }
  return {
    base,
    name: json.name.slice(0, 60) || 'CRM',
    logo: url(json.logo),
    logoDark: url(json.logo_dark),
    primary: hex(json.colors?.primary, '#2563eb'),
    onPrimary: hex(json.colors?.on_primary, '#ffffff'),
    push: json.push?.mode === 'own' && Array.isArray(json.push?.providers) && json.push.providers.includes('apns'),
  };
}

/** Is this page part of the server's app (stays inside) or somewhere else (opens in the browser)? */
export function isInternal(base: string, link: string): boolean {
  if (/^(about|blob|data):/.test(link)) return true;
  try {
    return new URL(link).origin === new URL(base).origin;
  } catch {
    return false;
  }
}

export type Target = { screen: 'inbox' | 'tasks' | 'calendar' | 'home' } | { screen: 'conversation'; id: string } | { screen: 'web'; path: string };
/** Where a notification leads. Only paths of the server's own app are opened, never a foreign address. */
export function targetOf(link: unknown): Target {
  const s = typeof link === 'string' ? link : '';
  if (!s.startsWith('/app') || s.startsWith('//')) return { screen: 'home' };
  const [path, query = ''] = s.split('?');
  const [, , page = '', id = ''] = path.split('/');
  const conv = page === 'conversations' ? id || new URLSearchParams(query).get('c') || '' : '';
  if (conv && /^[\w-]{4,64}$/.test(conv)) return { screen: 'conversation', id: conv };
  if (page === 'conversations') return { screen: 'inbox' };
  if (page === 'tasks') return { screen: 'tasks' };
  if (page === 'calendars') return { screen: 'calendar' };
  return page ? { screen: 'web', path: s } : { screen: 'home' };
}

/** Date-only due dates are stored as midnight UTC and mean that calendar day everywhere. */
export const dateOnly = (iso: string) => /T00:00:00(\.000)?Z$/.test(iso);
export function dueState(iso: string | null, now = new Date()): 'none' | 'overdue' | 'today' | 'later' {
  if (!iso) return 'none';
  const local = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  if (dateOnly(iso)) return iso.slice(0, 10) < local ? 'overdue' : iso.slice(0, 10) === local ? 'today' : 'later';
  const d = new Date(iso);
  return d < now ? 'overdue' : d.toDateString() === now.toDateString() ? 'today' : 'later';
}
/** A chosen day as the server stores date-only due dates. */
export const dueDay = (daysFromToday: number, now = new Date()): string => {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysFromToday);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T00:00:00.000Z`;
};

export const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?';
/** +13055550142 → (305) 555-0142 */
export const phoneText = (p: string) => p.replace(/^\+1(\d{3})(\d{3})(\d{4})$/, '($1) $2-$3');
export const digits = (phone: string) => phone.replace(/[^\d+]/g, '');

/** Black or white text on a colour, whichever is easier to read (WCAG contrast). */
export function textOn(color: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return 1.05 / (l + 0.05) >= (l + 0.05) / 0.05 ? '#ffffff' : '#000000';
}
/** The brand colour for text and icons on the page: mixed towards black or white until it can be read (4.5:1). */
export function readable(color: string, dark: boolean): string {
  const lum = (c: number[]) => {
    const [r, g, b] = c.map((x) => x / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  let c = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
  const page = lum(dark ? [28, 28, 30] : [255, 255, 255]);
  for (let i = 0; i < 20; i++) {
    const l = lum(c);
    if ((Math.max(l, page) + 0.05) / (Math.min(l, page) + 0.05) >= 4.5) break;
    c = c.map((x) => Math.round(x + ((dark ? 255 : 0) - x) * 0.12));
  }
  return `#${c.map((x) => x.toString(16).padStart(2, '0')).join('')}`;
}
