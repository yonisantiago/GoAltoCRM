import { useState } from 'react';
import { useSession } from './session.tsx';
import { Card, Icon, Row, choose } from './ui.tsx';

/** New things belong to one account: the chosen one, the only one, or the one the person picks here. */
export function useTargetAccount() {
  const { me, settings, t } = useSession();
  const list = me?.locations ?? [];
  const [picked, setPicked] = useState<string | null>(settings.account ?? (list.length === 1 ? list[0].id : null));
  const id = picked ?? (list.length === 1 ? list[0].id : null);
  const name = list.find((l) => l.id === id)?.name;
  const field =
    list.length > 1 ? (
      <Card>
        <Row title={name ?? t('pick_account')} sub={t('account')} right={<Icon name="chevron-down" size={18} />} onPress={() => choose(list.map((l) => ({ label: l.name, run: () => setPicked(l.id) })), t('cancel'))} last />
      </Card>
    ) : null;
  return { id, field };
}
