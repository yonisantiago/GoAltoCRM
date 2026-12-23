import { useMemo } from 'react';
import { achHome } from '../../../server/core/region';
import { useT } from './index';

/**
 * Bank payments in the United States (web/src/pages/Sepa.tsx, SepaRuns.tsx): the texts that say something else with ACH than
 * with SEPA, keyed by the German text on the page: [English, Spanish]. All other texts come from the billing catalog, where
 * homeMoney (server/core/region.ts) already swaps the terms.
 */
export const ACH_TEXTS: Record<string, [string, string]> = {
  'Basislastschrift (CORE)': ['Personal account (consumer)', 'Cuenta personal (consumidor)'],
  'Firmenlastschrift (B2B)': ['Business account', 'Cuenta de empresa'],
  'Basislastschrift (CORE) – Verbraucher und Firmen': ['Personal account (PPD, WEB)', 'Cuenta personal (PPD, WEB)'],
  'Firmenlastschrift (B2B) – nur Firmen, kein Widerspruch': ['Business account (CCD)', 'Cuenta de empresa (CCD)'],
  'Lastschriftart': ['Kind of account', 'Clase de cuenta'],
  'Standard-Lastschriftart': ['Usual kind of account', 'Clase de cuenta habitual'],
  'Für Mandate, die unterschrieben auf Papier (oder als PDF) vorliegen. Bewahre das Original auf – bis 14 Monate nach dem letzten Einzug.': ['For authorizations you have signed on paper (or as a PDF). Keep the original until two years after the authorization ends.', 'Para autorizaciones que tienes firmadas en papel (o en PDF). Conserva el original hasta dos años después de que termine la autorización.'],
  'Ohne gültiges Mandat keine Lastschrift. Ein Mandat läuft ab, wenn 36 Monate lang nichts eingezogen wurde.': ['You need an authorization before you debit anyone. It stays valid until the customer revokes it.', 'Necesitas una autorización antes de debitar a alguien. Sigue vigente hasta que el cliente la revoque.'],
  'Die Person bekommt einen persönlichen Link zu einer Seite mit dem Mandatstext. Dort trägt sie ihr Konto selbst ein – du siehst die IBAN danach maskiert in der Liste.': ['The person gets a personal link to a page with the authorization text and enters their account there. In the list you then see the last four digits.', 'La persona recibe un enlace personal a una página con el texto de la autorización e introduce allí su cuenta. En la lista verás después los últimos cuatro dígitos.'],
  'Die Gläubiger-ID bekommst du kostenlos bei der Deutschen Bundesbank (online beantragen).': ['Your bank has to turn on ACH origination for your account first and then gives you these details.', 'Primero tu banco tiene que activar el envío de pagos ACH en tu cuenta; luego te da estos datos.'],
  'Gläubiger-Identifikationsnummer': ['Company ID', 'ID de empresa'],
  'z. B. DE98ZZZ09999999999 – wird mit Prüfziffern geprüft': ['Ten characters from your bank. Usually a 1 and your nine-digit EIN; enter just the EIN and the 1 is added.', 'Diez caracteres que te da el banco. Suele ser un 1 y tu EIN de nueve dígitos; escribe solo el EIN y se añade el 1.'],
  'Name des Zahlungsempfängers': ['Company name', 'Nombre de la empresa'],
  'Zahlungsempfänger': ['Your business and bank', 'Tu empresa y tu banco'],
  'Vor jedem Einzug erfährt der Kunde Betrag und Datum. Standard sind 14 Tage; kürzer (mindestens 1 Tag) nur, wenn es im Mandat steht – HyperLevel schreibt die Frist in den Mandatstext.': ['Before every debit the customer is told the amount and date. For personal accounts, federal rules ask for 10 days’ notice when the amount changes. The number of days is written into the authorization.', 'Antes de cada débito el cliente conoce el importe y la fecha. En cuentas personales, las normas federales piden avisar con 10 días cuando cambia el importe. El número de días se escribe en la autorización.'],
  'Vorabankündigung': ['Notice before each debit', 'Aviso antes de cada débito'],
  'Sammelbuchung: einen Betrag je Lauf auf dem Kontoauszug (sonst jede Lastschrift einzeln – leichter abzugleichen)': ['Balanced file: add one entry for my own account over the total (only if your bank asks for it)', 'Archivo balanceado: añadir una línea para mi propia cuenta por el total (solo si tu banco lo pide)'],
  'Steht im Rückgabe-Dialog vor; nur die echten Bankkosten weitergeben.': ['Filled in when you record a return, and stated in the authorization. State law sets the maximum.', 'Se propone al registrar una devolución y figura en la autorización. La ley estatal fija el máximo.'],
  'z. B. M- → M-2026-000001': ['e.g. ACH- → ACH-2026-000001', 'p. ej., ACH- → ACH-2026-000001'],
  'Lastschriften mit eigenem Mandat einziehen und Überweisungsdateien erzeugen – ohne Zahlungsanbieter. Die Dateien lädst du im Online-Banking hoch.': ['Collect invoices from US bank accounts by ACH debit and pay suppliers by ACH credit. You get a NACHA file and upload it at your bank.', 'Cobra facturas de cuentas bancarias de EE. UU. por débito ACH y paga a proveedores por ACH. Obtienes un archivo NACHA y lo subes en tu banco.'],
  'Festgeschriebene, offene Rechnungen in Euro von Kontakten mit aktivem Mandat.': ['Finalized, open invoices in dollars from contacts with an active authorization.', 'Facturas finalizadas y abiertas en dólares de contactos con una autorización activa.'],
  'Je Lastschriftart und Sequenztyp entsteht ein eigener Block in der Datei.': ['Personal and business accounts go into separate batches of the same file.', 'Las cuentas personales y las de empresa van en lotes separados del mismo archivo.'],
  'Frühestens {v0} – ein Bankarbeitstag (TARGET2)': ['Earliest {v0}. Must be a day the Federal Reserve is open.', 'Como muy pronto {v0}. Debe ser un día en que abra la Reserva Federal.'],
  'Eingereicht wird erst im nächsten Schritt: Dann entsteht die Datei (pain.008), die du im Online-Banking hochlädst.': ['Nothing goes to the bank yet. The next step creates the NACHA file that you upload at your bank.', 'Todavía no se envía nada al banco. El siguiente paso crea el archivo NACHA que subes en tu banco.'],
  'XML herunterladen': ['Download NACHA file', 'Descargar archivo NACHA'],
  'pain.001.001.09 von deinem eigenen Konto (SEPA → Einstellungen).': ['A NACHA file with credits from your own account (settings in the last tab).', 'Un archivo NACHA con abonos desde tu propia cuenta (configuración en la última pestaña).'],
  'Überweisungen': ['Payments out', 'Pagos a otros'],
  'Überweisungsdatei erzeugen': ['Create payment file', 'Crear archivo de pagos'],
  'Nachricht (MsgId)': ['File reference', 'Referencia del archivo'],
  'Block': ['Batch', 'Lote'],
  'Wieder freigeben': ['Unblock', 'Desbloquear'],
  'Mandatsreferenz (optional)': ['Authorization number (optional)', 'N.º de autorización (opcional)'],
  'Leer lassen: HyperLevel vergibt die nächste Nummer. Die Referenz auf dem Papier-Mandat muss genau so lauten.': ['Leave empty to use the next number. If the paper form has a number, enter exactly that one.', 'Déjalo vacío para usar el siguiente número. Si el formulario en papel tiene uno, escribe exactamente ese.'],
  'Platzhalter: {{due_date}}, {{total}}, {{items}}, {{iban}} (maskiert), {{mandate_reference}}, {{creditor_id}}, {{creditor_name}}, {{contact.first_name}}, {{location.name}}': ['Placeholders: {{due_date}}, {{total}}, {{items}}, {{iban}} (last four digits), {{mandate_reference}}, {{creditor_id}}, {{creditor_name}}, {{contact.first_name}}, {{location.name}}', 'Marcadores: {{due_date}}, {{total}}, {{items}}, {{iban}} (últimos cuatro dígitos), {{mandate_reference}}, {{creditor_id}}, {{creditor_name}}, {{contact.first_name}}, {{location.name}}'],
  'Anschrift des Kontoinhabers (außerhalb des EWR Pflicht)': ['Address of the account holder (optional)', 'Dirección del titular (opcional)'],
};

/** Like useT('billing'), with the ACH wording at the US home market. */
export function useBankT() {
  const tx = useT('billing');
  return useMemo(() => {
    if (!achHome() || tx.locale === 'de') return tx;
    const at = tx.locale === 'es' ? 1 : 0;
    const t = (text: string, vars?: Record<string, string | number>) => {
      const hit = ACH_TEXTS[text];
      return hit ? hit[at].replace(/(?<!\{)\{(\w+)\}(?!\})/g, (m, k: string) => String(vars?.[k] ?? m)) : tx(text, vars);
    };
    return Object.assign(t, tx) as typeof tx;
  }, [tx]);
}
