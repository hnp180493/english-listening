// The blocks of a lesson part. A line of English is one row: ▶, the English, how it is said, a note. A tap on the row
// chooses it, and the dock's keys then play it (LearnPart.tsx).

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { Icon } from '../../components/Icon';
import SwapLabel from '../../components/SwapLabel';
import BigSentence from '../../components/BigSentence';
import { SoundMap } from '../../components/SoundNotes';
import { decode } from '../../core/decoder';
import { PHENOMENON_INFO } from '../../core/phenomena';
import { naturalRate } from '../../core/playback';
import { useSettings } from '../../core/settings';
import { ttsSupported } from '../../core/tts';
import PlayButton from '../../components/PlayButton';
import type { LessonBlock, LessonExample, WordItem } from '../../data/lessonTypes';
import { JoinLegend, SaidLine, TiedSaid, TiedText, WrittenLine } from './LineText';
import { NoBreakRespell } from './LessonBits';
import { contextSentence, keyOf, parseMark, parseMd, spokenHint, type MarkPart, type MdSpan } from './logic';
import { usePart } from './part';
import RealClipsBlock from './RealClips';
import RespellKey from './RespellKey';
import { exampleId, extraNote, groupsSayable, type Target } from './sectionModel';
import { tiedLines } from './ties';
import { asIs, tl, tr } from '../../i18n';

/** Text longer than this is clamped on phones, with "Xem thêm": the first line to hear stays near the fold. */
const CLAMP_CHARS = 160;
/** Under a big phrase the opening text may be longer: the phrase is what had to be near the fold. */
const CLAMP_UNDER_HERO = 300;
/** A words block longer than this shows its first WORDS_SHOWN rows and a "Xem thêm N từ" button. */
const WORDS_COLLAPSE_OVER = 10;
const WORDS_SHOWN = 8;
/** Spoken forms stand beside the English when every line of the list is at most this long. */
const BESIDE_CHARS = 20;
/** The big phrase: one line or two on a phone. Longer ones take the size of a sentence. */
const HERO_CHARS = 24;
/** A group said on its own: a little slower than the learner's rate, still the connected form (as in BigSentence). */
const GROUP_RATE = 0.9;

function Spans({ spans }: { spans: MdSpan[] }) {
  return (
    <>
      {spans.map((s, i) => {
        const text = <NoBreakRespell key={i} text={s.text} translated />;
        return s.bold ? <strong key={i}>{text}</strong> : text;
      })}
    </>
  );
}

/**
 * Render md-lite text: paragraphs, bullet lists and **bold**. The whole text is translated before it is parsed
 * (docs/i18n.md: the pieces would never match a dictionary entry).
 */
export function Md({ md, className }: { md: string; className?: string }) {
  const blocks = useMemo(() => parseMd(tr(md)), [md]);
  return (
    <div className={['lessons-md', className].filter(Boolean).join(' ')}>
      {blocks.map((b, i) =>
        b.kind === 'p' ? (
          <p key={i}>
            <Spans spans={b.spans} />
          </p>
        ) : (
          <ul key={i}>
            {b.items.map((item, j) => (
              <li key={j}>
                <Spans spans={item} />
              </li>
            ))}
          </ul>
        ),
      )}
    </div>
  );
}

/** A text clamped on phones (CSS) with a "Xem thêm" toggle when it is long. */
function ClampedMd({ md, over }: { md: string; over: number }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  if (md.length <= over) return <Md md={md} />;
  return (
    <div className={'lessons-clamp' + (open ? ' is-open' : '')}>
      <div id={id} className="lessons-clamp-body">
        <Md md={md} />
      </div>
      <button type="button" className="link-btn lessons-clamp-toggle" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        <SwapLabel show={open ? 0 : 1} labels={['Thu gọn', 'Xem thêm']} />
        <Icon icon={ChevronDown} size={18} />
      </button>
    </div>
  );
}

/** ▶ of a row: plays the line and chooses it, so the dock's keys follow what was just heard. */
function RowPlay({ target }: { target: Target }) {
  const { choose } = usePart();
  if (!ttsSupported()) return null;
  return <PlayButton variant="bare" text={target.fast.text} mode={target.fast.mode} rate={target.fast.rate} ariaLabel={tl`Nghe: ${target.label}`} onPlay={() => choose(target.id)} />;
}

