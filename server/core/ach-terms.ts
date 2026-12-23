import { achHome, setHomeTerms } from './region.js';

/** English and Spanish texts about SEPA say what the same thing is called with ACH. The German sources stay as they are. */
const TERMS: [RegExp, string][] = [
  // English
  [/\b(a|an) (?:SEPA )?(?:direct debit )?mandate\b/g, 'an authorization'],
  [/\bSEPA (?:direct debit )?mandate(s?)\b/g, 'ACH authorization$1'],
  [/\bMandate(s?)\b/g, 'Authorization$1'],
  [/\bmandate(s?)\b(?![_}])/g, 'authorization$1'],
  [/\b([Aa]) (?:SEPA )?direct debit/g, '$1n ACH debit'],
  [/\b(?:SEPA )?[Dd]irect debit(s?)\b/g, 'ACH debit$1'],
  [/\bCreditor (?:ID|identifier)/g, 'Company ID'],
  [/\bcreditor (?:ID|identifier)/g, 'company ID'],
  // Spanish (masculine nouns, so the articles stay right)
  [/\bMandato(s?)\b(?: SEPA)?/g, 'Permiso$1 ACH'],
  [/\bmandato(s?)\b(?: SEPA)?/g, 'permiso$1 ACH'],
  [/\b([Aa])deudo(s?)(?: directos?)?(?: SEPA)?\b/g, (_: string, a: string, s: string) => `${a === 'A' ? 'D' : 'd'}ébito${s} ACH`] as unknown as [RegExp, string],
  [/\b([Ii])dentificador de acreedor/g, 'ID de empresa'],
  // both
  [/\b([Aa]) authorization\b/g, '$1n authorization'],
  [/\bpain\.00[18](?:\.\d+)*\b/g, 'NACHA'],
  [/\s?\(TARGET2\)/g, ''],
  [/\bSEPA\b/g, 'ACH'],
];
setHomeTerms((s) => {
  if (!achHome() || !/SEPA|IBAN|BIC\b|[Mm]andat[eo]|irect debit|TARGET2|pain\.00|[Aa]deudo|reditor|acreedor/.test(s)) return s;
  let t = s;
  for (const [re, to] of TERMS) t = t.replace(re, to);
  const es = /[¿¡áéíóúñ]|\b(el|la|los|del|una?|con|sin|en|datos|opcional|propi[oa]|incorrect[oa]|erróneo)\b/.test(t);
  return t.replace(/\bIBAN\b/g, es ? 'número de cuenta' : 'account number').replace(/\bBIC\b/g, es ? 'número de ruta' : 'routing number').replace(/^[an]/, (c) => (/^(IBAN|BIC)/.test(s) ? c.toUpperCase() : c)).replace(/ACH(?: ACH)+/g, 'ACH');
});
