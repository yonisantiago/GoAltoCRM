import { contentLang, routingOk } from '../core/region.js';
import { addDaysYmd } from '../core/time.js';

/**
 * Bank payments in the United States (docs/ach.md) – the pure part, no database: accounts (routing number, account number,
 * checking or savings), Federal Reserve holidays, the return codes, the text of a debit authorization and the NACHA file
 * (94 characters a line, blocks of ten) with debits (PPD, WEB, CCD) or credits (PPD, CCD). It takes the place of the SEPA
 * mandate, pain.008 and pain.001 whenever the installation's currency is the dollar.
 */

// --- accounts ---------------------------------------------------------------------------------------------------------------

export interface AchAccount {
  ok: boolean;
  /** How the database keeps it: "021000021/123456789/C" (C = checking, S = savings). */
  key: string;
  routing: string;
  account: string;
  savings: boolean;
  reason?: string;
}

/** Reads "021000021/123456789/C", "021000021 123456789 savings" … – the routing number comes first. */
export function achAccount(raw: unknown): AchAccount {
  const parts = String(raw ?? '').trim().split(/[\s/,;:|]+/).filter(Boolean);
  const routing = (parts[0] ?? '').replace(/\D/g, '');
  const account = (parts[1] ?? '').replace(/-/g, '').toUpperCase();
  const savings = /^s/i.test(parts[2] ?? '');
  const out: AchAccount = { ok: false, key: '', routing, account, savings };
  if (!parts.length) return { ...out, reason: 'Kontoverbindung fehlt' };
  if (!routingOk(routing)) return { ...out, reason: 'Die Bankleitzahl (Routing Number) ist ungültig – sie hat neun Ziffern und eine Prüfziffer' };
  if (!/^[0-9A-Z]{4,17}$/.test(account) || !/\d/.test(account)) return { ...out, reason: 'Die Kontonummer fehlt oder ist ungültig (4 bis 17 Stellen)' };
  return { ...out, ok: true, key: `${routing}/${account}/${savings ? 'S' : 'C'}` };
}
export const achKey = (i: { routing?: unknown; account?: unknown; account_type?: unknown }): string => {
  const routing = String(i.routing ?? '').replace(/\s/g, '');
  const account = String(i.account ?? '').replace(/[\s-]/g, '');
  return routing || account ? `${routing || '0'}/${account}/${/^s/i.test(String(i.account_type ?? '')) ? 'S' : 'C'}` : '';
};
/** Lists and mails only ever show the last four digits. */
export const maskAch = (raw: unknown): string => {
  const a = achAccount(raw);
  return a.account ? `•••• ${a.account.slice(-4)}` : '';
};

/** The ID a business sends with every file: ten characters from the bank, usually "1" and the nine digits of the EIN. */
export function companyIdCheck(raw: unknown): { valid: boolean; normalized: string; reason?: string } {
  const n = String(raw ?? '').replace(/[\s-]/g, '').toUpperCase();
  if (!n) return { valid: false, normalized: n, reason: 'Die Firmen-ID (Company ID) fehlt' };
  if (/^\d{9}$/.test(n)) return { valid: true, normalized: `1${n}` };
  if (!/^[A-Z0-9]{10}$/.test(n)) return { valid: false, normalized: n, reason: 'Die Firmen-ID (Company ID) hat zehn Zeichen – oder gib die neun Ziffern deiner EIN ein' };
  return { valid: true, normalized: n };
}

// --- banking days -------------------------------------------------------------------------------------------------------------

const wd = (ymd: string) => new Date(`${ymd}T12:00:00Z`).getUTCDay();
const nth = (y: number, month: number, day: number, n: number): string => {
  const first = `${y}-${String(month).padStart(2, '0')}-01`;
  return addDaysYmd(first, ((day - wd(first) + 7) % 7) + (n - 1) * 7);
};

