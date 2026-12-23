import { useBankT } from '../i18n/ach';
import { Field, Input, Select } from '../ui';

export interface AchValue {
  routing: string;
  account: string;
  account_type: string;
}
/** "021000021/123456789/C" (as the server keeps an account) → the three fields. */
export const achValue = (key?: string): AchValue => {
  const [routing = '', account = '', type = ''] = String(key ?? '').split('/');
  return { routing, account, account_type: type === 'S' ? 'savings' : 'checking' };
};

/** A US bank account: routing number, account number, checking or savings. */
export function AchFields({ value, onChange, hint }: { value: Partial<AchValue>; onChange: (v: Partial<AchValue>) => void; hint?: string }) {
  const tx = useBankT();
  return (
    <div className="row">
      <Field label={tx('Bankleitzahl (Routing Number)')} hint={hint ?? tx('neun Ziffern')}>
        <Input value={value.routing ?? ''} onChange={(v) => onChange({ routing: v })} maxLength={11} inputMode="numeric" spellCheck={false} autoComplete="off" />
      </Field>
      <Field label={tx('Kontonummer')}>
        <Input value={value.account ?? ''} onChange={(v) => onChange({ account: v })} maxLength={20} inputMode="numeric" spellCheck={false} autoComplete="off" />
      </Field>
      <Field label={tx('Kontoart')}>
        <Select value={value.account_type ?? 'checking'} onChange={(v) => onChange({ account_type: v })} options={[['checking', tx('Girokonto (Checking)')], ['savings', tx('Sparkonto (Savings)')]]} />
      </Field>
    </div>
  );
}
