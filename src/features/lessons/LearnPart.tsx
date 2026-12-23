// One part of a lesson: what is read and what is heard, and the dock whose keys play the chosen line. Phone: one
// column in the order it was written. Desktop: the text on the left, the lines to hear on the right (sectionModel.ts).

import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { ArrowRight, ChevronDown, Turtle, Users, VolumeX } from 'lucide-react';
import { Icon } from '../../components/Icon';
import PlayButton from '../../components/PlayButton';
import { SessionBody, SessionDock } from '../../components/session/SessionScreen';
import { useShortcuts } from '../../components/useShortcuts';
import { WordByWord } from '../../components/WordByWord';
import { CAREFUL_ARIA, CAREFUL_LABEL, CAREFUL_TITLE, CONNECTED_TITLE, youglishUrl } from '../../core/playback';
import { ttsSupported } from '../../core/tts';
import type { Lesson, LessonExample } from '../../data/lessonTypes';
import { Block, Hero } from './Blocks';
import { NoBreakRespell } from './LessonBits';
import { PartContext } from './part';
import { columnsOf, exampleId, targetsOf } from './sectionModel';
import { useDesk } from './useDesk';
import { usePlayKeys } from './usePlayKeys';
import { tl } from '../../i18n';

export interface LearnPartProps {
  lesson: Lesson;
  step: number;
  titleRef: RefObject<HTMLHeadingElement | null>;
  /** The next part, or the exercises after the last one. */
  onNext: () => void;
}

/**
 * Enter goes on to the next part also right after a click on a row or a listen key: the click left the focus there, and
 * Enter would only press it again. Someone who walks with Tab presses what has the focus.
 */
function useEnterAfterClick(onNext: () => void): void {
  const next = useRef(onNext);
  const clicked = useRef(false);
  useEffect(() => {
    next.current = onNext;
  });
  useEffect(() => {
    const onPointer = () => void (clicked.current = true);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Tab') clicked.current = false;
      if (!clicked.current || e.key !== 'Enter' || e.repeat || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      const t = e.target instanceof HTMLButtonElement ? e.target : null;
      if (!t?.closest('.lessons-part, .sess-dock') || t.closest('[data-popover], [role="dialog"]') || t.hasAttribute('aria-expanded')) return;
      e.preventDefault();
      e.stopPropagation();
      next.current();
    };
    window.addEventListener('pointerdown', onPointer, true);
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('pointerdown', onPointer, true);
      window.removeEventListener('keydown', onKey, true);
    };
  }, []);
}

