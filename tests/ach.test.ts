import { afterAll, beforeAll, describe, expect, it } from 'vitest';

/** Bank payments in the United States: account checks, NACHA files, authorizations and returns (docs/ach.md). */

const US = { PGHL_DEFAULT_LANG: 'en', PGHL_DEFAULT_CURRENCY: 'USD', PGHL_DEFAULT_COUNTRY_CODE: '+1', PGHL_DEFAULT_TIMEZONE: 'America/New_York' };
Object.assign(process.env, US);

const { startTestApp } = await import('./helpers.js');
await import('../server/core/ach-terms.js');
const { achAccount, achFile, companyIdCheck, fedHolidays, isFedDay } = await import('../server/services/ach.js');
const { homeMoney, routingOk, setHomeCurrency } = await import('../server/core/region.js');
const { parseBankDate } = await import('../server/services/acc-bank.js');

let t: Awaited<ReturnType<typeof startTestApp>>;
const ROUTING = '021000021';
const contact = async (first: string, extra: Record<string, unknown> = {}) => (await t.api.post('/api/contacts', { first_name: first, last_name: 'Miller', email: `${first.toLowerCase()}@example.com`, ...extra })).data.id as string;
async function invoice(contactId: string, cents: number) {
  const r = await t.api.post('/api/invoices', { contact_id: contactId, title: 'Website', items: [{ name: 'Design', qty: 1, price_cents: cents, tax_rate: 0 }] });
  expect(r.status, JSON.stringify(r.data)).toBe(200);
  const f = await t.api.post(`/api/invoices/${r.data.id}/finalise`, {});
  expect(f.status, JSON.stringify(f.data)).toBe(200);
  return (await t.api.get(`/api/invoices/${r.data.id}`)).data;
}
const form = (body: Record<string, string>) => ({ method: 'POST', redirect: 'manual' as const, headers: { 'content-type': 'application/x-www-form-urlencoded', 'user-agent': 'vitest-browser' }, body: new URLSearchParams(body).toString() });

/** Reads a NACHA file back by its positions and checks counts, hashes and totals the way a bank does. */
function readNacha(text: string) {
  const lines = text.trimEnd().split('\n');
  expect(lines.length % 10).toBe(0);
  for (const l of lines) expect(l).toMatch(/^[\x20-\x7e]{94}$/);
  const at = (l: string, a: number, b: number) => l.slice(a - 1, b);
  expect(lines[0].slice(0, 3)).toBe('101');
  expect(at(lines[0], 35, 40)).toBe('094101');
  const batches: { sec: string; service: string; date: string; entries: { code: string; routing: string; account: string; cents: number; id: string; name: string; web: string }[] }[] = [];
  let hash = 0;
  const sum = { d: 0, c: 0 };
  let fileControl = '';
  for (const l of lines) {
    if (l[0] === '5') batches.push({ sec: at(l, 51, 53), service: at(l, 2, 4), date: at(l, 70, 75), entries: [] });
    if (l[0] === '6') {
      const e = { code: at(l, 2, 3), routing: at(l, 4, 12), account: at(l, 13, 29).trim(), cents: Number(at(l, 30, 39)), id: at(l, 40, 54).trim(), name: at(l, 55, 76).trim(), web: at(l, 77, 78).trim() };
      expect(at(l, 80, 87)).toBe(ROUTING.slice(0, 8));
      batches.at(-1)!.entries.push(e);
      hash += Number(e.routing.slice(0, 8));
      if ('78'.includes(e.code[1])) sum.d += e.cents;
      else sum.c += e.cents;
    }
    if (l[0] === '8') {
      const b = batches.at(-1)!;
      expect(Number(at(l, 5, 10))).toBe(b.entries.length);
      expect(Number(at(l, 11, 20))).toBe(b.entries.reduce((n, e) => n + Number(e.routing.slice(0, 8)), 0) % 1e10);
      expect(Number(at(l, 21, 32)) + Number(at(l, 33, 44))).toBe(b.entries.reduce((n, e) => n + e.cents, 0));
    }
    if (l[0] === '9' && !fileControl) fileControl = l;
  }
  expect(Number(at(fileControl, 2, 7))).toBe(batches.length);
  expect(Number(at(fileControl, 8, 13))).toBe(lines.length / 10);
  expect(Number(at(fileControl, 14, 21))).toBe(batches.reduce((n, b) => n + b.entries.length, 0));
  expect(Number(at(fileControl, 22, 31))).toBe(hash % 1e10);
  expect(Number(at(fileControl, 32, 43))).toBe(sum.d);
  expect(Number(at(fileControl, 44, 55))).toBe(sum.c);
  return { head: lines[0], batches, sum };
}