/** One line of English that can be chosen. `children`: what the row shows; `below`: what is not part of the tap. */
function Row({ id, className, children, below }: { id: string; className?: string; children: ReactNode; below?: ReactNode }) {
  const { targets, chosen, choose, why } = usePart();
  const target = targets.get(id);
  if (!target) return null;
  return (
    <li className={['lessons-line', className ?? '', chosen === id ? 'is-on' : ''].filter(Boolean).join(' ')}>
      <RowPlay target={target} />
      <button type="button" className="lessons-line-pick" aria-pressed={chosen === id} onClick={() => choose(id)}>
        {children}
      </button>
      {below}
      {why === id && <Reasons target={target} />}
    </li>
  );
}

/** Why a line sounds that way: one entry per group that changes, with every sound change in it. */
function Reasons({ target: { reasons, label } }: { target: Target }) {
  const ref = useRef<HTMLUListElement>(null);
  // one group that is the whole line: the row above already shows and says it
  const whole = reasons.length === 1 && keyOf(reasons[0].original) === keyOf(label);
  // opened from the dock: the row may be behind it
  useEffect(() => {
    ref.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }, []);
  return (
    <ul className="lessons-why" id="lessons-why" ref={ref}>
      {reasons.map((r, i) => (
        <li key={i}>
          {!whole && (
            <p className="lessons-why-head" style={{ '--c': PHENOMENON_INFO[r.anns[0].type]?.color } as CSSProperties}>
              {r.say && ttsSupported() && (
                <PlayButton variant="bare" text={r.say.text} browserText={r.say.browserText} mode="connected" rate={GROUP_RATE * naturalRate()} browserOnly ariaLabel={tl`Nghe riêng cụm “${r.original.replace(/[.!?,;:]+$/, '')}”`} />
              )}
              <SoundMap a={{ original: r.original, spoken: r.spoken }} />
            </p>
          )}
          {r.anns.map((a) => (
            <p key={a.id}>
              <b>{PHENOMENON_INFO[a.type]?.label ?? a.type}.</b> {a.rule}
            </p>
          ))}
        </li>
      ))}
    </ul>
  );
}

/** The phrase of the part, big, with how it is said. Chosen when the part opens. */
export function Hero({ id, example }: { id: string; example: LessonExample }) {
  const { targets, chosen, choose, why } = usePart();
  const result = useMemo(() => decode(example.text), [example.text]);
  const tied = tiedLines(example);
  const target = targets.get(id);
  const on = chosen === id;
  const note = extraNote(example.note, result.spokenText);
  return (
    <div className="lessons-hero">
      {tied ? (
        <button type="button" className={'lessons-hero-pick' + (on ? ' is-on' : '')} aria-pressed={on} onClick={() => choose(id)}>
          <span className="lessons-hero-text" lang="en">
            <TiedText pieces={tied.text} />
          </span>
          <span className="lessons-hero-said" lang="en">
            <span className="sr-only">{tr('đọc là')} </span>
            <TiedSaid pieces={tied.spoken} />
          </span>
        </button>
      ) : (
        // the groups inside are buttons (a tap says that group); a tap anywhere on the phrase chooses it
        // oxlint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events
        <div className={'lessons-hero-pick' + (on ? ' is-on' : '')} onClick={() => choose(id)}>
          <BigSentence result={result} size={example.text.length > HERO_CHARS ? 'say' : 'lg'} tapToHear={groupsSayable(example, result)} onPick={() => choose(id)} />
        </div>
      )}
      <JoinLegend kinds={tied?.text.flatMap((p) => (p.join ? [p.join] : []))} types={result.annotations.map((a) => a.type)} />
      {note && (
        <p className="lessons-hero-note">
          <NoBreakRespell text={note} />
        </p>
      )}
      {why === id && target && <Reasons target={target} />}
    </div>
  );
}

function ExampleRow({ id, example }: { id: string; example: LessonExample }) {
  const { connected } = usePart();
  const result = useMemo(() => (connected ? decode(example.text) : null), [connected, example.text]);
  const tied = tiedLines(example);
  const note = result ? extraNote(example.note, result.spokenText) : example.note;
  return (
    <Row id={id}>
      <span className="lessons-line-text" lang="en">
        {tied ? <TiedText pieces={tied.text} /> : result ? <WrittenLine result={result} /> : example.text}
      </span>
      {/* other courses play the sentence as written: a joined-up spoken line would not be what is heard */}
      {result && keyOf(result.spokenText) !== keyOf(example.text) && (
        <span className="lessons-line-said" lang="en">
          {tied ? (
            <>
              <span className="sr-only">{tr('đọc là')} </span>
              <TiedSaid pieces={tied.spoken} />
            </>
          ) : (
            <SaidLine result={result} />
          )}
        </span>
      )}
      {note && (
        <span className="lessons-line-note">
          <NoBreakRespell text={note} />
        </span>
      )}
    </Row>
  );
}

