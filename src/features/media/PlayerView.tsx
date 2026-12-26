// One recording of the library. "Xem": a page with the video, the current line under it and the transcript beside it.
// "Chép": a session (components/session) around the same video. The video itself is never unmounted between the two: a
// YouTube frame that is moved or made again starts over from nothing.

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, ChevronDown, Eye, EyeOff, List, MonitorPlay, RotateCcw, TriangleAlert, Upload } from 'lucide-react';
import { Icon } from '../../components/Icon';
import PageHeader from '../../components/PageHeader';
import Popover from '../../components/Popover';
import Segmented from '../../components/Segmented';
import { focusedByClick } from '../../components/session/focusedByClick';
import SessionScreen, { SessionBody, SessionDock } from '../../components/session/SessionScreen';
import ShortcutsHelp, { type Shortcut } from '../../components/ShortcutsHelp';
import { useShortcuts } from '../../components/useShortcuts';
import { decode } from '../../core/decoder';
import { hrefFor, type Route } from '../../core/nav';
import { recordTypedCheck } from '../../core/practice/outcome';
import { mediaRef } from '../../core/review';
import type { ShortcutAction } from '../../core/shortcuts';
import { dropAnswer, keepAnswer, keptAnswer } from '../../core/practice/keptAnswer';
import DictationPanel, { type CheckedLine, type CheckOutcome } from './DictationPanel';
import { nextUndone, recordScore, resetProgress, setDone, type MediaItem, type MediaPrefs, type PracticeMode } from './library';
import { useListenAutoLog } from './listenAutoLog';
import PlayOptions from './PlayOptions';
import { dismissSaveWarning, isSessionOnly, rememberFile, rememberedFile, setPrefs, updateItem, useSaveFailed } from './store';
import { FileSurface, YouTubeSurface } from './surfaces';
import TranscriptList from './TranscriptList';
import { useLinePlayer } from './useLinePlayer';
import WatchPanel, { PlayKeys } from './WatchPanel';
import { tl } from '../../i18n';

const LINE_KEYS: readonly Shortcut[] = [
  { keys: ['Space'], text: 'Phát / dừng câu' },
  { keys: ['R'], text: 'Lặp lại câu' },
  { keys: ['←'], text: 'Câu trước' },
  { keys: ['→'], text: 'Câu sau' },
];
const DICTATION_KEYS: readonly Shortcut[] = [{ keys: ['Enter'], text: 'Kiểm tra, rồi sang câu tiếp' }, ...LINE_KEYS];
/** Past the last line of "Chép" there is nothing to hear or check. */
const END_KEYS: readonly Shortcut[] = [{ keys: ['←'], text: 'Câu trước' }];

/** The shared practice keys the player answers (core/shortcuts.ts); in "Chép" the panel adds slow and hint. */
const WATCH_SHARED: readonly ShortcutAction[] = ['replay', 'skip'];
const DICTATION_SHARED: readonly ShortcutAction[] = ['replay', 'slow', 'hint', 'skip'];

const TYPING_NOTE = 'Phím chữ và mũi tên không dùng được khi đang gõ.';
/** A click on YouTube's picture gives the keyboard to YouTube: the page hears no key until a click outside it. */
const YOUTUBE_NOTE = 'Phím chữ và mũi tên không dùng được khi đang gõ. Vừa bấm vào video thì bấm ra ngoài một lần để dùng phím.';

function isTypingTarget(t: EventTarget | null): boolean {
  if (!(t instanceof HTMLElement)) return false;
  return t.isContentEditable || t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement || t instanceof HTMLSelectElement;
}

/** A line of text with the warning sign: what is wrong and what to do, no box around it. */
function Warn({ children, alert }: { children: ReactNode; alert?: boolean }) {
  return (
    <p className="media-warn" role={alert ? 'alert' : 'status'}>
      <Icon icon={TriangleAlert} size={18} />
      <span>{children}</span>
    </p>
  );
}

function FileInput({ onPick }: { onPick: (f: File | undefined) => void }) {
  return <input type="file" accept="audio/*,video/*" className="media-file-input" onChange={(e) => onPick(e.target.files?.[0])} />;
}

