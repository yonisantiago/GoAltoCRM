import { afterAll, beforeAll, describe, expect, it } from 'vitest';

/** The phone in the customer language of the sub-account, and the defaults of a fresh one in English (docs/translating.md). */
Object.assign(process.env, { PGHL_DEFAULT_LANG: 'en', PGHL_DEFAULT_CURRENCY: 'USD', PGHL_DEFAULT_COUNTRY_CODE: '+1' });
const { startTestApp } = await import('./helpers.js');
const { retry } = await import('../server/services/anthropic.js');
const { twilioSignature } = await import('../server/services/twilio.js');
const { spokenWhen, voiceTask } = await import('../server/services/voice-ai.js');
const { SPOKEN } = await import('../server/i18n/content-dict-spoken.js');
const { DEFAULT_TEXTS } = await import('../server/i18n/data/defaults.js');

const TOKEN = 'f'.repeat(32);
const NUMBER = '+13055550100';
const GERMAN = /[äöüßÄÖÜ]|\b(und|oder|nicht|bitte|Ihre?|Sie|wir|der|die|das|ist|Guten|Hallo)\b/;
const NO_ARGS = { calendar_id: '', date: '', time: '', first_name: '', last_name: '', email: '', message: '', title: '', reason: '' };
let t: Awaited<ReturnType<typeof startTestApp>>;
let loc = '';
let prompt = '';
let system = '';
let n = 0;

