// "Nói chuyện với Tess" (docs/chat.md §16): talking freely, face to face, with somebody of Westbay. The engine is Nhắn
// tin's (core/chat/send, medium 'face'): each "Gửi" is one answer and one review, nothing is sent by itself. The answer is heard first,
// its words shown on a tap. The turns live in this panel only; what stays is what the person remembers and the notes.
//
// The voice is the browser's, whatever Cài đặt says: every answer here is new, and the paid AI voice would be asked for each
// one. Where the browser cannot speak English the words are shown at once and core/tts is not asked at all (its browserOnly
// falls back to the AI voice when there is no browser voice).

import { useCallback, useContext, useEffect, useImperativeHandle, useReducer, useRef, useState, type Ref } from 'react';
import { Check, Eye, Lightbulb, Mic, SendHorizontal, Square } from 'lucide-react';
import { Icon } from '../../components/Icon';
import PlayButton from '../../components/PlayButton';
import { useShortcutAria, useShortcuts } from '../../components/useShortcuts';
import { aiStatus, isAiError } from '../../core/ai';
import { closingOf } from '../../core/chat/reactions';
import { hasError, noteById } from '../../core/chat/notes';
import type { Reviewed } from '../../core/chat/review';
import { CHAT_UNUSABLE } from '../../core/chat/send';
import { enoughProduced } from '../../core/chat/producedReport';
import { askable, chanceAfter, chanceNow, type OldChance } from '../../core/chat/returning';
import { oldMistakeNow } from '../../core/chat/returningStore';
import { finishSituation } from '../../core/chat/situationStore';
import { dismissWritingNote, loadProduced, useWritingNotes } from '../../core/chat/store';
import { MESSAGE_MAX } from '../../core/chat/threads';
import { heldTurns } from '../../core/chat/turns';
import { listenOutcome } from '../../core/chat/voice';
import { loadTownCity } from '../../core/town/cityStore';
import { hrefFor } from '../../core/nav';
import { plainFace } from '../../core/town/faceMood';
import { loadTownLife } from '../../core/town/lifeStore';
import { moodNow } from '../../core/town/moodStore';
import { loadTownProgress } from '../../core/town/store';
import { currentUtteranceId, speechSynthesisSupported, stopSpeakingIfOwner } from '../../core/tts';
import type { Situation } from '../../data/city/situations';
import type { PlaceId } from '../../data/townWorld';
import { tl, tr } from '../../i18n';
import { AiErrorLine } from '../ai/AiAction';
import { Portrait } from '../town/art';
import Stander from '../town/skin/Stander';
import { TalkStandContext } from '../town/skin/talkStand';
import { canTalkWith, talkPlace } from './access';
import { talkIdeas } from './talkIdeas';
import { buildChatContext, chatName } from './context';
import { FixList, FixWords } from './FixView';
import { situationRun } from './situationRun';
import { useSpeakIn } from './speakIn';
import { reviewLine, TALK_START, talkReview, talkStep } from './talk';
import { talkAsks } from './talkAsk';
import { speakTalk } from './talkVoice';
import { browserHearsNow, markBrowserSilent, useBrowserHears } from './voiceOn';
import './chat.css';
import './talk.css';

const MISSES_MAX = 2;

export interface TalkPanelHandle {
  /** The sheet's X and Esc: ends the talk; true when the panel stays open for "Xem lại". */
  leave: () => boolean;
}

export interface TalkPanelProps {
  who: string;
  /** What the learner has come to get done (null: talking freely). */
  situation: Situation | null;
  /** A situation was got through for the first time (the stage throws the coins). */
  onReward: (r: { label: string; xu?: number }) => void;
  /** Who is speaking now (the stage moves their mouth), null for nobody. */
  onSpeaking: (who: string | null) => void;
  /** "Gợi ý" has something to show, or no longer (the page lists its key). */
  onHint?: (on: boolean) => void;
  /** The talk is over: the person goes back to their work ("Xem lại" may still be open). */
  onEnd: () => void;
  onClose: () => void;
  ref?: Ref<TalkPanelHandle>;
}

