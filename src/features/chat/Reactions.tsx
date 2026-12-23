// Reactions in a chat (docs/chat.md §14): the one-row picker over a person's message, and the small chip on the corner of
// the bubble a reaction sits on. Reacting only stores it (core/chat/store reactTo): it never sends anything to the AI.

import { useEffect, useRef, type KeyboardEvent } from 'react';
import { REACTION_EMOJI, REACTIONS, type Reaction } from '../../core/chat/reactions';
import { tl } from '../../i18n';

/** "Thả …", "Lily đã thả …". */
const REACTION_LABEL: Readonly<Record<Reaction, string>> = { heart: 'tim', like: 'like', laugh: 'haha', wow: 'wow', sad: 'mặt buồn', angry: 'mặt giận' };

/** Their reaction, on the learner's bubble. */
export function TheirReaction({ r, name }: { r: Reaction; name: string }) {
  const label = tl`${name} đã thả ${REACTION_LABEL[r]}`;
  return (
    <span className="chat-react is-theirs" role="img" aria-label={label} title={label}>
      {REACTION_EMOJI[r]}
    </span>
  );
}

/** The learner's own reaction, on a person's bubble: opens the picker again to change it or take it off. */
export function MyReaction({ r, onClick }: { r: Reaction; onClick: () => void }) {
  const label = tl`Bạn đã thả ${REACTION_LABEL[r]}. Bấm để đổi hoặc bỏ.`;
  return (
    <button
      type="button"
      className="chat-react"
      aria-label={label}
      title={label}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {REACTION_EMOJI[r]}
    </button>
  );
}

/** The six in one row. Arrows move, Esc or a press elsewhere closes, the one that is on takes it off. */
export function ReactionPicker({ current, below, onPick, onClose }: { current: Reaction | null; below: boolean; onPick: (r: Reaction) => void; onClose: (refocus: boolean) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    const box = ref.current;
    (box?.querySelector<HTMLElement>('[aria-pressed="true"]') ?? box?.querySelector<HTMLElement>('button'))?.focus({ preventScroll: true });
    // (its own message toggles it by itself: ChatThread)
    const away = (e: PointerEvent) => {
      if (!box?.parentElement?.contains(e.target as Node)) close.current(false);
    };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, []);
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      // (only the picker closes, not the sheet around it)
      e.preventDefault();
      e.stopPropagation();
      onClose(true);
      return;
    }
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step || e.altKey || e.ctrlKey || e.metaKey) return; // Alt + ← goes back
    e.preventDefault();
    const all = [...e.currentTarget.querySelectorAll('button')];
    all[(all.indexOf(e.target as HTMLButtonElement) + step + all.length) % all.length]?.focus();
  };
  return (
    <div ref={ref} className={'chat-react-pick' + (below ? ' is-below' : '')} role="group" aria-label="Thả cảm xúc" onKeyDown={onKeyDown}>
      {REACTIONS.map((r) => (
        <button key={r} type="button" aria-pressed={r === current} aria-label={tl`Thả ${REACTION_LABEL[r]}`} title={tl`Thả ${REACTION_LABEL[r]}`} onClick={() => onPick(r)}>
          {REACTION_EMOJI[r]}
        </button>
      ))}
    </div>
  );
}
