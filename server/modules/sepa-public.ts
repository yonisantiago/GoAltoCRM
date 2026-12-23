import { achHome, bankSay, contentLang, routingOk, ymdText } from '../core/region.js';
import { achFields } from '../services/ach-form.js';
import type { App, LocationRow, Module } from '../core/app.js';
import { HttpError, html, redirect, type Ctx, type RawResult } from '../core/http.js';
import { publicPage } from '../core/page.js';
import { escapeHtml } from '../core/template.js';
import { auditLog, limiter } from '../services/creator-kit.js';
import { metaOf } from '../services/consent.js';
import { sendToContact } from '../services/messaging.js';
import { creditorOf, settingsOf, signOnline, textFor, type MandateRow } from '../services/sepa-mandates.js';
import { maskIban, textHash } from '../services/sepa-model.js';

/**
 * The public page of an online SEPA mandate: `/sepa/m/<token>` (random token per mandate, nothing else is reachable with it).
 * Shows the mandate text, takes holder, IBAN, optional BIC and address, and a tick; stores the proof the consent ledger uses
 * as well (time, IP network, browser fingerprint – services/consent.ts `metaOf`) plus the SHA-256 of the exact text agreed to.
 * Server-rendered, no script, not indexed.
 */

const CSP = "default-src 'none'; img-src 'self' https: data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'";
const TOKEN = /^[A-Za-z0-9_-]{16,64}$/;