async function hook(name: string, params: Record<string, string>, query = '') {
  const path = `/hooks/twilio/${name}/${loc}${query}`;
  const r = await t.api.raw(path, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', 'x-twilio-signature': twilioSignature(TOKEN, `http://localhost${path}`, params) }, body: new URLSearchParams(params).toString() });
  return r.text();
}
const ring = () => {
  const CallSid = `CA${String(++n).padStart(32, '0')}`;
  return { CallSid, text: hook('voice', { CallSid, From: `+1305555${String(2000 + n)}`, To: NUMBER, CallStatus: 'ringing' }) };
};
const ui = async (path: string, lang = 'en') => (await t.api.raw(path, { headers: { 'x-pghl': '1', 'x-pghl-lang': lang, 'x-location-id': loc, cookie: t.api.cookie } })).json();

beforeAll(async () => {
  retry.ms = 1;
  t = await startTestApp();
  await t.setup();
  loc = t.api.location;
  t.app.services.twilioFetch = (async () => new Response('{"sid":"X"}', { status: 200, headers: { 'content-type': 'application/json' } })) as any;
  t.app.services.aiFetch = (async (_u: string, init: any) => {
    system = JSON.stringify(JSON.parse(init.body).system);
    prompt += JSON.parse(init.body).messages[0].content;
    return new Response(JSON.stringify({ id: 'm', type: 'message', role: 'assistant', model: 'x', content: [{ type: 'text', text: JSON.stringify({ say: '', action: 'end_call', args: NO_ARGS }) }], stop_reason: 'end_turn', usage: { input_tokens: 1, output_tokens: 1 } }), { status: 200, headers: { 'content-type': 'application/json' } });
  }) as any;
  await t.api.put('/api/telephony/settings', { account_sid: `AC${'0'.repeat(31)}1`, auth_token: TOKEN, numbers: NUMBER, forward_to: '+13055550111', hours_mode: 'never' });
  await t.api.put('/api/ai/settings', { api_key: 'sk-ant-api03-testkey-abcdefghijklmnopqrstuvwxyz0123', enabled: true });
});
afterAll(() => t.close());

const customerLanguage = async (lang: string) => {
  const s = JSON.parse(t.app.db.get('SELECT settings FROM locations WHERE id = ?', loc)!.settings || '{}');
  t.app.db.run('UPDATE locations SET settings = ? WHERE id = ?', JSON.stringify({ ...s, content_lang: lang }), loc);
};

describe('the phone system', () => {
  it('greets in English with an American voice, in Spanish for a Spanish-speaking account', async () => {
    const en = await ring().text;
    expect(en).toContain('<Say voice="Polly.Joanna" language="en-US">Hello, you have reached');
    expect(en).toContain('We did not receive a message. Goodbye.');
    expect(en).not.toMatch(GERMAN);
    await customerLanguage('es');
    const es = await ring().text;
    expect(es).toContain('<Say voice="Polly.Lupe" language="es-US">Hola, se comunicó con');
    await customerLanguage('en');
  });

  it('reads the greeting a business wrote itself as it is', async () => {
    await t.api.put('/api/telephony/settings', { greeting: 'Howdy, this is Rivera Dental.' });
    expect(await ring().text).toContain('Howdy, this is Rivera Dental.');
    await t.api.put('/api/telephony/settings', { greeting: '' });
  });
});

describe('the AI phone agent', () => {
  it('starts with an English voice, understands English and says goodbye in English', async () => {
    const s = await ui('/api/voice-ai/settings');
    expect(s.settings).toMatchObject({ voice: 'Polly.Joanna-Neural', language: 'en-US', greeting: 'Hello, you’ve reached the digital assistant of {{location.name}}. How can I help you?' });
    expect(s.voices[0].label).toBe('English (US): Joanna – female (Amazon Polly, neural)');
    await t.api.put('/api/voice-ai/settings', { mode: 'always' });
    const c = ring();
    const greet = await c.text;
    expect(greet).toContain('<Gather input="speech" language="en-US"');
    expect(greet).toContain('<Say voice="Polly.Joanna-Neural" language="en-US">Hello, you’ve reached the digital assistant of');
    const bye = await hook('voice-ai', { CallSid: c.CallSid, SpeechResult: 'That is all, thanks', Confidence: '0.9' }, '?t=0');
    expect(bye).toContain('Thank you for calling. Goodbye!');
    expect(prompt).toContain('Alles in "say" ist Englisch (USA)');
    // every AI call of an English account is told to write English
    expect(system).toContain('SPRACHE: Schreibe alle Texte auf Englisch (USA)');
    expect(system).not.toContain('Antworte auf Deutsch');
  });

  it('asks again in the language of the voice', async () => {
    await t.api.put('/api/voice-ai/settings', { voice: 'Polly.Lupe-Neural' });
    const c = ring();
    expect(await c.text).toContain('asistente digital de');
    expect(await hook('voice-ai', { CallSid: c.CallSid, SpeechResult: '' }, '?t=0')).toContain('¿Sigue ahí? ¿En qué puedo ayudarle?');
    await t.api.put('/api/voice-ai/settings', { mode: 'off' });
  });

  it('says dates and times the way people there do', () => {
    const at = '2026-10-06T14:30:00Z';
    expect(spokenWhen(at, 'America/New_York', 'en')).toBe('Tuesday, October 6, at 10:30 AM');
    expect(spokenWhen('2026-10-06T14:00:00Z', 'America/New_York', 'en')).toBe('Tuesday, October 6, at 10 AM');
    expect(spokenWhen(at, 'America/New_York', 'es')).toMatch(/^martes, 6 de octubre, a las 10:30/);
    expect(voiceTask({ persona: '', instructions: '', voice: 'Polly.Pedro-Neural' }, 'X', ['none'])).toContain('Spanisch');
  });
});

describe('what a fresh sub-account starts with', () => {
  it('has the live chat, the AI assistant and the help desk in English', async () => {
    const [chat, ai, help] = [await ui('/api/livechat'), await ui('/api/ai/settings'), await ui('/api/helpdesk/settings')];
    expect(JSON.stringify(chat)).toContain('Hi 👋 How can we help?');
    expect(ai.settings).toMatchObject({ assistant_name: 'AI assistant' });
    expect(ai.settings.handoff_keywords).toContain('lawyer');
    expect(JSON.stringify(help)).toContain('"General","Technical"');
  });

  it('shows labels in the language of the app and texts for customers in theirs', async () => {
    expect(JSON.stringify(await ui('/api/hooks/triggers', 'es'))).toContain('Se reservó una cita.');
    expect((await ui('/api/telephony/settings', 'es')).default_greeting).toContain('Hello, you have reached');
    expect(JSON.stringify(await ui('/api/accounting/settings'))).toContain('Accounts receivable');
  });
});

describe('the dictionaries', () => {
  it('keep every gap and merge field, and hold no German in the translations', () => {
    const marks = (s: string) => (s.match(/\{\{[^}]*\}\}|\{v\d\}/g) ?? []).sort().join(' ');
    const rows = [...SPOKEN, ...Object.keys(DEFAULT_TEXTS.en).map((de) => [de, DEFAULT_TEXTS.en[de], DEFAULT_TEXTS.es[de]] as [string, string, string])];
    for (const [de, en, es] of rows) {
      expect(marks(en), de).toBe(marks(de));
      expect(marks(es), de).toBe(marks(de));
      expect(en, de).not.toMatch(/[äöüß]/);
    }
  });
});
