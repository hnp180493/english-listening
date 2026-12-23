// "Câu trong game" item (Ôn tập's until 2026-12-20, core/review/constants GAME_KINDS): a message the learner sent in
// "Nhắn tin" where the AI noticed a real mistake (core/chat/notes). The learner's own sentence comes back on the answer
// lines and they fix it in place, then see the AI's fix with the changed words marked and what each fix was, and grade
// themselves; a grade goes straight to the next card. The fix is one good way to say it, not the only one, and the AI
// can be wrong: "AI sai, bỏ lỗi này" drops the note and its card. No AI call here: it is free and works offline.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Eraser, Lightbulb, RotateCcw } from 'lucide-react';
import '../../../components/BigSentence.css';
import { Icon } from '../../../components/Icon';
import AnswerField from '../../../components/session/AnswerField';
import SelfGrade from '../../../components/session/SelfGrade';
import { SessionBody, SessionDock } from '../../../components/session/SessionScreen';
import Verdict from '../../../components/session/Verdict';
import { useShortcutAria, useShortcuts } from '../../../components/useShortcuts';
import { changedWords } from '../../../core/chat/diff';
import { CATEGORY_LABEL, plain } from '../../../core/chat/notes';
import { marksOf, tallyMarks, type OldTally } from '../../../core/chat/returning';
import { dismissWritingNote, loadWritingNotes } from '../../../core/chat/store';
import { MESSAGE_MAX } from '../../../core/chat/threads';
import { recordReview, type ReviewContext } from '../../../core/review';
import { GRADES, type Grade } from '../../../core/srs';
import { asIs, tl, tr } from '../../../i18n';
import { clickTooSoon, tooSoonAfterCheck } from '../../dictation/constants';
import { gradeOptions } from '../grades';
import type { Resolved } from '../resolve';
import { ignoreKey } from './keys';
import type { ItemBaseProps } from './types';
import { useEnter } from './useEnter';

export interface WriteItemProps extends ItemBaseProps {
  item: Extract<Resolved, { kind: 'write' }>;
  /** The session moves on with nothing recorded: the skip key before the check, "AI sai, bỏ lỗi này" (the note is dropped). */
  onSkip: () => void;
  /** 'practice' on "Câu trong game" (no budget, a not-due card only moves on 'again'); Ôn tập by default. */
  ctx?: ReviewContext;
}

/** What became of this mistake in later talks (core/chat/returning), in one line. */
function metText({ ok, seen, again }: OldTally): string {
  const parts = [ok ? tl`${ok} lần dùng đúng` : '', seen ? tl`${seen} lần AI thấy dùng đúng kiểu này bằng từ khác` : '', again ? tl`${again} lần sai lại` : ''].filter(Boolean);
  return tl`Từ đó tới nay, khi nói chuyện hoặc nhắn tin: ${parts.join(', ')}.`;
}