/** The days the Federal Reserve is closed. One that falls on a Sunday is kept on Monday; on a Saturday Friday stays open. */
export function fedHolidays(y: number): string[] {
  const fixed = ['01-01', '06-19', '07-04', '11-11', '12-25'].map((d) => `${y}-${d}`).map((d) => (wd(d) === 0 ? addDaysYmd(d, 1) : d));
  const memorial = nth(y, 5, 1, 5).startsWith(`${y}-05`) ? nth(y, 5, 1, 5) : nth(y, 5, 1, 4);
  return [...fixed, nth(y, 1, 1, 3), nth(y, 2, 1, 3), memorial, nth(y, 9, 1, 1), nth(y, 10, 1, 2), nth(y, 11, 4, 4)].sort();
}
export const isFedDay = (ymd: string): boolean => {
  const d = wd(ymd);
  return d !== 0 && d !== 6 && !fedHolidays(Number(ymd.slice(0, 4))).includes(ymd);
};

// --- returns --------------------------------------------------------------------------------------------------------------------

/** Return reason codes a business meets; `mandate` says what happens to the authorization. */
export const ACH_RETURNS: Record<string, { label: string; mandate?: 'suspend' | 'revoke' }> = {
  R01: { label: 'Keine ausreichende Deckung' },
  R02: { label: 'Konto erloschen', mandate: 'revoke' },
  R03: { label: 'Kein Konto gefunden oder Name passt nicht', mandate: 'suspend' },
  R04: { label: 'Kontonummer ungültig', mandate: 'suspend' },
  R05: { label: 'Privatkonto mit Firmen-Verfahren belastet (nicht erlaubt)', mandate: 'suspend' },
  R06: { label: 'Rückgabe auf Wunsch der einreichenden Bank' },
  R07: { label: 'Kunde hat die Erlaubnis widerrufen', mandate: 'revoke' },
  R08: { label: 'Kunde hat die Zahlung gestoppt' },
  R09: { label: 'Guthaben noch nicht verfügbar' },
  R10: { label: 'Kunde hat die Belastung nicht erlaubt', mandate: 'revoke' },
  R11: { label: 'Belastung entspricht nicht der Erlaubnis (Betrag oder Datum)', mandate: 'suspend' },
  R14: { label: 'Kontoinhaber oder Vertreter verstorben', mandate: 'revoke' },
  R15: { label: 'Zahler verstorben', mandate: 'revoke' },
  R16: { label: 'Konto gesperrt', mandate: 'suspend' },
  R17: { label: 'Angaben im Datensatz fehlerhaft', mandate: 'suspend' },
  R20: { label: 'Konto nimmt keine ACH-Belastungen an', mandate: 'suspend' },
  R23: { label: 'Empfänger hat die Gutschrift abgelehnt' },
  R24: { label: 'Doppelte Einreichung' },
  R29: { label: 'Firma hat die Belastung nicht erlaubt', mandate: 'revoke' },
};

// --- the authorization ------------------------------------------------------------------------------------------------------------

export interface AuthorizationInput {
  name: string;
  address?: string;
  /** Where the person sends a revocation: email and phone of the business. */
  contact?: string;
  company_id: string;
  reference: string;
  business: boolean;
  single: boolean;
  notice_days: number;
  return_fee?: string;
}

/**
 * What the account holder agrees to, in the sub-account's customer language: who may debit, for what, notice before every
 * debit, how to revoke and stop a payment – and for businesses that the Nacha rules apply. A draft like the legal pages.
 */
