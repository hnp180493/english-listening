// The page's celebrations (TownPage): what a write newly unlocked (core/town/store useTownCelebrations: a new
// achievement and its title, a town project done and what it adds to town, an egg given for listening), one at a
// time as a card at the top of the stage. The page throws the confetti and plays the sound (`onShow`). The first card
// of each kind on this browser teaches where to go (townUi `taught`) and stays until closed or acted on; the others
// leave after a reading time (../../readingTime), held while hovered or focused.

import { useEffect, useMemo, useRef, useState } from 'react';
import { Egg, Heart, Landmark, Trophy, X } from 'lucide-react';
import { Icon } from '../../../../components/Icon';
import { clearTownCelebrations, useTownCelebrations, type TownCelebration } from '../../../../core/town/store';
import { readingMs } from '../../readingTime';
import { getTownUi, setTownUi, useTownUi } from '../../townUi';
import type { ActivityId } from '../types';
import { celebrationView } from './albumModel';
import './album.css';

const ICON = { achievement: Trophy, project: Landmark, egg: Egg, friend: Heart } as const;
/** Where the first card of each kind sends the learner ("Mở ở Tiệm trứng", "Đội danh hiệu trong Tủ đồ", the hearts). */
const GO: Readonly<Record<TownCelebration['kind'], { id: ActivityId; label: string }>> = {
  egg: { id: 'eggs', label: 'Tới Tiệm trứng' },
  achievement: { id: 'wardrobe', label: 'Mở Tủ đồ' },
  project: { id: 'wardrobe', label: 'Mở Tủ đồ' },
  friend: { id: 'journal', label: 'Mở Sổ tay' },
};

export interface CelebrationsProps {
  /** Hold the queue (the pictures are still loading, a talk or a scene is on): the card waits, it is not lost. */
  paused?: boolean;
  /** One celebration is shown: confetti, a sound. */
  onShow?: (c: TownCelebration) => void;
  /** The first card of a kind offers to go where it says (the town; Westbay leaves it out). */
  onOpen?: (id: ActivityId) => void;
}

export default function Celebrations({ paused = false, onShow, onOpen }: CelebrationsProps) {
  const queue = useTownCelebrations();
  // the oldest one waiting is the one shown; it leaves the queue once shown long enough (or closed)
  const shown = paused ? null : (queue[0] ?? null);
  const key = shown?.key ?? null;
  const view = useMemo(() => (shown ? celebrationView(shown) : null), [shown]);
  const showRef = useRef(onShow);
  useEffect(() => {
    showRef.current = onShow;
  }, [onShow]);
  const shownRef = useRef(shown);
  useEffect(() => {
    shownRef.current = shown;
  }, [shown]);

  // a new one on screen: the page throws the confetti
  useEffect(() => {
    if (key && shownRef.current) showRef.current?.(shownRef.current);
  }, [key]);

  // the first card of its kind teaches where to go: it stays until it is closed or acted on (owner, 2026-12-10: "tao
  // còn chưa đọc nó là cái gì"); the later ones pass after a reading time, held while hovered or focused
  const taught = useTownUi().taught;
  const teaches = !!shown && !taught.includes(shown.kind);
  // held while the pointer or the focus is on it (by key: the next card starts free)
  const [heldKey, setHeldKey] = useState<string | null>(null);
  const held = !!key && heldKey === key;
  const ms = view ? readingMs([view.title, ...view.lines].join(' ')) : 0;
  useEffect(() => {
    if (!key || teaches || held) return;
    const id = window.setTimeout(() => clearTownCelebrations([key]), ms);
    return () => window.clearTimeout(id);
  }, [key, ms, teaches, held]);
  if (!shown || !view) return null;
  const more = queue.filter((c) => c.key !== shown.key).length;
  const done = () => {
    const t = getTownUi().taught;
    if (!t.includes(shown.kind)) setTownUi({ taught: [...t, shown.kind].sort() });
    clearTownCelebrations([shown.key]);
  };
  const go = teaches && onOpen ? GO[shown.kind] : null;
  return (
    <div className="town-album-cheer" role="status" aria-live="polite">
      <div
        className={`town-album-cheer-box is-${view.kind}`}
        key={shown.key}
        onPointerEnter={() => setHeldKey(shown.key)}
        onPointerLeave={() => setHeldKey(null)}
        onFocus={() => setHeldKey(shown.key)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHeldKey(null);
        }}
      >
        <span className="town-album-cheer-icon" aria-hidden="true">
          <Icon icon={ICON[view.kind]} size={22} />
        </span>
        <div className="town-album-cheer-text">
          <p className="town-album-cheer-title">{view.title}</p>
          {view.lines.map((l) => (
            <p key={l} className="town-album-cheer-line">
              {l}
            </p>
          ))}
          {go && (
            <button
              type="button"
              className="btn btn-soft btn-sm town-album-cheer-go"
              onClick={() => {
                done();
                onOpen?.(go.id);
              }}
            >
              {go.label}
            </button>
          )}
          {more > 0 && <p className="town-album-cheer-more">Còn {more} điều nữa</p>}
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-sm btn-icon town-album-cheer-close"
          aria-label="Đóng thông báo"
          onClick={done}
        >
          <Icon icon={X} size={16} />
        </button>
      </div>
    </div>
  );
}
