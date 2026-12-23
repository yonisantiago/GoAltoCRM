import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

/**
 * Small values in the iPhone's keychain: the server, the device token, the settings. Not synced to other devices and only readable
 * after the phone was unlocked once. The web build is a preview for development; there the browser's storage has to do.
 */
const web = Platform.OS === 'web';
const opts: SecureStore.SecureStoreOptions = { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY };
export async function load<V>(key: string): Promise<V | null> {
  try {
    const raw = web ? localStorage.getItem(key) : await SecureStore.getItemAsync(key, opts);
    return raw ? (JSON.parse(raw) as V) : null;
  } catch {
    return null;
  }
}
export async function store(key: string, value: unknown): Promise<void> {
  if (web) return value === null ? localStorage.removeItem(key) : localStorage.setItem(key, JSON.stringify(value));
  if (value === null) await SecureStore.deleteItemAsync(key, opts);
  else await SecureStore.setItemAsync(key, JSON.stringify(value), opts);
}
