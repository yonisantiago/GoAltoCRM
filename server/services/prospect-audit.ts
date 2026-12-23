import { safeFetch } from './net.js';

/**
 * Website check for the lead finder (docs/prospects.md): loads a business's home page once, like a visitor would, and looks for
 * the things that win or lose local customers. Only what the page itself shows is judged; a page that is built in the browser
 * gets "unknown" instead of a wrong "missing". No crawling: one page, plus the contact page when the home page has no email.
 */
export type CheckKey = 'online' | 'https' | 'mobile' | 'speed' | 'title' | 'description' | 'phone_link' | 'contact_form' | 'booking' | 'chat' | 'schema' | 'analytics' | 'social' | 'fresh';
export type CheckState = 'pass' | 'fail' | 'unknown';
export interface Audit {
  url: string;
  at: string;
  score: number;
  ms: number;
  checks: { key: CheckKey; state: CheckState }[];
  email: string;
  phone: string;
}

const WEIGHT: Record<CheckKey, number> = { online: 20, https: 12, mobile: 14, speed: 8, title: 6, description: 6, phone_link: 8, contact_form: 8, booking: 6, chat: 2, schema: 4, analytics: 3, social: 2, fresh: 1 };

export function siteUrl(raw: unknown): string {
  let s = String(raw ?? '').trim();
  if (!s) return '';
  if (!/^https?:\/\//i.test(s)) s = `https://${s}`;
  try {
    const u = new URL(s);
    return u.hostname.includes('.') ? u.toString().slice(0, 300) : '';
  } catch {
    return '';
  }
}

const has = (re: RegExp, s: string) => re.test(s);
const attr = (tag: string, name: string) => new RegExp(`${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i').exec(tag)?.slice(2).find((x) => x !== undefined) ?? '';
const metaOf = (html: string, name: string) => (html.match(/<meta\b[^>]*>/gi) ?? []).find((m) => attr(m, 'name').toLowerCase() === name) ?? '';

const BOOKING = /calendly\.com|acuityscheduling|squareup\.com\/appointments|square\.site\/book|booksy|vagaro|mindbody|setmore|opentable|resy\.com|toasttab|zocdoc|nexhealth|localmed|housecallpro|servicetitan|jobber|getjobber|leadconnector|cal\.com\/|book(?:ing)?[-_ ]?(?:now|online|an?[-_ ]appointment)|schedule[-_ ](?:online|now|an?[-_ ]|service)|reserv(?:e|ar|ation|acion)|agendar|agenda tu/i;
const CHAT = /intercom|drift\.com|tawk\.to|crisp\.chat|livechatinc|tidio|zendesk|podium|birdeye|leadconnectorhq\.com\/loader|widget\.js[^"]*chat|hs-scripts/i;
const ANALYTICS = /googletagmanager|google-analytics|gtag\(|plausible\.io|matomo|fbq\(|clarity\.ms|hotjar/i;
const SOCIAL = /(facebook|instagram|linkedin|tiktok|youtube|x|twitter|yelp)\.com\/[a-z0-9_.@-]{2,}/i;
const EMAIL = /[a-z0-9._%+-]{1,64}@[a-z0-9.-]+\.[a-z]{2,10}/gi;

/** An address the business shows on its own site: from a mailto link first, never a placeholder or an image name. */
export function emailIn(html: string, host: string): string {
  const own = host.replace(/^www\./, '');
  const ok = (e: string) => !/\.(png|jpe?g|gif|webp|svg|css|js)$/i.test(e) && !/example\.|sentry|wixpress|domain\.com|yourdomain|@2x|godaddy|schema\.org/i.test(e);
  const mailto = [...html.matchAll(/mailto:([^"'?>\s]+)/gi)].map((m) => decode(m[1]).toLowerCase()).filter((e) => /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(e) && ok(e));
  if (mailto.length) return mailto.find((e) => e.endsWith(own)) ?? mailto[0];
  const text = html.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ');
  return (text.match(EMAIL) ?? []).map((e) => e.toLowerCase()).filter(ok).find((e) => e.endsWith(own)) ?? '';
}
const decode = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

/** Judges a page that is already loaded (pure – the tests call it directly). */
export function judge(html: string, o: { url: string; ms: number; now?: Date }): Audit {
  const now = o.now ?? new Date();
  const body = html.replace(/<(script|style|noscript)\b[\s\S]*?<\/\1>/gi, ' ');
  const words = body.replace(/<[^>]+>/g, ' ').replace(/&\w+;/g, ' ').split(/\s+/).filter((w) => w.length > 1).length;
  // Built in the browser: hardly any text in the HTML but scripts – what is missing here may well be on the page.
  const scripted = words < 40 && /<script\b/i.test(html);
  const seen = (found: boolean): CheckState => (found ? 'pass' : scripted ? 'unknown' : 'fail');
  const title = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1].trim() ?? '';
  const years = [...body.matchAll(/(?:©|&copy;|copyright)[^<]{0,40}?(20\d\d)(?:\s*[-–]\s*(20\d\d))?/gi)].map((m) => Number(m[2] ?? m[1]));
  const state: Record<CheckKey, CheckState> = {
    online: 'pass',
    https: o.url.startsWith('https://') ? 'pass' : 'fail',
    mobile: /width\s*=\s*device-width/i.test(metaOf(html, 'viewport')) ? 'pass' : 'fail',
    speed: o.ms <= 2500 ? 'pass' : 'fail',
    title: title.length >= 10 && !/^(home|welcome|index|untitled)/i.test(title) ? 'pass' : 'fail',
    description: attr(metaOf(html, 'description'), 'content').trim().length >= 40 ? 'pass' : 'fail',
    phone_link: seen(has(/href\s*=\s*["']?tel:/i, html)),
    contact_form: seen(has(/<form\b(?![^>]*(?:search|role=.?search))[\s\S]*?(type\s*=\s*["']?(email|tel)|<textarea)/i, html) || has(/jotform|typeform|wufoo|gravityforms|wpforms|leadconnector|hsforms/i, html)),
    booking: seen(has(BOOKING, html)),
    chat: has(CHAT, html) ? 'pass' : 'unknown',
    schema: seen(has(/application\/ld\+json|itemtype\s*=\s*["']?https?:\/\/schema\.org/i, html)),
    analytics: has(ANALYTICS, html) ? 'pass' : 'unknown',
    social: seen(has(SOCIAL, html)),
    fresh: !years.length ? 'unknown' : Math.max(...years) >= now.getFullYear() - 1 ? 'pass' : 'fail',
  };
  const checks = (Object.keys(WEIGHT) as CheckKey[]).map((key) => ({ key, state: state[key] }));
  return { url: o.url, at: now.toISOString(), ms: o.ms, checks, score: scoreOf(checks), email: emailIn(html, new URL(o.url).hostname), phone: decode(/href\s*=\s*["']?tel:([^"'>\s]+)/i.exec(html)?.[1] ?? '').slice(0, 30) };
}

/** 0–100 over what could be judged; unknown checks do not count for or against. */
export function scoreOf(checks: Audit['checks']): number {
  const known = checks.filter((c) => c.state !== 'unknown');
  const max = known.reduce((n, c) => n + WEIGHT[c.key], 0);
  return max ? Math.round((known.filter((c) => c.state === 'pass').reduce((n, c) => n + WEIGHT[c.key], 0) / max) * 100) : 0;
}

/** The most important problems first – for the report and the email. */
export const problems = (a: Audit): CheckKey[] => a.checks.filter((c) => c.state === 'fail').sort((x, y) => WEIGHT[y.key] - WEIGHT[x.key]).map((c) => c.key);

const HEADERS = { accept: 'text/html', 'accept-language': 'en-US,en;q=0.8,es;q=0.6' };

export async function auditSite(website: string): Promise<Audit> {
  const url = siteUrl(website);
  if (!url) throw new Error('Ungültige URL');
  const offline = (u: string): Audit => {
    const checks: Audit['checks'] = [{ key: 'online', state: 'fail' }];
    return { url: u, at: new Date().toISOString(), ms: 0, checks, score: 0, email: '', phone: '' };
  };
  const load = async (u: string) => {
    const from = Date.now();
    const r = await safeFetch(u, { headers: HEADERS, timeoutMs: 12_000, maxBytes: 3 * 1024 * 1024 });
    return { r, html: await r.text(), ms: Date.now() - from };
  };
  let at = url;
  let got: Awaited<ReturnType<typeof load>> | undefined;
  for (const u of url.startsWith('https://') ? [url, url.replace('https://', 'http://')] : [url.replace('http://', 'https://'), url]) {
    try {
      got = await load(u);
      at = u;
      break;
    } catch (e) {
      if (/internen Netz|internal/i.test((e as Error).message)) throw e;
    }
  }
  if (!got) return offline(url);
  // Turned away as a robot or a login: that says nothing about the site.
  if ([401, 403, 429, 503].includes(got.r.status)) throw new Error('Die Website lässt keine automatische Prüfung zu – bitte selbst ansehen');
  if (!got.r.ok) return offline(at);
  const a = judge(got.html, { url: at, ms: got.ms });
  if (!a.email) {
    const link = [...got.html.matchAll(/<a\b[^>]*href\s*=\s*["']([^"'#]+)["'][^>]*>/gi)].map((m) => m[1]).find((h) => /contact|contacto|kontakt/i.test(h) && !/^(mailto|tel):/i.test(h));
    if (link) {
      try {
        const u = new URL(link, at);
        if (u.hostname.replace(/^www\./, '') === new URL(at).hostname.replace(/^www\./, '')) a.email = emailIn((await load(u.toString())).html, u.hostname);
      } catch {
        /* no contact page: fine */
      }
    }
  }
  return a;
}