beforeAll(async () => {
  setHomeCurrency('USD');
  t = await startTestApp();
  await t.setup();
  setHomeCurrency('USD');
  await t.api.put('/api/invoice-settings', { street: '100 Main St', postal_code: '33101', city: 'Miami, FL', country: 'US', contact_email: 'billing@example.com', bank: 'Chase', routing: ROUTING, account: '1234567890', pay_note: 'Zelle: pay@example.com' });
});
afterAll(() => {
  setHomeCurrency('EUR');
  return t.close();
});

describe('rules', () => {
  it('checks routing numbers, accounts, company IDs and Federal Reserve days', () => {
    expect(routingOk('021000021') && routingOk('121000358')).toBe(true);
    expect(routingOk('021000022') || routingOk('12100035')).toBe(false);
    expect(achAccount('021000021 / 1234-5678 savings')).toMatchObject({ ok: true, key: '021000021/12345678/S' });
    expect(achAccount('021000021').ok).toBe(false);
    expect(companyIdCheck('12-3456789').normalized).toBe('1123456789');
    expect(companyIdCheck('123').valid).toBe(false);
    // the Fed's published holidays; 4 July 2026 is a Saturday, so banks are open that Friday
    expect(fedHolidays(2026)).toEqual(['2026-01-01', '2026-01-19', '2026-02-16', '2026-05-25', '2026-06-19', '2026-07-04', '2026-09-07', '2026-10-12', '2026-11-11', '2026-11-26', '2026-12-25']);
    expect(isFedDay('2026-07-03')).toBe(true);
    expect(isFedDay('2027-07-05')).toBe(false);
    expect(parseBankDate('12/31/2026')).toBe('2026-12-31');
  });

  it('says ACH where the texts say SEPA', () => {
    expect(homeMoney('No SEPA direct debit with this mandate yet.')).toBe('No ACH debit with this authorization yet.');
    expect(homeMoney('Falta el IBAN del mandato')).toBe('Falta el número de cuenta del permiso ACH');
    expect(homeMoney('{{mandate_reference}} of the mandate')).toBe('{{mandate_reference}} of the authorization');
  });

  it('writes a balanced file and refuses an amount that does not fit', () => {
    const base = { kind: 'debit' as const, destination: ROUTING, destination_name: 'Chase', origin: '1123456789', company_name: 'Acme', company_id: '1123456789', odfi: ROUTING, effective: '2026-12-28', created: new Date('2026-12-23T15:04:00Z'), timezone: 'America/New_York', modifier: 'A', offset: '021000021/999888777/C' };
    const f = readNacha(achFile({ ...base, entries: [{ sec: 'PPD', account: '121000358/12345678/S', amount_cents: 12_345, id: 'INV-1', name: 'José Núñez' }, { sec: 'CCD', account: '021000021/555/C'.replace('555', '55555'), amount_cents: 100, id: 'INV-2', name: 'Acme & Sons' }] }).text);
    expect(f.head.slice(3, 34)).toBe(' 02100002111234567892612231004A');
    expect(f.batches.map((b) => [b.sec, b.service])).toEqual([['PPD', '225'], ['CCD', '225'], ['CCD', '220']]);
    expect(f.batches[0].entries[0]).toMatchObject({ code: '37', routing: '121000358', account: '12345678', cents: 12_345, name: 'JOSE NUNEZ' });
    expect(f.sum).toEqual({ d: 12_445, c: 12_445 });
    expect(() => achFile({ ...base, entries: [{ sec: 'PPD', account: '121000358/12345678/S', amount_cents: 1e10, id: '', name: 'x' }] })).toThrow();
  });
});

