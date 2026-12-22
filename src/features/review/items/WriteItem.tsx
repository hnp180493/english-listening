// "Câu trong game" item (Ôn tập's until 2026-12-20, core/review/constants GAME_KINDS): a message the learner sent in "Nhắn tin" where the AI noticed a real mistake (core/chat/notes). The
// learner's own sentence comes back; they write it again (it starts as they wrote it: they fix it in place), then see
// the AI's fix with the changed words in bold and what each fix was, and grade themselves with the four buttons as on
// a word card. The fix is one good way to say it, not the only one, and the AI can be wrong: "AI sai, bỏ lỗi này"
// drops the note and its card. No AI call here: the review is free and works offline.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Lightbulb } from 'lucide-react';
import { Icon } from '../../../components/Icon';
import OptionKey from '../../../components/OptionKey';
import { useShortcuts } from '../../../components/useShortcuts';
import { changedWords } from '../../../core/chat/diff';
import { CATEGORY_LABEL, plain } from '../../../core/chat/notes';
import { marksOf } from '../../../core/chat/returning';
import { dismissWritingNote, loadWritingNotes } from '../../../core/chat/store';
import { MESSAGE_MAX } from '../../../core/chat/threads';
import { formatDaysVi, gradeAuto, recordReview, type ReviewContext } from '../../../core/review';
import { GRADES, newCard, type CardState, type Grade } from '../../../core/srs';
import { NEXT_GUARD_MS } from '../../dictation/constants';
import { GRADE_LABEL } from '../../drill/labels';
import type { Resolved } from '../resolve';
import type { ItemBaseProps } from './types';
import { tl, tr } from '../../../i18n';

export interface WriteItemProps extends ItemBaseProps {
  item: Extract<Resolved, { kind: 'write' }>;
  /** "AI sai, bỏ lỗi này": the note is dropped, the session moves on. */
  onSkip: () => void;
  /** 'practice' on "Câu trong game" (no budget, a not-due card only moves on 'again'); Ôn tập by default. */
  ctx?: ReviewContext;
}

function previews(state: CardState | undefined, id: string, now: number): Record<Grade, string> {
  const base = state ?? newCard(id, now);
  const out = {} as Record<Grade, string>;
  for (const g of GRADES) {
    const next = gradeAuto(base, g, now);
    out[g] = next.interval >= 1 ? formatDaysVi(next.interval) : tl`${Math.max(1, Math.round((next.due - now) / 60_000))} phút`;
  }
  return out;
}

/** What became of this mistake in later talks (core/chat/returning), in one line. */
function metText({ ok, again }: { ok: number; again: number }): string {
  if (!again) return tl`Từ đó tới nay, AI thấy bạn dùng đúng ${ok} lần khi nói chuyện hoặc nhắn tin.`;
  if (!ok) return tl`Từ đó tới nay, AI thấy bạn sai lại ${again} lần khi nói chuyện hoặc nhắn tin.`;
  return tl`Từ đó tới nay, khi nói chuyện hoặc nhắn tin: AI thấy bạn dùng đúng ${ok} lần, sai lại ${again} lần.`;
}

