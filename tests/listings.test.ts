import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

/** Business listings: comparison, per-directory state, Google sync, the client's report (docs/listings.md). */
Object.assign(process.env, { PGHL_DEFAULT_LANG: 'en', PGHL_DEFAULT_CURRENCY: 'USD', PGHL_DEFAULT_COUNTRY_CODE: '+1', PGHL_ALLOW_PRIVATE_FETCH: '1' });
const { startTestApp } = await import('./helpers.js');
const { setHomeCurrency } = await import('../server/core/region.js');
const { G_CLIENT, createFake } = await import('./oauth-fakes.js');
const { requiredPermission } = await import('../server/core/permissions.js');
const L = await import('../server/services/listings.js');

const week = { mon: [['09:00', '17:00']], tue: [['09:00', '17:00']], wed: [], thu: [['09:00', '12:00'], ['13:00', '17:00']], fri: [['18:00', '02:00']], sat: [], sun: null };
const P = L.cleanProfile({ name: 'Rivera Dental, LLC', phone: '(305) 555-0100', website: 'riveradental.com', street: '120 North Main Street', street2: 'Suite 4', city: 'Miami', region: 'FL', postal_code: '33101', description: 'Family dentist.', hours: week });
const states = (f: { field: string; state: string }[]) => Object.fromEntries(f.map((x) => [x.field, x.state]));

describe('comparing', () => {
  it('knows different spellings of the same facts', () => {
    const f = L.compareText(P, 'Rivera Dental\n4.8 stars\n120 N Main St Ste 4\nMiami, FL 33101\n+1 305.555.0100\nwww.riveradental.com');
    expect(states(f)).toEqual({ name: 'match', phone: 'match', address: 'match', website: 'match' });
  });
  it('says what a listing shows instead', () => {
    const f = L.compareText(P, 'Rivera Dental\n98 Ocean Dr, Miami, FL 33139\n(305) 555-0199\noldsite.com');
    expect(states(f)).toEqual({ name: 'match', phone: 'different', address: 'different', website: 'different' });
    expect(f.map((x) => x.found)).toEqual(['', '(305) 555-0199', '98 Ocean Dr', 'oldsite.com']);
    // The same street in another ZIP code is another place.
    expect(L.compareText(P, '120 N Main St, Orlando, FL 32801').find((x) => x.field === 'address')).toMatchObject({ state: 'different', found: '32801' });
  });
  it('does not call something wrong that is only not there', () => {
    expect(states(L.compareText(P, 'Dentists near you'))).toEqual({ name: 'missing', phone: 'missing', address: 'missing', website: 'missing' });
    // "120 N Main St" inside another number is not the address, "1305 555 0100 22" not the phone.
    expect(states(L.compareText(P, '9120 N Main Street')).address).toBe('different');
  });
  it('leaves out what is not filled in, and the address of a business that comes to the customer', () => {
    expect(L.compareText(L.cleanProfile({ name: 'X' }), 'X').map((f) => f.field)).toEqual(['name']);
    expect(L.compareText({ ...P, hide_address: true }, '').map((f) => f.field)).not.toContain('address');
  });
  it('reads US addresses and refuses broken values', () => {
    expect(L.splitAddress('12 Main St, Suite 4, Miami, FL 33101, USA')).toEqual({ street: '12 Main St', street2: 'Suite 4', city: 'Miami', region: 'FL', postal_code: '33101' });
    expect(L.splitAddress('12 Main St\nMiami, FL 33101')).toMatchObject({ street: '12 Main St', city: 'Miami' });
    expect(L.splitAddress('Hauptstr. 1, Berlin').street).toBe('Hauptstr. 1, Berlin');
    const h = L.cleanHours({ mon: [['25:00', '26:00']], tue: 'x', wed: [], thu: [['13:00', '17:00'], ['09:00', '12:00']] });
    expect(h).toMatchObject({ mon: null, tue: null, wed: [], thu: [['09:00', '12:00'], ['13:00', '17:00']] });
    expect(L.cleanProfile({ website: 'javascript:alert(1)' }).website).not.toMatch(/^javascript/);
  });
  it('writes hours the way Google expects, past midnight too, and keeps days that are not filled in', () => {
    const theirs = L.cleanProfile({ hours: { sun: [['10:00', '14:00']] } });
    const { mask, body } = L.googlePatch(P, ['hours', 'phone'], theirs)!;
    expect(mask).toBe('phoneNumbers.primaryPhone,regularHours');
    const periods = (body.regularHours as any).periods;
    expect(periods).toHaveLength(6);
    expect(periods[4]).toEqual({ openDay: 'FRIDAY', openTime: { hours: 18, minutes: 0 }, closeDay: 'SATURDAY', closeTime: { hours: 2, minutes: 0 } });
    expect(periods[5].openDay).toBe('SUNDAY');
    expect(L.fromGoogle({ regularHours: { periods } }).hours).toEqual({ ...week, sun: [['10:00', '14:00']] });
    expect(L.googlePatch(L.cleanProfile({ name: 'X' }), ['phone', 'address'], theirs)).toBeNull();
    expect((L.googlePatch({ ...P, region: 'PR' }, ['address'], theirs)!.body.storefrontAddress as any).regionCode).toBe('PR');
  });
  it('scores only the directories in use', () => {
    const ok = { status: 'live' as const, findings: [] };
    expect(L.score([])).toBeNull();
    expect(L.score([ok, { status: 'skip', findings: null }])).toBe(100);
    expect(L.score([ok, { status: 'todo', findings: null }])).toBe(50);
  });
});