function ExamplesBlock({ block, index }: { block: Extract<LessonBlock, { type: 'examples' }>; index: number }) {
  const { hero, connected } = usePart();
  const rows = block.items.map((ex, i) => ({ ex, id: exampleId(index, i) })).filter((r) => r.id !== hero);
  if (rows.length === 0) return null;
  const beside = connected && rows.every((r) => r.ex.text.length <= BESIDE_CHARS);
  return (
    <section className="lessons-block" aria-label={block.title ?? 'Ví dụ'}>
      {block.title && <h3 className="lessons-block-title">{block.title}</h3>}
      <ul className={'lessons-lines' + (beside ? ' is-beside' : '')}>
        {rows.map((r) => (
          <ExampleRow key={r.id} id={r.id} example={r.ex} />
        ))}
      </ul>
    </section>
  );
}

/** The same thing said twice: word by word, then the way people say it. */
function CompareBlock({ block, index }: { block: Extract<LessonBlock, { type: 'compare' }>; index: number }) {
  const id = exampleId(index, 0);
  const { targets, connected } = usePart();
  const said = block.say ?? block.natural;
  const result = useMemo(() => decode(said), [said]);
  const careful = targets.get(id)?.careful;
  // Same words on both sides (e.g. "I can swim."): the difference is only in sound, so the second line is the sound.
  const sameText = keyOf(block.clear) === keyOf(block.natural);
  const hint = connected && spokenHint(block.natural, result.spokenText) ? <SaidLine result={result} /> : null;
  return (
    <section className="lessons-block lessons-compare" aria-label={tl`Hai cách đọc “${block.clear}”`}>
      <ul className="lessons-lines">
        <li className="lessons-line">
          {careful && ttsSupported() && <PlayButton variant="bare" text={careful.text} mode={careful.mode} rate={careful.rate} ariaLabel={tl`Nghe rõ từng từ: ${block.clear}`} />}
          <div className="lessons-line-pick">
            <span className="lessons-line-lab">Từng từ</span>
            <span className="lessons-line-text" lang="en">
              {block.clear}
            </span>
          </div>
        </li>
        <Row id={id}>
          <span className="lessons-line-lab">Tự nhiên</span>
          <span className="lessons-line-text" lang="en">
            {sameText && hint ? hint : block.natural}
          </span>
          {!sameText && hint && (
            <span className="lessons-line-said" lang="en">
              {hint}
            </span>
          )}
        </Row>
      </ul>
      <p className="lessons-note">
        <NoBreakRespell text={block.note} />
      </p>
    </section>
  );
}

/**
 * An English word with marked letters (words block `mark`, silent-letter feedback): [..] groups are underlined in a
 * strong line (visible even on one thin letter, in both themes), (..) silent letters are faded and struck through.
 * Screen readers hear the plain word.
 */
export function MarkedWord({ word, parts, className }: { word: string; parts: MarkPart[]; className?: string }) {
  return (
    <span className={['lessons-marked', className].filter(Boolean).join(' ')} lang="en">
      <span className="sr-only" lang="en">{word}</span>
      <span aria-hidden="true">
        {parts.map((p, i) =>
          p.kind === 'mark' ? (
            <mark key={i} className="lessons-mark" lang="en">
              {p.text}
            </mark>
          ) : p.kind === 'silent' ? (
            <s key={i} className="lessons-silent" lang="en">
              {p.text}
            </s>
          ) : (
            <span key={i} lang="en">{p.text}</span>
          ),
        )}
      </span>
    </span>
  );
}

