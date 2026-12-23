import { readServerInfo, type ServerInfo } from './core.ts';

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}
/** status 0: the server could not be reached. */
export const isOffline = (e: unknown) => e instanceof ApiError && e.status === 0;

export interface Client {
  base: string;
  token: string;
  lang: string;
  version: string;
  onSignedOut: () => void;
}
async function send(url: string, init: RequestInit, ms = 20_000): Promise<Response> {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), ms);
  try {
    // The device token is the only identity: no cookies, so nothing depends on what the web view is signed in to.
    return await fetch(url, { ...init, signal: stop.signal, credentials: 'omit' });
  } catch {
    throw new ApiError('offline', 0);
  } finally {
    clearTimeout(timer);
  }
}
export async function request<R>(c: Client, method: 'GET' | 'POST' | 'DELETE', path: string, body?: unknown): Promise<R> {
  const r = await send(`${c.base}${path}`, {
    method,
    headers: { accept: 'application/json', authorization: `Bearer ${c.token}`, 'x-pghl-lang': c.lang, 'x-app-version': c.version, ...(body !== undefined ? { 'content-type': 'application/json' } : {}) },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const data: any = await r.json().catch(() => null);
  if (r.ok) return data as R;
  if (r.status === 401) c.onSignedOut();
  throw new ApiError(typeof data?.error === 'string' ? data.error : '', r.status);
}
/** Asks one address whether a CRM answers there. */
export async function probe(base: string): Promise<ServerInfo | null> {
  const r = await send(`${base}/.well-known/gohyperlevel-app.json`, { headers: { accept: 'application/json' } }, 10_000);
  return r.ok ? readServerInfo(await r.json().catch(() => null), base) : null;
}

// --- what the server answers (docs/api.md, /api/mobile/*) -------------------------------------------------------------------------
export interface Account { id: string; name: string; timezone: string; color: string | null; areas: string[] }
export interface Me { user: { id: string; name: string; email: string; role: string }; locations: Account[] }
export interface Summary {
  leads_today: number; leads_7d: number; open_deals_count: number; open_deals_value_cents: number; revenue_month_cents: number; open_invoices_cents: number;
  unread_conversations: number; tasks_due_today: number; tasks_overdue: number; appointments_today: number; missed_calls_today: number;
  rating: { avg: number; count: number } | null; currency: string; updated_at: string;
}
export interface Conversation { conversation_id: string; location_name: string; contact_name: string; channel: string; last_message: string; last_direction: 'in' | 'out'; last_at: string; unread: number }
export interface Message { id: string; direction: 'in' | 'out'; channel: string; subject: string | null; body: string; at: string; status: string; error: string | null }
export interface Thread { conversation_id: string; location_id: string; location_name: string; unread: number; contact: { id: string; name: string; phone: string | null; email: string | null }; channels: string[]; messages: Message[] }
export interface Task { id: string; title: string; description: string; due_at: string | null; done: boolean; location_name: string; contact_name: string | null }
export interface Appointment { id: string; title: string; start: string; end: string; status: string; contact_id: string | null; contact_name: string | null; phone: string | null; meeting_url: string | null; address: string | null; calendar_name: string; location_id: string; location_name: string }
export interface Contact { id: string; name: string; email: string | null; phone: string | null; company: string | null; location_id: string; location_name: string }
export interface Deals {
  pipelines: { id: string; name: string; location_name: string; stages: { id: string; name: string; count: number; value_cents: number }[] }[];
  top: { id: string; name: string; value_cents: number; stage_name: string; contact_name: string; location_id: string; location_name: string }[];
}
