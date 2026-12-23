import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

/** What the phone app shows and sends on an English installation (mobile/, docs/ios-app.md). */
Object.assign(process.env, { PGHL_DEFAULT_LANG: 'en', PGHL_DEFAULT_CURRENCY: 'USD', PGHL_DEFAULT_COUNTRY_CODE: '+1' });
const { startTestApp } = await import('./helpers.js');
const { minimalMessage } = await import('../server/services/native-push.js');
let t: Awaited<ReturnType<typeof startTestApp>>;
let token = '';
beforeAll(async () => {
  t = await startTestApp();
  await t.setup();
  token = (await t.api.post('/api/mobile/pair', { device_name: 'Yoni’s iPhone', platform: 'ios', app_version: '1.0.0' })).data.token;
});
afterAll(() => t.close());
const app = async (method: string, path: string, body?: unknown) => {
  const r = await fetch(t.base + path, { method, headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json', 'x-pghl-lang': 'en' }, body: body ? JSON.stringify(body) : undefined });
  return { status: r.status, data: (await r.json()) as any };
};

describe('phone app in English', () => {
  it('names notifications in the language of the installation', () => {
    expect(minimalMessage({ kind: 'messages' }, 'generic', 'en').title).toBe('New message');
    expect(minimalMessage({ kind: 'tasks' }, 'generic', 'es').title).toBe('Tarea nueva');
    expect(minimalMessage({ kind: 'tasks' }).title).toBe('Neue Aufgabe');
    expect(minimalMessage({ kind: 'constructor' }, 'generic', 'en').title).toBe('New message');
  });
  it('writes to customers without German', async () => {
    const c = (await t.api.post('/api/contacts', { first_name: 'Ana', email: 'ana@example.com' })).data;
    await t.api.post('/api/messages', { contact_id: c.id, channel: 'email', subject: 'Hi', body: 'Hello' });
    const conv = (await app('GET', '/api/mobile/inbox')).data[0].conversation_id;
    expect((await app('POST', `/api/mobile/conversations/${conv}/reply`, { body: 'See you Thursday' })).data.subject).toBe('Message from Testfirma');
    expect((await app('POST', '/api/mobile/capture', { text: 'Call Ana', location_id: t.api.location })).data).toMatchObject({ kind: 'task', item: { title: 'Call Ana' } });
    expect((await app('POST', '/api/mobile/share', { location_id: t.api.location, url: 'https://example.com/x' })).status).toBe(200);
    expect(t.app.db.get(`SELECT title FROM tasks WHERE title LIKE 'Shared:%'`)).toBeTruthy();
  });
  it('signs the device out for good', async () => {
    expect((await app('DELETE', '/api/mobile/push-token')).status).toBe(200);
    expect((await app('POST', '/api/mobile/logout')).status).toBe(200);
    expect((await app('GET', '/api/mobile/me')).status).toBe(401);
  });
  it('uses only routes the server has', () => {
    const files = ['src/session.tsx', 'src/push.ts', 'app/(tabs)/home.tsx', 'app/(tabs)/inbox.tsx', 'app/(tabs)/tasks.tsx', 'app/(tabs)/calendar.tsx', 'app/conversation/[id].tsx', 'app/contacts.tsx', 'app/deals.tsx', 'app/new-task.tsx', 'app/new-contact.tsx', 'app/capture.tsx', 'app/settings.tsx', 'app/signin.tsx'];
    const text = files.map((f) => readFileSync(new URL(`../mobile/${f}`, import.meta.url), 'utf8')).join('\n');
    const paths = [...new Set([...text.matchAll(/\/api\/[a-z]+\/[a-z-]+/g)].map((m) => m[0]))];
    expect(paths.length).toBeGreaterThan(9);
    for (const p of paths) expect(['GET', 'POST', 'DELETE'].some((m) => [p, `${p}/x`, `${p}/x/reply`].some((q) => t.app.router.match(m, q))), p).toBe(true);
  });
});
