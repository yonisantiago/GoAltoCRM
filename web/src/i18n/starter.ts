import { STARTER_WEB } from '../../../server/i18n/starter-dict-web';
import { starterTranslator, type StarterLang } from '../../../server/i18n/starter-core';

/** Starter content the browser builds itself (e-mail starters, canvas templates), in the given language (server/i18n/starter.ts). */
const translate = starterTranslator(STARTER_WEB);
export const starter = <T>(value: T, lang: string): T => translate(value, (lang === 'es' || lang === 'de' ? lang : 'en') as StarterLang);
