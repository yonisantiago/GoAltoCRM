import { safeFetch } from './net.js';

/**
 * Finds local businesses in OpenStreetMap through an Overpass server (docs/prospects.md). OpenStreetMap data may be stored and
 * used commercially with attribution (ODbL); results from Google Maps may not be saved, which is why the app does not use them.
 * The default server allows commercial use without a key; PGHL_OVERPASS_URL points at your own or a paid one.
 */
export const OVERPASS_URL = () => process.env.PGHL_OVERPASS_URL || 'https://overpass.private.coffee/api/interpreter';
export const MAX_RESULTS = 200;

/** Industry → OpenStreetMap tags. The German label is the key of the app's translations. */
export const INDUSTRIES: Record<string, { label: string; tags: string[] }> = {
  hvac: { label: 'Heizung & Klima', tags: ['craft=hvac', 'craft=heating_engineer'] },
  plumber: { label: 'Klempner', tags: ['craft=plumber'] },
  electrician: { label: 'Elektriker', tags: ['craft=electrician'] },
  roofer: { label: 'Dachdecker', tags: ['craft=roofer'] },
  contractor: { label: 'Bauunternehmen & Handwerk', tags: ['craft=builder', 'craft=carpenter', 'craft=painter', 'craft=handyman', 'office=construction_company'] },
  landscaping: { label: 'Garten & Landschaft', tags: ['craft=gardener', 'shop=garden_centre'] },
  cleaning: { label: 'Reinigung', tags: ['craft=cleaning', 'shop=laundry', 'shop=dry_cleaning'] },
  dentist: { label: 'Zahnarzt', tags: ['amenity=dentist', 'healthcare=dentist'] },
  doctor: { label: 'Arztpraxis', tags: ['amenity=doctors', 'amenity=clinic'] },
  chiropractor: { label: 'Chiropraktik & Physiotherapie', tags: ['healthcare=physiotherapist', 'healthcare:speciality=chiropractic', 'healthcare=alternative'] },
  vet: { label: 'Tierarzt', tags: ['amenity=veterinary'] },
  salon: { label: 'Friseur & Barber', tags: ['shop=hairdresser'] },
  spa: { label: 'Kosmetik & Spa', tags: ['shop=beauty', 'leisure=spa', 'shop=massage'] },
  gym: { label: 'Fitnessstudio', tags: ['leisure=fitness_centre'] },
  restaurant: { label: 'Restaurant', tags: ['amenity=restaurant'] },
  cafe: { label: 'Café & Bäckerei', tags: ['amenity=cafe', 'shop=bakery'] },
  realtor: { label: 'Immobilienmakler', tags: ['office=estate_agent'] },
  lawyer: { label: 'Rechtsanwalt', tags: ['office=lawyer'] },
  accountant: { label: 'Steuer & Buchhaltung', tags: ['office=accountant', 'office=tax_advisor'] },
  insurance: { label: 'Versicherung', tags: ['office=insurance'] },
  auto_repair: { label: 'Autowerkstatt', tags: ['shop=car_repair', 'shop=tyres'] },
  car_dealer: { label: 'Autohaus', tags: ['shop=car'] },
  hotel: { label: 'Hotel', tags: ['tourism=hotel', 'tourism=motel', 'tourism=guest_house'] },
  retail: { label: 'Boutique & Einzelhandel', tags: ['shop=clothes', 'shop=shoes', 'shop=jewelry', 'shop=gift', 'shop=furniture'] },
};

export interface Found {
  source_id: string;
  name: string;
  phone: string;
  email: string;
  website: string;
  street: string;
  city: string;
  region: string;
  postal_code: string;
}

const quote = (s: string) => `"${s.replace(/["\\]/g, '\\$&').replace(/[\r\n]/g, ' ')}"`;
/** Letters in any case and with or without accents would need a regex scan; names are matched exactly, ignoring case. */
const nameRe = (s: string) => `^${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`;

