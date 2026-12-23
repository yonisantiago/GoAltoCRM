import { dateOnly } from './core.ts';
import type { Lang } from './i18n.ts';

const loc = (l: Lang) => (l === 'es' ? 'es-US' : 'en-US');
export const money = (cents: number, currency: string, l: Lang) => {
  try {
    return new Intl.NumberFormat(loc(l), { style: 'currency', currency, maximumFractionDigits: cents % 100 ? 2 : 0 }).format(cents / 100);
  } catch {
    return `${(cents / 100).toFixed(2)} ${currency}`;
  }
};
export const time = (iso: string, l: Lang) => new Date(iso).toLocaleTimeString(loc(l), { hour: 'numeric', minute: '2-digit' });
export const dayName = (iso: string, l: Lang) => new Date(iso).toLocaleDateString(loc(l), { weekday: 'long', month: 'long', day: 'numeric' });
/** A due date: a day without a time is the same day in every time zone. */
export const due = (iso: string, l: Lang) => {
  const day = dateOnly(iso);
  const d = day ? new Date(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10))) : new Date(iso);
  return d.toLocaleDateString(loc(l), { month: 'short', day: 'numeric' }) + (day ? '' : `, ${time(iso, l)}`);
};
/** Lists: the time today, the weekday this week, otherwise the date. */
export const ago = (iso: string, l: Lang, now = new Date()) => {
  const d = new Date(iso);
  if (d.toDateString() === now.toDateString()) return time(iso, l);
  return now.getTime() - d.getTime() < 6 * 864e5 ? d.toLocaleDateString(loc(l), { weekday: 'short' }) : d.toLocaleDateString(loc(l), { month: 'short', day: 'numeric' });
};
