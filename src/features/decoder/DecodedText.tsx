// What the decoder shows for a text: the sentence once and big, its meaning, how to hear it, and one row per sound
// change. A pasted text of several sentences becomes one row per sentence, smaller, each with its own ▶ and its sound
// changes folded: 600 letters in one block were a wall nobody could find a word in.

import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import BigSentence from '../../components/BigSentence';
import { Icon } from '../../components/Icon';
import ListenPair, { RealVoiceLink } from '../../components/ListenPair';
import PlayButton from '../../components/PlayButton';
import SoundNotes from '../../components/SoundNotes';
import { decode } from '../../core/decoder';
import { scrollBehavior } from '../../core/motion';
import { CONNECTED_TITLE, connectedPlan, youglishPhrase } from '../../core/playback';
import type { DecodeResult } from '../../core/types';
import { tl } from '../../i18n';
import { sentencesOf, sentenceSize } from './pageModel';

/** Sound changes listed under one sentence before "Xem cả N". */
const NOTES_SHOWN = 6;

export interface DecodedTextProps {
  text: string;
  result: DecodeResult;
  /** Vietnamese meaning, when the app has one. */
  vi: string | null;
  /** Authored speakable text of the whole. */
  say?: string;
  /** Listening is the page's next step (nothing is being typed): "Nghe" is the honey button. */
  go: boolean;
}

const inOrder = (r: DecodeResult): DecodeResult => ({ ...r, annotations: [...r.annotations].sort((a, b) => a.from - b.from || a.to - b.to) });

/** Mounted once per decoded text (keyed by it), so what is open never leaks into the next one. */
export default function DecodedText({ text, result, vi, say, go }: DecodedTextProps) {
  const parts = useMemo(() => sentencesOf(result).map(inOrder), [result]);
  const plans = useMemo(() => (parts.length > 1 ? parts.map((p) => connectedPlan(p.input, decode(p.input))) : []), [parts]);
  const size = sentenceSize(parts);
  const [openId, setOpenId] = useState<string | null>(null);
  const [openPart, setOpenPart] = useState(-1);
  const [all, setAll] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  // a tap on a group opens its row, which may be under the edge of the window
  const [tapped, setTapped] = useState(0);
  useEffect(() => {
    if (tapped === 0) return;
    const row = rootRef.current?.querySelector('.snd-note.is-open');
    if (!row) return;
    const r = row.getBoundingClientRect();
    const foot = window.innerHeight - (window.innerWidth < 900 ? 84 : 20); // the tabs of a phone
    if (r.bottom > foot) window.scrollBy({ top: Math.min(r.bottom - foot, r.top - 20), behavior: scrollBehavior() });
  }, [tapped]);

  const pick = (part: number) => (id: string) => {
    setOpenId(id);
    setOpenPart(part);
    setTapped((n) => n + 1);
  };

  const listen = (
    <div className="dec-listen">
      <ListenPair text={text} decoded={result} say={say} size="md" variant={go ? 'primary' : 'soft'} />
      <RealVoiceLink phrase={youglishPhrase(text, result)} />
    </div>
  );

  if (parts.length > 1) {
    return (
      <div ref={rootRef}>
        {listen}
        {vi && <p className="dec-vi">{vi}</p>}
        <ol className="dec-parts">
          {parts.map((p, i) => {
            const n = p.annotations.length;
            const open = openPart === i && n > 0;
            const plan = plans[i];
            return (
              <li key={i} className="dec-part">
                <BigSentence result={p} size={size} activeId={openId} onPick={pick(i)} />
                <div className="dec-part-keys">
                  <PlayButton text={plan.text} rate={plan.rate} mode={plan.mode} variant="bare" title={CONNECTED_TITLE} ariaLabel={tl`Nghe câu ${i + 1}`} />
                  {n > 0 && (
                    <button
                      type="button"
                      className="link-btn is-muted dec-fold"
                      aria-expanded={open}
                      onClick={() => {
                        setOpenId(null);
                        setOpenPart(open ? -1 : i);
                      }}
                    >
                      {tl`${n} biến âm`}
                      <Icon icon={ChevronDown} size={16} />
                    </button>
                  )}
                </div>
                {open && <SoundNotes className="dec-notes" notes={p.annotations} segments={p.segments} openId={openId} onOpen={setOpenId} />}
              </li>
            );
          })}
        </ol>
      </div>
    );
  }

  const only = parts[0];
  const notes = only.annotations;
  const cut = notes.length > NOTES_SHOWN + 1 && !all && !notes.slice(NOTES_SHOWN).some((a) => a.id === openId);
  return (
    <div ref={rootRef}>
      <BigSentence result={only} size={size} activeId={openId} onPick={pick(0)} />
      {vi && <p className="dec-vi">{vi}</p>}
      {listen}
      {notes.length === 0 ? (
        <p className="dec-line">Câu này khá rõ, không có biến âm đáng chú ý.</p>
      ) : (
        <SoundNotes className="dec-notes" notes={cut ? notes.slice(0, NOTES_SHOWN) : notes} segments={only.segments} openId={openId} onOpen={setOpenId} />
      )}
      {cut && (
        <button type="button" className="link-btn" onClick={() => setAll(true)}>
          {tl`Xem cả ${notes.length}`}
          <Icon icon={ChevronDown} size={18} />
        </button>
      )}
    </div>
  );
}
