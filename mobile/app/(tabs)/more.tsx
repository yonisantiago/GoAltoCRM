import { useRouter } from 'expo-router';
import { useSession } from '../../src/session.tsx';
import { useTheme } from '../../src/theme.ts';
import { Card, Chevron, Icon, Row, Screen, type IconName } from '../../src/ui.tsx';

export default function More() {
  const { t } = useSession();
  const c = useTheme();
  const router = useRouter();
  const icon = (n: IconName) => <Icon name={n} size={24} color={c.tint} />;
  return (
    <Screen>
      <Card>
        <Row left={icon('people-outline')} title={t('contacts')} right={<Chevron />} onPress={() => router.push('/contacts')} />
        <Row left={icon('trending-up-outline')} title={t('deals')} right={<Chevron />} onPress={() => router.push('/deals')} />
        <Row left={icon('mic-outline')} title={t('capture_title')} right={<Chevron />} onPress={() => router.push('/capture')} last />
      </Card>
      <Card>
        <Row left={icon('apps-outline')} title={t('full_app')} sub={t('full_app_text')} subLines={3} right={<Chevron />} onPress={() => router.push('/web')} last />
      </Card>
      <Card>
        <Row left={icon('settings-outline')} title={t('settings')} right={<Chevron />} onPress={() => router.push('/settings')} last />
      </Card>
    </Screen>
  );
}
