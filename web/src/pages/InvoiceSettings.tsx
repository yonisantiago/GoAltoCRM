import { euroHome, homeCountry } from '../../../server/core/region';
import { defaultTax } from '../region';
import { useEffect, useState } from 'react';
import { api } from '../api';
import { Check, Field, Input, Select, Spinner, Textarea, act, confirmAsk, useLoad } from '../ui';
import { MoreFields, SimpleOnly } from '../areas/fields';
import { useT } from '../i18n';

/**
 * Settings → Rechnungen: who sends the invoice (the mandatory seller data), bank, tax defaults, the checks before finalising,
 * the e-invoice and the number ranges (gap-free, per document type).
 */

const RANGE_ORDER = ['invoice', 'credit', 'storno', 'estimate'] as const;

type Range = { label: string; prefix: string; with_year: boolean; year_reset: boolean; digits: number; start: number; last: number | null; next: number; example: string };

const exampleOf = (r: { prefix: string; with_year: boolean; digits: number }, n: number) => `${r.prefix}${r.with_year ? `${new Date().getFullYear()}-` : ''}${r.digits > 0 ? String(n).padStart(r.digits, '0') : n}`;

export function InvoiceSettings() {
  const t = useT('accounting');
  const cfg = useLoad(() => api.get<any>('/api/invoice-settings'), []);
  const [s, setS] = useState<any>();
  const [ranges, setRanges] = useState<Record<string, any>>({});
  useEffect(() => {
    if (!cfg.data) return;
    setS(cfg.data.settings ?? {});
    setRanges(Object.fromEntries(RANGE_ORDER.map((k) => [k, { ...cfg.data.ranges[k], next: String(cfg.data.ranges[k].next) }])));
  }, [cfg.data]);
  if (!s || !cfg.data) return <Spinner />;
  const set = (p: any) => setS({ ...s, ...p });
  const setRange = (k: string, p: any) => setRanges({ ...ranges, [k]: { ...ranges[k], ...p } });
  const modes: any[] = cfg.data.tax_modes;

  const save = async () => {
    const body = {
      ...s,
      ranges: Object.fromEntries(
        RANGE_ORDER.map((k) => {
          const r = ranges[k] as Range & { next: string };
          const was = cfg.data.ranges[k];
          // the next number is only sent when it was changed (it can only move forward)
          return [k, { prefix: r.prefix, with_year: r.with_year, year_reset: r.year_reset, digits: Number(r.digits), start: Number(r.start), ...(String(r.next) !== String(was.next) ? { next: Number(r.next) } : {}) }];
        }),
      ),
    };
    const r = await act(() => api.put<any>('/api/invoice-settings', body), t('Gespeichert'));
    if (r) cfg.setData(r);
  };

  return (
    <div style={{ maxWidth: 760 }} data-tour="settings-billing">
      <div className="card">
        <h3 style={{ marginTop: 0, marginBottom: 8 }}>{t('Absender auf Rechnungen')}</h3>
        <p className="muted small" style={{ marginTop: 0 }}>
          {euroHome() ? t('Das sind Pflichtangaben nach § 14 UStG – und für die XRechnung. Firmenname, E-Mail und Telefon kommen aus „Firma“.') : t('Steht oben auf jeder Rechnung. Firmenname, E-Mail und Telefon kommen aus „Firma“.')}
        </p>
        <Field label={t('Straße und Hausnummer')}>
          <Input value={s.street} onChange={(v) => set({ street: v })} />
        </Field>
        <div className="grid3">
          <Field label={t('PLZ')}>
            <Input value={s.postal_code} onChange={(v) => set({ postal_code: v })} />
          </Field>
          <Field label={euroHome() ? t('Ort') : t('Ort und Bundesstaat')}>
            <Input value={s.city} onChange={(v) => set({ city: v })} />
          </Field>
          <Field label={t('Land')} hint={euroHome() ? t('Name oder Kürzel, z. B. DE') : undefined}>
            <Input value={s.country} onChange={(v) => set({ country: v })} placeholder={homeCountry()} />
          </Field>
        </div>
        <div className="grid2">
          <Field label={euroHome() ? t('Steuernummer') : t('EIN (optional)')} hint={euroHome() ? t('vom Finanzamt, z. B. 12/345/67890') : undefined}>
            <Input value={s.tax_number} onChange={(v) => set({ tax_number: v })} />
          </Field>
          {euroHome() && <Field label={t('USt-IdNr.')} hint={t('nötig bei Reverse Charge und innergemeinschaftlichen Lieferungen')}>
            <Input value={s.vat_id} onChange={(v) => set({ vat_id: v })} placeholder={t('DE123456789')} />
          </Field>}
        </div>
        <MoreFields id="invoice-sender" values={[s.contact_name, s.contact_email, s.contact_phone, s.footer]}>
        <div className="grid2">
          <Field label={euroHome() ? t('Ansprechpartner (für die XRechnung)') : t('Ansprechpartner')}>
            <Input value={s.contact_name} onChange={(v) => set({ contact_name: v })} />
          </Field>
          <Field label={t('E-Mail des Ansprechpartners')}>
            <Input value={s.contact_email} onChange={(v) => set({ contact_email: v })} />
          </Field>
          <Field label={t('Telefon des Ansprechpartners')}>
            <Input value={s.contact_phone} onChange={(v) => set({ contact_phone: v })} />
          </Field>
        </div>
        <Field label={t('Fußzeile')}>
          <Input value={s.footer} onChange={(v) => set({ footer: v })} placeholder={euroHome() ? t('Geschäftsführer, Registergericht, Handelsregisternummer …') : undefined} />
        </Field>
        </MoreFields>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <h3 style={{ marginTop: 0, marginBottom: 8 }}>{t('Bank')}</h3>
        <div className="grid2">
          <Field label={t('Bank')}>
            <Input value={s.bank} onChange={(v) => set({ bank: v })} />
          </Field>
          {!euroHome() && (
            <>
              <Field label={t('Bankleitzahl (Routing Number)')} tour="settings-iban" hint={t('neun Ziffern; steht auf der Rechnung, damit Kunden per ACH oder Wire zahlen können')}>
                <Input value={s.routing} onChange={(v) => set({ routing: v })} maxLength={11} inputMode="numeric" />
              </Field>
              <Field label={t('Kontonummer')}>
                <Input value={s.account} onChange={(v) => set({ account: v })} maxLength={20} inputMode="numeric" />
              </Field>
              <Field label={t('Kontoart')}>
                <Select value={s.account_type ?? 'checking'} onChange={(v) => set({ account_type: v })} options={[['checking', t('Girokonto (Checking)')], ['savings', t('Sparkonto (Savings)')]]} />
              </Field>
            </>
          )}
          {euroHome() && <><Field label="IBAN" tour="settings-iban" hint={t('steht auf der Rechnung und im GiroCode (QR zum Überweisen)')}>
            <Input value={s.iban} onChange={(v) => set({ iban: v })} />
          </Field>
          <Field label="BIC">
            <Input value={s.bic} onChange={(v) => set({ bic: v })} />
          </Field></>}
        </div>
        {!euroHome() && (
          <Field label={t('Andere Zahlungswege (optional)')} hint={t('z. B. Zelle oder wohin ein Scheck geht – steht auf der Rechnung')}>
            <Textarea value={s.pay_note} onChange={(v) => set({ pay_note: v })} rows={3} maxLength={400} />
          </Field>
        )}
        <MoreFields id="invoice-bank" values={[s.paypal]}>
          <Field label={t('PayPal.me-Name (optional)')}>
            <Input value={s.paypal} onChange={(v) => set({ paypal: v })} />
          </Field>
        </MoreFields>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <h3 style={{ marginTop: 0, marginBottom: 8 }}>{t('Steuer und Zahlung')}</h3>
        <div className="grid2">
          <Field label={euroHome() ? t('Standard-USt %') : t('Verkaufssteuer (Sales Tax) %')}>
            <Input type="number" value={s.tax_rate ?? defaultTax()} onChange={(v) => set({ tax_rate: Number(v) })} />
          </Field>
          <Field label={t('Zahlungsziel (Tage)')}>
            <Input type="number" value={s.payment_terms_days ?? 14} onChange={(v) => set({ payment_terms_days: Number(v) })} />
          </Field>
        </div>
        {euroHome() && (
          <>
        <Check checked={!!s.small_business} onChange={(v) => set({ small_business: v, ...(v ? { default_tax_mode: 'small_business' } : s.default_tax_mode === 'small_business' ? { default_tax_mode: 'standard' } : {}) })} label={t('Kleinunternehmer (§ 19 UStG) – ohne Umsatzsteuer, mit Pflichthinweis')} />
        <MoreFields id="invoice-taxmode" values={[(s.default_tax_mode ?? 'standard') !== 'standard' && s.default_tax_mode !== 'small_business']}>
          <div style={{ maxWidth: 360 }}>
            <Field label={t('Steuerbehandlung neuer Rechnungen')} hint={t('Jede Rechnung lässt sich einzeln umstellen; der Pflichttext kommt automatisch.')}>
              <Select value={s.default_tax_mode ?? 'standard'} onChange={(v) => set({ default_tax_mode: v })} options={modes.map((m) => [m.key, m.label] as [string, string])} />
            </Field>
          </div>
        </MoreFields>
          </>
        )}
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <h3 style={{ marginTop: 0, marginBottom: 8 }}>{t('Beim Festschreiben und Senden')}</h3>
        <Check checked={s.attach_pdf !== false} onChange={(v) => set({ attach_pdf: v })} label={t('Rechnungs-PDF an die E-Mail anhängen')} />
        {euroHome() && <MoreFields id="invoice-einvoice" label={t('E-Rechnung und Prüfungen')} values={[s.finalise_strict, s.vies_check, s.attach_zugferd, s.attach_xrechnung, (s.einvoice_syntax ?? 'cii') !== 'cii']}>
        <Check checked={!!s.finalise_strict} onChange={(v) => set({ finalise_strict: v })} label={t('Streng prüfen: ohne vollständige Absenderdaten (Anschrift, Steuernummer oder USt-IdNr.) nicht festschreiben')} />
        <Check checked={!!s.vies_check} onChange={(v) => set({ vies_check: v })} label={t('USt-IdNr. des Kunden beim EU-Dienst VIES prüfen (Reverse Charge, innergemeinschaftliche Lieferung)')} />
        <Check checked={!!s.attach_zugferd} onChange={(v) => set({ attach_zugferd: v })} label={t('ZUGFeRD-PDF statt einfachem PDF anhängen (E-Rechnung im PDF, EN 16931)')} />
        <Check checked={!!s.attach_xrechnung} onChange={(v) => set({ attach_xrechnung: v })} label={t('XRechnung (XML) zusätzlich anhängen')} />
        <div style={{ maxWidth: 320, marginTop: 8 }}>
          <Field label={t('Format der XRechnung')}>
            <Select value={s.einvoice_syntax ?? 'cii'} onChange={(v) => set({ einvoice_syntax: v })} options={[['cii', t('CII (wie ZUGFeRD / Factur-X)')], ['ubl', 'UBL 2.1 (Peppol)']]} />
          </Field>
        </div>
        <p className="muted small" style={{ marginBottom: 0 }}>
          {t('Festgeschriebene Rechnungen und ihre XRechnung bzw. ihr ZUGFeRD-PDF werden unveränderlich archiviert (SHA-256), Aufbewahrung 8 Jahre.')}
        </p>
        </MoreFields>}
      </div>

      <div className="card" style={{ marginTop: 12 }} data-tour="settings-ranges">
        <h3 style={{ marginTop: 0, marginBottom: 8 }}>{t('Nummernkreise')}</h3>
        <p className="muted small" style={{ marginTop: 0 }}>
          {t('Eine Nummer wird erst beim Festschreiben vergeben – fortlaufend, ohne Lücken. Die nächste Nummer lässt sich nur erhöhen.')}
        </p>
        <SimpleOnly>
          <ul className="muted small" style={{ margin: '0 0 4px', paddingInlineStart: 18 }}>
            {RANGE_ORDER.map((k) => ranges[k] && <li key={k}>{ranges[k].label}: {exampleOf(ranges[k], Number(ranges[k].next) || 0)}</li>)}
          </ul>
        </SimpleOnly>
        <MoreFields id="invoice-ranges" label={t('Nummernkreise anpassen')}>
        {RANGE_ORDER.map((k) => {
          const r = ranges[k];
          if (!r) return null;
          return (
            <div key={k} style={{ borderTop: '1px solid var(--line)', paddingTop: 10, marginTop: 10 }}>
              <strong>{r.label}</strong> <span className="muted small">{t('· nächste Nummer: {v0}', { v0: exampleOf(r, Number(r.next) || 0) })}</span>
              <div className="grid3" style={{ marginTop: 6 }}>
                <Field label={t('Präfix')}>
                  <Input value={r.prefix} onChange={(v) => setRange(k, { prefix: v })} />
                </Field>
                <Field label={t('Stellen (0 = keine Füllnullen)')}>
                  <Input type="number" value={r.digits} onChange={(v) => setRange(k, { digits: v })} />
                </Field>
                <Field label={t('Nächste Nummer')} hint={r.last ? t('zuletzt vergeben: {last}', { last: String(r.last) }) : t('noch keine vergeben')}>
                  <Input type="number" value={r.next} onChange={(v) => setRange(k, { next: v })} />
                </Field>
              </div>
              <Check checked={!!r.with_year} onChange={(v) => setRange(k, { with_year: v, ...(v ? {} : { year_reset: false }) })} label={t('Jahreszahl in der Nummer (RE-2026-1001)')} />
              <Check checked={!!r.year_reset} onChange={(v) => setRange(k, { year_reset: v, ...(v ? { with_year: true } : {}) })} label={t('Jedes Jahr neu bei der Startnummer beginnen')} />
              {r.year_reset && (
                <Field label={t('Startnummer (jedes Jahr)')}>
                  <Input type="number" value={r.start} onChange={(v) => setRange(k, { start: v })} />
                </Field>
              )}
            </div>
          );
        })}
        </MoreFields>
      </div>

      <div className="actions" style={{ marginTop: 12 }}>
        <button
          className="btn"
          onClick={() => {
            const moved = RANGE_ORDER.some((k) => String(ranges[k]?.next) !== String(cfg.data.ranges[k].next));
            if (moved && !confirmAsk(t('Du hast eine „nächste Nummer“ geändert. Übersprungene Nummern bleiben unbenutzt – das lässt sich nicht zurückdrehen. Speichern?'))) return;
            void save();
          }}
        >
          {t('Speichern')}
        </button>
      </div>
    </div>
  );
}
