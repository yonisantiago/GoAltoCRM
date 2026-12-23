import { contentLang } from '../core/region.js';
import { escapeHtml } from '../core/template.js';
import { achAccount } from './ach.js';

/** Routing number, account number and account type as form fields of a public page (no script needed). `raw` = a stored account. */
export function achFields(raw = '', values: Record<string, string> = {}, required = false): string {
  const a = achAccount(raw);
  const es = contentLang() === 'es';
  const routing = values.routing ?? (a.ok ? a.routing : '');
  const account = values.account ?? (a.ok ? a.account : '');
  const savings = values.account_type ? values.account_type === 'savings' : a.savings;
  const req = required ? ' required' : '';
  return `<label for="f-routing">${es ? 'Número de ruta (routing)' : 'Routing number'}</label><input id="f-routing" name="routing" value="${escapeHtml(routing)}" inputmode="numeric" maxlength="9" pattern="[0-9]{9}" autocomplete="off" spellcheck="false"${req}><small class="muted">${es ? 'nueve dígitos, abajo a la izquierda en un cheque' : 'nine digits, at the bottom left of a check'}</small>
<label for="f-account">${es ? 'Número de cuenta' : 'Account number'}</label><input id="f-account" name="account" value="${escapeHtml(account)}" inputmode="numeric" maxlength="20" autocomplete="off" spellcheck="false"${req}>
<label for="f-account_type">${es ? 'Tipo de cuenta' : 'Account type'}</label><select id="f-account_type" name="account_type"><option value="checking"${savings ? '' : ' selected'}>${es ? 'Cheques' : 'Checking'}</option><option value="savings"${savings ? ' selected' : ''}>${es ? 'Ahorros' : 'Savings'}</option></select>`;
}
