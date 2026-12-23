import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import Constants from 'expo-constants';
import { getLocales } from 'expo-localization';
import { isOffline, probe, request, type Client, type Me } from './api.ts';
import type { ServerInfo } from './core.ts';
import { translate, type Lang, type T } from './i18n.ts';
import { load, store } from './store.ts';

export const FIXED_SERVER = String(Constants.expoConfig?.extra?.server ?? '');
export const PRIVACY_URL = String(Constants.expoConfig?.extra?.privacyUrl ?? '');
export const VERSION = Constants.expoConfig?.version ?? '';

interface Settings {
  lang: Lang | null;
  lock: boolean;
  push: boolean;
  /** Account the lists are limited to; null = all. */
  account: string | null;
}
const DEFAULTS: Settings = { lang: null, lock: false, push: false, account: null };
interface Session {
  ready: boolean;
  server: ServerInfo | null;
  setServer: (s: ServerInfo | null) => Promise<void>;
  signedIn: boolean;
  signIn: (token: string) => Promise<void>;
  signOut: () => Promise<void>;
  /** Set after the server ended the session, so the sign-in screen can say why. */
  ended: boolean;
  me: Me | null;
  reloadMe: () => Promise<void>;
  settings: Settings;
  change: (s: Partial<Settings>) => void;
  lang: Lang;
  t: T;
  get: <R>(path: string) => Promise<R>;
  post: <R>(path: string, body?: unknown) => Promise<R>;
  del: <R>(path: string) => Promise<R>;
  /** Adds the chosen account to a list path. */
  scoped: (path: string) => string;
}
const Ctx = createContext<Session | null>(null);
export const useSession = (): Session => {
  const s = useContext(Ctx);
  if (!s) throw new Error('SessionProvider is missing');
  return s;
};
const deviceLang = (): Lang => (getLocales()[0]?.languageCode === 'es' ? 'es' : 'en');

