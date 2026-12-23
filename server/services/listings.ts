/**
 * Business listings (docs/listings.md): one set of business facts per account, compared with what Google, Yelp, Apple & co. show.
 * Pure functions – no network, no database.
 *
 * Only Google can be read and changed through its API. The other directories give write access to contracted partners only, and
 * their terms forbid reading their pages by machine, so a person pastes what a listing shows and the comparison happens here.
 */
export const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
export type Day = (typeof DAYS)[number];
export type Hours = Record<Day, [string, string][] | null>;
export interface Profile {
  name: string;
  phone: string;
  website: string;
  street: string;
  street2: string;
  city: string;
  region: string;
  postal_code: string;
  category: string;
  description: string;
  /** Works at the customer's place: the address is neither compared nor published. */
  hide_address: boolean;
  /** Per day: opening times "09:00"–"17:00" (several possible), [] = closed, null = not filled in. */
  hours: Hours;
}
export const FIELDS = ['name', 'phone', 'address', 'website', 'hours', 'description'] as const;
export type FieldKey = (typeof FIELDS)[number];
export type FieldState = 'match' | 'different' | 'missing';
export interface Finding {
  field: FieldKey;
  state: FieldState;
  /** What the listing shows instead (when it could be read). */
  found: string;
}

export interface Platform {
  name: string;
  /** Where the owner claims and edits the listing. */
  manage: string;
  /** Where customers would find it ({q} business and city, {n} business, {l} city and state). */
  search: string;
  /** Shown for every account; the others are added when they fit the trade. */
  general: boolean;
}
const onSite = (domain: string) => `https://www.google.com/search?q={q}+site%3A${domain}`;
export const PLATFORMS: Record<string, Platform> = {
  google: { name: 'Google', manage: 'https://business.google.com/', search: 'https://www.google.com/maps/search/?api=1&query={q}', general: true },
  apple: { name: 'Apple Maps', manage: 'https://business.apple.com/', search: 'https://maps.apple.com/?q={q}', general: true },
  bing: { name: 'Bing Places', manage: 'https://www.bingplaces.com/', search: 'https://www.bing.com/maps?q={q}', general: true },
  yelp: { name: 'Yelp', manage: 'https://biz.yelp.com/', search: 'https://www.yelp.com/search?find_desc={n}&find_loc={l}', general: true },
  facebook: { name: 'Facebook', manage: 'https://www.facebook.com/pages/create', search: 'https://www.facebook.com/search/pages/?q={q}', general: true },
  nextdoor: { name: 'Nextdoor', manage: 'https://business.nextdoor.com/', search: onSite('nextdoor.com'), general: true },
  bbb: { name: 'Better Business Bureau', manage: 'https://www.bbb.org/', search: 'https://www.bbb.org/search?find_text={n}&find_loc={l}', general: true },
  yellowpages: { name: 'Yellow Pages', manage: 'https://www.yellowpages.com/', search: 'https://www.yellowpages.com/search?search_terms={n}&geo_location_terms={l}', general: true },
  foursquare: { name: 'Foursquare', manage: 'https://foursquare.com/', search: onSite('foursquare.com'), general: false },
  angi: { name: 'Angi', manage: 'https://www.angi.com/', search: onSite('angi.com'), general: false },
  thumbtack: { name: 'Thumbtack', manage: 'https://www.thumbtack.com/', search: onSite('thumbtack.com'), general: false },
  houzz: { name: 'Houzz', manage: 'https://www.houzz.com/', search: onSite('houzz.com'), general: false },
  healthgrades: { name: 'Healthgrades', manage: 'https://www.healthgrades.com/', search: onSite('healthgrades.com'), general: false },
  zocdoc: { name: 'Zocdoc', manage: 'https://www.zocdoc.com/', search: onSite('zocdoc.com'), general: false },
  tripadvisor: { name: 'Tripadvisor', manage: 'https://www.tripadvisor.com/Owners', search: onSite('tripadvisor.com'), general: false },
  opentable: { name: 'OpenTable', manage: 'https://www.opentable.com/', search: onSite('opentable.com'), general: false },
  avvo: { name: 'Avvo', manage: 'https://www.avvo.com/', search: onSite('avvo.com'), general: false },
  zillow: { name: 'Zillow', manage: 'https://www.zillow.com/', search: onSite('zillow.com'), general: false },
};

export const cityLine = (p: Pick<Profile, 'city' | 'region'>) => [p.city, p.region].filter(Boolean).join(', ');
export const addressLine = (p: Profile) => [[p.street, p.street2].filter(Boolean).join(' '), p.city, [p.region, p.postal_code].filter(Boolean).join(' ')].filter(Boolean).join(', ');
export function searchUrl(key: string, p: Profile): string {
  const e = (s: string) => encodeURIComponent(s.trim());
  return PLATFORMS[key].search.replace('{q}', e(`${p.name} ${cityLine(p)}`)).replace('{n}', e(p.name)).replace('{l}', e(cityLine(p)));
}

