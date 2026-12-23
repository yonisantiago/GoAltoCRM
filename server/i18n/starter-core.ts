/**
 * Starter content – what a gallery puts into an account – in English or Spanish. The templates are written in German; a
 * dictionary holds every text of them as a whole (./starter-dict.ts, ./starter-dict-web.ts). Browser-safe.
 */
export type StarterLang = 'en' | 'es' | 'de';
export type StarterDict = readonly (readonly [string, string, string])[];

export function starterTranslator(...dicts: StarterDict[]): <T>(value: T, lang: StarterLang) => T {
  let map: Map<string, readonly [string, string]> | undefined;
  const text = (s: string, i: 0 | 1): string => {
    const hit = map!.get(s);
    if (hit) return hit[i];
    // blocks with finished markup (coupon, quote): the texts between the tags
    return s.startsWith('<') ? s.replace(/>([^<>]+)</g, (all, t: string) => `>${map!.get(t)?.[i] ?? t}<`) : s;
  };
  /** A copy with every known text replaced; everything else (ids, keys, colours, own texts) stays as it is. */
  return (value, lang) => {
    if (lang === 'de') return value;
    map ??= new Map(dicts.flat().map(([de, en, es]) => [de, [en, es]] as const));
    const i = lang === 'en' ? 0 : 1;
    const walk = (v: unknown): unknown => {
      if (typeof v === 'string') return text(v, i);
      if (Array.isArray(v)) return v.map(walk);
      if (v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]));
      return v;
    };
    return walk(value) as typeof value;
  };
}
