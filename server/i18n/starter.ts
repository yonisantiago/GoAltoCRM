import { contentLang } from '../core/region.js';
import type { Ctx } from '../core/http.js';
import { dataLang } from './data.js';
import { STARTER } from './starter-dict.js';
import { STARTER_WEB } from './starter-dict-web.js';
import { starterTranslator, type StarterLang } from './starter-core.js';

const translate = starterTranslator(STARTER, STARTER_WEB);

/** Content for customers (forms, websites, e-mails): in the language of the sub-account. */
export const starter = <T>(value: T, lang: StarterLang = contentLang()): T => translate(value, lang);

/** Starter content exists in German, English and Spanish: other app languages get the customers' language. */
export const starterLang = (ui: string | null | undefined): StarterLang => (ui === 'en' || ui === 'es' ? ui : contentLang());

/** Content for the team (boards, projects, wiki, reports, agents): in the language the person uses the app in. */
export const teamStarter = <T>(ctx: Pick<Ctx, 'req'>, value: T): T => translate(value, starterLang(dataLang(ctx.req)));

/** Page addresses of the website templates: /contact instead of /kontakt. */
const SLUGS: Record<string, [string, string]> = {
  angebot: ['offer', 'oferta'],
  anmeldung: ['sign-up', 'registro'],
  arbeiten: ['portfolio', 'portafolio'],
  bestaetigung: ['confirmation', 'confirmacion'],
  bewerbung: ['apply', 'solicitud'],
  bewertung: ['home-valuation', 'valuacion'],
  danke: ['thank-you', 'gracias'],
  datenschutz: ['privacy', 'privacy'],
  folgen: ['episodes', 'episodios'],
  gast: ['be-a-guest', 'invitado'],
  impressum: ['terms', 'terms'],
  kontakt: ['contact', 'contacto'],
  kurs: ['course', 'curso'],
  leistungen: ['services', 'servicios'],
  mitmachen: ['get-involved', 'participa'],
  objekte: ['listings', 'propiedades'],
  'objekte-seite': ['our-listings', 'nuestras-propiedades'],
  pakete: ['packages', 'paquetes'],
  preise: ['pricing', 'precios'],
  probetraining: ['free-trial', 'clase-de-prueba'],
  'projekte-seite': ['our-projects', 'nuestros-proyectos'],
  referenzen: ['our-work', 'trabajos'],
  'referenzen-projekte': ['projects', 'proyectos'],
  reservierung: ['reservations', 'reservaciones'],
  speisekarte: ['menu', 'menu'],
  spenden: ['donate', 'donar'],
  stellen: ['open-positions', 'vacantes'],
  stellenangebote: ['jobs', 'empleos'],
  'team-seite': ['our-team', 'nuestro-equipo'],
  termin: ['book', 'agendar'],
  ueber: ['about', 'acerca'],
  'ueber-mich': ['about-me', 'sobre-mi'],
  vorstand: ['board', 'consejo'],
  widerruf: ['refunds', 'refunds'],
};

/** A website or funnel template: its texts, and the addresses of its pages with every link to them. */
export function starterSite<T>(value: T, lang: StarterLang = contentLang()): T {
  if (lang === 'de') return value;
  const i = lang === 'en' ? 0 : 1;
  const walk = (v: unknown, key = ''): unknown => {
    if (typeof v === 'string') {
      const m = /^(page:|#)?([a-z-]+)$/.exec(v);
      return m && key !== 'legal' && key !== 'type' && key !== 'preset' && key !== 'id' && Object.hasOwn(SLUGS, m[2]) ? `${m[1] ?? ''}${SLUGS[m[2]][i]}` : v;
    }
    if (Array.isArray(v)) return v.map((x) => walk(x, key));
    if (v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x, k)]));
    return v;
  };
  return walk(translate(value, lang)) as T;
}