function WordRow({ id, item, showIpa }: { id: string; item: WordItem; showIpa: boolean }) {
  const parts = parseMark(item.word, item.mark) ?? [{ text: item.word, kind: 'plain' as const }];
  // Heteronyms & co. play a sentence, not the word: show it, so the learner knows what they are about to hear.
  const sentence = contextSentence(item.word, item.say);
  return (
    <Row
      id={id}
      className={'lessons-word' + (item.why ? ' has-story' : '')}
      below={
        item.why && (
          <details className="lessons-story-of">
            <summary aria-label={tl`Vì sao? Chuyện của từ ${asIs(item.word)}`}>
              Vì sao?
              <Icon icon={ChevronDown} size={18} />
            </summary>
            <Md md={item.why} />
          </details>
        )
      }
    >
      <MarkedWord word={item.word} parts={parts} className="lessons-line-text" />
      <span className="lessons-line-said">
        {/* "đọc", not an arrow: "hop → hap" read as one word turning into another (owner, 2026-12-08) */}
        <span className="lessons-word-read">đọc</span> <span lang="en">{item.sound}</span>
        {showIpa && item.ipa && <span className="ipa lessons-word-ipa">{item.ipa}</span>}
      </span>
      {sentence && (
        <span className="lessons-line-note" lang="en">
          “{sentence}”
        </span>
      )}
      {item.note && (
        <span className="lessons-line-note">
          <NoBreakRespell text={item.note} />
        </span>
      )}
    </Row>
  );
}

/**
 * Word table: one calm row per word. A long table (more than WORDS_COLLAPSE_OVER rows) shows its first WORDS_SHOWN rows
 * and a "Xem thêm N từ" button, so a part on a phone is not a wall of words.
 */
function WordsBlock({ block, index, legend }: { block: Extract<LessonBlock, { type: 'words' }>; index: number; legend: boolean }) {
  const { showIpa } = useSettings();
  const [open, setOpen] = useState(false);
  const listId = useId();
  const collapsible = block.items.length > WORDS_COLLAPSE_OVER;
  const shown = collapsible && !open ? block.items.slice(0, WORDS_SHOWN) : block.items;
  const hidden = block.items.length - WORDS_SHOWN;
  return (
    <section className="lessons-block" aria-label={block.title ?? 'Bảng từ'}>
      {block.title && <h3 className="lessons-block-title">{block.title}</h3>}
      {legend && <RespellKey />}
      <ul id={listId} className="lessons-lines lessons-words">
        {shown.map((it, i) => (
          <WordRow key={`${it.word}-${i}`} id={exampleId(index, i)} item={it} showIpa={showIpa} />
        ))}
      </ul>
      {collapsible && (
        <button type="button" className="link-btn lessons-words-more" aria-expanded={open} aria-controls={listId} onClick={() => setOpen((o) => !o)}>
          <SwapLabel show={open ? 0 : 1} labels={['Thu gọn', tl`Xem thêm ${hidden} từ`]} />
          <Icon icon={ChevronDown} size={18} />
        </button>
      )}
    </section>
  );
}

/** "Vì sao lại thế?": a title, the story, and the words it talks about (playable). */
function StoryBlock({ block }: { block: Extract<LessonBlock, { type: 'story' }> }) {
  const words = (block.words ?? []).filter((w) => w.trim());
  return (
    <section className="lessons-block lessons-story" aria-label={block.title}>
      <h3 className="lessons-block-title">{block.title}</h3>
      <Md md={block.md} />
      {words.length > 0 && ttsSupported() && (
        <ul className="lessons-story-words" aria-label="Nghe các từ trong chuyện">
          {words.map((w) => (
            <li key={w}>
              <PlayButton text={w} label={w} size="sm" variant="ghost" title={tl`Nghe “${w}”`} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export interface BlockProps {
  block: LessonBlock;
  /** Position in the section (the ids of its lines). */
  index: number;
  /** Phones: clamp this text; 'hero' = it stands right under the big phrase. */
  clamp?: 'text' | 'hero';
  /** The first word table of a part carries the key to its "đọc …" words (RespellKey). */
  legend?: boolean;
}

export function Block({ block, index, clamp, legend = false }: BlockProps) {
  switch (block.type) {
    case 'text':
      return clamp ? <ClampedMd md={block.md} over={clamp === 'hero' ? CLAMP_UNDER_HERO : CLAMP_CHARS} /> : <Md md={block.md} />;
    case 'rule':
      return (
        <section className="lessons-block lessons-rule">
          <h3 className="lessons-block-title">{block.title}</h3>
          <Md md={block.body} />
        </section>
      );
    case 'examples':
      return <ExamplesBlock block={block} index={index} />;
    case 'compare':
      return <CompareBlock block={block} index={index} />;
    case 'tip':
      return <Md md={block.md} className="lessons-tip" />;
    case 'words':
      return <WordsBlock block={block} index={index} legend={legend} />;
    case 'story':
      return <StoryBlock block={block} />;
    case 'real':
      return <RealClipsBlock clips={block.clips} />;
  }
}