export default function PlayerView({ item, prefs, startUnit }: { item: MediaItem; prefs: MediaPrefs; startUnit?: number }) {
  const units = item.units;
  const here: Route = { id: 'media', params: { id: item.id } }; // without a line: the player opens on the last one
  const mode: PracticeMode = units.length > 0 ? prefs.mode : 'watch';
  const dictating = mode === 'dictation';
  // back from Nói nhại or Giải mã câu: the checked line as it was left
  const [left, setLeft] = useState(() => (dictating ? keptAnswer<{ line: CheckedLine; note: string | null }>(`video:${item.id}:${startUnit ?? item.progress.unitIndex}`) : null));
  useEffect(dropAnswer, []);
  // the line on screen has been checked (its answer is shown: no longer hidden in the list, its tick is full)
  const [checked, setChecked] = useState(!!left);
  // when the checked line comes back in Ôn tập
  const [reviewNote, setReviewNote] = useState<string | null>(left?.note ?? null);
  // "Chép" went past the last line
  const [ended, setEnded] = useState(false);
  const clearLine = useCallback(() => {
    setChecked(false);
    setReviewNote(null);
    setLeft(null);
  }, []);
  const player = useLinePlayer(item, prefs, startUnit, clearLine);
  const { index, goTo, play, stop, toggle } = player;
  const saveFailed = useSaveFailed();
  // Real playing time goes to "Nhật ký nghe" (source 'app'); see listenAutoLog.ts. Only free listening counts:
  // dictation mode and the sentence loop replay one line, which is practice, not real listening.
  useListenAutoLog(item.id, item.title, player.playing && prefs.mode === 'watch' && !prefs.autoLoop);
  const [file, setFile] = useState<File | null>(() => (item.kind === 'file' ? (rememberedFile(item.id) ?? null) : null));

  const youtube = item.kind === 'youtube' && item.youtubeId ? item.youtubeId : null;
  const missing = !youtube && !file; // the browser keeps no media: the learner picks the file again
  const picture = !!youtube || (!!file && item.fileType !== 'audio');

  const unit = units[index];
  const decoded = useMemo(() => decode(unit?.text ?? ''), [unit?.text]);
  const done = item.progress.done;
  const allDone = units.length > 0 && done.length >= units.length;
  const undone = nextUndone(item, index + 1);

  // ---------------------------------------------------------------- moves

  const stageRef = useRef<HTMLDivElement>(null);
  // leaving a session takes the pressed button away: the focus goes to the player, where the plain keys work
  const focusStage = () => requestAnimationFrame(() => stageRef.current?.focus({ preventScroll: true }));
  const setMode = (m: PracticeMode) => {
    setPrefs({ mode: m });
    clearLine(); // the dictation panel starts over when it comes back
    setEnded(false);
    if (m === 'dictation') stop();
    else focusStage();
  };

  const next = useCallback(() => {
    if (index < units.length - 1) return goTo(index + 1);
    const u = nextUndone(item, 0);
    if (u >= 0 && u !== index) return goTo(u);
    stop();
    if (dictating && !missing) {
      clearLine();
      setEnded(true);
    }
  }, [clearLine, dictating, goTo, index, item, missing, stop, units.length]);
  const jump = useCallback(
    (i: number) => {
      setEnded(false);
      goTo(i);
    },
    [goTo],
  );
  const prev = useCallback(() => jump(ended ? index : index - 1), [ended, index, jump]);

  /** The advice for a finished video, as one button: the whole of it again, at full speed, nothing to read. */
  const watchWhole = () => {
    setPrefs({ mode: 'watch', showSubs: false, autoLoop: false });
    player.setSpeed(1);
    clearLine();
    setEnded(false);
    player.playAll();
    focusStage();
  };
  const startOver = () => {
    updateItem(item.id, (it) => resetProgress(it));
    clearLine();
    setEnded(false);
    goTo(0, false);
  };

  // ---------------------------------------------------------------- progress

  const onChecked = (o: CheckOutcome) => {
    setChecked(true);
    const dictatedBefore = item.progress.scores[index] !== undefined; // read before this score is saved
    updateItem(item.id, (it) => recordScore(it, index, o.score));
    const out = recordTypedCheck({ at: 'video', ref: mediaRef(item.id, index), retry: o.retry, dictatedBefore, fresh: o.fresh, sessionOnly: isSessionOnly(item.id) }, o);
    if (out.review) setReviewNote(out.review.note || null);
  };
  const toggleDone = () => updateItem(item.id, (it) => setDone(it, index, !it.progress.done.includes(index)));

  // ---------------------------------------------------------------- keyboard

  // The shared practice keys (core/shortcuts.ts): replay = "Lặp lại" (like R), skip = "Câu sau". The dictation
  // panel registers the same actions with priority 1, so while it is open its own meaning wins.
  useShortcuts({
    replay: () => (player.ready && !ended ? play() : false),
    skip: () => (units.length > 0 && !ended ? next() : false),
  });

  const spaceTaken = useRef(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (isTypingTarget(e.target)) return;
      const t = e.target instanceof HTMLElement ? e.target : null;
      // a closed sheet leaves the focus on its button ("1×"): the keys go on working from there
      const sheet = t?.closest('[role="dialog"], [data-popover], .app-settings');
      if (sheet && !t?.matches('.popover-trigger[aria-expanded="false"]')) return;
      const k = e.key;
      if (e.repeat && (k === ' ' || k === 'r' || k === 'R')) {
        e.preventDefault(); // holding the key must not restart the sentence 30×/s
        return;
      }
      // a click on a line or "Câu sau" leaves the focus there, and Space is still play / stop. A button reached with Tab,
      // and any other one, keeps its Space.
      const control = k === ' ' ? t?.closest('button, a, [role="button"], [role="radio"], video, audio') : null;
      const space = k === ' ' && (!control || (focusedByClick(control) && !!control.closest('.media-keys, .media-lines, .media-jump')));
      spaceTaken.current = space && !ended;
      if (k === 'ArrowLeft') prev();
      else if (ended) return;
      else if (k === 'r' || k === 'R') play();
      else if (k === 'ArrowRight') next();
      else if (space) toggle();
      else return;
      e.preventDefault();
    };
    // (Firefox presses the focused button when Space comes up)
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key !== ' ' || !spaceTaken.current) return;
      spaceTaken.current = false;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [ended, next, play, prev, toggle]);

  // ---------------------------------------------------------------- the recording

  const pickFile = (f: File | undefined) => {
    if (!f) return;
    rememberFile(item.id, f);
    player.surface.onError('');
    setFile(f);
  };
  const stage = (
    <div key="stage" className="media-stage" ref={stageRef} tabIndex={-1} role="group" aria-label="Trình phát">
      <div className="media-stage-in">
        {youtube ? (
          <YouTubeSurface videoId={youtube} noCaptions={dictating} {...player.surface} />
        ) : file ? (
          <FileSurface file={file} fileType={item.fileType ?? 'video'} {...player.surface} />
        ) : (
          <div className="media-repick">
            <h2>Chọn lại tệp để nghe</h2>
            <p className="muted">
              Trình duyệt chỉ lưu phụ đề và tiến độ, không lưu tệp. Hãy chọn lại tệp
              {item.fileName ? (
                <>
                  {' '}
                  <strong className="media-filename">{item.fileName}</strong>
                </>
              ) : null}{' '}
              trên máy bạn.
            </p>
            <label className="btn btn-primary btn-lg media-file-btn">
              <Icon icon={Upload} size={18} />
              Chọn tệp…
              <FileInput onPick={pickFile} />
            </label>
          </div>
        )}
      </div>
    </div>
  );

  const mismatch = !!file && !!item.fileName && file.name !== item.fileName;
  const otherFile = (
    <label className="media-link media-file-btn">
      Chọn tệp khác
      <FileInput onPick={pickFile} />
    </label>
  );
  const notice =
    player.error || mismatch ? (
      <div className="media-notice">
        {player.error && (
          <Warn alert>
            {player.error} {file && !mismatch && otherFile}
          </Warn>
        )}
        {mismatch && (
          <Warn>
            Tệp bạn chọn (<strong>{file.name}</strong>) khác tên với tệp đã lưu (<strong>{item.fileName}</strong>). Nếu câu không khớp tiếng, hãy chọn đúng tệp.{' '}
            {otherFile}
          </Warn>
        )}
      </div>
    ) : null;

  const unsaved = isSessionOnly(item.id) ? (
    <Warn>
      Mục này chưa lưu được vào trình duyệt (bộ nhớ đầy hoặc chế độ ẩn danh): tiến độ sẽ mất khi tải lại trang. Hãy xoá bớt video cũ trong thư viện rồi thêm lại.
    </Warn>
  ) : saveFailed ? (
    <Warn>
      Chưa lưu được tiến độ mới vào trình duyệt (bộ nhớ có thể đã đầy). Bạn vẫn luyện tiếp được, nhưng tải lại trang có thể mất phần vừa làm.{' '}
      <button type="button" className="media-link" onClick={dismissSaveWarning}>
        Đã hiểu
      </button>
    </Warn>
  ) : null;

  const modes = units.length > 0 && (
    <Segmented
      ariaLabel="Cách luyện"
      value={mode}
      onChange={setMode}
      options={[
        { value: 'watch' as PracticeMode, label: 'Xem', title: 'Nghe & xem' },
        { value: 'dictation' as PracticeMode, label: 'Chép', title: 'Chép chính tả' },
      ]}
    />
  );
  const list = (mask: boolean, onJump: (i: number) => void) => (
    <TranscriptList units={units} current={index} done={done} scores={item.progress.scores} mask={mask} revealed={checked ? index : -1} onJump={onJump} />
  );
  const note = youtube ? YOUTUBE_NOTE : TYPING_NOTE;
  const kind = youtube ? 'YouTube' : item.fileType === 'audio' ? 'Audio' : 'Video';

  // ---------------------------------------------------------------- "Chép"

  if (dictating) {
    return (
      <div className={'media-player is-dict' + (ended ? ' is-ended' : missing ? ' is-asking' : picture ? ' has-picture' : '')}>
        {/* first, as in "Xem" the video keeps its element; the session's bar is drawn over it (media.css) */}
        {null}
        {stage}
        <SessionScreen
          key="session"
          className="media-sess"
          title={item.title}
          exitHref={hrefFor('media')}
          exitLabel="Về thư viện"
          wide={picture}
          steps={{ total: units.length, done: ended ? units.length : index + (checked ? 1 : 0), open: !checked && !ended }}
          tools={
            <>
              <Popover
                className="media-lines-pop"
                triggerClassName="link-btn is-muted tabular"
                trigger={
                  <>
                    {index + 1}/{units.length}
                    <Icon icon={ChevronDown} size={16} />
                  </>
                }
                triggerLabel={tl`Câu ${index + 1} trên ${units.length}, chọn câu khác`}
                title="Bản chép lời"
              >
                {(close) => (
                  <>
                    {!allDone && <p className="muted media-pop-note">Câu chưa xong được ẩn để bạn không nhìn trộm.</p>}
                    {list(true, (i) => {
                      close();
                      jump(i);
                    })}
                  </>
                )}
              </Popover>
              <button type="button" className="link-btn" onClick={() => setMode('watch')} title="Nghe & xem">
                <Icon icon={MonitorPlay} size={18} />
                Xem
              </button>
            </>
          }
          help={ended ? <ShortcutsHelp look="text" items={END_KEYS} /> : <ShortcutsHelp look="text" shared={DICTATION_SHARED} items={DICTATION_KEYS} note={note} />}
        >
          {ended ? (
            <Ended total={units.length} done={done.length} onUndone={undone >= 0 ? () => jump(undone) : undefined} onWhole={watchWhole} onStartOver={undone < 0 ? startOver : undefined} />
          ) : missing || !unit ? (
            unsaved && <SessionBody>{unsaved}</SessionBody>
          ) : (
            <DictationPanel
              key={index}
              text={unit.text}
              here={here}
              decoded={decoded}
              bestScore={item.progress.scores[index]}
              player={player}
              onChecked={onChecked}
              onRetry={clearLine}
              onNext={next}
              kept={left?.line}
              onLeave={(line) => keepAnswer(`video:${item.id}:${index}`, { line, note: reviewNote })}
              options={<PlayOptions prefs={prefs} onSpeed={player.setSpeed} look="link" />}
              notice={notice}
              note={
                <>
                  {reviewNote && (
                    <p className="meta dict-note" role="status">
                      {reviewNote}
                    </p>
                  )}
                  {unsaved}
                </>
              }
              mid={!picture}
            />
          )}
        </SessionScreen>
      </div>
    );
  }

  // ---------------------------------------------------------------- "Xem"

  return (
    <div className={'media-player is-watch stack-lg page-browse' + (picture ? ' has-picture' : '')}>
      <PageHeader
        key="head"
        back={{ href: hrefFor('media'), label: 'Thư viện' }}
        title={item.title}
        subtitle={tl`${kind} · ${units.length} câu`}
        actions={modes}
        help={<ShortcutsHelp shared={WATCH_SHARED} items={LINE_KEYS} note={note} />}
      />
      {stage}
      {(allDone || unsaved) && (
        <div className="media-top" key="top">
          {unsaved}
          {allDone && (
            <div role="status">
              <p>
                <strong>Bạn đã xong cả {units.length} câu!</strong> Giờ hãy xem lại cả video ở tốc độ 1×, không bật phụ đề: bạn sẽ nghe được nhiều hơn hẳn.
              </p>
              <div className="sess-links">
                <button type="button" className="link-btn" onClick={startOver}>
                  <Icon icon={RotateCcw} size={18} />
                  Luyện lại từ đầu
                </button>
                <a className="link-btn" href={hrefFor('media')}>
                  <Icon icon={List} size={18} />
                  Chọn video khác
                </a>
              </div>
            </div>
          )}
        </div>
      )}
      <div className="media-now" key="now">
        {!missing && unit && <PlayKeys player={player} prefs={prefs} onNext={next} />}
        {notice}
        {unit ? (
          <WatchPanel key={index} text={unit.text} here={here} decoded={decoded} showSubs={prefs.showSubs} done={done.includes(index)} onToggleDone={toggleDone} onQuiet={stop} />
        ) : (
          <p className="muted">Mục này không có câu nào để luyện. Hãy xoá và thêm lại với bản chép lời khác.</p>
        )}
      </div>
      {units.length > 0 && (
        <aside className="media-side" key="lines" aria-label="Bản chép lời">
          <div className="media-side-head">
            <h2>Bản chép lời</h2>
            {done.length > 0 && (
              <span className="meta">
                {done.length}/{units.length} câu xong
              </span>
            )}
            <button type="button" className="link-btn is-muted" onClick={() => setPrefs({ showSubs: !prefs.showSubs })}>
              <Icon icon={prefs.showSubs ? EyeOff : Eye} size={18} />
              {prefs.showSubs ? 'Ẩn phụ đề' : 'Hiện phụ đề'}
            </button>
          </div>
          {/* the line after this one has its own key (→): only a jump further is worth a button */}
          {undone >= 0 && undone !== index && undone !== index + 1 && (
            <button type="button" className="link-btn media-jump" onClick={() => jump(undone)} title="Nhảy tới câu chưa xong gần nhất">
              Câu chưa xong
              <Icon icon={ArrowRight} size={16} />
            </button>
          )}
          {list(!prefs.showSubs, jump)}
        </aside>
      )}
    </div>
  );
}

