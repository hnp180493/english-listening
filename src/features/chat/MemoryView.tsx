// "Nhân vật nhớ gì về bạn" (docs/chat.md §8): what one person remembers about the learner from earlier chats (core/chat/
// memory), quiet and readable: the notes, the most important first, each deletable ("the person forgets it"), the
// rolling summary, and "Quên hết". The notes are the model's own lines (English), labelled as written by AI.

import { useState } from 'react';
import { X } from 'lucide-react';
import { Icon } from '../../components/Icon';
import { liveMemory, memoryOf, type MemoryKind } from '../../core/chat/memory';
import { forgetAll, forgetNote, useChatMemory } from '../../core/chat/store';
import { tl, tr } from '../../i18n';

const KIND_LABEL: Readonly<Record<MemoryKind, string>> = {
  fact: 'Chuyện của bạn',
  feeling: 'Cảm xúc',
  thread: 'Sẽ hỏi lại',
};

function agoVi(at: number, now: number): string {
  const d = Math.floor((now - at) / 86_400_000);
  if (d <= 0) return tr('Hôm nay');
  if (d === 1) return tr('Hôm qua');
  return tl`${d} ngày trước`;
}

export default function MemoryView({ who, name }: { who: string; name: string }) {
  const all = useChatMemory();
  const mem = memoryOf(all, who);
  const notes = liveMemory(mem);
  const [now] = useState(() => Date.now());
  const empty = notes.length === 0 && !mem.summary && !mem.story;
  return (
    <section className="chat-memory" aria-label={tl`${name} nhớ gì về bạn`}>
      <h4 className="chat-memory-title">{tl`${name} nhớ gì về bạn`}</h4>
      {empty ? (
        <p className="chat-memory-empty">{tl`${name} chưa nhớ gì về bạn. Kể chuyện của bạn, ${name} sẽ nhớ.`}</p>
      ) : (
        <>
          {mem.summary && (
            <div className="chat-memory-summary">
              <p className="chat-memory-label">Gần đây hai người nói về</p>
              <p lang="en">{mem.summary.text}</p>
            </div>
          )}
          {mem.story && (
            <details className="chat-memory-story">
              <summary>Chuyện từ trước tới giờ</summary>
              <p lang="en">{mem.story.text}</p>
            </details>
          )}
          {notes.length > 0 && (
            <ul className="chat-memory-list">
              {notes.map((n) => (
                <li key={n.id} className="chat-memory-note">
                  <span className="chat-memory-text">
                    <span className="chat-memory-label">
                      {tr(KIND_LABEL[n.kind])} · {agoVi(n.up, now)}
                    </span>
                    <span lang="en">{n.text}</span>
                  </span>
                  <button type="button" className="btn btn-ghost btn-sm btn-icon" onClick={() => forgetNote(who, n.id)} aria-label={tl`${name} quên điều này`} title="Quên điều này">
                    <Icon icon={X} size={15} />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <p className="chat-memory-note-hint meta">AI ghi lại từ những gì bạn kể, có thể nhớ nhầm. Xóa điều nào thì nhân vật quên điều đó.</p>
          <button
            type="button"
            className="btn btn-ghost btn-sm chat-memory-clear"
            onClick={() => {
              if (window.confirm(tl`${name} sẽ quên hết những gì đã nhớ về bạn. Đoạn chat vẫn giữ. Tiếp tục?`)) forgetAll(who);
            }}
          >
            Quên hết
          </button>
        </>
      )}
    </section>
  );
}
