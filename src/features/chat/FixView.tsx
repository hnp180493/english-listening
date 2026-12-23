// A line of the learner's, corrected, with one short reason per mistake. Under a message in Nhắn tin (./ChatThread) and
// in "Xem lại" after a talk (./TalkPanel). A real error is struck through; a suggestion (kind 'style': the sentence was
// not wrong) is not, and is marked "Gợi ý" when it stands among errors.

import { useMemo } from 'react';
import { changedWords } from '../../core/chat/diff';
import type { ChatMistake } from '../../core/chat/types';

export function FixWords({ text, fixed }: { text: string; fixed: string }) {
  const parts = useMemo(() => changedWords(text, fixed), [text, fixed]);
  return (
    <p className="chat-fix-text" lang="en" data-copy={fixed}>
      {parts.map((p, i) => (p.changed ? <strong key={i} lang="en">{p.text}</strong> : <span key={i} lang="en">{p.text}</span>))}
    </p>
  );
}

/** `soft`: the card holds only suggestions (it says so in its head, so no mark per line); default: worked out here. */
export function FixList({ mistakes, soft }: { mistakes: readonly ChatMistake[]; soft?: boolean }) {
  if (!mistakes.length) return null;
  const onlySuggestions = soft ?? !mistakes.some((m) => m.kind !== 'style');
  return (
    <ul className="chat-fix-list">
      {mistakes.map((m, i) => (
        <li key={i} className={m.kind === 'style' ? 'is-suggest' : undefined}>
          <span lang="en">
            {m.kind === 'style' ? (
              <>
                {!onlySuggestions && <span className="chat-fix-tag">Gợi ý</span>}
                <span lang="en">{m.wrong}</span> → <b lang="en">{m.right}</b>
              </>
            ) : (
              <>
                <s lang="en">{m.wrong}</s> → <b lang="en">{m.right}</b>
              </>
            )}
          </span>
          {m.why && <span className="chat-fix-why">{m.why}</span>}
        </li>
      ))}
    </ul>
  );
}
