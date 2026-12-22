// "Nói chuyện với Tess" (docs/chat.md §16): talking freely, face to face, with somebody of Westbay. The engine is Nhắn
// tin's (core/chat/send, medium 'face'): each "Gửi" is ONE AI request, nothing is sent by itself. The answer is heard first,
// its words shown on a tap. The turns live in this panel only; what stays is what the person remembers and the notes.
//
// The voice is the browser's, whatever Cài đặt says: every answer here is new, and the paid AI voice would be asked for each
// one. Where the browser cannot speak English the words are shown at once and core/tts is not asked at all (its browserOnly
// falls back to the AI voice when there is no browser voice).

import { useCallback, useEffect, useImperativeHandle, useReducer, useRef, useState, type Ref } from 'react';
import { Eye, Mic, SendHorizontal, Square, Volume2 } from 'lucide-react';
import { Icon } from '../../components/Icon';
import { useShortcutAria, useShortcuts } from '../../components/useShortcuts';
import { aiStatus, isAiError } from '../../core/ai';
import { closingOf } from '../../core/chat/reactions';
import { CHAT_UNUSABLE, sendChatMessage } from '../../core/chat/send';
import { dismissWritingNote, useWritingNotes } from '../../core/chat/store';
import { MESSAGE_MAX } from '../../core/chat/threads';
import { heldTurns } from '../../core/chat/turns';
import { listenOutcome, spokenText } from '../../core/chat/voice';
import { cityPerson } from '../../core/town/cityPeople';
import { loadTownCity } from '../../core/town/cityStore';
import { cityVoice, westbaySpeakVoice } from '../../core/town/cityVoices';
import { plainFace } from '../../core/town/faceMood';
import { loadTownLife } from '../../core/town/lifeStore';
import { mendable } from '../../core/town/moodEffects';
import { moodNow, noteSorry, noteTalk } from '../../core/town/moodStore';
import { loadTownProgress } from '../../core/town/store';
import { currentUtteranceId, speak, speechSynthesisSupported, stopSpeakingIfOwner } from '../../core/tts';
import type { PlaceId } from '../../data/townWorld';
import { tl, tr } from '../../i18n';
import { AiErrorLine } from '../ai/AiAction';
import { Portrait } from '../town/art';
import { canTalkWith, talkPlace } from './access';
import { buildChatContext, chatName } from './context';
import { FixList, FixWords } from './FixView';
import { useSpeakIn } from './speakIn';
import { TALK_START, talkReview, talkStep } from './talk';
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
  /** Who is speaking now (the stage moves their mouth), null for nobody. */
  onSpeaking: (who: string | null) => void;
  /** The talk is over: the person goes back to their work ("Xem lại" may still be open). */
  onEnd: () => void;
  onClose: () => void;
  ref?: Ref<TalkPanelHandle>;
}

