// The transcript as rows: tap one to hear it, the current one is marked and kept in sight.

import { memo, useEffect, useRef, useState } from 'react';
import { Check, ChevronUp } from 'lucide-react';
import { Icon } from '../../components/Icon';
import { formatClock } from '../../core/media/transcript';
import { scrollBehavior } from '../../core/motion';
import { wordCount, type MediaUnit } from './library';
import { keepInWindow, moreAfter, moreBefore, openWindow } from './lineWindow';
import { tl } from '../../i18n';

interface Props {
  units: MediaUnit[];
  current: number;
  done: readonly number[];
  scores: Record<number, number>;
  /** Hide the text of sentences not yet done (dictation mode / subtitles off). */
  mask: boolean;
  /** A masked sentence whose answer is already on screen (just checked); -1 for none. */
  revealed?: number;
  onJump: (index: number) => void;
}

/** Is a row on screen, clear of the tab bar at the foot of a phone? */
function inSight(el: Element): boolean {
  const r = el.getBoundingClientRect();
  return r.bottom > 0 && r.bottom < window.innerHeight - 80;
}

function TranscriptList({ units, current, done, scores, mask, revealed = -1, onJump }: Props) {
  const listRef = useRef<HTMLOListElement>(null);
  const before = useRef(current);
  const doneSet = new Set(done);
  const [opened, setOpened] = useState(() => openWindow(current, units.length));
  const shown = keepInWindow(opened, current, units.length);
  if (shown !== opened) setOpened(shown);

  useEffect(() => {
    const list = listRef.current;
    const row = (i: number) => list?.querySelector<HTMLElement>(`[data-idx="${i}"]`) ?? null;
    const el = row(current);
    const was = row(before.current);
    before.current = current;
    if (!list || !el) return;
    if (list.scrollHeight > list.clientHeight + 1) {
      // it scrolls by itself: beside the video, and in the sheet of a dictation
      const top = el.offsetTop;
      const bottom = top + el.offsetHeight;
      if (top < list.scrollTop || bottom > list.scrollTop + list.clientHeight) {
        list.scrollTo({ top: Math.max(0, top - list.clientHeight / 3), behavior: scrollBehavior() });
      }
    } else if (was && was !== el && inSight(was) && !inSight(el)) {
      // it lies on the page (a phone): the page moves only for a learner who is reading along in the list
      el.scrollIntoView({ block: 'center', behavior: scrollBehavior() });
    }
  }, [current]);

  return (
    <ol ref={listRef} className="media-lines" aria-label="Danh sách câu">
      {shown.from > 0 && (
        <li>
          <button type="button" className="link-btn is-muted" onClick={() => setOpened(moreBefore(shown))}>
            <Icon icon={ChevronUp} size={16} />
            Các câu trước
          </button>
        </li>
      )}
      {units.slice(shown.from, shown.to).map((u, k) => {
        const i = shown.from + k;
        const isDone = doneSet.has(i);
        const hidden = mask && !isDone && i !== revealed;
        const score = scores[i];
        return (
          <li key={i} data-idx={i}>
            <button
              type="button"
              className={'list-row media-line' + (isDone ? ' is-done' : '')}
              aria-current={i === current ? 'true' : undefined}
              aria-label={hidden ? tl`Câu ${i + 1}, ${formatClock(u.start)} (đang ẩn)` : undefined}
              onClick={() => onJump(i)}
            >
              <span className="media-line-time">{formatClock(u.start)}</span>
              <span className="media-line-text" lang="en">
                {hidden ? (
                  <span className="muted">
                    {'•••'} ({wordCount(u.text)} từ)
                  </span>
                ) : (
                  u.text
                )}
              </span>
              <span className="media-line-mark" aria-label={isDone ? 'đã xong' : undefined}>
                {isDone ? <Icon icon={Check} size={16} strokeWidth={2.6} /> : score !== undefined ? `${Math.round(score * 100)}%` : ''}
              </span>
            </button>
          </li>
        );
      })}
      {shown.to < units.length && (
        <li>
          <button type="button" className="link-btn is-muted" onClick={() => setOpened(moreAfter(shown, units.length))}>
            Xem thêm
          </button>
        </li>
      )}
    </ol>
  );
}

export default memo(TranscriptList);