/**
 * After the last line of a dictation: what is left, or the video once more without reading. `onStartOver` clears every
 * tick and score, so it is offered only once all the lines are done.
 */
function Ended({ total, done, onUndone, onWhole, onStartOver }: { total: number; done: number; onUndone?: () => void; onWhole: () => void; onStartOver?: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  return (
    <>
      <SessionBody mid>
        <div className="dict-result" role="status" tabIndex={-1} ref={ref}>
          <h2 className="sess-done">{onUndone ? tl`Hết video, xong ${done}/${total} câu` : tl`Xong cả ${total} câu!`}</h2>
          <p className="sess-gloss">
            {onUndone ? 'Còn câu nghe chưa ra: nghe chậm, rồi chép lại.' : 'Giờ hãy xem lại cả video ở tốc độ 1×, không bật phụ đề: bạn sẽ nghe được nhiều hơn hẳn.'}
          </p>
          <div className="sess-links">
            {onStartOver && (
              <button type="button" className="link-btn" onClick={onStartOver}>
                <Icon icon={RotateCcw} size={18} />
                Luyện lại từ đầu
              </button>
            )}
            <a className="link-btn" href={hrefFor('media')}>
              <Icon icon={List} size={18} />
              Chọn video khác
            </a>
          </div>
        </div>
      </SessionBody>
      <SessionDock>
        {onUndone ? (
          <button type="button" className="btn btn-primary btn-lg dock-main" onClick={onUndone}>
            Làm câu chưa xong
            <Icon icon={ArrowRight} size={19} />
          </button>
        ) : (
          <button type="button" className="btn btn-primary btn-lg dock-main" onClick={onWhole}>
            Xem lại cả video
          </button>
        )}
      </SessionDock>
    </>
  );
}