export default function LearnPart({ lesson, step, titleRef, onNext }: LearnPartProps) {
  const section = lesson.sections[step];
  const connected = lesson.course === 'connected';
  const desk = useDesk();
  const { list, hero } = useMemo(() => targetsOf(section, connected), [section, connected]);
  const targets = useMemo(() => new Map(list.map((t) => [t.id, t])), [list]);
  const [chosen, setChosen] = useState<string | null>(hero ?? list[0]?.id ?? null);
  const [why, setWhy] = useState<string | null>(null);
  const target = chosen === null ? undefined : targets.get(chosen);
  const keys = usePlayKeys({ replay: target?.fast, slow: target?.slow, careful: target?.careful });

  const choose = (id: string) => {
    if (id === chosen) return;
    keys.stop();
    setChosen(id);
    setWhy(null);
  };
  useEnterAfterClick(onNext);
  useShortcuts({ replay: () => keys.play('replay'), slow: () => keys.play('slow'), careful: () => keys.play('careful') });

  const heroExample = useMemo((): LessonExample | null => {
    let found: LessonExample | null = null;
    section.blocks.forEach((b, bi) => {
      if (b.type === 'examples') b.items.forEach((ex, i) => exampleId(bi, i) === hero && (found = ex));
    });
    return found;
  }, [section, hero]);

  const firstWords = section.blocks.findIndex((b) => b.type === 'words');
  const firstList = section.blocks.findIndex((b) => ['examples', 'words', 'compare', 'real'].includes(b.type));
  const block = (i: number): ReactNode => (
    <Block
      key={i}
      block={section.blocks[i]}
      index={i}
      legend={i === firstWords}
      // only what stands before the first line to hear is clamped
      clamp={i < firstList ? (i === 0 && heroExample ? 'hero' : 'text') : undefined}
    />
  );

  const head = (
    <header className="lessons-head">
      <p className="sess-lab" id="lessons-where">
        {tl`Bài ${lesson.order}.`} <NoBreakRespell text={lesson.title} />
      </p>
      <h2 ref={titleRef} tabIndex={-1} aria-describedby="lessons-where">
        <NoBreakRespell text={section.title} />
      </h2>
    </header>
  );
  const big = heroExample && hero && <Hero id={hero} example={heroExample} />;
  const how = connected && step === 0 && target && (
    <details className="how lessons-how">
      <summary>Các nút nghe khác nhau thế nào?</summary>
      <p>
        <b>Nghe</b> đọc kiểu nói nhanh ngoài đời (nối âm, nuốt âm); <b>Rõ từng từ</b> đọc chuẩn, chậm, để so sánh.
      </p>
      <p>
        Giọng máy chỉ gần giống người thật: bấm <b>Người thật</b> để nghe người bản xứ nói cụm đó trong video.
      </p>
      <p>
        Bấm <b>Vì sao?</b> để xem lý do từng chỗ biến âm và nghe riêng chỗ đó.
      </p>
    </details>
  );

  const columns = desk ? columnsOf(section, !!heroExample) : null;
  const canSpeak = ttsSupported();
  const last = step + 1 === lesson.sections.length;
  const chosenLine = target && canSpeak && (
    <span className="lessons-chosen">
      <span className="lessons-chosen-text">
        Đang chọn: <b lang="en">{target.label}</b>
      </span>
      {target.reasons.length > 0 && (
        <button type="button" className={'link-btn lessons-why-btn' + (why ? ' is-open' : '')} aria-expanded={why !== null} aria-controls={why ? 'lessons-why' : undefined} onClick={() => setWhy(why ? null : target.id)}>
          Vì sao?
          <Icon icon={ChevronDown} size={18} />
        </button>
      )}
    </span>
  );

  return (
    <PartContext.Provider value={{ connected, targets, hero, chosen, choose, why }}>
      <SessionBody className={'lessons-part' + (columns ? ' is-two' : '')}>
        {columns ? (
          <>
            <div className="lessons-col">
              {head}
              {big}
              {columns.left.map(block)}
              {how}
            </div>
            <div className="lessons-col">{columns.right.map(block)}</div>
          </>
        ) : (
          <div className="lessons-col">
            {head}
            {big}
            {section.blocks.map((_, i) => block(i))}
            {how}
          </div>
        )}
        {!canSpeak && list.length > 0 && (
          <p className="callout callout-warn lessons-notice" role="alert">
            <Icon icon={VolumeX} size={16} />
            <span>Trình duyệt này không có giọng đọc tiếng Anh. Hãy dùng Chrome, Edge hoặc Safari bản mới.</span>
          </p>
        )}
      </SessionBody>
      <SessionDock over={desk ? undefined : chosenLine}>
        {target && canSpeak && (
          <>
            <PlayButton {...keys.button('replay')} variant="key" label="Nghe" title={target.fast.mode ? CONNECTED_TITLE : undefined} />
            {target.slow && <PlayButton {...keys.button('slow')} variant="key" icon={Turtle} label="Chậm" title="Nghe chậm" />}
            {target.careful && <PlayButton {...keys.button('careful')} variant="key" icon={WordByWord} label={CAREFUL_LABEL} ariaLabel={CAREFUL_ARIA} title={CAREFUL_TITLE} />}
            {target.real && (
              <a
                className="dock-key"
                href={youglishUrl(target.real)}
                target="_blank"
                rel="noopener noreferrer"
                title={tl`Nghe người thật nói “${target.real}” trên YouGlish (mở tab mới)`}
                aria-label={tl`Người thật: nghe “${target.real}” trên YouGlish (mở tab mới)`}
              >
                <Icon icon={Users} size={21} />
                Người thật
              </a>
            )}
            {desk && chosenLine}
          </>
        )}
        <button type="button" className="btn btn-primary btn-lg dock-main" onClick={onNext} aria-keyshortcuts="ArrowRight">
          {last ? 'Làm bài tập' : 'Tiếp'}
          <Icon icon={ArrowRight} size={19} />
        </button>
      </SessionDock>
    </PartContext.Provider>
  );
}