export function buildQuery(industry: string, city: string, region: string, limit = MAX_RESULTS): string {
  const def = INDUSTRIES[industry];
  if (!def) throw new Error('Bitte eine Branche wählen');
  const code = region.trim().toUpperCase();
  // Puerto Rico and the other territories are countries of their own in OpenStreetMap.
  const area = /^(PR|GU|VI|AS|MP)$/.test(code) ? `area["ISO3166-1"=${quote(code)}]` : `area["ISO3166-2"=${quote(`US-${code}`)}]`;
  const tags = def.tags.map((t) => {
    const i = t.indexOf('=');
    return `nwr(area.city)[${quote(t.slice(0, i))}=${quote(t.slice(i + 1))}]["name"];`;
  });
  return `[out:json][timeout:40];${area}->.state;rel(area.state)["name"~${quote(nameRe(city.trim()))},i]["boundary"~"^(administrative|census)$"];map_to_area->.city;(${tags.join('')});out center tags ${limit};`;
}

export function parseResults(json: any): Found[] {
  const out = new Map<string, Found>();
  for (const e of Array.isArray(json?.elements) ? json.elements : []) {
    const t = e?.tags ?? {};
    const name = String(t.name ?? '').trim();
    if (!name) continue;
    // Chains are run from a head office – a local agency cannot win them at the branch.
    if (t['brand:wikidata'] || t.disused || t.abandoned || t['disused:shop']) continue;
    const first = (...keys: string[]) => String(keys.map((k) => t[k]).find(Boolean) ?? '').split(';')[0].trim();
    const f: Found = {
      source_id: `${e.type}/${e.id}`,
      name: name.slice(0, 160),
      phone: first('phone', 'contact:phone', 'contact:mobile').slice(0, 40),
      email: first('email', 'contact:email').toLowerCase().slice(0, 160),
      website: first('website', 'contact:website', 'url').slice(0, 300),
      street: [t['addr:housenumber'], t['addr:street']].filter(Boolean).join(' ').slice(0, 160),
      city: String(t['addr:city'] ?? '').slice(0, 80),
      region: String(t['addr:state'] ?? '').slice(0, 40),
      postal_code: String(t['addr:postcode'] ?? '').slice(0, 16),
    };
    // One business mapped twice (point and building): keep the entry with more details.
    const key = `${f.name.toLowerCase()}|${f.phone.replace(/\D/g, '').slice(-10) || f.street.toLowerCase()}`;
    const had = out.get(key);
    const filled = (x: Found) => Object.values(x).filter(Boolean).length;
    if (!had || filled(f) > filled(had)) out.set(key, f);
  }
  return [...out.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export async function searchBusinesses(industry: string, city: string, region: string): Promise<Found[]> {
  const body = new URLSearchParams({ data: buildQuery(industry, city, region) }).toString();
  let r;
  try {
    r = await safeFetch(OVERPASS_URL(), {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded', 'content-length': String(Buffer.byteLength(body)), accept: 'application/json', 'user-agent': 'GoAltoCRM lead finder (+https://github.com/yonisantiago/GoAltoCRM)' },
      body,
      timeoutMs: 50_000,
      maxBytes: 8 * 1024 * 1024,
      allowPrivate: !!process.env.PGHL_OVERPASS_URL,
    });
  } catch {
    throw new Error('Der Suchdienst (OpenStreetMap) ist gerade nicht erreichbar – bitte später noch einmal versuchen');
  }
  if (r.status === 429 || r.status === 504) throw new Error('Der Suchdienst (OpenStreetMap) ist gerade ausgelastet – bitte in ein paar Minuten noch einmal versuchen');
  if (!r.ok) throw new Error('Der Suchdienst (OpenStreetMap) ist gerade nicht erreichbar – bitte später noch einmal versuchen');
  try {
    return parseResults(JSON.parse(await r.text()));
  } catch {
    throw new Error('Der Suchdienst (OpenStreetMap) ist gerade nicht erreichbar – bitte später noch einmal versuchen');
  }
}
