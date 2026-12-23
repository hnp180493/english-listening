import { Menu } from 'lucide-react';
import { useRoute } from '../core/nav';
import { Icon } from './Icon';
import ListeningTimerPill from './ListeningTimerPill';
import { openMenu, useMenuOpen } from './shellMenu';

/**
 * The end of a page's title row on phones and tablets: the menu button (and the running listening clock before it).
 * <PageHeader> puts it there; a page with a title row of its own renders it itself. From 900px the sidebar is the menu
 * and this is hidden (AppNav.css).
 */
export default function MenuButton() {
  const { id } = useRoute();
  const open = useMenuOpen();
  return (
    <div className="shell-tools">
      <ListeningTimerPill current={id} placement="topbar" />
      <button type="button" className="nav-menu-btn" aria-haspopup="dialog" aria-expanded={open} aria-label="Mở menu" onClick={(e) => openMenu(e.currentTarget)}>
        <Icon icon={Menu} size={24} />
      </button>
    </div>
  );
}