describe('from the authorization to the return', () => {
  let runId = '';
  it('asks for bank details in US form', async () => {
    const before = (await t.api.get('/api/sepa/overview')).data;
    expect(before.ready).toBe(false);
    expect((await t.api.put('/api/sepa/settings', { routing: '021000022', account: '1234567' })).status).toBe(400);
    const s = await t.api.put('/api/sepa/settings', { creditor_id: '12-3456789', return_fee_cents: 2500 });
    expect(s.data.settings).toMatchObject({ creditor_id: '1123456789', prenotify_days: 10, mandate_prefix: 'ACH-' });
    expect((await t.api.get('/api/sepa/overview')).data).toMatchObject({ ready: true, creditor: { iban_masked: '•••• 7890' } });
  });

  it('collects an authorization online and sends a copy', async () => {
    const c = await contact('Ann');
    const req = await t.api.post('/api/sepa/mandates/request', { contact_id: c });
    expect(req.status, JSON.stringify(req.data)).toBe(200);
    const path = new URL(req.data.capture_url).pathname;
    const page = await (await fetch(t.base + path)).text();
    expect(page).toContain('ACH debit authorization');
    expect(page).toContain('Routing number');
    expect(page).toContain('at least 10 days in advance');
    expect(page).toContain('returned-payment fee of $25.00');
    expect(page).not.toMatch(/SEPA|IBAN|Mandat|Lastschrift/);
    const hash = /name="text_hash" value="([^"]+)"/.exec(page)![1];
    const bad = await fetch(t.base + path, form({ text_hash: hash, agree: '1', holder: 'Ann Miller', routing: '111111111', account: '12345678' }));
    expect(await bad.text()).toContain('That routing number is not valid');
    const ok = await fetch(t.base + path, form({ text_hash: hash, agree: '1', holder: 'Ann Miller', routing: '121000358', account: '12345678', account_type: 'savings' }));
    expect(ok.status).toBe(303);
    expect(await (await fetch(t.base + path)).text()).toContain('Thank you, authorization saved');
    const m = (await t.api.get(`/api/sepa/mandates/${req.data.id}`)).data;
    expect(m).toMatchObject({ status: 'active', iban: '121000358/12345678/S', expires_on: null });
    const f = readNacha((await t.api.get(`/api/sepa/mandates/${req.data.id}/prenote`)).data);
    expect(f.batches[0]).toMatchObject({ sec: 'WEB' });
    expect(f.batches[0].entries[0]).toMatchObject({ code: '38', cents: 0, web: 'R' });
    await invoice(c, 150_000);
  });

  it('debits invoices with a NACHA file and takes a return back', async () => {
    const b = await contact('Bob', { company: 'Bob LLC' });
    const m = await t.api.post('/api/sepa/mandates', { contact_id: b, holder: 'Bob LLC', routing: ROUTING, account: '55-5555', scheme: 'B2B', signed_at: '2026-01-15' });
    expect(m.status, JSON.stringify(m.data)).toBe(200);
    const inv = await invoice(b, 9_950);
    const cands = (await t.api.get('/api/sepa/candidates')).data;
    expect(cands.items).toHaveLength(2);
    const run = await t.api.post('/api/sepa/runs', { invoice_ids: cands.items.map((c: any) => c.invoice_id), collection_date: cands.earliest });
    expect(run.status, JSON.stringify(run.data)).toBe(200);
    const sub = await t.api.post(`/api/sepa/runs/${run.data.id}/submit`, {});
    expect(sub.status, JSON.stringify(sub.data)).toBe(200);
    runId = run.data.id;
    const res = await t.api.get(`/api/sepa/runs/${runId}/xml`);
    expect(res.headers.get('content-disposition')).toMatch(/ACH-debits-.*\.ach/);
    const f = readNacha(res.data);
    expect(f.batches.map((x) => x.sec)).toEqual(['WEB', 'CCD']);
    expect(f.batches[1].entries[0]).toMatchObject({ code: '27', account: '555555', cents: 9_950, name: 'BOB LLC' });
    expect(f.batches[0].date).toBe(cands.earliest.slice(2).replace(/-/g, ''));
    const item = sub.data.items.find((x: any) => x.invoice_id === inv.id);
    await t.api.post(`/api/sepa/items/${item.id}/paid`, {});
    expect((await t.api.get(`/api/invoices/${inv.id}`)).data.status).toBe('paid');
    expect((await t.api.post(`/api/sepa/items/${item.id}/return`, { code: 'AM04' })).status).toBe(400);
    const ret = await t.api.post(`/api/sepa/items/${item.id}/return`, { code: 'R02', fee_cents: 2500, fee_invoice: true });
    expect(ret.status, JSON.stringify(ret.data)).toBe(200);
    expect((await t.api.get(`/api/invoices/${inv.id}`)).data.status).not.toBe('paid');
    expect((await t.api.get(`/api/sepa/mandates/${m.data.id}`)).data.status).toBe('revoked');
    const fee = (await t.api.get(`/api/invoices/${ret.data.fee_invoice_id}`)).data;
    expect(JSON.stringify(fee)).toContain('Returned-payment fee for invoice');
  });

  it('pays people and companies from the own account', async () => {
    const r = await t.api.post('/api/sepa/transfers', { lines: [{ name: 'Cleaner', routing: '121000358', account: '777777', scheme: 'CORE', amount_cents: 20_000, reference: 'June' }, { name: 'Supplies Inc', routing: ROUTING, account: '888888', account_type: 'savings', amount_cents: 5_000 }] });
    expect(r.status, JSON.stringify(r.data)).toBe(200);
    const f = readNacha((await t.api.get(`/api/sepa/runs/${r.data.id}/xml`)).data);
    expect(f.batches.map((b) => [b.sec, b.service, b.entries[0].code])).toEqual([['PPD', '220', '22'], ['CCD', '220', '32']]);
    expect(f.sum).toEqual({ d: 0, c: 25_000 });
  });

  it('shows the bank account on the invoice', async () => {
    const inv = await invoice(await contact('Cid'), 10_000);
    const page = await (await fetch(`${t.base}/i/${inv.public_token}`)).text();
    for (const s of ['Pay by bank (ACH or wire)', ROUTING, '1234567890 (checking)', 'Zelle: pay@example.com', 'Miami, FL 33101']) expect(page).toContain(s);
    expect(page).not.toMatch(/IBAN|GiroCode/);
  });
});