let web: Server;
let port = 0;
let t: Awaited<ReturnType<typeof startTestApp>>;
const fake = createFake();
let gbp: any = { name: 'locations/222', title: 'Rivera Dental', phoneNumbers: { primaryPhone: '(305) 555-0199', additionalPhones: ['(305) 555-0111'] }, websiteUri: 'https://riveradental.com/', storefrontAddress: { addressLines: ['120 N Main St', 'Ste 4'], locality: 'Miami', administrativeArea: 'FL', postalCode: '33101' }, metadata: { mapsUri: 'https://maps.google.com/?cid=1' } };
const patches: { mask: string; body: any }[] = [];
beforeAll(async () => {
  web = createServer((_q, r) => r.end('<h1>Rivera Dental, LLC</h1><a href="tel:+13055550100">Call us</a><p>120 N. Main St.</p><p>Miami, FL&nbsp;33101</p>'));
  await new Promise<void>((r) => web.listen(0, '127.0.0.1', r));
  port = (web.address() as AddressInfo).port;
  setHomeCurrency('USD');
  t = await startTestApp();
  await t.setup();
  setHomeCurrency('USD');
  t.app.services.oauthFetch = (async (url: any, init: any = {}) => {
    const u = new URL(String(url));
    if (u.hostname !== 'mybusinessbusinessinformation.googleapis.com' || u.pathname !== '/v1/locations/222') return fake.fetch(url, init);
    if (init.method === 'PATCH') {
      const body = JSON.parse(init.body);
      patches.push({ mask: u.searchParams.get('updateMask')!, body });
      gbp = { ...gbp, ...body, phoneNumbers: { ...gbp.phoneNumbers, ...body.phoneNumbers }, metadata: { ...gbp.metadata, hasPendingEdits: true } };
    }
    return new Response(JSON.stringify(gbp), { headers: { 'content-type': 'application/json' } });
  }) as typeof fetch;
});
afterAll(async () => {
  delete process.env.PGHL_ALLOW_PRIVATE_FETCH;
  setHomeCurrency('EUR');
  web.close();
  await t.close();
});
const at = (r: any, k: string) => r.data.items.find((i: any) => i.key === k);

describe('the account', () => {
  it('starts with what the settings know and shows the general directories', async () => {
    const r = await t.api.get('/api/listings');
    expect(r.data).toMatchObject({ saved: false, score: 0, report_url: '' });
    expect(r.data.items.filter((i: any) => i.status !== 'skip').map((i: any) => i.key)).toEqual(['google', 'apple', 'bing', 'yelp', 'facebook', 'nextdoor', 'bbb', 'yellowpages']);
    expect((await t.api.put('/api/listings/profile', { name: ' ' })).status).toBe(400);
  });
  it('compares pasted text, and again when the business details change', async () => {
    let r = await t.api.put('/api/listings/profile', P);
    expect(r.data).toMatchObject({ saved: true, address: '120 North Main Street Suite 4, Miami, FL 33101' });
    expect(at(r, 'yelp').search_url).toContain('find_desc=Rivera%20Dental%2C%20LLC');
    r = await t.api.post('/api/listings/yelp/check', { text: 'Rivera Dental (305) 555-0100 120 N Main St Miami FL 33101 riveradental.com' });
    expect(at(r, 'yelp')).toMatchObject({ status: 'live', stale: false });
    expect(at(r, 'yelp').findings.every((f: any) => f.state === 'match')).toBe(true);
    r = await t.api.put('/api/listings/profile', { ...P, phone: '(305) 555-0177' });
    expect(at(r, 'yelp').findings.find((f: any) => f.field === 'phone')).toMatchObject({ state: 'different', found: '(305) 555-0100' });
    expect(r.data.counts.wrong).toBe(1);
    await t.api.put('/api/listings/profile', P);
  });
  it('checks its inputs', async () => {
    expect((await t.api.patch('/api/listings/nope', { status: 'live' })).status).toBe(404);
    expect((await t.api.patch('/api/listings/constructor', { status: 'live' })).status).toBe(404);
    expect((await t.api.patch('/api/listings/bing', { status: 'x' })).status).toBe(400);
    expect((await t.api.patch('/api/listings/bing', { url: 'nonsense' })).status).toBe(400);
    expect(at(await t.api.patch('/api/listings/bing', { status: 'claiming', url: 'bing.com/maps/1', note: 'Owner: Ana' }), 'bing')).toMatchObject({ status: 'claiming', url: 'https://bing.com/maps/1', note: 'Owner: Ana' });
    expect(requiredPermission('POST', '/api/listings/google/publish')).toBe('settings');
    expect(requiredPermission('GET', '/api/listings')).toBe('reviews');
  });
  it('checks the own website', async () => {
    await t.api.put('/api/listings/profile', { ...P, website: `http://127.0.0.1:${port}/` });
    const r = await t.api.post('/api/listings/website-check');
    expect(states(r.data.findings)).toEqual({ name: 'match', phone: 'match', address: 'match' });
    await t.api.put('/api/listings/profile', P);
  });
});

