import { useColorScheme } from 'react-native';
import { readable, textOn } from './core.ts';
import { useSession } from './session.tsx';

export interface Theme {
  dark: boolean;
  bg: string;
  card: string;
  text: string;
  sub: string;
  line: string;
  fill: string;
  /** Brand colour as a surface, and the text on it. */
  brand: string;
  onBrand: string;
  /** Brand colour as text or icon: always readable on the page. */
  tint: string;
  red: string;
  green: string;
  amber: string;
}
export function useTheme(): Theme {
  const dark = useColorScheme() === 'dark';
  const { server } = useSession();
  const brand = server?.primary ?? '#2563eb';
  const base = { dark, brand, onBrand: textOn(brand), tint: readable(brand, dark) };
  return dark
    ? { ...base, bg: '#000000', card: '#1c1c1e', text: '#ffffff', sub: '#aeaeb2', line: '#38383a', fill: '#2c2c2e', red: '#ff6961', green: '#4ade80', amber: '#fbbf24' }
    : { ...base, bg: '#f2f2f7', card: '#ffffff', text: '#111113', sub: '#5f5f66', line: '#dcdce1', fill: '#e9e9ee', red: '#c81e1e', green: '#0a7a3d', amber: '#9a5b00' };
}
