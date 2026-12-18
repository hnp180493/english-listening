// The greeting's bubble over a resident's head (./useGreeting): sound bars while they speak, no words (listening
// first). A tap opens what was said and what it means, and "Nghe lại".

import { useEffect, useRef, useState, type RefObject } from 'react';
import { RotateCcw, X } from 'lucide-react';
import { Icon } from '../../../components/Icon';
import { townPlace } from '../../../data/town';
import type { TownStageHandle } from '../engine/stage';
import { SoundBars } from '../art';
import type { GreetingState } from './useGreeting';
import { greetBubblePlace } from '../engine/speechBubble';
import './friends.css';
import { tl, tr } from '../../../i18n';
import { meaningUnder } from '../../../i18n/meaning';

export default function GreetBubble({ stage, greet }: { stage: RefObject<TownStageHandle | null>; greet: GreetingState }) {
  const g = greet.greeting;
  const boxRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const { hold } = greet;
  // a new greeting starts closed
  const key = g ? `${g.placeId}:${g.line.id}` : '';
  const [shownKey, setShownKey] = useState(key);
  if (shownKey !== key) {
    setShownKey(key);
    setOpen(false);
  }
  useEffect(() => hold(open), [open, hold]);

  // follow the resident's head every frame while it is up: only over them while they are drawn and in view, never
  // pinned to the stage's edge (engine/speechBubble.ts greetBubblePlace); while it sounds, or while it is open
  const shown = useRef({ sounding: greet.sounding, open });
  useEffect(() => {
    shown.current = { sounding: greet.sounding, open };
  }, [greet.sounding, open]);
  useEffect(() => {
    if (!g) return;
    let raf = 0;
    const tick = () => {
      const el = boxRef.current;
      if (el) {
        const head = stage.current?.speakerPointOf?.(g.placeId) ?? null;
        const at = greetBubblePlace({ greeting: true, ...shown.current }, head, el.parentElement?.clientWidth ?? 0);
        if (at) {
          el.style.transform = `translate(${at.x}px, ${at.y}px)`;
          el.classList.toggle('is-below', at.below);
          el.style.visibility = 'visible';
        } else el.style.visibility = 'hidden';
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [g, stage]);

  if (!g) return null;
  const name = townPlace(g.placeId)?.resident ?? '';
  return (
    <div ref={boxRef} className="town-greet" style={{ visibility: 'hidden' }}>
      <div className="town-greet-in">
        {open ? (
          <div className="town-greet-pop" role="dialog" data-floating aria-label={tl`${name} chào bạn`}>
            <p className="town-said-plain" lang="en">
              {g.line.text}
            </p>
            {meaningUnder(g.line.text, tr(g.line.vi)) != null && <p className="town-ep-vi">{g.line.vi}</p>}
            <div className="town-greet-actions">
              <button type="button" className="btn btn-ghost btn-sm" onClick={greet.replay}>
                <Icon icon={RotateCcw} size={14} />
                Nghe lại
              </button>
              <button type="button" className="btn btn-ghost btn-sm btn-icon" onClick={greet.dismiss} aria-label="Đóng">
                <Icon icon={X} size={14} />
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className={'town-greet-bubble' + (greet.sounding ? ' is-live' : '')} onClick={() => setOpen(true)} aria-label={tl`${name} vừa chào bạn. Bấm để xem câu chào`}>
            <SoundBars on={greet.sounding} />
          </button>
        )}
      </div>
    </div>
  );
}
