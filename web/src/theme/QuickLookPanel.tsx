import { type CSSProperties } from 'react';
import { Icon } from '../icons';
import { useT } from '../i18n';
import { navigate } from '../ui';
import { resolveDark, update, useLook } from './store';
import { THEME_LIST } from './themes';
import './quick-look.css';

const ACCENTS = ['#2563eb', '#06b6d4', '#14b8a6', '#16a34a', '#eab308', '#f97316', '#ef4444', '#ec4899', '#a855f7', '#475569'];

/** What the palette button of QuickLook.tsx opens – a chunk of its own, loaded with the first click. */
export default function QuickLookPanel({ label, pos, width, onClose }: { label: string; pos: { left: number; bottom: number }; width: number; onClose: () => void }) {
  const t = useT('shell');
  const names = useT('admin');
  const { prefs, locks } = useLook();
  const dark = resolveDark(prefs.mode);
  return (
    <div className="quick-look-pop" role="dialog" aria-label={label} style={{ ...pos, width }}>
      {!locks.theme && (
        <>
          <div className="ql-modes" role="radiogroup" aria-label={t('Hell oder Dunkel')}>
            {([['light', 'sun', t('Hell')], ['dark', 'moon', t('Dunkel')], ['system', 'sunMoon', t('System')]] as const).map(([mode, icon, name]) => (
              <button key={mode} type="button" role="radio" aria-checked={prefs.mode === mode} onClick={() => void update({ mode })}>
                <Icon name={icon} size={15} /> {name}
              </button>
            ))}
          </div>
          <h3>{t('Farbpalette')}</h3>
          <div className="ql-themes" role="radiogroup" aria-label={t('Farbpalette')}>
            {THEME_LIST.map((th) => {
              const k = dark ? th.dark : th.light;
              const name = names(th.name);
              return (
                <button key={th.id} type="button" role="radio" aria-checked={prefs.theme === th.id} aria-label={name} title={name} style={{ '--ql-side': k.side, '--ql-bg': k.bg, '--ql-acc': k.accent } as CSSProperties} onClick={() => void update({ theme: th.id })}>
                  <i aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </>
      )}
      {!locks.accent && (
        <>
          <h3>{t('Akzentfarbe')}</h3>
          <div className="ql-accents" role="radiogroup" aria-label={t('Akzentfarbe')}>
            <button type="button" role="radio" className="ql-auto" aria-checked={!prefs.accent} onClick={() => void update({ accent: null })}>
              {t('Automatisch')}
            </button>
            {ACCENTS.map((c) => (
              <button key={c} type="button" role="radio" aria-checked={prefs.accent === c} aria-label={c} style={{ background: c }} onClick={() => void update({ accent: c })} />
            ))}
          </div>
        </>
      )}
      <button
        type="button"
        className="ql-more"
        onClick={() => {
          onClose();
          navigate('settings/appearance');
        }}
      >
        {t('Alle Darstellungsoptionen')}
      </button>
    </div>
  );
}
