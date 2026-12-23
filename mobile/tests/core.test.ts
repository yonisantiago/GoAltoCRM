import assert from 'node:assert/strict';
import { test } from 'node:test';
import { candidates, dueDay, dueState, phoneText, isInternal, readServerInfo, readable, targetOf, textOn } from '../src/core.ts';
import { EN, ES, translate } from '../src/i18n.ts';
import { due, money } from '../src/format.ts';

test('an address or email becomes safe addresses to try', () => {
  assert.deepEqual(candidates(' CRM.Example.com/app/login '), ['https://crm.example.com']);
  assert.deepEqual(candidates('ana@acme.com'), ['https://acme.com', 'https://app.acme.com', 'https://crm.acme.com']);
  // Sign-in never runs over an open connection, except to the developer's own machine.
  assert.deepEqual(candidates('http://crm.example.com'), ['https://crm.example.com']);
  assert.deepEqual(candidates('localhost:4700'), ['http://localhost:4700']);
  for (const bad of ['', 'ana@gmail.com', 'just words here', 'user:pass@evil.com', 'nodots', 'javascript:alert(1)']) assert.deepEqual(candidates(bad), [], bad);
});
test('only a CRM is accepted as a server, and it cannot lead the app to an open connection', () => {
  const j = { schema: 1, name: 'Acme', api_base: 'https://crm.acme.com/x', colors: { primary: '#ff0000', on_primary: 'red' }, push: { mode: 'own', providers: ['apns'] } };
  const s = readServerInfo(j, 'https://acme.com')!;
  assert.equal(s.base, 'https://crm.acme.com');
  assert.equal(s.onPrimary, '#ffffff');
  assert.equal(s.push, true);
  assert.equal(readServerInfo({ ...j, api_base: 'http://crm.acme.com' }, 'https://acme.com')!.base, 'https://acme.com');
  // Through the original project's relay this app's Apple key does not work: no switch that does nothing.
  assert.equal(readServerInfo({ ...j, push: { mode: 'relay', providers: ['apns'] } }, 'https://acme.com')!.push, false);
  assert.equal(readServerInfo({ hello: 1 }, 'https://acme.com'), null);
  assert.equal(readServerInfo(null, 'https://acme.com'), null);
});
test('foreign pages leave the app', () => {
  assert.equal(isInternal('https://crm.acme.com', 'https://crm.acme.com/app/tasks'), true);
  assert.equal(isInternal('https://crm.acme.com', 'https://crm.acme.com.evil.com/'), false);
  assert.equal(isInternal('https://crm.acme.com', 'http://crm.acme.com/'), false);
  assert.equal(isInternal('https://crm.acme.com', 'javascript:alert(1)'), false);
});
test('a notification opens the right screen and never a foreign address', () => {
  assert.deepEqual(targetOf('/app/conversations/abc12345'), { screen: 'conversation', id: 'abc12345' });
  assert.deepEqual(targetOf('/app/conversations'), { screen: 'inbox' });
  assert.deepEqual(targetOf('/app/tasks'), { screen: 'tasks' });
  assert.deepEqual(targetOf('/app/project?loc=1'), { screen: 'web', path: '/app/project?loc=1' });
  for (const x of ['https://evil.com', '//evil.com', undefined, 5, '/app']) assert.deepEqual(targetOf(x), { screen: 'home' });
});
test('due dates without a time are the same day everywhere', () => {
  const now = new Date(2026, 11, 23, 22, 30);
  assert.equal(dueState('2026-12-23T00:00:00.000Z', now), 'today');
  assert.equal(dueState('2026-12-22T00:00:00.000Z', now), 'overdue');
  assert.equal(dueState('2026-12-24T00:00:00.000Z', now), 'later');
  assert.equal(dueState(null, now), 'none');
  assert.equal(dueState(new Date(2026, 11, 23, 9, 30).toISOString(), now), 'overdue');
  assert.equal(dueDay(9, now), '2027-01-01T00:00:00.000Z');
  assert.equal(due('2026-12-23T00:00:00.000Z', 'en'), 'Dec 23');
});
test('brand colours stay readable', () => {
  assert.equal(textOn('#ffcc00'), '#000000');
  assert.equal(textOn('#0f3d3e'), '#ffffff');
  assert.notEqual(readable('#ffcc00', false), '#ffcc00');
  assert.equal(readable('#0f3d3e', false), '#0f3d3e');
  assert.notEqual(readable('#0f3d3e', true), '#0f3d3e');
});
test('US phone numbers are easy to read, others stay as they are', () => {
  assert.equal(phoneText('+13055550142'), '(305) 555-0142');
  assert.equal(phoneText('+491701234567'), '+491701234567');
});
test('both languages are complete and use the same placeholders', () => {
  const holes = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
  for (const k of Object.keys(EN) as (keyof typeof EN)[]) {
    assert.ok(ES[k], k);
    assert.equal(holes(ES[k]), holes(EN[k]), k);
  }
  assert.equal(translate('es', 'open_deals_n', { n: 3 }), 'Oportunidades: 3');
  assert.equal(money(125000, 'USD', 'en'), '$1,250');
});
