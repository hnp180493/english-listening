// Wedding-day photo cinema (RomanceScene.cinema): auto slideshow after the vows with a short story line per
// slide (data/cgCinema) and a soft Web Audio bed (./cinemaBgm). Marks every slide seen for "Kỷ niệm".

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CGS } from '../../../data/cg';
import { cinemaStory } from '../../../data/cgCinema';
import { markCgSeen } from '../../../core/town/cgStore';
import { cgSrc } from './cgPicture';
import { startCinemaBgm, stopCinemaBgm } from './cinemaBgm';
import { tl, tr } from '../../../i18n';
import './cg.css';

const SLIDE_MS = 4800;

export interface CgCinemaProps {
  /** CG ids in play order (data/cg.ts). */
  ids: readonly string[];
  onDone: () => void;
  /** Town sound toggle; default on. */
  sound?: boolean;
}

export default function CgCinema({ ids, onDone, sound = true }: CgCinemaProps) {
  const slides = ids.map((id) => CGS.find((c) => c.id === id)).filter((c): c is NonNullable<typeof c> => !!c);
  const [i, setI] = useState(0);
  const [host] = useState<HTMLElement>(() => document.querySelector<HTMLElement>('.town-stage') ?? document.body);
  const cur = slides[i];
  const src = cur ? cgSrc(cur.id) : null;
  const story = cur ? cinemaStory(cur.id) : null;

  useEffect(() => {
    for (const id of ids) markCgSeen(id);
  }, [ids]);

  useEffect(() => {
    void startCinemaBgm(sound);
    return () => stopCinemaBgm();
  }, [sound]);

  // the keyboard comes to the show once: the buttons keep it from one slide to the next
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.focus({ preventScroll: true });
  }, []);

  // read at the end only: the caller gives a new function whenever it is drawn, which must not start the slide's time again
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  }, [onDone]);

  useEffect(() => {
    if (!slides.length) {
      done.current();
      return;
    }
    if (i >= slides.length - 1) {
      const t = window.setTimeout(() => done.current(), SLIDE_MS);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => setI((n) => n + 1), SLIDE_MS);
    return () => window.clearTimeout(t);
  }, [i, slides.length]);

  if (!cur) return null;

  const next = () => {
    if (i >= slides.length - 1) onDone();
    else setI((n) => n + 1);
  };

  return createPortal(
    <div
      className={'town-cg-cinema' + (host === document.body ? ' is-page' : '')}
      role="dialog"
      aria-modal="true"
      aria-label={tr('Chiếu ảnh cưới')}
      onKeyDown={(e) => {
        if (e.altKey || e.ctrlKey || e.metaKey) return; // the browser's (Alt + → goes forward)
        // Enter and Space on a button press that button
        if ((e.key === 'Enter' || e.key === ' ') && e.target instanceof Element && e.target.closest('button')) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          onDone();
        } else if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          next();
        }
      }}
      tabIndex={-1}
      ref={box}
    >
      <div className="town-cg-cinema-scrim" aria-hidden="true" onClick={next} />
      <div className="town-cg-cinema-stage">
        <p className="town-cg-cinema-label">{tr('Chiếu ảnh cưới')}</p>
        <div key={cur.id} className="town-cg-cinema-frame">
          {src ? <img src={src} alt={cur.title} decoding="async" /> : <span className="town-cg-cinema-blank">{tr('Chưa có tranh')}</span>}
        </div>
        <p className="town-cg-cinema-title">{cur.title}</p>
        {story && <p className="town-cg-cinema-story">{tr(story)}</p>}
        <p className="town-cg-cinema-count">{tl`${i + 1} / ${slides.length}`}</p>
        <div className="town-cg-cinema-foot">
          <button type="button" className="btn btn-ghost btn-sm" onClick={next}>
            {i >= slides.length - 1 ? tr('Xong') : tr('Tiếp')}
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onDone}>
            {tr('Bỏ qua')}
          </button>
        </div>
      </div>
    </div>,
    host,
  );
}
