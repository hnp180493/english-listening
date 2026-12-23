// An event CG shown big (docs/portraits/cg.md): over the whole town stage (also in full screen, where only the stage
// is drawn), the picture as drawn, its title, and in the album the scene's lines under it. Esc, ✕ or a tap beside it
// closes it; the keyboard goes back where it was.

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ImageOff, X } from 'lucide-react';
import { Icon } from '../../../components/Icon';
import './cg.css';

export interface CgViewerProps {
  /** The picture (null: not drawn yet). */
  src: string | null;
  title: string;
  onClose: () => void;
  /** Under the picture: the scene's lines (the album). */
  children?: ReactNode;
}

export default function CgViewer({ src, title, onClose, children }: CgViewerProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const [broken, setBroken] = useState(false);
  // over the town's stage (one on the page; a full-screen stage is the only thing drawn); the page when there is none
  const [host] = useState<HTMLElement>(() => document.querySelector<HTMLElement>('.town-stage') ?? document.body);
  useEffect(() => {
    const before = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus({ preventScroll: true });
    return () => before?.focus({ preventScroll: true });
  }, []);
  const shown = src && !broken ? src : null;
  return createPortal(
    <div
      className={'town-cgv' + (children ? ' has-text' : '') + (host === document.body ? ' is-page' : '')}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      // (a click on the picture or the text keeps the keyboard in here: Esc closes this, not the sheet under it)
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return;
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }}
    >
      <div className="town-cgv-scrim" aria-hidden="true" onClick={onClose} />
      <div className="town-cgv-box">
        <div className="town-cgv-pic">
          {shown ? (
            <img src={shown} alt={title} decoding="async" onError={() => setBroken(true)} />
          ) : (
            <span className="town-cgv-none">
              <Icon icon={ImageOff} size={22} />
              Chưa có tranh
            </span>
          )}
        </div>
        <div className="town-cgv-text">
          <h2 className="town-cgv-title">{title}</h2>
          {children}
        </div>
        <button ref={closeRef} type="button" className="btn btn-ghost btn-sm btn-icon town-cgv-close" onClick={onClose} aria-label="Đóng" title="Đóng (Esc)">
          <Icon icon={X} size={18} />
        </button>
      </div>
    </div>,
    host,
  );
}