export default function WriteItem({ item, state, graded, onGraded, onNext, onSkip, lead, ctx = 'review' }: WriteItemProps) {
  const { note, to } = item;
  const [draft, setDraft] = useState(note.text);
  const [checkedAt, setCheckedAt] = useState(0);
  const [hint, setHint] = useState(false);
  const doneRef = useRef(false);
  const askRef = useRef<HTMLHeadingElement>(null);
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const answerRef = useRef<HTMLDivElement>(null);
  const checked = checkedAt > 0;
  const cats = useMemo(() => [...new Set(note.mistakes.filter((m) => m.kind === 'error').map((m) => m.cat))], [note]);
  const met = useMemo(() => tallyMarks(marksOf(note, loadWritingNotes())), [note]);
  const parts = useMemo(() => changedWords(note.text, note.fixed), [note]);
  const options = useMemo(() => (checked ? gradeOptions(state, item.id, checkedAt, ctx) : []), [checked, state, item.id, checkedAt, ctx]);
  const written = draft.trim() !== '';
  const changed = plain(draft) !== plain(note.text);
  const same = plain(draft) === plain(note.fixed);
  // sent back as it was: that is a miss; otherwise only the learner knows whether they fixed the right words
  const suggested: Grade = changed ? 'good' : 'again';

  useEffect(() => {
    if (checked) {
      answerRef.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0 });
    } else if (window.matchMedia?.('(pointer: fine)').matches) {
      const el = fieldRef.current;
      el?.focus({ preventScroll: true });
      el?.setSelectionRange(el.value.length, el.value.length);
    } else askRef.current?.focus({ preventScroll: true });
  }, [checked]);

  const check = useCallback(() => {
    if (checked || !written) return;
    setCheckedAt(Date.now());
  }, [checked, written]);

  const choose = useCallback(
    (g: Grade) => {
      if (doneRef.current) return;
      doneRef.current = true;
      if (!graded) {
        // a second pass at this position is practice only
        const res = recordReview(item.id, g, { ctx, enrol: true });
        onGraded({ grade: g, correct: g !== 'again', current: res.current });
      }
      onNext();
    },
    [graded, item.id, onGraded, onNext, ctx],
  );

  // The shared practice keys: hint = "Gợi ý" (what kind of mistake); skip = not this one now (nothing recorded), or once
  // checked the next card with the suggested grade (as Enter).
  useShortcuts({
    hint: () => (checked || cats.length === 0 ? false : setHint(true)),
    skip: () => {
      if (!checked) return onSkip();
      if (!tooSoonAfterCheck(checkedAt, Date.now())) choose(suggested);
    },
  }, { root: fieldRef });
  const hintAria = useShortcutAria('hint');
  useEnter(checked, checkedAt, () => choose(suggested));

  // 1–4 tự chấm (after checking)
  useEffect(() => {
    if (!checked) return;
    const onKey = (e: KeyboardEvent) => {
      if (ignoreKey(e)) return;
      const i = ['1', '2', '3', '4'].indexOf(e.key);
      if (i < 0) return;
      e.preventDefault();
      choose(GRADES[i]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [checked, choose]);

  const dismiss = () => {
    dismissWritingNote(note.id);
    onSkip();
  };

  const from = to ? (note.said ? tl`Bạn đã nói với ${to}:` : tl`Bạn đã nhắn cho ${to}:`) : 'Bạn đã nhắn:';

  if (!checked) {
    return (
      <div className="rev-item">
        <SessionBody mid>
          {lead && <p className="sess-lab">{lead}</p>}
          <h2 className="sess-ask rev-ask" ref={askRef} tabIndex={-1}>
            Viết lại cho đúng và tự nhiên hơn
          </h2>
          <p className="sess-lab rev-write-from">{from}</p>
          <AnswerField inputRef={fieldRef} value={draft} onChange={setDraft} onSubmit={check} rows={2} placeholder="Viết lại câu của bạn" maxLength={MESSAGE_MAX} />
          {hint && (
            <p className="rev-line" role="status">
              {tl`Chỗ cần sửa: ${cats.map((c) => tr(CATEGORY_LABEL[c])).join(' · ')}`}
            </p>
          )}
          <div className="sess-links">
            {cats.length > 0 && !hint && (
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  setHint(true);
                  // this button is about to go, whoever pressed it (a phone: no keyboard jumping up)
                  if (window.matchMedia?.('(pointer: fine)').matches) fieldRef.current?.focus({ preventScroll: true });
                }}
                aria-keyshortcuts={hintAria}
              >
                <Icon icon={Lightbulb} size={18} />
                Gợi ý
              </button>
            )}
            {changed && (
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  setDraft(note.text);
                  fieldRef.current?.focus();
                }}
              >
                <Icon icon={RotateCcw} size={18} />
                Trả lại câu cũ
              </button>
            )}
          </div>
        </SessionBody>
        <SessionDock>
          <button type="button" className={'btn btn-lg dock-main ' + (written ? 'btn-primary' : 'is-off')} onClick={check} aria-disabled={!written} aria-keyshortcuts="Enter">
            Kiểm tra
          </button>
        </SessionDock>
      </div>
    );
  }

  return (
    <div
      className="rev-item"
      onClickCapture={(e) => {
        // "Kiểm tra" was where a grade is now: the second tap of a double tap must not grade the card unread
        if (e.target instanceof Element && e.target.closest('.sess-grade') && clickTooSoon(checkedAt, Date.now(), e.detail)) e.stopPropagation();
      }}
    >
      <SessionBody>
        <div className="rev-answer" ref={answerRef} tabIndex={-1}>
          <Verdict ok={same} title={same ? 'Giống hệt câu AI gợi ý.' : 'AI gợi ý viết thế này:'} />
          <p className="say rev-fixed" lang="en">
            {parts.map((p, i) => (p.changed ? <mark key={i} lang="en">{p.text}</mark> : <span key={i} lang="en">{p.text}</span>))}
          </p>
          {!same && <p className="meta rev-line">{changed ? tl`Bạn viết: “${asIs(draft.trim())}”` : 'Bạn chưa sửa gì.'}</p>}
          {note.mistakes.length > 0 && (
            <ul className="sess-part rev-fixes">
              {note.mistakes.map((m, i) => (
                <li key={i}>
                  <span className="rev-fix" lang="en">
                    {/* a suggestion is not a mistake: nothing is struck out */}
                    {m.kind === 'error' ? <s lang="en">{m.wrong}</s> : <span className="rev-fix-was" lang="en">{m.wrong}</span>}
                    <Icon icon={ArrowRight} size={16} />
                    <b lang="en">{m.right}</b>
                  </span>
                  {m.why && <span className="rev-fix-why">{m.why}</span>}
                </li>
              ))}
            </ul>
          )}
          {met.ok + met.seen + met.again > 0 && <p className="meta rev-line">{metText(met)}</p>}
          <p className="meta rev-line">AI phát hiện, có thể sai: câu gợi ý là một cách nói hay, không phải cách duy nhất.</p>
          <div className="sess-links">
            <button type="button" className="link-btn" onClick={dismiss}>
              <Icon icon={Eraser} size={18} />
              AI sai, bỏ lỗi này
            </button>
          </div>
        </div>
      </SessionBody>
      <SessionDock
        under={
          <SelfGrade
            question={
              <>
                Bạn sửa được chưa? <span className="muted">Bấm là sang câu sau.</span>
              </>
            }
            options={options}
            suggested={GRADES.indexOf(suggested)}
            onGrade={(i) => choose(GRADES[i])}
          />
        }
      />
    </div>
  );
}
