import { logoOf } from './brand-logos';
import { ICONS, Icon, type IconName } from './icons';

/** Tile of an integration: the service's own logo where there is one, otherwise the app's icon. Decorative – the name stands next to it. */
export function BrandLogo({ id, icon }: { id: string; icon: string }) {
  const l = logoOf(id);
  if (!l) return <span className="integ-ico"><Icon name={(icon in ICONS ? icon : 'channels') as IconName} size={18} /></span>;
  return (
    <span className="integ-ico integ-logo" aria-hidden>
      <svg viewBox="0 0 24 24" width={20} height={20} fill={l.color}><path d={l.path} /></svg>
    </span>
  );
}
