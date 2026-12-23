import type { ContentLang } from '../core/region.js';
import { knownText } from './content.js';
import { textsOf, type DataLang } from './data.js';
import { DEFAULT_TEXTS } from './data/defaults.js';

/**
 * Texts we ship ourselves inside the answers of settings and template routes (core/app.ts → send): defaults nobody has changed
 * yet, labels, hints, examples. Labels appear in the language of the web app; texts for customers (greetings, subjects,
 * e-mail bodies) in the customer language of the sub-account. Only whole texts we know are replaced – so what a business wrote
 * itself stays – and only on these routes, never in lists of contacts, messages or documents.
 */
const ROUTES =
  /^\/api\/(?:[\w/-]*\/)?(?:[\w-]*settings|accounting|focus|quotes|conversions|hr|defaults|import|books-sync|sandbox|dunning|review-sources|genmedia|umzug|templates|system-mails|checklist-templates|role-templates|meta|presets|mcp-presets|status|policy|kinds|catalog|workflow-catalog|actions|triggers|sources|access|issues|warmup|registry|referrals|flags|push|reply-settings|channels|chat|livechat|cmp|consent|dunning|helpdesk|pipelines|contact-duplicates|mailbox-push|companion|views|video-testimonials|bootstrap)(?:\/|$)/;
/** The form templates arrive translated already; their fields are the new form's content. */
export const hasReadyTexts = (path: string): boolean => ROUTES.test(path) && !path.startsWith('/api/forms/');

/** Fields that hold ids, code, or what people typed. */
const SKIP = /(?:^|_)(?:id|ids|key|slug|url|html|css|js|token|email|phone|created_by_name|contact|contacts|messages|sample|samples|body_html)$/;

export function readyTexts<T>(value: T, ui: DataLang, content: ContentLang): T {
  const labels = textsOf(DEFAULT_TEXTS, ui);
  const one = (s: string): string => {
    if (s.length < 3 || s.length > 4000) return s;
    if (Object.hasOwn(labels, s)) return labels[s] as string;
    return knownText(s, content) ?? s;
  };
  const walk = (v: unknown, key: string, depth: number): unknown => {
    if (typeof v === 'string') return SKIP.test(key) ? v : one(v);
    if (!v || typeof v !== 'object' || depth > 10 || key === 'sample' || key === 'samples') return v;
    if (Array.isArray(v)) return v.map((x) => walk(x, key, depth + 1));
    if ((Object.getPrototypeOf(v) ?? Object.prototype) !== Object.prototype) return v;
    // { Deals: 2, Aktivitäten: 5 } – what hangs on a contact, counted by its label
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [key === 'counts' ? one(k) : k, walk(x, k, depth + 1)]));
  };
  return walk(value, '', 0) as T;
}