function shell(loc: LocationRow | undefined, title: string, inner: string, status = 200): RawResult {
  const color = String(loc?.settings?.branding?.color ?? '');
  const head = loc ? (loc.logo_url && /^https?:\/\//i.test(loc.logo_url) ? `<img src="${escapeHtml(loc.logo_url)}" alt="" style="max-height:44px;margin-bottom:12px">` : `<p class="muted" style="margin:0 0 6px">${escapeHtml(loc.name)}</p>`) : '';
  const style = `<style>.mandate{background:#f9fafb;border:1px solid var(--line);border-radius:10px;padding:16px;font-size:14px;margin:14px 0}.mandate p{margin:0 0 10px}.mandate p:last-child{margin:0}.small{font-size:12px}.check{min-height:44px}.check input{min-width:22px;min-height:22px}</style>`;
  const r = html(publicPage({ title, head: style, color: /^#[0-9a-f]{3,8}$/i.test(color) ? color : undefined, body: `<div class="wrap" style="max-width:620px"><div class="card">${head}${inner}</div></div>` }), status);
  r.headers['cache-control'] = 'no-store';
  r.headers['referrer-policy'] = 'no-referrer';
  r.headers['x-robots-tag'] = 'noindex, nofollow';
  r.headers['content-security-policy'] = CSP;
  return r;
}

/** The reason in the person's language (the app's own messages are German and translated for the app only). */
const achError = (v: Record<string, string>): string => {
  const es = contentLang() === 'es';
  if (!v.holder?.trim()) return es ? 'Escribe el nombre del titular de la cuenta.' : 'Please enter the name on the account.';
  if (!routingOk(v.routing)) return es ? 'El número de ruta no es válido. Tiene nueve dígitos.' : 'That routing number is not valid. It has nine digits.';
  return es ? 'El número de cuenta no es válido. Revísalo.' : 'That account number is not valid. Please check it.';
};

const para = (text: string) => text.split(/\n{2,}/).map((p) => `<p>${escapeHtml(p).replace(/\n/g, '<br>')}</p>`).join('');

export const sepaPublicModule: Module = {
  name: 'sepa-public',
  register(app: App) {
    const { db, router } = app;
    const tooMany = limiter(30, 10 * 60_000);

    const find = (t: string): MandateRow | undefined => (TOKEN.test(t) ? db.get<MandateRow>('SELECT * FROM sepa_mandates WHERE capture_token = ?', t) : undefined);
    const textOf = (m: MandateRow) => {
      const s = settingsOf(app, m.location_id);
      return textFor(app, m.location_id, s, m.reference, m.scheme, m.kind);
    };

    const done = (loc: LocationRow | undefined, m: MandateRow) => {
      const who = escapeHtml(creditorOf(app, m.location_id).name);
      if (achHome()) {
        const es = contentLang() === 'es';
        return shell(loc, es ? 'Autorización guardada' : 'Authorization saved', es
          ? `<h1>Gracias, autorización guardada</h1><p>Tu autorización de débito ACH para <strong>${who}</strong> está guardada.</p><p class="muted">N.º de autorización: <strong>${escapeHtml(m.reference)}</strong><br>Cuenta: ${escapeHtml(maskIban(m.iban))}</p><p class="muted small">Antes de cada pago te avisaremos del importe y la fecha. Si tenemos tu correo, te enviamos una copia de la autorización. Consérvala.</p>`
          : `<h1>Thank you, authorization saved</h1><p>Your ACH debit authorization for <strong>${who}</strong> is saved.</p><p class="muted">Authorization number: <strong>${escapeHtml(m.reference)}</strong><br>Account: ${escapeHtml(maskIban(m.iban))}</p><p class="muted small">Before each payment we tell you the amount and the date. If we have your email address, we sent you a copy of the authorization. Please keep it.</p>`);
      }
      return shell(loc, 'Mandat erteilt', `<h1>Danke – Mandat erteilt</h1><p>Dein SEPA-Lastschriftmandat für <strong>${escapeHtml(creditorOf(app, m.location_id).name)}</strong> ist gespeichert.</p>
<p class="muted">Mandatsreferenz: <strong>${escapeHtml(m.reference)}</strong><br>Konto: ${escapeHtml(maskIban(m.iban))}${m.signed_at ? `<br>Erteilt am: ${escapeHtml(ymdText(m.signed_at))}` : ''}</p>
<p class="muted small">Vor jedem Einzug bekommst du eine Vorabankündigung mit Betrag und Datum. Eine Kopie des Mandats haben wir dir per E-Mail geschickt, sofern eine Adresse hinterlegt ist.</p>`);
    };

    const gone = (loc: LocationRow | undefined, title: string, text: string, status = 410) => shell(loc, title, `<h1>${escapeHtml(title)}</h1><p class="muted">${escapeHtml(text)}</p>`, status);

    const form = (ctx: Ctx, m: MandateRow, loc: LocationRow, error = '', v: Record<string, string> = {}): RawResult => {
      const text = textOf(m);
      const c = m.contact_id ? db.get<any>('SELECT first_name, last_name, company, address, postal_code, city, country FROM contacts WHERE id = ?', m.contact_id) : undefined;
      const val = (k: string, fallback = '') => escapeHtml(v[k] ?? fallback);
      const field = (name: string, label: string, opts: { value?: string; required?: boolean; max?: number; auto?: string; hint?: string } = {}) =>
        `<label for="f-${name}">${escapeHtml(label)}${opts.required ? '' : ' <span class="muted">(optional)</span>'}</label><input id="f-${name}" name="${name}" value="${val(name, opts.value)}"${opts.required ? ' required' : ''} maxlength="${opts.max ?? 70}"${opts.auto ? ` autocomplete="${opts.auto}"` : ''} spellcheck="false">${opts.hint ? `<small class="muted">${escapeHtml(opts.hint)}</small>` : ''}`;
      if (achHome()) return achForm(ctx, m, loc, text, error, v);
      const inner = `<h1>SEPA-Lastschriftmandat</h1>
<p class="muted">${escapeHtml(creditorOf(app, m.location_id).name || loc.name)} bittet dich um ein ${m.scheme === 'B2B' ? 'SEPA-Firmenlastschrift-Mandat' : 'SEPA-Lastschriftmandat'}. Lies den Text, trag dein Konto ein und bestätige unten.</p>
<div class="mandate">${para(text)}</div>
${error ? `<p class="error" role="alert">${escapeHtml(error)}</p>` : ''}
<form method="post" action="/sepa/m/${escapeHtml(encodeURIComponent(ctx.params.token))}">
<input type="hidden" name="text_hash" value="${escapeHtml(textHash(text))}">
${field('holder', 'Kontoinhaber', { value: m.holder, required: true, auto: 'name' })}
${field('iban', 'IBAN', { required: true, max: 42, auto: 'off', hint: 'z. B. DE89 3704 0044 0532 0130 00' })}
${field('bic', 'BIC', { max: 11, auto: 'off', hint: 'nur für Konten außerhalb des EWR nötig (z. B. Schweiz, Großbritannien)' })}
${field('street', 'Straße und Hausnummer', { value: c?.address ?? '', auto: 'street-address' })}
<div class="row"><div>${field('postal_code', 'PLZ', { value: c?.postal_code ?? '', max: 16, auto: 'postal-code' })}</div><div>${field('city', 'Ort', { value: c?.city ?? '', max: 35, auto: 'address-level2' })}</div><div>${field('country', 'Land (Kürzel)', { value: /^[A-Z]{2}$/i.test(c?.country ?? '') ? String(c.country).toUpperCase() : 'DE', max: 2, auto: 'country' })}</div></div>
${field('signed_place', 'Ort der Unterschrift', { value: c?.city ?? '', max: 60 })}
<label class="check" style="margin-top:16px"><input type="checkbox" name="agree" value="1" required> <span>Ich erteile dieses SEPA-Lastschriftmandat. Ich bin berechtigt, über das Konto zu verfügen, und meine Angaben stimmen.</span></label>
<p style="margin-top:16px"><button type="submit" style="width:100%;min-height:48px">Mandat verbindlich erteilen</button></p>
</form>
<p class="muted small">Als Nachweis speichern wir den Zeitpunkt, das IP-Netz (nicht die volle Adresse), einen Fingerabdruck des Browsers und eine Prüfsumme dieses Textes. Der Link gilt nur für dieses Mandat.</p>`;
      return shell(loc, 'SEPA-Lastschriftmandat', inner, error ? 400 : 200);
    };

    const achForm = (ctx: Ctx, m: MandateRow, loc: LocationRow, text: string, error: string, v: Record<string, string>): RawResult => {
      const es = contentLang() === 'es';
      const who = escapeHtml(creditorOf(app, m.location_id).name || loc.name);
      const title = es ? 'Autorización de débito ACH' : 'ACH debit authorization';
      const inner = `<h1>${title}</h1>
<p class="muted">${es ? `${who} te pide autorización para cobrar pagos de tu cuenta bancaria. Lee el texto, introduce tu cuenta y confirma abajo.` : `${who} asks for your permission to collect payments from your bank account. Read the text, enter your account and confirm below.`}</p>
<div class="mandate">${para(text)}</div>
${error ? `<p class="error" role="alert">${escapeHtml(error)}</p>` : ''}
<form method="post" action="/sepa/m/${escapeHtml(encodeURIComponent(ctx.params.token))}">
<input type="hidden" name="text_hash" value="${escapeHtml(textHash(text))}">
<label for="f-holder">${m.scheme === 'B2B' ? (es ? 'Empresa titular de la cuenta' : 'Company name on the account') : es ? 'Titular de la cuenta' : 'Name on the account'}</label><input id="f-holder" name="holder" value="${escapeHtml(v.holder ?? m.holder)}" required maxlength="70" autocomplete="name" spellcheck="false">
${achFields('', v, true)}
<label class="check" style="margin-top:16px"><input type="checkbox" name="agree" value="1" required> <span>${es ? 'Otorgo esta autorización. Puedo disponer de esta cuenta y mis datos son correctos.' : 'I give this authorization. I am allowed to use this account and my details are correct.'}</span></label>
<p style="margin-top:16px"><button type="submit" style="width:100%;min-height:48px">${es ? 'Autorizar los pagos' : 'Authorize payments'}</button></p>
</form>
<p class="muted small">${es ? 'Como prueba guardamos la hora, la red IP (no la dirección completa), una huella del navegador y una suma de comprobación de este texto. Este enlace solo sirve para esta autorización.' : 'As proof we store the time, the IP network (not the full address), a browser fingerprint and a checksum of this text. This link only works for this authorization.'}</p>`;
      return shell(loc, title, inner, error ? 400 : 200);
    };

    /** What the token may show: the form (pending), the confirmation (signed) or why it does not work any more. */
    const state = (m: MandateRow | undefined): { loc?: LocationRow; page?: RawResult } => {
      if (!m) return { page: gone(undefined, bankSay('Link ungültig', 'Invalid link', 'Enlace no válido'), bankSay('Dieser Link ist nicht gültig.', 'This link is not valid.', 'Este enlace no es válido.'), 404) };
      const loc = app.location(m.location_id);
      if (!loc) return { page: gone(undefined, bankSay('Link ungültig', 'Invalid link', 'Enlace no válido'), bankSay('Dieser Link ist nicht gültig.', 'This link is not valid.', 'Este enlace no es válido.'), 404) };
      if (m.status === 'active' || m.status === 'used' || m.status === 'final') return { loc, page: done(loc, m) };
      if (m.status !== 'pending') return { loc, page: gone(loc, bankSay('Nicht mehr gültig', 'No longer valid', 'Ya no es válido'), bankSay('Dieses Mandat wurde zurückgezogen. Es ist nichts weiter zu tun.', 'This authorization was withdrawn. There is nothing else to do.', 'Esta autorización se retiró. No tienes que hacer nada más.')) };
      if (!m.capture_expires_at || m.capture_expires_at <= new Date().toISOString()) return { loc, page: gone(loc, bankSay('Link abgelaufen', 'Link expired', 'Enlace caducado'), bankSay(`Der Link ist abgelaufen. Bitte frag bei ${loc.name} nach einem neuen.`, `The link has expired. Please ask ${loc.name} for a new one.`, `El enlace ha caducado. Pide uno nuevo a ${loc.name}.`)) };
      return { loc };
    };

    router.get('/sepa/m/:token', 'public', (ctx) => {
      const m = find(ctx.params.token);
      const s = state(m);
      return s.page ?? form(ctx, m!, s.loc!);
    });

    router.post('/sepa/m/:token', 'public', async (ctx) => {
      if (tooMany(ctx.ip || 'x')) return gone(undefined, bankSay('Zu viele Versuche', 'Too many attempts', 'Demasiados intentos'), bankSay('Bitte warte ein paar Minuten und versuch es dann noch einmal.', 'Please wait a few minutes and try again.', 'Espera unos minutos e inténtalo de nuevo.'), 429);
      const m = find(ctx.params.token);
      const s = state(m);
      if (s.page) return s.page;
      const b = (ctx.body ?? {}) as Record<string, string>;
      const v = Object.fromEntries(['holder', 'routing', 'account', 'account_type', 'iban', 'bic', 'street', 'postal_code', 'city', 'country', 'signed_place'].map((k) => [k, String(b[k] ?? '').slice(0, 100)]));
      if (b.agree !== '1' && (b.agree as unknown) !== true) return form(ctx, m!, s.loc!, bankSay('Bitte bestätige das Mandat mit dem Häkchen.', 'Please tick the box to confirm the authorization.', 'Marca la casilla para confirmar la autorización.'), v);
      if (String(b.text_hash ?? '') !== textHash(textOf(m!))) return form(ctx, m!, s.loc!, bankSay('Der Mandatstext wurde inzwischen geändert – bitte lies ihn noch einmal und bestätige dann.', 'The text has changed in the meantime. Please read it again and then confirm.', 'El texto ha cambiado mientras tanto. Léelo de nuevo y confirma.'), v);
      let signed: MandateRow;
      try {
        signed = signOnline(app, m!, v, { ...metaOf(ctx), url: `${app.baseUrl()}/sepa/m` });
      } catch (e) {
        if (e instanceof HttpError && e.status === 400) return form(ctx, m!, s.loc!, achHome() ? achError(v) : e.message, v);
        if (e instanceof HttpError && e.status === 409) return redirect(`/sepa/m/${encodeURIComponent(ctx.params.token)}`, 303);
        throw e;
      }
      auditLog(app, undefined, signed.location_id, 'sepa.mandate_signed', bankSay(`SEPA-Mandat ${signed.reference} online erteilt (${maskIban(signed.iban)})`, `ACH authorization ${signed.reference} given online (${maskIban(signed.iban)})`, `Autorización ACH ${signed.reference} otorgada en línea (${maskIban(signed.iban)})`), signed.id, bankSay('Kontoinhaber', 'Account holder', 'Titular de la cuenta'));
      if (signed.contact_id) {
        const c = db.get<{ first_name: string; email: string }>('SELECT first_name, email FROM contacts WHERE id = ?', signed.contact_id);
        if (c?.email) {
          const cr = creditorOf(app, signed.location_id);
          const hi = c.first_name ? ` ${c.first_name}` : '';
          const body = bankSay(`Hallo${c.first_name ? ` ${c.first_name}` : ''},\n\nvielen Dank – dein SEPA-Lastschriftmandat für ${cr.name} ist erteilt.\n\nMandatsreferenz: ${signed.reference}\nGläubiger-ID: ${cr.creditor_id}\nKonto: ${maskIban(signed.iban)}\n\nDer Text, dem du zugestimmt hast:\n\n${signed.text}\n\nViele Grüße\n${s.loc!.name}`,
            `Hi${hi},\n\nThank you. Your ACH debit authorization for ${cr.name} is saved. Please keep this copy.\n\nAuthorization number: ${signed.reference}\nAccount: ${maskIban(signed.iban)}\n\nThe text you agreed to:\n\n${signed.text}\n\nThank you,\n${s.loc!.name}`,
            `Hola${hi}:\n\nGracias. Tu autorización de débito ACH para ${cr.name} está guardada. Conserva esta copia.\n\nN.º de autorización: ${signed.reference}\nCuenta: ${maskIban(signed.iban)}\n\nEl texto que aceptaste:\n\n${signed.text}\n\nGracias,\n${s.loc!.name}`);
          await sendToContact(app, signed.location_id, { contactId: signed.contact_id, channel: 'email', subject: bankSay(`Dein SEPA-Lastschriftmandat ${signed.reference}`, `Your ACH authorization ${signed.reference}`, `Tu autorización ACH ${signed.reference}`), body, source: bankSay('SEPA-Mandat', 'ACH authorization', 'Autorización ACH'), ignoreDnd: true, purpose: 'transactional' }).catch((e) => console.error('[sepa] Bestätigung', (e as Error).message));
        }
      }
      return redirect(`/sepa/m/${encodeURIComponent(ctx.params.token)}`, 303);
    });
  },
};