describe('Google', () => {
  it('needs the connected Business Profile', async () => {
    expect((await t.api.post('/api/listings/google/sync')).status).toBe(409);
    await t.api.put('/api/agency/oauth', { google: G_CLIENT });
    const f = fake.authorize((await t.api.post('/api/oauth/start', { provider: 'google', purpose: 'business', location_id: t.api.location })).data.url);
    await t.api.get(`/oauth/google/callback?code=${f.code}&state=${encodeURIComponent(f.state)}`);
    expect((await t.api.put('/api/google-reviews/business', { account: 'accounts/111', location: 'locations/222' })).data.ready).toBe(true);
  });
  it('reads the listing and names the differences', async () => {
    const r = await t.api.post('/api/listings/google/sync');
    expect(at(r, 'google')).toMatchObject({ status: 'live', url: 'https://maps.google.com/?cid=1' });
    expect(states(at(r, 'google').findings)).toEqual({ name: 'different', phone: 'different', address: 'different', website: 'match', hours: 'missing', description: 'missing' });
  });
  it('changes exactly the chosen fields', async () => {
    expect((await t.api.post('/api/listings/google/publish', { fields: [] })).status).toBe(400);
    expect(patches).toHaveLength(0);
    const r = await t.api.post('/api/listings/google/publish', { fields: ['phone', 'evil'] });
    expect(patches).toEqual([{ mask: 'phoneNumbers.primaryPhone', body: { phoneNumbers: { primaryPhone: '(305) 555-0100' } } }]);
    expect(r.data.pending).toBe(true);
    expect(states(at(r, 'google').findings)).toMatchObject({ phone: 'match', name: 'different' });
  });
  it('fills only empty fields from Google unless told otherwise', async () => {
    await t.api.put('/api/listings/profile', { ...P, website: '', phone: '(305) 555-0177' });
    expect((await t.api.post('/api/listings/google/import', {})).data.profile).toMatchObject({ website: 'https://riveradental.com/', phone: '(305) 555-0177' });
    expect((await t.api.post('/api/listings/google/import', { all: true })).data.profile).toMatchObject({ phone: '(305) 555-0100', street: '120 N Main St', hours: P.hours });
    await t.api.put('/api/listings/profile', P);
  });
});

describe('tasks and report', () => {
  it('makes one task per open directory, once', async () => {
    const r = await t.api.post('/api/listings/tasks');
    expect(r.data.created).toBe(7);
    expect((await t.api.post('/api/listings/tasks')).data.created).toBe(0);
    const titles = t.app.db.all('SELECT title FROM tasks').map((x: any) => x.title);
    expect(titles).toContain('Correct the Google listing');
    expect(titles).toContain('Finish verifying the Bing Places listing');
    expect(titles).not.toContain('Correct the Yelp listing');
  });
  it('shows the client a page in their language, without notes', async () => {
    await t.api.put('/api/listings/profile', { ...P, name: 'Rivera <b>Dental</b>' });
    const url = new URL((await t.api.get('/api/listings')).data.report_url);
    let r = await fetch(t.base + url.pathname);
    let page = await r.text();
    expect(r.headers.get('x-robots-tag')).toContain('noindex');
    expect(page).toContain('Business listings report');
    expect(page).toContain('Rivera &lt;b&gt;');
    expect(page).not.toContain('Owner: Ana');
    expect(page).not.toContain('Zocdoc');
    await t.api.patch('/api/location', { settings: { content_lang: 'es' } });
    page = await (await fetch(t.base + url.pathname)).text();
    expect((await fetch(`${t.base}/listings-report/${'x'.repeat(24)}`)).status).toBe(404);
    expect(page).toContain('Informe de directorios');
    expect(page).toContain('Pendiente de verificación');
  });
  it('keeps accounts apart', async () => {
    const other = (await t.api.post('/api/locations', { name: 'Other' })).data.id;
    const mine = t.api.location;
    t.api.setLocation(other);
    const r = await t.api.get('/api/listings');
    t.api.setLocation(mine);
    expect(r.data).toMatchObject({ saved: false, profile: { name: 'Other', phone: '' }, counts: { live: 0 } });
    expect(t.app.db.get('SELECT COUNT(*) AS n FROM listing_profiles')!.n).toBe(1);
  });
});
