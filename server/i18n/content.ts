import '../core/ach-terms.js';
import { contentLang, contentLocale, homeMoney, type ContentLang } from '../core/region.js';
import { CONTENT } from './content-dict.js';
import { SPOKEN } from './content-dict-spoken.js';
import { ERRORS_EN } from './errors-en.js';
import { ERRORS_ES } from './errors-es.js';
import { makeTranslator, type Translator } from './translate.js';

/**
 * Customer-facing texts in the language of the sub-account (core/region.ts). The code builds them in German; on their way
 * out they are looked up in ./content-dict.ts:
 *
 *   ct('Termin buchen')          one text (a label, a subject, a message, a template with {{merge.fields}})
 *   localizePage(html)           a server-rendered page or e-mail: its text nodes, attributes and the strings in its scripts
 *   localizeError(message)       what the server says when it refuses something
 *   localizeAnswer(json)         the texts in the JSON of a public endpoint
 *
 * Only texts the dictionary knows are replaced, as a whole – what a business writes itself stays as it is.
 */
type Other = Exclude<ContentLang, 'de'>;

interface Pattern {
  re: RegExp;
  /** The longest fixed part: a cheap test before the expression runs. */
  probe: string;
  /** Hardly any fixed text ("ab {v0}"): only with a number behind it. */
  short: boolean;
  to: Record<Other, string>;
  weight: number;
}

const squash = (s: string) => s.replace(/\s+/g, ' ').trim();
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const HOLE = /\{v(\d)\}/g;
const MAX = 4000;

const exact = new Map<string, Record<Other, string>>();
const patterns: Pattern[] = [];
for (const [de, en, es] of [...CONTENT, ...SPOKEN]) {
  const to = { en, es };
  if (!/\{v\d\}/.test(de)) {
    exact.set(de, to);
    continue;
  }
  const parts = de.split(/\{v\d\}/);
  const order = [...de.matchAll(HOLE)].map((m) => Number(m[1]));
  const fixed = parts.join('');
  patterns.push({
    re: new RegExp(`^${parts.map((p) => esc(p).replace(/ +/g, '\\s+')).join('([\\s\\S]*?)')}$`),
    probe: parts.flatMap((p) => p.split(' ')).sort((a, b) => b.length - a.length)[0],
    short: fixed.replace(/[^\p{L}]/gu, '').length < 5,
    // renumbered to the order of the gaps, so the match groups fit
    to: { en: en.replace(HOLE, (_, i) => `{v${order.indexOf(Number(i))}}`), es: es.replace(HOLE, (_, i) => `{v${order.indexOf(Number(i))}}`) },
    weight: fixed.length,
  });
}
patterns.sort((a, b) => b.weight - a.weight);

/** Undefined when the dictionary does not know the text. */
function find(text: string, lang: Other, depth = 0): string | undefined {
  if (!text || text.length > MAX || !/\p{L}/u.test(text)) return undefined;
  const lead = /^\s*/.exec(text)![0];
  const core = text.slice(lead.length).trimEnd();
  const tail = text.slice(lead.length + core.length);
  const hit = exact.get(squash(core));
  // A translation that brings its own line breaks (the closing of a letter) replaces those around the German text.
  if (hit) return hit[lang] === '' ? '' : (hit[lang].startsWith('\n') ? '' : lead) + homeMoney(hit[lang]) + tail;
  if (depth > 2) return undefined;
  for (const p of patterns) {
    if (!core.includes(p.probe)) continue;
    const m = p.re.exec(core);
    if (!m) continue;
    const vals = m.slice(1);
    if (p.short && !vals.every((v) => /^[^\p{L}]*\d/u.test(v))) continue;
    return lead + homeMoney(p.to[lang]).replace(HOLE, (_, i: string) => find(vals[Number(i)], lang, depth + 1) ?? vals[Number(i)]) + tail;
  }
  return undefined;
}

/** A whole text of ours without gaps ("Fragen? Schreib uns!") in the customer language; undefined for everything else. */
export const knownText = (text: string, lang: ContentLang = contentLang()): string | undefined => {
  if (lang === 'de') return undefined;
  const hit = exact.get(squash(text));
  return hit ? homeMoney(hit[lang]) : /\{\{/.test(text) ? find(text, lang) : undefined;
};

/** One text in the customer language. */
export function ct(text: string, lang: ContentLang = contentLang()): string {
  if (lang === 'de' || !text) return text;
  return find(text, lang) ?? text;
}

const errors: Partial<Record<Other, Translator>> = {};
/** An error message in the given language. */
export function localizeError(text: string, lang: ContentLang = contentLang()): string {
  if (lang === 'de' || !text) return text;
  return find(text, lang) ?? (errors[lang] ??= makeTranslator(lang === 'en' ? ERRORS_EN : ERRORS_ES))(text);
}

/** Whole German sentences the error dictionary knows (single words there are field names – "Art" – and could be anybody's text). */
function sentence(text: string, lang: Other): string | undefined {
  const s = squash(text);
  if (s.split(' ').length < 4) return undefined;
  const hit = (lang === 'en' ? ERRORS_EN : ERRORS_ES)[s];
  return hit === undefined ? undefined : text.replace(text.trim(), () => hit);
}

const TOKENS = /<!--[\s\S]*?-->|<(script|style|pre|code|textarea)\b[^>]*>[\s\S]*?<\/\1\s*>|<[^>]*>|[^<]+/gi;
const ATTR = /(\s(?:placeholder|title|aria-label|alt|label|value|content|data-[\w-]+)=)"([^"]{2,1000})"/gi;

