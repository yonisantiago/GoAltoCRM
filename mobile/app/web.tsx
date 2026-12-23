import { useLocalSearchParams } from 'expo-router';
import { useSession } from '../src/session.tsx';
import { ServerPage } from '../src/webview.tsx';

/** The full web app inside the app, at a certain page and in the chosen account. */
export default function Web() {
  const { path } = useLocalSearchParams<{ path?: string }>();
  const { settings } = useSession();
  const p = path?.startsWith('/app') ? path : '/app';
  const loc = settings.account && !/[?&]loc=/.test(p) ? `${p.includes('?') ? '&' : '?'}loc=${encodeURIComponent(settings.account)}` : '';
  return <ServerPage path={`${p}${loc}`} />;
}