export function authorizationText(i: AuthorizationInput): string {
  const c = i.name.trim() || (contentLang() === 'es' ? 'la empresa' : 'the company');
  const n = Math.max(1, Math.round(i.notice_days));
  if (contentLang() === 'es') {
    const how = i.contact ? ` (${i.contact})` : '';
    return [
      i.business ? 'Autorización de débito ACH (cuenta de empresa)' : 'Autorización de débito ACH',
      `Empresa: ${c}${i.address ? `, ${i.address}` : ''}\nID de empresa: ${i.company_id}\nN.º de autorización: ${i.reference}\nTipo de pago: ${i.single ? 'un solo pago' : 'pagos recurrentes'}`,
      `${i.business ? 'En nombre de la empresa titular de la cuenta, autorizo' : 'Autorizo'} a ${c} a debitar electrónicamente ${i.single ? 'una sola vez el importe de mi factura' : 'los importes que deba por mis facturas'} de la cuenta bancaria indicada en esta autorización y, si hace falta, a abonar en ella para corregir un débito erróneo.`,
      `Antes de cada débito, ${c} me comunicará el importe y la fecha con al menos ${n} ${n === 1 ? 'día' : 'días'} de antelación.`,
      i.single
        ? `Puedo cancelar esta autorización avisando a ${c}${how} al menos 3 días hábiles antes de la fecha del débito.`
        : `Esta autorización sigue vigente hasta que la revoque. Para revocarla, aviso a ${c}${how} al menos 3 días hábiles antes del próximo débito.`,
      ...(i.business
        ? ['La empresa acepta quedar sujeta a las reglas operativas de Nacha y confirma que quien firma puede autorizar débitos de esta cuenta.']
        : ['También puedo detener un pago avisando a mi banco al menos 3 días hábiles antes de la fecha del débito. Si un débito no coincide con esta autorización, puedo reclamarlo a mi banco.']),
      ...(i.return_fee ? [`Si un pago se devuelve sin cobrar, ${c} puede cobrarme un cargo por devolución de ${i.return_fee}, en la medida en que lo permita la ley estatal.`] : []),
      'Confirmo que los pagos que autorizo cumplen la ley de los Estados Unidos.',
    ].join('\n\n');
  }
  const how = i.contact ? ` (${i.contact})` : '';
  return [
    i.business ? 'ACH debit authorization (business account)' : 'ACH debit authorization',
    `Company: ${c}${i.address ? `, ${i.address}` : ''}\nCompany ID: ${i.company_id}\nAuthorization number: ${i.reference}\nPayment type: ${i.single ? 'one payment' : 'recurring payments'}`,
    `${i.business ? 'On behalf of the company that holds the account, I authorize' : 'I authorize'} ${c} to electronically debit ${i.single ? 'one time the amount of my invoice' : 'the amounts I owe on my invoices'} from the bank account named in this authorization and, if necessary, to credit that account to correct an erroneous debit.`,
    `Before each debit, ${c} will tell me the amount and the date at least ${n} ${n === 1 ? 'day' : 'days'} in advance.`,
    i.single
      ? `I can cancel this authorization by notifying ${c}${how} at least 3 business days before the debit date.`
      : `This authorization stays in effect until I revoke it. To revoke it, I notify ${c}${how} at least 3 business days before the next debit.`,
    ...(i.business
      ? ['The company agrees to be bound by the Nacha Operating Rules and confirms that the person signing may authorize debits to this account.']
      : ['I can also stop a payment by telling my bank at least 3 business days before the debit date. If a debit does not match this authorization, I can dispute it with my bank.']),
    ...(i.return_fee ? [`If a payment is returned unpaid, ${c} may charge me a returned-payment fee of ${i.return_fee}, as far as state law allows.`] : []),
    'I confirm that the payments I authorize comply with U.S. law.',
  ].join('\n\n');
}

// --- the NACHA file ----------------------------------------------------------------------------------------------------------------

export type Sec = 'PPD' | 'WEB' | 'CCD';
export interface AchEntry {
  sec: Sec;
  account: string;
  amount_cents: number;
  /** Invoice or payment number (15 characters). */
  id: string;
  name: string;
  /** WEB: one of a series or a single payment. */
  recurring?: boolean;
}
export interface AchFileInput {
  kind: 'debit' | 'credit' | 'prenote';
  /** Routing number of the bank that takes the file, and its name. */
  destination: string;
  destination_name: string;
  /** What the bank wants as sender: the company ID or a routing number. */
  origin: string;
  company_name: string;
  company_id: string;
  /** Routing number of the bank whose account the business uses (the ODFI). */
  odfi: string;
  effective: string;
  created: Date;
  timezone: string;
  /** A–Z, 0–9: tells two files of the same day apart. */
  modifier: string;
  reference?: string;
  description?: string;
  /** The own account: with it the file gets one balancing entry over the total. */
  offset?: string;
  entries: AchEntry[];
}

