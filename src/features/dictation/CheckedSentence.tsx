// The checked answer, the same everywhere a sentence is typed (Chép chính tả, Điền từ, Ôn tập, Video thật): how it
// went, the sentence once and big with the learner's slips over their words, the meaning, then one row per place they
// missed. docs/design-system.md → "The result of a checked answer".

import { useMemo, useState, type ReactNode } from 'react';
import BigSentence from '../../components/BigSentence';
import SoundNotes from '../../components/SoundNotes';
import Verdict from '../../components/session/Verdict';
import type { DiffUnit } from '../../core/dictation/diff';
import { countUnits, marksOf, nothingTyped, typoNote, verdictSub, verdictTitle } from '../../core/dictation/verdict';
import type { ListenTally } from '../../core/dictation/listens';
import { PHENOMENON_INFO } from '../../core/phenomena';
import type { DecodeResult, Phenomenon } from '../../core/types';
import { tl, tr } from '../../i18n';

/** Rows shown for missed places: past this a hard sentence was a page of rules; the rest open with a tap on the word. */
const MAX_NOTES = 4;

export interface CheckedSentenceProps {
  /** Instead of the words counted here ("Điền từ" counts blanks). */
  title?: string;
  sub?: string;
  /** The learner asked for the answer: no word is marked. */
  asked?: boolean;
  decoded: DecodeResult;
  units: readonly DiffUnit[];
  /** The Vietnamese meaning, when there is one. */
  vi?: string;
  /** Annotations behind the learner's mistakes, in sentence order (core/dictation/classify). */
  missedIds: readonly string[];
  /** Sound changes in the sentence (said back when all of it was heard). */
  seen: readonly Phenomenon[];
  hinted?: boolean;
  listens?: ListenTally | null;
  /** "Nghe 1 lần là đúng!": decided by the caller (it knows whether the sentence was already met). */
  firstListen?: boolean;
  /** One more sentence under the meaning ("Mình phát chậm lại chỗ bạn hụt …"). */
  note?: ReactNode;
  /** A ▶ of a row starts: the page stops its own playback first. */
  onPlay?: () => void;
  /** Said when all was right, after what was caught ("Thử chế độ Cả câu…"). */
  praise?: ReactNode;
}

const nameOf = (p: Phenomenon) => PHENOMENON_INFO[p]?.label ?? p;

export default function CheckedSentence({ title, sub, asked: askedFor, decoded, units, vi, missedIds, seen, hinted, listens, firstListen, note, onPlay, praise }: CheckedSentenceProps) {
  const counts = useMemo(() => countUnits(units), [units]);
  const { marks, extras } = useMemo(() => marksOf(units), [units]);
  const [openId, setOpenId] = useState<string | null>(missedIds[0] ?? null);
  // a place opened from the sentence that was not one of the missed ones gets its row too
  const [picked, setPicked] = useState<string | null>(null);
  const right = counts.wrong + counts.missing + counts.extra === 0;
  const asked = askedFor ?? nothingTyped(counts);

  const missed = useMemo(() => new Set(missedIds), [missedIds]);
  const rows = new Set([...missedIds.slice(0, MAX_NOTES), ...(picked ? [picked] : [])]);
  const notes = decoded.annotations.filter((a) => rows.has(a.id));
  const heard = useMemo(() => new Set(decoded.annotations.filter((a) => !missed.has(a.id)).map((a) => a.id)), [decoded, missed]);
  const typo = typoNote(units);

  const pick = (id: string) => {
    setPicked(missedIds.slice(0, MAX_NOTES).includes(id) ? picked : id);
    setOpenId(id === openId ? null : id);
  };

  return (
    <>
      <Verdict ok={right && !asked} title={title ?? verdictTitle(counts, firstListen)} sub={(sub ?? verdictSub(counts, { hinted, listens, firstListen })) || undefined} />
      <BigSentence result={decoded} marks={asked ? undefined : marks} extras={asked ? undefined : extras} heard={right ? 'all' : asked ? undefined : heard} activeId={openId} onPick={pick} onPlay={onPlay} />
      {vi && <p className="sess-gloss">{vi}</p>}
      {typo && <p className="meta dict-line">{typo}</p>}
      {note}
      {right && seen.length > 0 && (
        <p className="meta dict-line">
          {tl`Bạn bắt được: ${seen.map((p) => tr(nameOf(p))).join(', ')}.`}
          {praise && <> {praise}</>}
        </p>
      )}
      {!right && missedIds.length === 0 && <p className="meta dict-line">Lỗi lần này không nằm ở chỗ nối âm nào, nhiều khả năng do từ vựng hoặc chính tả.</p>}
      {notes.length > 0 && <SoundNotes className="dict-notes" notes={notes} segments={decoded.segments} openId={openId} onOpen={setOpenId} onPlay={onPlay} label={asked ? undefined : 'Các chỗ bạn hụt'} />}
      {missedIds.length > MAX_NOTES && <p className="meta dict-line">{tl`Còn ${missedIds.length - MAX_NOTES} chỗ nữa: bấm vào chữ có gạch màu trong câu.`}</p>}
    </>
  );
}