// --- reading what people type ---------------------------------------------------------------------------------------------------
const text = (v: unknown, max: number) => String(v ?? '').replace(/[ \t\r]+/g, ' ').trim().slice(0, max);
const isTime = (s: unknown) => typeof s === 'string' && (/^([01]\d|2[0-3]):[0-5]\d$/.test(s) || s === '24:00');
export const noHours = (): Hours => Object.fromEntries(DAYS.map((k) => [k, null])) as Hours;

export function cleanHours(raw: unknown): Hours {
  const out = noHours();
  if (!raw || typeof raw !== 'object') return out;
  for (const k of DAYS) {
    const v = (raw as Record<string, unknown>)[k];
    if (!Array.isArray(v)) continue;
    out[k] = v.filter((x): x is [string, string] => Array.isArray(x) && isTime(x[0]) && isTime(x[1]) && x[0] !== x[1]).slice(0, 4).map((x) => [x[0], x[1]] as [string, string]).sort((a, b) => a[0].localeCompare(b[0]));
    // Times were given but none could be read: unknown is safer than "closed".
    if (v.length && !out[k]!.length) out[k] = null;
  }
  return out;
}
export function cleanProfile(raw: Record<string, unknown>): Profile {
  let website = text(raw.website, 300);
  if (website && !/^https?:\/\//i.test(website)) website = `https://${website}`;
  try {
    website = website && new URL(website).hostname.includes('.') ? website : '';
  } catch {
    website = '';
  }
  return {
    name: text(raw.name, 160),
    phone: text(raw.phone, 40),
    website,
    street: text(raw.street, 160),
    street2: text(raw.street2, 80),
    city: text(raw.city, 80),
    region: text(raw.region, 40),
    postal_code: text(raw.postal_code, 12),
    category: text(raw.category, 100),
    description: String(raw.description ?? '').trim().slice(0, 750),
    hide_address: raw.hide_address === true,
    hours: cleanHours(raw.hours),
  };
}
/** "12 Main St, Suite 4, Miami, FL 33101" → its parts; anything that does not look like it stays in `street`. */
export function splitAddress(raw: string): Pick<Profile, 'street' | 'street2' | 'city' | 'region' | 'postal_code'> {
  const parts = raw.replace(/\s*\n\s*/g, ', ').split(',').map((s) => s.trim()).filter(Boolean);
  if (/^(usa|us|united states)$/i.test(parts.at(-1) ?? '')) parts.pop();
  const m = /^([A-Z]{2})\s+(\d{5}(?:-\d{4})?)$/i.exec(parts.at(-1) ?? '');
  if (!m || parts.length < 3) return { street: raw.trim().slice(0, 160), street2: '', city: '', region: '', postal_code: '' };
  parts.pop();
  const city = parts.pop()!;
  return { street: parts[0], street2: parts.slice(1).join(', '), city, region: m[1].toUpperCase(), postal_code: m[2] };
}

// --- comparing ------------------------------------------------------------------------------------------------------------------
const fold = (s: string) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/['’.]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const SHORT: Record<string, string> = {
  street: 'st', avenue: 'ave', av: 'ave', boulevard: 'blvd', road: 'rd', drive: 'dr', lane: 'ln', court: 'ct', place: 'pl', square: 'sq', highway: 'hwy', parkway: 'pkwy', terrace: 'ter', circle: 'cir', trail: 'trl',
  north: 'n', south: 's', east: 'e', west: 'w', northeast: 'ne', northwest: 'nw', southeast: 'se', southwest: 'sw', first: '1st', second: '2nd', third: '3rd', fourth: '4th', fifth: '5th',
};
export const streetKey = (s: string) => fold(s).split(' ').map((w) => SHORT[w] ?? w).join(' ');
const nameKey = (s: string) => fold(s).replace(/ (llc|inc|corp|co|ltd|pllc|pa|pc|llp)$/, '').trim();
export const phoneKey = (s: string) => s.replace(/\D/g, '').slice(-10);
export const hostKey = (s: string) => {
  try {
    return new URL(/^https?:/i.test(s) ? s : `https://${s}`).hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return '';
  }
};
const holds = (hay: string, needle: string) => !!needle && ` ${hay} `.includes(` ${needle} `);
const PHONES = /(?:\+?1[\s.-]*)?\(?\d{3}\)?[\s.-]*\d{3}[\s.-]*\d{4}\b/g;

/** Which facts can be compared at all: only what is filled in. */
export const known = (p: Profile): Record<FieldKey, boolean> => ({
  name: !!p.name,
  phone: phoneKey(p.phone).length === 10,
  address: !p.hide_address && !!p.street && !!p.postal_code,
  website: !!p.website,
  hours: DAYS.some((k) => p.hours[k] !== null),
  description: !!p.description,
});

/** Compares the profile with the text of a listing (pasted by a person, or the business's own website). */
export function compareText(p: Profile, raw: string): Finding[] {
  const out: Finding[] = [];
  const has = known(p);
  const t = fold(raw);
  if (has.name) out.push({ field: 'name', state: holds(t, nameKey(p.name)) ? 'match' : 'missing', found: '' });
  if (has.phone) {
    const list = [...new Set(raw.match(PHONES) ?? [])];
    const hit = list.some((x) => phoneKey(x) === phoneKey(p.phone));
    out.push({ field: 'phone', state: hit ? 'match' : list.length ? 'different' : 'missing', found: hit ? '' : (list[0] ?? '').trim() });
  }
  if (has.address) {
    const s = streetKey(raw);
    const street = holds(s, streetKey(p.street));
    const zip = holds(s, p.postal_code.slice(0, 5));
    // Some listings show no ZIP code; another ZIP code than ours is a difference, a missing one is not.
    const other = [...raw.matchAll(/\b[A-Z]{2}\s+(\d{5})(?:-\d{4})?\b/g)].map((m) => m[1]).find((z) => z !== p.postal_code.slice(0, 5));
    const no = p.street.match(/^\d+/)?.[0];
    const near = !street ? new RegExp(`\\b\\d+[A-Za-z]?\\s+(?:[\\w.]+\\s+){0,4}(?:st|street|ave|avenue|blvd|boulevard|rd|road|dr|drive|ln|lane|ct|court|hwy|highway|pkwy|parkway|way|pl|place|ter|terrace|cir|circle)\\b\\.?`, 'i').exec(raw)?.[0] ?? '' : '';
    out.push({ field: 'address', state: street && (zip || !other) ? 'match' : near || (street && other) || (no && other) ? 'different' : 'missing', found: street && !other ? '' : near || (other ?? '') });
  }
  if (has.website) {
    const host = hostKey(p.website);
    const list = [...new Set((raw.toLowerCase().match(/\b(?:[a-z0-9-]+\.)+(?:com|net|org|co|us|biz|info|io|shop|store|dental|law|health|care|pro|app|site|online)\b/g) ?? []).map((x) => x.replace(/^www\./, '')))].filter((x) => !Object.values(PLATFORMS).some((q) => x.endsWith(hostKey(q.manage).split('.').slice(-2).join('.'))));
    const hit = list.includes(host) || raw.toLowerCase().includes(host);
    out.push({ field: 'website', state: hit ? 'match' : list.length ? 'different' : 'missing', found: hit ? '' : (list[0] ?? '') });
  }
  return out;
}

// --- Google ---------------------------------------------------------------------------------------------------------------------
const G_DAY: Record<Day, string> = { mon: 'MONDAY', tue: 'TUESDAY', wed: 'WEDNESDAY', thu: 'THURSDAY', fri: 'FRIDAY', sat: 'SATURDAY', sun: 'SUNDAY' };
const fromG = (d: unknown) => DAYS.find((k) => G_DAY[k] === d);
const hm = (t: any) => `${String(Number(t?.hours ?? 0)).padStart(2, '0')}:${String(Number(t?.minutes ?? 0)).padStart(2, '0')}`;

/** The profile as Google holds it (Business Information API v1 `Location`). */
export function fromGoogle(l: any): Profile {
  const hours = noHours();
  const periods = Array.isArray(l?.regularHours?.periods) ? l.regularHours.periods : [];
  if (periods.length) for (const k of DAYS) hours[k] = [];
  for (const x of periods) {
    const k = fromG(x.openDay);
    if (k) hours[k]!.push([hm(x.openTime), hm(x.closeTime)]);
  }
  const a = l?.storefrontAddress;
  const lines: string[] = Array.isArray(a?.addressLines) ? a.addressLines.map(String) : [];
  const p = cleanProfile({
    name: l?.title,
    phone: l?.phoneNumbers?.primaryPhone,
    website: l?.websiteUri,
    street: lines[0],
    street2: lines.slice(1).join(', '),
    city: a?.locality,
    region: a?.administrativeArea,
    postal_code: a?.postalCode,
    category: l?.categories?.primaryCategory?.displayName,
    description: l?.profile?.description,
    hours,
  });
  return { ...p, hide_address: !a };
}
export const hoursText = (h: Hours, names: string[], closed: string, time: (t: string) => string): string =>
  DAYS.map((k, i) => (h[k] === null ? '' : `${names[i]}: ${h[k]!.length ? h[k]!.map(([a, b]) => `${time(a)}–${time(b)}`).join(', ') : closed}`)).filter(Boolean).join('\n');

/** Field by field: ours against Google's. */
export function compareProfiles(ours: Profile, theirs: Profile): Finding[] {
  const has = known(ours);
  const line = (p: Profile) => streetKey([p.street, p.street2].join(' '));
  const f = (field: FieldKey, same: boolean, found: string): Finding => ({ field, state: same ? 'match' : found ? 'different' : 'missing', found: same ? '' : found });
  const out: Finding[] = [];
  if (has.name) out.push(f('name', fold(ours.name) === fold(theirs.name), theirs.name));
  if (has.phone) out.push(f('phone', phoneKey(ours.phone) === phoneKey(theirs.phone), theirs.phone));
  if (has.address) out.push(f('address', line(ours) === line(theirs) && ours.postal_code.slice(0, 5) === theirs.postal_code.slice(0, 5), theirs.hide_address ? '' : addressLine(theirs)));
  if (has.website) out.push(f('website', hostKey(ours.website) === hostKey(theirs.website), theirs.website));
  if (has.hours) {
    const diff = DAYS.filter((k) => ours.hours[k] !== null && JSON.stringify(ours.hours[k]) !== JSON.stringify(theirs.hours[k]));
    out.push(f('hours', !diff.length, DAYS.some((k) => theirs.hours[k] !== null) ? hoursText(theirs.hours, [...DAYS], '–', (x) => x) : ''));
  }
  if (has.description) out.push(f('description', ours.description.replace(/\s+/g, ' ') === theirs.description.replace(/\s+/g, ' '), theirs.description));
  return out;
}

/** The changed fields as a PATCH: only what was chosen and is filled in, never an empty value over an existing one. */
export function googlePatch(p: Profile, fields: FieldKey[], theirs: Profile, country = 'US'): { mask: string; body: Record<string, unknown> } | null {
  const has = known(p);
  const mask: string[] = [];
  const body: Record<string, any> = {};
  for (const f of FIELDS) {
    if (!fields.includes(f) || !has[f]) continue;
    if (f === 'name') (mask.push('title'), (body.title = p.name));
    if (f === 'phone') (mask.push('phoneNumbers.primaryPhone'), (body.phoneNumbers = { primaryPhone: p.phone }));
    if (f === 'website') (mask.push('websiteUri'), (body.websiteUri = p.website));
    if (f === 'description') (mask.push('profile.description'), (body.profile = { description: p.description }));
    if (f === 'address') {
      mask.push('storefrontAddress');
      body.storefrontAddress = { regionCode: country === 'US' && p.region === 'PR' ? 'PR' : country, administrativeArea: p.region, locality: p.city, postalCode: p.postal_code, addressLines: [p.street, p.street2].filter(Boolean) };
    }
    if (f === 'hours') {
      mask.push('regularHours');
      const time = (s: string) => ({ hours: Number(s.slice(0, 2)), minutes: Number(s.slice(3)) });
      const periods = DAYS.flatMap((k, i) =>
        // A day that is not filled in here keeps what Google has: the API replaces the whole week.
        (p.hours[k] ?? theirs.hours[k] ?? []).map(([a, b]) => ({ openDay: G_DAY[k], openTime: time(a), closeDay: G_DAY[b <= a ? DAYS[(i + 1) % 7] : k], closeTime: time(b) })),
      );
      body.regularHours = { periods };
    }
  }
  return mask.length ? { mask: mask.join(','), body } : null;
}

// --- the overall result ---------------------------------------------------------------------------------------------------------
export const STATUS = ['todo', 'claiming', 'live', 'skip'] as const;
export type Status = (typeof STATUS)[number];
export interface ListingState {
  status: Status;
  findings: Finding[] | null;
}
/** 0–100 over the directories in use: on the way counts a little, live more, live and checked without a difference in full. */
export function score(list: ListingState[]): number | null {
  const on = list.filter((l) => l.status !== 'skip');
  if (!on.length) return null;
  const one = (l: ListingState) => (l.status === 'todo' ? 0 : l.status === 'claiming' ? 0.25 : l.findings === null ? 0.6 : l.findings.some((f) => f.state === 'different') ? 0.35 : l.findings.some((f) => f.state === 'missing') ? 0.75 : 1);
  return Math.round((100 * on.reduce((n, l) => n + one(l), 0)) / on.length);
}
