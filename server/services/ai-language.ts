import type { ContentLang } from '../core/region.js';

/**
 * Our instructions to the AI are written in German; what it writes is for people who may not read German. Every call of a
 * sub-account (modules/ai-assistant.ts → aiRun) therefore ends with the language of its customers. Tasks that name a language
 * themselves (the language of a review, a translation, the voice on the phone) keep it.
 */
const NAME: Record<ContentLang, string> = { de: 'Deutsch', en: 'Englisch (USA)', es: 'Spanisch (Lateinamerika)' };
export const aiLanguageName = (lang: ContentLang): string => NAME[lang];

type Block = { text: string; cache?: boolean };
export function inLanguage<T extends Block>(system: T[], lang: ContentLang): (T | Block)[] {
  if (lang === 'de') return system;
  const name = NAME[lang];
  return [
    ...system.map((b) => ({ ...b, text: b.text.replaceAll('Antworte auf Deutsch', `Antworte auf ${name}`).replaceAll('(Standard: Deutsch)', `(Standard: ${name})`) })),
    {
      text: `SPRACHE: Schreibe alle Texte auf ${name}, auch wenn diese Anleitung und die Daten deutsch sind – auch Zusammenfassungen, Titel und Notizen für das Team. Nur wenn die Aufgabe ausdrücklich eine andere Sprache nennt oder die Person in einer anderen Sprache schreibt, nimm diese. „du“ und „Sie“ bedeuten hier nur locker oder förmlich. Beträge, Datum und Uhrzeit schreibst du wie in den USA üblich. JSON-Feldnamen und vorgegebene Werte bleiben unverändert.`,
    },
  ];
}
/** For the agents that talk with the team: the language of the request, this one when in doubt. */
export const teamLanguage = (lang: ContentLang): string => (lang === 'de' ? 'Antworte auf Deutsch' : `Antworte in der Sprache, in der der Nutzer schreibt (im Zweifel ${NAME[lang]}, nie Deutsch, nur weil diese Anleitung deutsch ist)`);
