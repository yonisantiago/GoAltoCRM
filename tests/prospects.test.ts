import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

/** Lead finder: search, list, website check, report page, first email and its limits (docs/prospects.md). */
Object.assign(process.env, { PGHL_DEFAULT_LANG: 'en', PGHL_DEFAULT_CURRENCY: 'USD', PGHL_DEFAULT_COUNTRY_CODE: '+1', PGHL_ALLOW_PRIVATE_FETCH: '1' });
const { startTestApp } = await import('./helpers.js');
const { setHomeCurrency } = await import('../server/core/region.js');
const { emailIn, judge, problems } = await import('../server/services/prospect-audit.js');
const { INDUSTRIES, buildQuery, forgetFailures, overpassServers, parseResults, searchBusinesses } = await import('../server/services/prospect-search.js');
const { DAILY_EMAILS } = await import('../server/modules/prospects.js');

const GOOD = `<!doctype html><html><head><title>Rivera Dental – Family dentist in Miami</title><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="Checkups, cleanings and crowns for the whole family in Miami. Book online."><script type="application/ld+json">{}</script></head><body><h1>Rivera Dental</h1><p>${'Friendly care for the whole family. '.repeat(20)}</p><a href="tel:+13055550100">Call</a><a href="/book-now">Book now</a><form><input type="email"><textarea></textarea></form><a href="https://instagram.com/riveradental">Instagram</a><footer>© 2019-${new Date().getFullYear()} Rivera</footer></body></html>`;
const WEAK = `<html><head><title>Home</title></head><body><p>${'We fix pipes in the city. '.repeat(20)}</p><a href="/contact-us">Contact</a><p>Copyright 2014 Pipes</p></body></html>`;
let web: Server;
let port = 0;
let asked: string[] = [];
let full = 0;
const OSM = { elements: [
  { type: 'node', id: 1, lat: 1, lon: 1, tags: { name: 'Pipe Pros', craft: 'plumber', phone: '+1 305-555-0101', website: 'SITE/weak', 'addr:housenumber': '12', 'addr:street': 'Main St', 'addr:city': 'Miami', 'addr:postcode': '33101' } },
  { type: 'way', id: 2, center: { lat: 1, lon: 1 }, tags: { name: 'Pipe Pros', craft: 'plumber', phone: '305-555-0101' } },
  { type: 'node', id: 3, tags: { name: 'Big Chain Plumbing', 'brand:wikidata': 'Q1' } },
  { type: 'node', id: 4, tags: { name: 'Solo Plumbing' } },
  { type: 'node', id: 5, tags: { craft: 'plumber' } },
] };

let t: Awaited<ReturnType<typeof startTestApp>>;
beforeAll(async () => {
  web = createServer((req, res) => {
    if (req.url === '/full') (full++, res.end('<html>The server is currently overloaded. Please try again later.</html>'));
    else if (req.url === '/slow') (res.setHeader('content-type', 'application/json'), res.end('{"elements":[],"remark":"runtime error: Query timed out in \\"query\\" at line 1 after 40 seconds."}'));
    else if (req.url === '/broken') (res.statusCode = 500), res.end('x');
    else if (req.method === 'POST') {
      let b = '';
      req.on('data', (c) => (b += c)).on('end', () => (asked.push(new URLSearchParams(b).get('data')!), res.setHeader('content-type', 'application/json'), res.end(JSON.stringify(OSM).replace('SITE', `http://127.0.0.1:${port}`))));
    } else if (req.url === '/blocked') (res.statusCode = 403), res.end('no');
    else if (req.url === '/contact-us') res.end('<a href="mailto:office@pipepros.test">Mail</a>');
    else res.end(req.url === '/weak' ? WEAK : GOOD);
  });
  await new Promise<void>((r) => web.listen(0, '127.0.0.1', r));
  port = (web.address() as AddressInfo).port;
  process.env.PGHL_OVERPASS_URL = `http://127.0.0.1:${port}/api`;
  setHomeCurrency('USD');
  t = await startTestApp();
  await t.setup();
  setHomeCurrency('USD');
});
afterAll(async () => {
  delete process.env.PGHL_ALLOW_PRIVATE_FETCH;
  delete process.env.PGHL_OVERPASS_URL;
  setHomeCurrency('EUR');
  web.close();
  await t.close();
});