export function SessionProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [server, setServerState] = useState<ServerInfo | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [me, setMe] = useState<Me | null>(null);
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [ended, setEnded] = useState(false);
  const [phoneLang, setPhoneLang] = useState<Lang>(deviceLang);

  useEffect(() => {
    void (async () => {
      const [s, tok, m, set] = await Promise.all([load<ServerInfo>('server'), load<string>('token'), load<Me>('me'), load<Partial<Settings>>('settings')]);
      setServerState(s);
      setToken(s ? tok : null);
      setMe(m);
      setSettings({ ...DEFAULTS, ...set });
      setReady(true);
    })();
    const sub = AppState.addEventListener('change', (a) => a === 'active' && setPhoneLang(deviceLang()));
    return () => sub.remove();
  }, []);

  const lang = settings.lang ?? phoneLang;
  const drop = useCallback(async () => {
    setToken(null);
    setMe(null);
    cache.clear();
    // The web view keeps its own sign-in: end that too before anyone signs in here again (app/signin.tsx).
    await Promise.all([store('token', null), store('me', null), store('web_signed_in', true)]);
  }, []);
  const client = useMemo<Client | null>(
    () => (server && token ? { base: server.base, token, lang, version: VERSION, onSignedOut: () => (setEnded(true), void drop()) } : null),
    [server, token, lang, drop],
  );
  const ref = useRef(client);
  ref.current = client;
  const call = useCallback(async <R,>(method: 'GET' | 'POST' | 'DELETE', path: string, body?: unknown): Promise<R> => {
    if (!ref.current) throw new Error('not signed in');
    return request<R>(ref.current, method, path, body);
  }, []);
  const get = useCallback(<R,>(path: string) => call<R>('GET', path), [call]);
  const post = useCallback(<R,>(path: string, body: unknown = {}) => call<R>('POST', path, body), [call]);

  const del = useCallback(<R,>(path: string) => call<R>('DELETE', path), [call]);

  const change = useCallback((s: Partial<Settings>) => {
    setSettings((old) => {
      const next = { ...old, ...s };
      void store('settings', next);
      return next;
    });
  }, []);
  const reloadMe = useCallback(async () => {
    try {
      const m = await get<Me>('/api/mobile/me');
      const slim: Me = { user: m.user, locations: m.locations.map(({ id, name, timezone, color, areas }) => ({ id, name, timezone, color, areas })) };
      setMe(slim);
      // The keychain is for small values: with very many accounts the list is simply loaded again at the next start.
      if (slim.locations.length <= 10) void store('me', slim).catch(() => undefined);
      setSettings((old) => (old.account && !slim.locations.some((l) => l.id === old.account) ? { ...old, account: null } : old));
    } catch {
      /* the list from the last start stays; a 401 has already signed this device out */
    }
  }, [get]);
  useEffect(() => {
    if (client) void reloadMe();
  }, [client, reloadMe]);
  // Name, colours and whether notifications are set up may have changed on the server. The address stays the one signed in to.
  const base = server?.base;
  useEffect(() => {
    if (!base) return;
    void probe(base)
      .then((s) => {
        if (!s) return;
        const next = { ...s, base };
        setServerState(next);
        void store('server', next);
      })
      .catch(() => undefined);
  }, [base]);

  const value: Session = {
    ready, server, me, settings, change, lang, ended, reloadMe, get, post, del,
    signedIn: !!client,
    t: useCallback<T>((k, v) => translate(lang, k, v), [lang]),
    setServer: useCallback(async (s) => {
      setServerState(s);
      await store('server', s);
    }, []),
    signIn: useCallback(async (tok) => {
      setEnded(false);
      setToken(tok);
      await store('token', tok);
    }, []),
    signOut: useCallback(async () => {
      // Without a connection the device stays in the list on the server; it can be removed there.
      await call('POST', '/api/mobile/logout', {}).catch(() => undefined);
      setEnded(false);
      setSettings((o) => {
        const next = { ...o, push: false, account: null };
        void store('settings', next);
        return next;
      });
      await drop();
    }, [call, drop]),
    scoped: useCallback((path) => (settings.account ? `${path}${path.includes('?') ? '&' : '?'}location=${encodeURIComponent(settings.account)}` : path), [settings.account]),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Last answers in memory: a tab shows them at once while it loads again. Never written to disk – this is customer data. */
const cache = new Map<string, unknown>();
export interface Loaded<R> {
  data: R | null;
  error: string;
  /** Showing older data because the server can't be reached. */
  stale: boolean;
  loading: boolean;
  reload: () => Promise<void>;
  set: (d: R) => void;
}
export function useLoaded<R>(path: string): Loaded<R> {
  const { get, t, signedIn } = useSession();
  const [, redraw] = useState(0);
  const [error, setError] = useState('');
  const [stale, setStale] = useState(false);
  const [loading, setLoading] = useState(false);
  const last = useRef('');
  const reload = useCallback(async () => {
    if (!signedIn) return;
    last.current = path;
    setLoading(true);
    try {
      const d = await get<R>(path);
      cache.set(path, d);
      if (last.current === path) (setError(''), setStale(false));
    } catch (e: any) {
      if (last.current !== path) return;
      if (isOffline(e) && cache.has(path)) setStale(true);
      else setError(isOffline(e) ? t('err_offline') : e?.status === 403 ? t('forbidden') : e?.message || t('err_generic'));
    } finally {
      if (last.current === path) setLoading(false);
      redraw((n) => n + 1);
    }
  }, [get, path, signedIn, t]);
  useEffect(() => {
    void reload();
  }, [reload]);
  const set = useCallback((d: R) => (cache.set(path, d), redraw((n) => n + 1)), [path]);
  return { data: (cache.get(path) as R | undefined) ?? null, error, stale, loading, reload, set };
}
export const errText = (e: any, t: T): string => (isOffline(e) ? t('err_offline') : e?.message || t('err_generic'));