export default function WriteItem({ item, state, graded, onGraded, onNext, onSkip, ctx = 'review' }: WriteItemProps) {
  const { note, to } = item;
  const [draft, setDraft] = useState(note.text);
  const [checkedAt, setCheckedAt] = useState(0);
  const [hint, setHint] = useState(false);
  const [mine, setMine] = useState<Grade | null>(null);
  const gradedAtRef = useRef(0);
  const doneRef = useRef(false);
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const goodRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const checked = checkedAt > 0;
  const cats = useMemo(() => [...new Set(note.mistakes.filter((m) => m.kind === 'error').map((m) => m.cat))], [note]);
  const same = checked && plain(draft) === plain(note.fixed);
  const met = useMemo(() => {
    const marks = marksOf(note, loadWritingNotes());
    const ok = marks.filter((b) => b.ok).length;
    return { ok, again: marks.length - ok };
  }, [note]);
  const parts = useMemo(() => changedWords(note.text, note.fixed), [note]);
  const when = useMemo(() => (checked ? previews(state, item.id, checkedAt) : null), [checked, state, item.id, checkedAt]);

  useEffect(() => {
    if (mine) nextRef.current?.focus({ preventScroll: true });
    else if (checked) goodRef.current?.focus({ preventScroll: true });
    else if (window.matchMedia?.('(pointer: fine)').matches) fieldRef.current?.focus({ preventScroll: true });
  }, [checked, mine]);

  const check = useCallback(() => {
    if (checked || !draft.trim()) return;
    setCheckedAt(Date.now());
  }, [checked, draft]);

  const choose = useCallback(
    (g: Grade) => {
      if (mine || doneRef.current) return;
      doneRef.current = true;
      gradedAtRef.current = Date.now();
      setMine(g);
      if (graded) return; // a second pass at this position is practice only
      const res = recordReview(item.id, g, { ctx, enrol: true });
      onGraded({ grade: g, correct: g !== 'again', current: res.current });
    },
    [mine, graded, item.id, onGraded, ctx],
  );

  // The shared practice keys: hint = "Gợi ý" (what kind of mistake); skip = "Tiếp" once graded.
  useShortcuts({
    hint: () => (checked ? false : setHint(true)),
    skip: () => {
      if (!mine) return false;
      if (Date.now() - gradedAtRef.current < NEXT_GUARD_MS) return;
      onNext();
    },
  });

  // 1–4 tự chấm (after checking; not while typing)
  useEffect(() => {
    if (!checked || mine) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target;
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (t instanceof HTMLElement && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      if (t instanceof Element && t.closest('[data-popover], nav, [role="dialog"], [role="menu"]')) return;
      const i = ['1', '2', '3', '4'].indexOf(e.key);
      if (i >= 0) {
        e.preventDefault();
        choose(GRADES[i]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [checked, mine, choose]);

  const dismiss = () => {
    dismissWritingNote(note.id);
    onSkip();
  };

  return (
    <article className="card rev-write" aria-label="Viết lại câu của bạn">
      <p className="rev-write-from meta">{to ? (note.said ? tl`Bạn đã nói với ${to}:` : tl`Bạn đã nhắn cho ${to}:`) : 'Bạn đã nhắn:'}</p>
      <blockquote className="rev-write-orig" lang="en">
        {note.text}
      </blockquote>
      <label className="rev-write-label" htmlFor={`rev-write-${note.id}`}>
        Viết lại cho đúng và tự nhiên hơn
      </label>
      <textarea
        id={`rev-write-${note.id}`}
        ref={fieldRef}
        className="textarea rev-write-field"
        lang="en"
       
        rows={2}
        maxLength={MESSAGE_MAX}
        value={draft}
        readOnly={checked}
        spellCheck={false}
        autoCapitalize="sentences"
        onChange={(e) => setDraft(e.target.value.replace(/\n/g, ' '))}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            check();
          }
        }}
      />
      {!checked && (
        <div className="rev-write-actions">
          {cats.length > 0 && !hint && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setHint(true)}>
              <Icon icon={Lightbulb} size={15} />
              Gợi ý
            </button>
          )}
          {hint && (
            <p className="rev-write-hint meta">
              {tl`Chỗ cần sửa: ${cats.map((c) => tr(CATEGORY_LABEL[c])).join(' · ')}`}
            </p>
          )}
          <button type="button" className="btn btn-primary btn-lg" onClick={check} disabled={!draft.trim()}>
            Kiểm tra
          </button>
        </div>
      )}
      {checked && (
        <div className="rev-write-back">
          <div className={'callout ' + (same ? 'callout-ok' : '')} role="status">
            <div className="rev-write-fix">
              <p className="rev-write-fix-head">{same ? 'Giống hệt câu AI gợi ý.' : 'AI gợi ý viết thế này:'}</p>
              <p className="rev-write-fixed" lang="en">
                {parts.map((p, i) => (p.changed ? <strong key={i}>{p.text}</strong> : <span key={i}>{p.text}</span>))}
              </p>
            </div>
          </div>
          {note.mistakes.length > 0 && (
            <ul className="rev-write-list">
              {note.mistakes.map((m, i) => (
                <li key={i}>
                  <span className="rev-write-pair" lang="en">
                    <s>{m.wrong}</s> → <b>{m.right}</b>
                  </span>
                  {m.why && (
                    <span className="rev-write-why">
                      {m.why}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
          {(met.ok > 0 || met.again > 0) && <p className="rev-write-note meta">{metText(met)}</p>}
          <p className="rev-write-note meta">AI phát hiện, có thể sai: câu gợi ý là một cách nói hay, không phải cách duy nhất.</p>
          {!mine ? (
            <div className="drill-grade-wrap">
              <p className="drill-grade-hint">Bạn sửa được những chỗ đó chưa?</p>
              <div className="drill-grades" role="group" aria-label="Tự chấm">
                {GRADES.map((g, i) => (
                  <button
                    key={g}
                    ref={g === 'good' ? goodRef : undefined}
                    type="button"
                    className={`drill-grade is-${g}`}
                    onClick={() => choose(g)}
                    aria-label={`${tr(GRADE_LABEL[g])}${when ? tl`, gặp lại sau ${when[g]}` : ''}`}
                    aria-keyshortcuts={String(i + 1)}
                  >
                    <OptionKey n={i + 1} />
                    <span className="drill-grade-label">{GRADE_LABEL[g]}</span>
                    {when && <span className="drill-grade-when">{when[g]}</span>}
                  </button>
                ))}
              </div>
              <button type="button" className="btn btn-ghost btn-sm rev-write-dismiss" onClick={dismiss}>
                AI sai, bỏ lỗi này
              </button>
            </div>
          ) : (
            <div className="rev-word-done">
              <span className="meta">Bạn tự chấm: {GRADE_LABEL[mine]}</span>
              <button ref={nextRef} type="button" className="btn btn-primary btn-lg" onClick={onNext}>
                Tiếp
                <Icon icon={ArrowRight} size={17} />
              </button>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