/** A string literal in a page's script: translated, and safe inside its own quotes. */
function literal(q: string, raw: string, lang: Other): string | undefined {
  const plain = raw.replace(/\\n/g, '\n').replace(/\\(['"`])/g, '$1');
  if (plain.includes('\\')) return undefined;
  const out = plain.includes('<') ? markup(plain, lang) : (find(plain, lang) ?? sentence(plain, lang));
  if (out === undefined || out === plain) return undefined;
  return out.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').split(q).join(`\\${q}`);
}

function script(js: string, lang: Other): string {
  return js
    // a quote opens a literal only after punctuation: an apostrophe in a comment must not shift every literal behind it
    .replace(/(?<=[([{,=:?+|&;!<>\s])(?:'((?:[^'\\\n]|\\.){2,1200})'|"((?:[^"\\\n]|\\.){2,1200})")/g, (all, a?: string, b?: string) => {
      const q = a !== undefined ? "'" : '"';
      const raw = a ?? b!;
      if (raw === 'de-DE' || raw === 'de') return raw === 'de' ? all : `${q}${contentLocaleOf(lang)}${q}`;
      const out = literal(q, raw, lang);
      return out === undefined ? all : `${q}${out}${q}`;
    })
    // text between tags inside template literals
    .replace(/>([^<>{}'"`$]{2,300})</g, (all, t: string) => {
      const out = find(t, lang);
      return out === undefined || /['"`\\\n]/.test(out) ? all : `>${out}<`;
    });
}
const contentLocaleOf = (lang: ContentLang) => (lang === contentLang() ? contentLocale() : lang === 'es' ? 'es-US' : lang === 'en' ? 'en-US' : 'de-DE');

const attr = (all: string, name: string, v: string, lang: Other): string => {
  const out = find(v, lang) ?? sentence(v, lang);
  return out === undefined ? all : `${name}"${out.replace(/"/g, '&quot;')}"`;
};

/** Translations are plain text; dictionary entries that hold markup themselves (fragments of scripts) never reach a text node. */
function markup(html: string, lang: Other): string {
  return html.replace(TOKENS, (tok, raw?: string) => {
    if (raw) {
      // the text of these belongs to the visitor or is code – a text field's placeholder is ours
      if (raw.toLowerCase() === 'textarea') return tok.slice(0, tok.indexOf('>') + 1).replace(ATTR, (all, name: string, v: string) => attr(all, name, v, lang)) + tok.slice(tok.indexOf('>') + 1);
      if (raw.toLowerCase() !== 'script' || /^<script[^>]*(?:type="[^"]*json|\bsrc=)/i.test(tok)) return tok;
      const open = tok.indexOf('>') + 1;
      const close = tok.lastIndexOf('</');
      return tok.slice(0, open) + script(tok.slice(open, close), lang) + tok.slice(close);
    }
    if (tok[0] === '<') return tok[1] === '/' || tok[1] === '!' ? tok : tok.replace(ATTR, (all, name: string, v: string) => attr(all, name, v, lang));
    return find(tok, lang) ?? sentence(tok, lang) ?? tok;
  });
}

/** A server-rendered page or an e-mail in the customer language. */
export function localizePage(html: string, lang: ContentLang = contentLang()): string {
  if (lang === 'de') return html;
  return markup(html, lang).replace(/<html\b([^>]*?)\blang="de"/i, `<html$1lang="${lang}"`);
}

/** A script a customer's page loads on its own (the chat widget). */
export const localizeScript = (js: string, lang: ContentLang = contentLang()): string => (lang === 'de' ? js : script(js, lang));

const FIELDS = new Set(['message', 'text', 'title', 'label', 'hint', 'note', 'thank_you', 'submit_text', 'status_text', 'reason', 'greeting', 'subtitle', 'placeholder']);
/** The JSON of a public endpoint: errors and the fields that hold sentences. */
export function localizeAnswer<T>(value: T, lang: ContentLang = contentLang()): T {
  if (lang === 'de') return value;
  const walk = (v: unknown, key: string, depth: number): unknown => {
    if (typeof v === 'string') return key === 'error' ? localizeError(v, lang) : FIELDS.has(key) ? ct(v, lang) : v;
    if (depth > 8 || !v || typeof v !== 'object') return v;
    if (Array.isArray(v)) return v.map((x) => walk(x, key, depth + 1));
    if ((Object.getPrototypeOf(v) ?? Object.prototype) !== Object.prototype) return v;
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x, k, depth + 1)]));
  };
  return walk(value, '', 0) as T;
}