describe('search data', () => {
  it('asks for one city in one state and cannot be broken out of', () => {
    const q = buildQuery('plumber', 'St. Petersburg", evil[', 'fl');
    expect(q).toContain('"ISO3166-2"="US-FL"');
    expect(q).toContain('St\\\\. Petersburg\\", evil\\\\[');
    expect(buildQuery('dentist', 'Ponce', 'PR')).toContain('"ISO3166-1"="PR"');
    expect(() => buildQuery('x', 'Miami', 'FL')).toThrow();
    for (const i of Object.values(INDUSTRIES)) for (const tag of i.tags) expect(tag).toMatch(/^[a-z:]+=[a-z_]+$/);
  });
  it('merges doubles and leaves out chains and nameless places', () => {
    expect(parseResults(OSM).map((x) => [x.name, x.street])).toEqual([['Pipe Pros', '12 Main St'], ['Solo Plumbing', '']]);
  });
});

describe('several search servers', () => {
  const use = (...paths: string[]) => {
    forgetFailures();
    process.env.PGHL_OVERPASS_URL = paths.map((p) => `http://127.0.0.1:${port}/${p}`).join(', ');
  };
  afterAll(() => {
    use('api');
    asked = [];
  });

  it('asks the next one when one is overloaded, timed out or broken, and the failed one last for a while', async () => {
    for (const bad of ['full', 'slow', 'broken']) {
      use(bad, 'api');
      expect((await searchBusinesses('plumber', 'Miami', 'FL')).map((x) => x.name), bad).toEqual(['Pipe Pros', 'Solo Plumbing']);
    }
    use('full', 'api');
    full = 0;
    await searchBusinesses('plumber', 'Miami', 'FL');
    await searchBusinesses('plumber', 'Tampa', 'FL');
    expect(full).toBe(1);
  });
  it('says so when all of them are busy or down', async () => {
    use('full', 'broken');
    await expect(searchBusinesses('plumber', 'Miami', 'FL')).rejects.toThrow('ausgelastet');
    use('broken');
    await expect(searchBusinesses('plumber', 'Miami', 'FL')).rejects.toThrow('nicht erreichbar');
  });
  it('starts with two public servers, or only yours', () => {
    use('api');
    expect(overpassServers('FL')).toEqual([`http://127.0.0.1:${port}/api`]);
    delete process.env.PGHL_OVERPASS_URL;
    expect(overpassServers('FL')).toEqual(['https://ovp.dresel.systems/api-na/interpreter', 'https://overpass.private.coffee/api/interpreter']);
    expect(overpassServers('PR')[0]).toContain('/api-ca/');
    expect(overpassServers('gu')[0]).toContain('/api-oc/');
  });
});

describe('website check', () => {
  it('tells a good page from a weak one and never guesses', () => {
    const good = judge(GOOD, { url: 'https://rivera.test/', ms: 300 });
    expect(good.score).toBe(100);
    expect(good.phone).toBe('+13055550100');
    const weak = judge(WEAK, { url: 'http://pipes.test/', ms: 4000 });
    expect(problems(weak).slice(0, 2)).toEqual(['mobile', 'https']);
    expect(weak.score).toBeLessThan(40);
    const app = judge('<html><head><title>Bright Smiles Dental</title><meta name="viewport" content="width=device-width"></head><body><div id="root"></div><script src="/a.js"></script></body></html>', { url: 'https://spa.test/', ms: 100 });
    expect(app.checks.find((c) => c.key === 'booking')!.state).toBe('unknown');
  });
  it('takes the address the business shows, not a placeholder', () => {
    expect(emailIn('<a href="mailto:info@smile.test?subject=x">x</a>', 'www.smile.test')).toBe('info@smile.test');
    expect(emailIn('user@example.com logo@2x.png a@sentry.io', 'smile.test')).toBe('');
  });
});

