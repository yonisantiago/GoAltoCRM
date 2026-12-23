import { Suspense, lazy, useEffect, useRef, useState, type ButtonHTMLAttributes } from 'react';
import { Icon } from '../icons';
import { useT } from '../i18n';
import { resolveDark, update, useLook } from './store';

/**
 * The look at one's fingertips, in the sidebar's account corner: a sun/moon button that switches between light and dark, and a
 * palette button with the colour themes, accent colours and the three modes. Everything applies at once and follows the login
 * to every device (theme/store.ts); what the agency locked cannot be changed here. All other options: Settings → Appearance.
 */

type Tip = (label: string) => ButtonHTMLAttributes<HTMLButtonElement>;
const plain: Tip = (label) => ({ title: label });

const WIDTH = 296;
const Panel = lazy(() => import('./QuickLookPanel'));

export function ModeToggle({ tip = plain }: { tip?: Tip }) {
  const t = useT('shell');
  const { prefs, locks } = useLook();
  const dark = resolveDark(prefs.mode);
  if (locks.theme) return null;
  const label = dark ? t('Zu Hell wechseln') : t('Zu Dunkel wechseln');
  return (
    <button type="button" className="side-iconbtn" aria-label={label} data-tour="nav-mode" {...tip(label)} onClick={() => void update({ mode: dark ? 'light' : 'dark' })}>
      <Icon name={dark ? 'sun' : 'moon'} size={17} />
    </button>
  );
}

export function PaletteMenu({ tip = plain }: { tip?: Tip }) {
  const t = useT('shell');
  const [pos, setPos] = useState<{ left: number; bottom: number } | null>(null);
  const box = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!pos) return;
    const off = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setPos(null);
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && (setPos(null), button.current?.focus());
    document.addEventListener('mousedown', off);
    window.addEventListener('keydown', esc);
    return () => (document.removeEventListener('mousedown', off), window.removeEventListener('keydown', esc));
  }, [pos]);
  const label = t('Farben und Darstellung');
  return (
    <span className="quick-look" ref={box}>
      <button
        ref={button}
        type="button"
        className="side-iconbtn"
        aria-haspopup="dialog"
        aria-expanded={!!pos}
        aria-label={label}
        data-tour="nav-appearance"
        {...tip(label)}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setPos(pos ? null : { left: Math.max(8, Math.min(r.left, window.innerWidth - WIDTH - 8)), bottom: window.innerHeight - r.top + 6 });
        }}
      >
        <Icon name="palette" size={17} />
      </button>
      {pos && (
        <Suspense fallback={null}>
          <Panel label={label} pos={pos} width={WIDTH} onClose={() => setPos(null)} />
        </Suspense>
      )}
    </span>
  );
}
