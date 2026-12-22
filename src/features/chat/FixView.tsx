// "Câu tự nhiên hơn": a line of the learner's, corrected, with one short reason per mistake. Under a message in Nhắn tin
// (./ChatThread) and in "Xem lại" after a talk (./TalkPanel).

import { useMemo } from 'react';
import { changedWords } from '../../core/chat/diff';
import type { ChatMistake } from '../../core/chat/types';

export function FixWords({ text, fixed }: { text: string; fixed: string }) {
  const parts = useMemo(() => changedWords(text, fixed), [text, fixed]);
  return (
    <p className="chat-fix-text" lang="en">
      {parts.map((p, i) => (p.changed ? <strong key={i}>{p.text}</strong> : <span key={i}>{p.text}</span>))}
    </p>
  );
}

export function FixList({ mistakes }: { mistakes: readonly ChatMistake[] }) {
  if (!mistakes.length) return null;
  return (
    <ul className="chat-fix-list">
      {mistakes.map((m, i) => (
        <li key={i}>
          <span lang="en">
            <s>{m.wrong}</s> → <b>{m.right}</b>
          </span>
          {m.why && <span className="chat-fix-why">{m.why}</span>}
        </li>
      ))}
    </ul>
  );
}