export default function TalkPanel({ who, onSpeaking, onEnd, onClose, ref }: TalkPanelProps) {
  const name = chatName(who);
  const [talk, step] = useReducer(talkStep, TALK_START);
  const [draft, setDraft] = useState('');
  const [over, setOver] = useState(false);
  const [playing, setPlaying] = useState(false);
  /** Playbacks in a row that made no sound (an online voice whose server did not answer): one is a hiccup, MISSES_MAX is no voice. */
  const [misses, setMisses] = useState(0);
  const missed = useRef(0);
  const [turns] = useState(heldTurns);
  const [owner] = useState<object>(() => ({}));
  const root = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const doneRef = useRef<HTMLButtonElement>(null);
  /** The request in flight. */
  const asking = useRef<AbortController | null>(null);
  /** The playback in flight; null once it is over or stopped here. */
  const run = useRef<object | null>(null);
  const notes = useWritingNotes();
  const mic = useSpeakIn(setDraft, MESSAGE_MAX);
  const cancelMic = mic.cancel;
  const hears = useBrowserHears();
  const replayKeys = useShortcutAria('replay');
  const busy = talk.phase !== 'ready';
  const review = talkReview(talk.noted, notes);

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
      const text = spokenText(words);
      const voice = westbaySpeakVoice(cityVoice(who), text, { voice: `scene-${who}`, gender: cityPerson(who)?.gender ?? 'female' });
      setPlaying(true);
      await speak(text, {
        mode: 'connected',
        browserOnly: true,
        owner,
        ...(voice ? { voice } : {}),
        onStart: () => {
          sound.on = true;
          if (run.current === mine) onSpeaking(who);
        },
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

  // closed any way (X, Esc, another page, the stage gone): the request is given up, her voice stops
  useEffect(
    () => () => {
      asking.current?.abort();
      asking.current = null;
      run.current = null;
      stopSpeakingIfOwner(owner);
    },
    [owner],
  );
  useEffect(() => {
    if (window.matchMedia?.('(pointer: fine)').matches) field.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    if (over) doneRef.current?.focus({ preventScroll: true });
  }, [over]);

  const send = (raw: string) => {
    const text = raw.replace(/\s+/g, ' ').trim();
    if (!text || busy || asking.current) return;
    const at = Date.now();
    if (!canTalkWith(who, loadTownCity().heard, aiStatus().configured)) return;
    const ctx = buildChatContext(who, loadTownProgress(), loadTownLife(), at, undefined, { medium: 'face', place: talkPlace(who) });
    if (!ctx) return;
    mic.cancel();
    hush();
    const ask = new AbortController();
    asking.current = ask;
    const mine = () => asking.current === ask;
    const feeling = moodNow(who, at);
    step({ type: 'ask', text });
    setDraft('');
    let told = false;
    const tell = (words: string) => {
      told = true;
      // (the learner went to another tab meanwhile: it waits behind "Nghe lại")
      if (!document.hidden) void say(words);
    };
    const mute = () => !speechSynthesisSupported() || browserHearsNow() === 'no';
    sendChatMessage(ctx, text, {
      signal: ask.signal,
      turns,
      ...(mendable(feeling) ? { upset: feeling } : {}),
      onSaid: (words) => {
        if (!mine()) return;
        step({ type: 'said', words, shown: mute() });
        tell(words);
      },
    }).then(
      (r) => {
        const face = r.them?.mood ?? 'neutral';
        noteTalk(who, face, r.at);
        if (r.mend === 'ok' || r.mend === 'soft') noteSorry(who, r.mend, r.at + 1);
        if (!mine()) return;
        asking.current = null;
        const words = r.parts.map((m) => m.text).join(' ');
        step({ type: 'done', words, shown: mute(), face, note: r.note?.id ?? null });
        if (!told) tell(words);
      },
      (e: unknown) => {
        if (!mine()) return;
        asking.current = null;
        hush();
        step({ type: 'failed', ...(isAiError(e) ? { message: e.message, code: e.code } : { message: CHAT_UNUSABLE }) });
      },
    );
  };

  /** The talk ends: nothing goes on, the person is let go. True when there is something to look back at. */
  const end = () => {
    if (over) return false;
    asking.current?.abort();
    asking.current = null;
    mic.cancel();
    hush();
    onEnd();
    if (!review.length) return false;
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
  useShortcuts({ replay }, { root });

  if (over) {
    return (
      <div className="talk" ref={root}>
        <h3 className="talk-review-head">Xem lại cuộc nói chuyện</h3>
        {review.length > 0 ? (
          <>
            <p className="meta">Những câu bạn vừa nói mà AI thấy có thể tự nhiên hơn. AI có thể sai.</p>
            <ul className="talk-review">
              {review.map((n) => (
                <li key={n.id} className="chat-fix">
                  <p className="talk-review-mine" lang="en">
                    {n.text}
                  </p>
                  <FixWords text={n.text} fixed={n.fixed} />
                  <FixList mistakes={n.mistakes} />
                  <button type="button" className="btn btn-ghost btn-sm talk-review-drop" onClick={() => dismissWritingNote(n.id)}>
                    Bỏ lỗi này
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="meta">Không còn câu nào để xem lại.</p>
        )}
        <div className="talk-end">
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
          <AiErrorLine message={talk.error.message} code={talk.error.code} onRetry={() => send(talk.mine)} />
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
            <Portrait placeId={who as PlaceId} name={name} size={48} mood={plainFace(talk.face, who)} />
            <div className="talk-theirs-body">
              {talk.shown && (
                <p className="talk-words" lang="en">
                  {talk.theirs}
                </p>
              )}
              <div className="talk-btns">
                {hears !== 'no' && (
                  <button type="button" className={'btn btn-sm' + (playing ? ' is-on' : '')} onClick={() => void (playing ? hush() : replay())} aria-keyshortcuts={replayKeys}>
                    <Icon icon={playing ? Square : Volume2} size={16} />
                    {playing ? 'Dừng' : 'Nghe lại'}
                  </button>
                )}
                {!talk.shown && (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => step({ type: 'show' })}>
                    <Icon icon={Eye} size={16} />
                    Hiện chữ
                  </button>
                )}
                {bye && (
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
          <p className="talk-open">{mic.can ? tl`Mở lời với ${name} bằng tiếng Anh, chuyện gì cũng được. Gõ, hoặc bấm micro rồi nói; đọc lại rồi hãy gửi.` : tl`Mở lời với ${name} bằng tiếng Anh, chuyện gì cũng được.`}</p>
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
          onChange={(e) => setDraft(e.target.value.replace(/\n/g, ' '))}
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
            <Icon icon={mic.listening ? Square : Mic} size={mic.listening ? 14 : 18} />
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

      <details className="how">
        <summary>Nói chuyện kiểu này để làm gì?</summary>
        <div className="stack-sm">
          <p>{tl`Để tập nghĩ và trả lời bằng tiếng Anh. ${name} trả lời qua AI bằng key của bạn, mỗi lần gửi là một lượt gọi. Đóng bảng là cuộc nói chuyện mất, chỉ còn điều ${name} nhớ về bạn và những câu bạn nói chưa đúng.`}</p>
          <p>Đây không phải bài luyện nghe nối âm: giọng trình duyệt đọc rõ từng từ hơn người thật. Micro nhận ra chữ cũng không có nghĩa là bạn phát âm đúng.</p>
        </div>
      </details>
    </div>
  );
}