export default function TalkPanel({ who, situation, onReward, onSpeaking, onHint, onEnd, onClose, ref }: TalkPanelProps) {
  const name = chatName(who);
  const [talk, step] = useReducer(talkStep, TALK_START);
  const [draft, setDraft] = useState('');
  /** Something to begin with, in free talk only: a situation has its own. */
  const ideas = situation ? [] : talkIdeas(who);
  const [idea, setIdea] = useState(() => Math.floor(Math.random() * Math.max(1, ideas.length)));
  const [over, setOver] = useState(false);
  /** The person stands on the panel (town/skin/SceneFrame): no small face beside their words then. */
  const standing = !!useContext(TalkStandContext);
  const [playing, setPlaying] = useState(false);
  /** Playbacks in a row that made no sound (an online voice whose server did not answer): one is a hiccup, MISSES_MAX is no voice. */
  const [misses, setMisses] = useState(0);
  const missed = useRef(0);
  const [asks] = useState(() => talkAsks(heldTurns()));
  const [goal] = useState(() => situation && situationRun(situation, finishSituation));
  /** The old mistake this conversation may bring back (docs/chat.md §19): one, until it has come up. */
  const [chance] = useState(() => {
    const at = Date.now();
    const now: OldChance = { old: oldMistakeNow(at), hints: 0 };
    return { at, now };
  });
  const [owner] = useState<object>(() => ({}));
  const root = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const doneRef = useRef<HTMLButtonElement>(null);
  /** The playback in flight; null once it is over or stopped here. */
  const run = useRef<object | null>(null);
  /** This answer was given to the voice already. */
  const told = useRef(false);
  const notes = useWritingNotes();
  const mic = useSpeakIn(setDraft, MESSAGE_MAX);
  const cancelMic = mic.cancel;
  const hears = useBrowserHears();
  const replayKeys = useShortcutAria('replay');
  const hintKeys = useShortcutAria('hint');
  const busy = talk.phase !== 'ready';
  const review = talkReview(talk.noted, notes);
  // (wrong again by a correction the learner has dismissed since: nothing came up)
  const oldMet = talk.old && (talk.old.verdict !== 'wrong' || noteById(notes, talk.old.me)) ? noteById(notes, talk.old.id) : undefined;
  const oldError = oldMet && askable(oldMet);
  // the report has something to say about it from here on (docs/progress-report.md §8)
  const numbers = over && enoughProduced(loadProduced(), chance.at);

  const hush = useCallback(() => {
    run.current = null;
    setPlaying(false);
    onSpeaking(null);
    stopSpeakingIfOwner(owner);
  }, [onSpeaking, owner]);

  const say = useCallback(
    async (words: string) => {
      if (!speechSynthesisSupported() || browserHearsNow() === 'no') return step({ type: 'show' });
      // the mic and her voice never run together: on speakers it would write her words into the box
      cancelMic();
      const mine = {};
      run.current = mine;
      const sound = { on: false };
      setPlaying(true);
      await speakTalk(who, words, owner, () => {
        sound.on = true;
        if (run.current === mine) onSpeaking(who);
      });
      if (run.current !== mine) return;
      const out = listenOutcome({ sounded: sound.on, stopped: false, replaced: currentUtteranceId() !== null });
      run.current = null;
      setPlaying(false);
      onSpeaking(null);
      if (out === 'heard') missed.current = 0;
      if (out === 'silent') {
        missed.current += 1;
        if (missed.current >= MISSES_MAX) markBrowserSilent();
        step({ type: 'show' });
      }
      setMisses(missed.current);
    },
    [who, owner, onSpeaking, cancelMic],
  );

  // closed any way (X, Esc, another page, the stage gone): her voice stops, the request is let go (./talkAsk)
  useEffect(
    () => () => {
      asks.letGo();
      run.current = null;
      stopSpeakingIfOwner(owner);
    },
    [asks, owner],
  );
  useEffect(() => {
    if (window.matchMedia?.('(pointer: fine)').matches) field.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    if (over) doneRef.current?.focus({ preventScroll: true });
  }, [over]);

  const send = (raw: string, again = false) => {
    const text = raw.replace(/\s+/g, ' ').trim();
    if (!text || busy || asks.busy()) return;
    const at = Date.now();
    if (!canTalkWith(who, loadTownCity().heard, aiStatus().configured)) return;
    const task = goal?.task();
    const ctx = buildChatContext(who, loadTownProgress(), loadTownLife(), at, undefined, { medium: 'face', place: talkPlace(who), ...(task ? { task } : {}) });
    if (!ctx) return;
    Object.assign(ctx, chanceNow(chance.now));
    mic.cancel();
    hush();
    const tell = (words: string) => {
      told.current = true;
      // (the learner went to another tab meanwhile: it waits behind "Nghe lại")
      if (!document.hidden) void say(words);
    };
    told.current = false;
    const more = (r: Reviewed, me: string) => {
      const got = goal && r.done ? goal.take(r.done, task) : undefined;
      if (got?.xu) onReward({ label: tl`Xong tình huống: ${tr(situation?.title ?? '')}`, xu: got.xu });
      if (r.old) chance.now = { old: null, hints: 0 };
      return { ...(got ? { steps: got } : {}), ...(r.old ? { old: { ...r.old, me } } : {}) };
    };
    const mute = () => !speechSynthesisSupported() || browserHearsNow() === 'no';
    const went = asks.ask(ctx, text, moodNow(who, at), {
      said: (words) => {
        step({ type: 'said', words, shown: mute() });
        tell(words);
      },
      done: (r) => {
        const words = r.parts.map((m) => m.text).join(' ');
        goal?.heard(words);
        chance.now = chanceAfter(chance.now, r.old);
        step({ type: 'done', words, shown: mute(), face: r.them?.mood ?? 'neutral' });
        if (!told.current) tell(words);
      },
      failed: (e) => {
        hush();
        step({ type: 'failed', ...(isAiError(e) ? { message: e.message, code: e.code } : { message: CHAT_UNUSABLE }) });
      },
      reviewed: (x, me) => step({ type: 'reviewed', note: x.note?.id ?? null, failed: x.failed, ...more(x, me) }),
    });
    if (!went) return;
    step({ type: 'ask', text });
    // ("Thử lại": what was typed while waiting stays in the box)
    if (!again) setDraft('');
  };

  /** The talk ends: nothing goes on, the person is let go. True when there is something to look back at. */
  const end = () => {
    if (over) return false;
    asks.letGo();
    mic.cancel();
    hush();
    onEnd();
    // (a situation: the last line may still be on its way to the last tick)
    if (!review.length && talk.won === null && !oldMet && !(situation && talk.looking)) return false;
    setOver(true);
    return true;
  };
  useImperativeHandle(ref, () => ({ leave: end }));
  const finish = () => {
    if (!end()) onClose();
  };

  const replay = () => {
    if (over || !talk.theirs || hears === 'no') return false;
    void say(talk.theirs);
    return true;
  };
  // one key, one meaning: something to begin with (free talk: another idea, while nothing is said yet)
  const opening = !situation && ideas.length > 1 && !talk.mine && !over;
  const tip = () => {
    if (opening) {
      setIdea((n) => (n + 1) % ideas.length);
      return true;
    }
    const next = over ? null : goal?.next();
    if (!next) return false;
    goal?.hint();
    step({ type: 'tip', step: next.id });
    return true;
  };
  useShortcuts({ replay, hint: tip }, { root });
  const tipped = situation?.steps.find((x) => x.id === talk.tip);
  const allDone = !!situation && talk.steps.length === situation.steps.length;
  const hintable = opening || (!!situation && !allDone && !over);
  useEffect(() => {
    onHint?.(hintable);
    return () => onHint?.(false);
  }, [onHint, hintable]);
  /** Whether the line just said has been looked at (the ticks wait for it). */
  const lookLine =
    situation && !allDone
      ? talk.looking
        ? 'AI đang xem câu bạn vừa nói…'
        : talk.missed
          ? 'AI chưa xem được câu vừa rồi, nên chưa đánh dấu gì. Nói lại ý đó là được.'
          : null
      : talk.missed
        ? 'AI chưa xem lại được câu vừa rồi, nên nếu có lỗi thì chưa hiện.'
        : null;
  /** The same, once the talk is over. */
  const lookedBack = situation && !allDone && talk.looking ? lookLine : talk.unseen ? tl`${talk.unseen} câu AI chưa xem lại được, nên nếu có lỗi thì chưa hiện.` : null;

  if (over) {
    return (
      <div className="talk" ref={root}>
        <h3 className="talk-review-head">Xem lại cuộc nói chuyện</h3>
        {allDone && <DoneNote xu={talk.won} />}
        {oldError && (
          <p className="talk-old">
            <span>Lỗi cũ</span>{' '}
            <span lang="en">
              <s lang="en">{oldError.wrong}</s> → <b lang="en">{oldError.right}</b>
            </span>
            {': '}
            {talk.old?.verdict === 'right'
              ? 'lần này bạn dùng đúng rồi.'
              : talk.old?.verdict === 'seen'
                ? 'AI thấy lần này bạn dùng đúng kiểu này, bằng từ khác.'
                : talk.old?.back
                  ? 'lần này bạn lại sai. Câu đó sẽ quay lại trong Câu trong game.'
                  : 'lần này bạn lại sai.'}
          </p>
        )}
        {lookedBack && (
          <p className="meta" role="status">
            {lookedBack}
          </p>
        )}
        {review.length > 0 ? (
          <>
            <p className="meta">{reviewLine(review)}</p>
            <ul className="talk-review">
              {review.map((n) => (
                <li key={n.id} className="chat-fix">
                  <p className="talk-review-mine" lang="en">
                    {n.text}
                  </p>
                  <FixWords text={n.text} fixed={n.fixed} />
                  <FixList mistakes={n.mistakes} />
                  <button type="button" className="btn btn-ghost btn-sm talk-review-drop" onClick={() => dismissWritingNote(n.id)}>
                    {hasError(n) ? 'Bỏ lỗi này' : 'Bỏ gợi ý này'}
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          !allDone && !oldError && !lookedBack && <p className="meta">Không còn câu nào để xem lại.</p>
        )}
        <div className="talk-end">
          {numbers && (
            <a className="btn btn-ghost" href={hrefFor('stats', { view: 'report' })}>
              Xem Nói và viết
            </a>
          )}
          <button ref={doneRef} type="button" className="btn btn-primary" onClick={onClose}>
            Xong
          </button>
        </div>
      </div>
    );
  }

  const bye = !busy && !!talk.theirs && closingOf(talk.mine) === 'bye';
  return (
    <div className="talk" ref={root}>
      <Stander who={who} name={name} mood={plainFace(talk.face, who)} speaking={playing} />
      {situation && (
        <section className="talk-goal" aria-label={tr(situation.title)} aria-live="polite">
          <h3 className="talk-goal-title">{situation.title}</h3>
          <ul className="talk-steps">
            {situation.steps.map((s) => {
              const ok = talk.steps.includes(s.id);
              return (
                <li key={s.id} className={ok ? 'is-done' : undefined}>
                  <span className="talk-step-mark">{ok && <Icon icon={Check} size={18} strokeWidth={2.5} label="Đã xong" />}</span>
                  <span>{s.vi}</span>
                </li>
              );
            })}
          </ul>
          {lookLine && !allDone && <p className="meta">{lookLine}</p>}
          {allDone && <DoneNote xu={talk.won} />}
        </section>
      )}
      {lookLine && (!situation || allDone) && (
        <p className="meta" role="status">
          {lookLine}
        </p>
      )}
      <div className="talk-now" aria-live="polite" aria-busy={busy}>
        {talk.mine && (
          <p className="talk-mine">
            <span className="talk-by">Bạn</span>
            <span lang="en">
              {talk.mine}
            </span>
          </p>
        )}
        {talk.error ? (
          <AiErrorLine message={talk.error.message} code={talk.error.code} onRetry={() => send(talk.mine, true)} />
        ) : talk.phase === 'asked' ? (
          <p className="talk-wait">
            {tl`${name} đang nghĩ`}
            <span className="chat-typing" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </p>
        ) : talk.theirs ? (
          <div className="talk-theirs">
            {!standing && <Portrait placeId={who as PlaceId} name={name} size={48} mood={plainFace(talk.face, who)} />}
            <div className="talk-theirs-body">
              {talk.shown && (
                <p className="talk-words" lang="en">
                  {talk.theirs}
                </p>
              )}
              <div className="talk-btns">
                {hears !== 'no' && (
                  <PlayButton text={talk.theirs} label="Nghe lại" size="sm" playing={playing} onToggle={() => void (playing ? hush() : replay())} keyShortcuts={replayKeys} />
                )}
                {!talk.shown && (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => step({ type: 'show' })}>
                    <Icon icon={Eye} size={16} />
                    Hiện chữ
                  </button>
                )}
                {(bye || allDone) && (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={finish}>
                    Kết thúc
                  </button>
                )}
              </div>
              {hears === 'no' ? (
                <p className="meta">Trình duyệt này không đọc được tiếng Anh, nên hiện chữ luôn.</p>
              ) : (
                misses > 0 && !playing && <p className="meta">Câu này không phát ra tiếng, nên hiện chữ. Bấm Nghe lại để thử lần nữa.</p>
              )}
            </div>
          </div>
        ) : (
          <div className="talk-start">
            <p className="talk-open">{situation ? situation.want : mic.can ? tl`Mở lời với ${name} bằng tiếng Anh, chuyện gì cũng được. Gõ, hoặc bấm micro rồi nói; đọc lại rồi hãy gửi.` : tl`Mở lời với ${name} bằng tiếng Anh, chuyện gì cũng được.`}</p>
            {ideas.length > 0 && (
              <p className="talk-idea" aria-live="polite">
                <span className="talk-by">Thử xem:</span> <span>{ideas[idea]}</span>
              </p>
            )}
          </div>
        )}
      </div>

      <form
        className="chat-compose talk-compose"
        onSubmit={(e) => {
          e.preventDefault();
          send(draft);
        }}
      >
        <textarea
          ref={field}
          className="textarea chat-field"
          lang="en"
          rows={1}
          maxLength={MESSAGE_MAX}
          value={draft}
          placeholder={tr('Bằng tiếng Anh…')}
          aria-label={tl`Câu bạn nói với ${name}`}
          autoCapitalize="sentences"
          onChange={(e) => {
            // (the mic writes the whole box again with every word it hears: an edit by hand ends it, or would be undone)
            mic.cancel();
            setDraft(e.target.value.replace(/\n/g, ' '));
          }}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return;
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              send(draft);
            } else if (e.key === 'Escape') {
              // a sheet leaves the Esc of a text field to the field (town/panelKeys): with a line half written it only
              // leaves the box, with nothing in it the talk ends
              e.preventDefault();
              if (draft.trim()) root.current?.closest<HTMLElement>('[role="dialog"]')?.focus({ preventScroll: true });
              else finish();
            }
          }}
        />
        {mic.can && (
          <button
            type="button"
            className={`btn btn-ghost btn-icon chat-mic${mic.listening ? ' is-on' : ''}`}
            onClick={() => {
              if (!mic.listening) hush();
              mic.toggle(draft);
              field.current?.focus({ preventScroll: true });
            }}
            aria-pressed={mic.listening}
            aria-label={mic.listening ? 'Nói xong' : 'Nói bằng micro'}
            title={mic.listening ? 'Nói xong' : 'Nói bằng micro (tiếng Anh)'}
          >
            <Icon icon={mic.listening ? Square : Mic} size={mic.listening ? 14 : 18} fill={mic.listening ? 'currentColor' : 'none'} />
          </button>
        )}
        <button type="submit" className="btn btn-primary btn-icon chat-send" disabled={busy || !draft.trim()} aria-label="Gửi" title="Gửi (Enter)">
          <Icon icon={SendHorizontal} size={18} />
        </button>
        {mic.error && !mic.listening && (
          <p className="chat-mic-note meta" role="alert">
            {mic.error}
          </p>
        )}
      </form>
      {hintable && (
        <div className="talk-tip">
          <button type="button" className="btn btn-ghost btn-sm" onClick={tip} aria-keyshortcuts={hintKeys}>
            <Icon icon={Lightbulb} size={16} />
            {opening ? 'Gợi ý khác' : 'Gợi ý'}
          </button>
          {tipped && (
            <p aria-live="polite">
              Mở đầu thử: <b lang="en">{tipped.open}</b>
            </p>
          )}
        </div>
      )}

      <details className="how">
        <summary>Nói chuyện kiểu này để làm gì?</summary>
        <div className="stack-sm">
          {situation && <p>Mỗi lần gửi, AI đọc xem câu bạn nói đã làm được việc nào rồi đánh dấu. Nó chấm việc hiểu được hay không, không chấm ngữ pháp; câu chỉ có một từ thì không chấm. Xong lần đầu được xu, làm lại thì không.</p>}
          <p>{tl`Để tập nghĩ và trả lời bằng tiếng Anh. ${name} trả lời qua AI bằng key của bạn, mỗi lần gửi là hai lượt gọi: một để trả lời, một để xem lại câu bạn nói. Đóng bảng là cuộc nói chuyện mất, chỉ còn điều ${name} nhớ về bạn và những câu bạn nói chưa đúng.`}</p>
          <p>Đây không phải bài luyện nghe nối âm: giọng trình duyệt đọc rõ từng từ hơn người thật. Micro nhận ra chữ cũng không có nghĩa là bạn phát âm đúng.</p>
        </div>
      </details>
    </div>
  );
}

/** Every step is ticked: what that is worth, honestly. */
function DoneNote({ xu }: { xu: number | null }) {
  return (
    <p className="talk-done">
      <b>{xu ? tl`Xong cả rồi, +${xu} xu.` : 'Xong cả rồi.'}</b> AI chấm nên có thể sai. Nói được ở đây chưa phải là nói được ở quầy thật.
    </p>
  );
}