export const achText = (s: unknown, max: number): string =>
  String(s ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').replace(/[^\x20-\x7e]/g, ' ').replace(/\s+/g, ' ').trim().toUpperCase().slice(0, max);
const left = (s: unknown, n: number) => achText(s, n).padEnd(n, ' ');
const num = (v: number | string, n: number) => {
  const s = String(v);
  if (s.length > n) throw new Error('Der Betrag ist zu groß für eine ACH-Datei');
  return s.padStart(n, '0');
};
const ten = (s: string) => achText(s, 10).padStart(10, ' ');

/** Transaction codes: checking 2x, savings 3x; 2 = credit, 7 = debit, 3/8 = zero-dollar test entry. */
const code = (kind: 'debit' | 'credit' | 'prenote', savings: boolean) => `${savings ? 3 : 2}${kind === 'credit' ? 2 : kind === 'debit' ? 7 : 8}`;

export function achFile(i: AchFileInput): { text: string; count: number; total_cents: number } {
  if (!i.entries.length) throw new Error('Die Datei hat keine Zahlungen');
  const odfi = i.odfi.slice(0, 8);
  const at = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: i.timezone || 'America/New_York', year: '2-digit', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(i.created).map((p) => [p.type, p.value]));
  const day = i.effective.slice(2).replace(/-/g, '');
  const lines: string[] = [`101${ten(i.destination)}${ten(i.origin)}${at.year}${at.month}${at.day}${at.hour}${at.minute}${i.modifier.slice(0, 1) || 'A'}094101${left(i.destination_name, 23)}${left(i.company_name, 23)}${left(i.reference, 8)}`];
  let batch = 0;
  let seq = 0;
  const all = { entries: 0, hash: 0, debit: 0, credit: 0 };
  const write = (sec: Sec, list: { a: AchAccount; amount: number; tx: string; id: string; name: string; web: string }[], debit: boolean, description: string) => {
    batch++;
    const service = debit ? '225' : '220';
    let hash = 0;
    let sum = 0;
    lines.push(`5${service}${left(i.company_name, 16)}${' '.repeat(20)}${left(i.company_id, 10)}${sec}${left(description, 10)}${' '.repeat(6)}${day}   1${odfi}${num(batch, 7)}`);
    for (const e of list) {
      seq++;
      hash += Number(e.a.routing.slice(0, 8));
      sum += e.amount;
      lines.push(`6${e.tx}${e.a.routing}${e.a.account.padEnd(17, ' ')}${num(e.amount, 10)}${left(e.id, 15)}${left(e.name, 22)}${e.web.padEnd(2, ' ')}0${odfi}${num(seq, 7)}`);
    }
    lines.push(`8${service}${num(list.length, 6)}${num(hash % 1e10, 10)}${num(debit ? sum : 0, 12)}${num(debit ? 0 : sum, 12)}${left(i.company_id, 10)}${' '.repeat(25)}${odfi}${num(batch, 7)}`);
    all.entries += list.length;
    all.hash += hash;
    if (debit) all.debit += sum;
    else all.credit += sum;
  };
  const total = i.entries.reduce((n, e) => n + e.amount_cents, 0);
  for (const sec of ['PPD', 'WEB', 'CCD'] as Sec[]) {
    const list = i.entries.filter((e) => e.sec === sec);
    if (!list.length) continue;
    write(
      sec,
      list.map((e) => {
        const a = achAccount(e.account);
        if (!a.ok) throw new Error(a.reason);
        return { a, amount: i.kind === 'prenote' ? 0 : e.amount_cents, tx: code(i.kind, a.savings), id: e.id, name: e.name, web: sec === 'WEB' ? (e.recurring ? 'R' : 'S') : '' };
      }),
      i.kind !== 'credit',
      i.description || 'PAYMENT',
    );
  }
  if (i.offset && i.kind !== 'prenote') {
    const a = achAccount(i.offset);
    if (!a.ok) throw new Error(a.reason);
    write('CCD', [{ a, amount: total, tx: code(i.kind === 'debit' ? 'credit' : 'debit', a.savings), id: 'OFFSET', name: i.company_name, web: '' }], i.kind === 'credit', 'OFFSET');
  }
  const blocks = Math.ceil((lines.length + 1) / 10);
  lines.push(`9${num(batch, 6)}${num(blocks, 6)}${num(all.entries, 8)}${num(all.hash % 1e10, 10)}${num(all.debit, 12)}${num(all.credit, 12)}${' '.repeat(39)}`);
  while (lines.length % 10) lines.push('9'.repeat(94));
  const wrong = lines.find((l) => l.length !== 94);
  if (wrong) throw new Error(`Interner Fehler: Zeile mit ${wrong.length} statt 94 Zeichen`);
  return { text: `${lines.join('\n')}\n`, count: i.entries.length, total_cents: total };
}