describe('from search to first email', () => {
  let pid = '';
  it('searches, saves and does not double', async () => {
    expect((await t.api.post('/api/prospects/search', { industry: 'plumber', city: 'Miami', region: 'Florida' })).status).toBe(400);
    const r = await t.api.post('/api/prospects/search', { industry: 'plumber', city: 'Miami', region: 'fl' });
    expect(r.data.results).toHaveLength(2);
    await t.api.post('/api/prospects/search', { industry: 'plumber', city: 'miami', region: 'FL' });
    expect(asked).toHaveLength(1);
    expect((await t.api.post('/api/prospects', { items: r.data.results, industry: 'plumber', source: 'osm' })).data).toEqual({ added: 2, known: 0 });
    expect((await t.api.post('/api/prospects', { items: r.data.results, source: 'osm' })).data).toEqual({ added: 0, known: 2 });
    const csv = 'Business Name,Phone,Website,State\nGables Dental,305-555-0199,gables.test,FL\n"Smith, Law",,,FL\n,,,\n';
    expect((await t.api.post('/api/prospects/import', { csv })).data).toEqual({ added: 2, known: 0 });
    expect((await t.api.post('/api/prospects/import', { csv: 'a,b\n1,2' })).status).toBe(400);
    const list = (await t.api.get('/api/prospects')).data;
    expect(list.counts.new).toBe(4);
    pid = list.items.find((x: any) => x.name === 'Pipe Pros').id;
  });

  it('checks the website and shows the report without a login', async () => {
    expect((await t.api.get(`/api/prospects/${pid}/email`)).status).toBe(400);
    const a = await t.api.post(`/api/prospects/${pid}/audit`);
    expect(a.status, JSON.stringify(a.data)).toBe(200);
    expect(a.data.email).toBe('office@pipepros.test');
    const page = await (await t.api.raw(new URL(a.data.report_url).pathname)).text();
    expect(page).toContain('Website report');
    expect(page).toContain('The page is not set up for phones');
    expect((await t.api.raw('/website-report/aaaaaaaaaaaaaaaaaaaaaaaa')).status).toBe(404);
    expect((await t.api.get('/api/prospects')).data.items.find((x: any) => x.id === pid).report_views).toBe(1);
    const blocked = (await t.api.post('/api/prospects', { name: 'Closed Door', website: `http://127.0.0.1:${port}/blocked` })).data;
    expect(blocked.added).toBe(1);
    const b = (await t.api.get('/api/prospects?q=closed')).data.items[0];
    expect((await t.api.post(`/api/prospects/${b.id}/audit`)).status).toBe(422);
  });

  it('sends one email with address and unsubscribe link, within the rules', async () => {
    const d = (await t.api.get(`/api/prospects/${pid}/email`)).data;
    expect(d.body).toContain('The page is not set up for phones');
    expect(d.body).toContain('/website-report/');
    const send = () => t.api.post(`/api/prospects/${pid}/email`, { subject: d.subject, body: d.body });
    expect((await send()).data.error).toContain('Postanschrift');
    await t.api.patch('/api/location', { address: '100 Main St, Miami, FL 33101' });
    const ok = await send();
    expect(ok.status, JSON.stringify(ok.data)).toBe(200);
    expect(ok.data.status).toBe('contacted');
    const c = t.app.db.get<any>('SELECT * FROM contacts WHERE id = ?', ok.data.contact_id)!;
    expect(c).toMatchObject({ company: 'Pipe Pros', email: 'office@pipepros.test' });
    // unsubscribed: never again
    t.app.db.run('UPDATE contacts SET dnd = 1 WHERE id = ?', c.id);
    expect((await send()).status).toBe(422);
    t.app.db.run('UPDATE contacts SET dnd = 0 WHERE id = ?', c.id);
    for (let i = 1; i < DAILY_EMAILS; i++) t.app.db.insert('prospect_sends', { id: `s${i}`, location_id: t.api.location, prospect_id: pid, sent_at: new Date().toISOString() });
    expect((await send()).status).toBe(429);
    await t.api.patch(`/api/prospects/${pid}`, { status: 'no' });
    expect((await send()).status).toBe(409);
  });

  it('moves an answer on and makes a deal', async () => {
    await t.api.patch(`/api/prospects/${pid}`, { status: 'contacted' });
    const p = (await t.api.get('/api/prospects?q=pipe')).data.items[0];
    t.app.events.emit(t.api.location, 'message.inbound', { contactId: p.contact_id, message: { channel: 'email' } });
    expect((await t.api.get('/api/prospects?q=pipe')).data.items[0].status).toBe('replied');
    const r = await t.api.post(`/api/prospects/${pid}/contact`, { deal: true });
    expect(r.data.deal_id).toBeTruthy();
    expect((await t.api.post(`/api/prospects/${pid}/contact`, { deal: true })).data.deal_id).toBeNull();
  });
});
