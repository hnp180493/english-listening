// One chat of "Nhắn tin" (docs/chat.md): the messages with one person, a box to write in, and the quiet review. Each
// "Gửi" is ONE AI request (core/chat/send.ts); nothing is sent by itself. The learner's bubble gets a small dot when
// the AI noticed something: an amber dot for a real error ("Lỗi cần sửa"), a pink one when it is only a suggestion
// ("Gợi ý, câu này không sai"); the dot opens the card under the bubble. No red marks, no interruption.

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode, type RefObject } from 'react';
import { ArrowLeft, BookHeart, Mic, SendHorizontal, SmilePlus, Square, Trash2, Volume2 } from 'lucide-react';
import { Icon } from '../../components/Icon';
import { isAiError, type AiErrorCode } from '../../core/ai';
import { hasError, reviewMatters } from '../../core/chat/notes';
import { chanceNow } from '../../core/chat/returning';
import { chanceUsed, doneInThread, oldChanceInThread } from '../../core/chat/returningStore';
import { CHAT_UNUSABLE, sendChatMessage } from '../../core/chat/send';
import type { Reaction } from '../../core/chat/reactions';
import { spokenText, textMeansOpened, voiceView } from '../../core/chat/voice';
import { clearChat, dismissWritingNote, openVoices, reactTo, useChatThreads, useWritingNotes } from '../../core/chat/store';
import { MESSAGE_MAX, threadOf } from '../../core/chat/threads';
import type { ChatMsg } from '../../core/chat/types';
import { cityVoice } from '../../core/town/cityVoices';
import { loadTownLife } from '../../core/town/lifeStore';
import { loadTownProgress } from '../../core/town/store';
import { CAST_VOICES } from '../../core/town/voices';
import { speak, stopSpeaking } from '../../core/tts';
import { prefersReducedMotion } from '../../core/motion';
import { AiErrorLine } from '../ai/AiAction';
import { Portrait } from '../town/art';
import type { PlaceId } from '../../data/townWorld';
import { buildChatContext, chatName } from './context';
import ChatPhoto from './ChatPhoto';
import { plainFace } from '../../core/town/faceMood';
import { AT_ONCE, dotsAt, faceChanges, rhythmOf, sameTurn, splitReply, waitEnd, type Rhythm } from '../../core/chat/rhythm';
import { mendable } from '../../core/town/moodEffects';
import { moodNow, noteSorry, sorryResult, useMood } from '../../core/town/moodStore';
import { ADMIN } from '../../core/admin';
import { moodLine } from '../town/moodText';
import { MoodIcon } from '../town/MoodIcon';
import { calmFace } from '../town/moodText';
import { markThreadSeen } from '../../core/chat/pings';
import { chatPhotosOn, takePhoto } from './takePhoto';
import { canChatWith } from './access';
import { FixList, FixWords } from './FixView';
import MemoryView from './MemoryView';
import { MyReaction, ReactionPicker, TheirReaction } from './Reactions';
import { useSpeakIn } from './speakIn';
import { JustShown, VoiceMessage } from './VoiceMessage';
import { markSilent, useHears, useVoiceMessagesOn, voiceMessagesNow } from './voiceOn';
import { tl, tr } from '../../i18n';
import { useLongPressCopy } from './longPress';
import { pendingTurns } from './pendingTurn';
import { visitReview, type ChatVisit } from './visit';

interface Pending {
  text: string;
  /** Their reply so far, as it streams in ('' until the first word: the typing dots). */
  live: string;
  /** The reaction they put on it, and that no text follows it, as soon as the stream says so. */
  react?: Reaction;
  quiet?: boolean;
  /** The stream said it is a voice message: they are recording, no word of it is shown. */
  voice?: boolean;
  error?: { message: string; code?: AiErrorCode };
  /** The turn is stored (its texts' ids); the bubbles type out the rest before the stored messages take over. */
  done?: readonly string[];
  /** When it was sent, and how somebody in their mood answers (core/chat/rhythm). */
  at: number;
  rhythm: Rhythm;
}

/** Outlives the chat on the screen: one left while waiting still tells of a message that failed. */
const onItsWay = pendingTurns<Pending>();

const COUNT_FROM = 240;
/** How long "Đã chép" stays after a long press copied a message. */
const COPIED_MS = 1600;

/** Voice messages heard to their end since the page was loaded (a new listen is all a reload costs). */
const heardHere = new Set<string>();
/** Voice messages shown as text since then because nothing here can speak: they stay text if a voice turns up late. */
const readHere = new Set<string>();

export default function ChatThread({ who, onBack, split = false }: { who: string; onBack: (visit: ChatVisit) => void; split?: boolean }) {
  const threads = useChatThreads();
  const notes = useWritingNotes();
  const msgs = threadOf(threads, who).msgs;
  const name = chatName(who);
  const [draft, setDraft] = useState('');
  const pending = useSyncExternalStore(useCallback((fn: () => void) => onItsWay.watch(who, fn), [who]), () => onItsWay.of(who));
  const setPending = (next: Parameters<typeof onItsWay.set>[1]) => onItsWay.set(who, next);
  /** Admin only (owner 2026-12-19): what the last apology came to, under their answer. */
  const [mended, setMended] = useState<'ok' | 'soft' | null>(null);
  const [openDot, setOpenDot] = useState<string | null>(null);
  /** The message whose reaction picker is open. */
  const [picking, setPicking] = useState<string | null>(null);
  // "Nhân vật nhớ gì về bạn" (./MemoryView) in place of the messages
  const [showMemory, setShowMemory] = useState(false);
  const [visit, setVisit] = useState<ChatVisit>(() => ({ who, reviews: [] }));
  const endRef = useRef<HTMLDivElement>(null);
  // a long press on a message copies it (phones, ./longPress): "Đã chép" shows for a moment above the box
  const [copied, setCopied] = useState<{ ok: boolean; at: number } | null>(null);
  const copyPress = useLongPressCopy((ok) => setCopied({ ok, at: Date.now() }));
  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(null), COPIED_MS);
    return () => window.clearTimeout(t);
  }, [copied]);
  const logRef = useRef<HTMLDivElement>(null);
  /** How far the view sits above the newest message (px): kept when the panel changes size. */
  const fromBottom = useRef(0);
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const busy = !!pending && !pending.error;
  // (a message they answered with no text carries their face itself)
  const lastTurn = [...msgs].reverse().find((m) => m.from === 'them' || m.ended);
  const lastMood = lastTurn?.ended ?? lastTurn?.mood ?? 'neutral';
  // how they feel about the learner (docs/mood.md): the line under the name, the large faces where it changed
  const mood = useMood(who);
  const feels = moodLine(mood);
  const faces = faceChanges(msgs);
  const gone = useMemo(() => new Set(notes.notes.filter((n) => n.gone).map((n) => n.id)), [notes]);
  const voice = CAST_VOICES[who] ?? cityVoice(who) ?? undefined;
  // voice messages (docs/chat.md §15): their words stay out of the page until a listen and "Hiện chữ"
  const voiceOn = useVoiceMessagesOn();
  const hears = useHears();
  const [heard, setHeard] = useState<ReadonlySet<string>>(() => new Set(heardHere));
  /** Whose words were shown just now, and whether that was because nothing sounded. */
  const [shownNow, setShownNow] = useState<Readonly<Record<string, 'asked' | 'silent'>>>({});
  const viewOf = (m: ChatMsg) => (readHere.has(m.id) ? 'text' : voiceView(m, { on: voiceOn, hears, heard: heard.has(m.id) }));
  const show = (id: string, why: 'asked' | 'silent') => {
    setShownNow((s) => ({ ...s, [id]: why }));
    // (nothing sounded: this device's own trouble, another one still has it to listen to)
    if (why === 'silent') readHere.add(id);
    else openVoices(who, [id]);
  };
  // turned off by the learner: the words have been seen, on every machine; no voice on this device: only here
  const seenAsText = msgs.filter((m) => textMeansOpened(m, { on: voiceOn })).map((m) => m.id).join(' ');
  useEffect(() => {
    if (seenAsText) openVoices(who, seenAsText.split(' '));
  }, [who, seenAsText]);
  useEffect(() => {
    if (hears === 'no') for (const m of msgs) if (m.voice && !m.voice.open) readHere.add(m.id);
  }, [hears, msgs]);
  // the mic by Gửi (./speakIn): what the learner says is written into the box, never sent by itself
  const mic = useSpeakIn(setDraft, MESSAGE_MAX);
  // the mic and the voices never run together: on speakers it would write the hidden words into the box
  const stopVoice = useRef<(() => void) | null>(null);
  const hush = () => {
    stopVoice.current?.();
    stopVoice.current = null;
    stopSpeaking();
  };

  // to the newest message: only the list scrolls (scrollIntoView also moved the sheet and the page around it, owner
  // 2026-12-19 "nhắn tin mới thì scroll không ở cuối? làm lệch UI"), again after the frame lays out "Seen" and the dots
  const toEnd = useCallback(() => {
    const log = logRef.current;
    if (!log) return;
    log.scrollTop = log.scrollHeight;
    fromBottom.current = 0;
  }, []);
  useEffect(() => {
    toEnd();
    const r = requestAnimationFrame(toEnd);
    return () => cancelAnimationFrame(r);
  }, [msgs.length, pending, toEnd]);
  // the panel resized (fullscreen, the window, the phone's keyboard, the memory page closed): the messages stay where
  // they were against the newest one, as in a messaging app, instead of jumping
  useEffect(() => {
    const log = logRef.current;
    if (!log) return;
    const keep = () => {
      if (log.clientHeight > 0) fromBottom.current = Math.max(0, log.scrollHeight - log.scrollTop - log.clientHeight);
    };
    const restore = () => {
      if (log.clientHeight > 0) log.scrollTop = log.scrollHeight - log.clientHeight - fromBottom.current;
    };
    // what grows at the end (a reply typed out, "Seen", a photo loading) keeps a view that was at the newest message there
    const stick = () => {
      if (fromBottom.current < 48) log.scrollTop = log.scrollHeight;
    };
    keep();
    log.addEventListener('scroll', keep, { passive: true });
    log.addEventListener('load', stick, true);
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(restore);
    ro?.observe(log);
    const mo = typeof MutationObserver === 'undefined' ? null : new MutationObserver(stick);
    mo?.observe(log, { childList: true, subtree: true, characterData: true });
    return () => {
      log.removeEventListener('scroll', keep);
      log.removeEventListener('load', stick, true);
      ro?.disconnect();
      mo?.disconnect();
    };
  }, []);
  // open on the screen: everything said so far is read here (core/chat/pings: the dots of Chơi, Nhắn tin, the list)
  useEffect(() => {
    const last = msgs[msgs.length - 1];
    if (last) markThreadSeen(who, last.at);
  }, [msgs, who]);
  useEffect(() => {
    if (window.matchMedia?.('(pointer: fine)').matches) fieldRef.current?.focus({ preventScroll: true });
  }, []);

  const send = (text: string, again = false) => {
    const t = text.replace(/\s+/g, ' ').trim();
    if (!t || busy) return;
    mic.cancel();
    const progress = loadTownProgress();
    const life = loadTownLife();
    const at = Date.now();
    if (!canChatWith(who, progress, life, at)) return;
    const built = buildChatContext(who, progress, life, at);
    if (!built) return;
    // photos only when some provider makes pictures and today's are not used up (docs/chat.md §11)
    // an old mistake may come back, one a conversation (docs/chat.md §19)
    const ctx = { ...built, photos: chatPhotosOn(at), ...chanceNow(oldChanceInThread(who, at)) };
    const feeling = moodNow(who, at);
    const turn = { at, rhythm: prefersReducedMotion() ? AT_ONCE : rhythmOf(feeling.mood, feeling.strength) };
    setPending({ text: t, live: '', ...turn });
    setMended(null);
    // ("Thử lại": what was typed while waiting stays in the box)
    if (!again) setDraft('');
    sendChatMessage(ctx, t, {
      ...(mendable(feeling) ? { upset: feeling } : {}),
      onReply: (live) => setPending((p) => (p && !p.error ? { ...p, live } : p)),
      onReaction: (react) => setPending((p) => (p && !p.error ? { ...p, react } : p)),
      voice: voiceMessagesNow(),
      onVoice: () => setPending((p) => (p && !p.error ? { ...p, voice: true } : p)),
      onNoText: () => setPending((p) => (p && !p.error ? { ...p, quiet: true } : p)),
    }).then(
      (r) => {
        chanceUsed(who, r.old);
        void r.reviewed.then((x) => x.old && doneInThread(who));
        // the stored reply is shown by the typing bubble until it has typed it all (TypedText onDone)
        // (no text: nothing to type, the stored message shows the reaction or "Đã xem")
        // (nor for a voice message: it stands there whole)
        setPending((p) => (p && !p.error && r.them && !r.them.voice ? { ...p, live: r.parts.map((m) => m.text).join('\n'), done: r.parts.map((m) => m.id) } : null));
        // they were cross and the learner's words did something: kept, and over everywhere when it was enough
        if (r.mend === 'ok' || r.mend === 'soft') {
          setMended(sorryResult(who, r.mend, r.at + 1));
          noteSorry(who, r.mend, r.at + 1);
        }
        // the reply came with a photo: one picture request now, still from this click on "Gửi"
        if (r.them?.photo) void takePhoto(r.them.id, who, name, r.them.photo.desc);
        // (its review is on its way: the dot appears when it lands, the summary counts it)
        const review = visitReview(r.reviewed);
        setVisit((v) => ({ ...v, reviews: [...v.reviews, review] }));
      },
      (e: unknown) => {
        setPending({ text: t, live: '', ...turn, error: isAiError(e) ? { message: e.message, code: e.code } : { message: CHAT_UNUSABLE } });
      },
    );
  };

  const clear = () => {
    // (a first message that failed: nothing is stored yet, it only leaves the screen)
    if (!msgs.length) return setPending((p) => (p?.error ? null : p));
    if (!window.confirm(tl`Xóa đoạn chat này? Những gì ${name} nhớ về bạn, lỗi viết đã ghi và câu đã lưu để luyện vẫn giữ.`)) return;
    clearChat(who);
    // (a message that failed is part of what is cleared; one on its way still lands: core/chat/turns)
    setPending((p) => (p?.error ? null : p));
  };

  return (
    <div className="chat-thread">
      <header className="chat-head">
        {/* from the memory view: back to the messages; else back to the people (beside them already: none) */}
        {(!split || showMemory) && (
        <button
          type="button"
          className="btn btn-ghost btn-sm btn-icon"
          onClick={() => (showMemory ? setShowMemory(false) : onBack(visit))}
          aria-label={showMemory ? tr('Về đoạn chat') : tr('Về danh sách')}
          title={showMemory ? tr('Về đoạn chat') : tr('Về danh sách')}
        >
          <Icon icon={ArrowLeft} size={18} />
        </button>
        )}
        <Portrait placeId={who as PlaceId} name={name} size={36} mood={busy && !pending?.done && !pending?.quiet ? 'thinking' : calmFace(mood, lastMood)} />
        <div className="chat-head-who">
          <h3 className="chat-head-name">{name}</h3>
        </div>
        <button
          type="button"
          className={'btn btn-ghost btn-sm btn-icon chat-head-clear' + (showMemory ? ' is-on' : '')}
          onClick={() => setShowMemory((s) => !s)}
          aria-pressed={showMemory}
          aria-label={tl`${name} nhớ gì về bạn`}
          title={tl`${name} nhớ gì về bạn`}
        >
          <Icon icon={BookHeart} size={16} />
        </button>
        {(msgs.length > 0 || !!pending?.error) && (
          <button type="button" className="btn btn-ghost btn-sm btn-icon chat-head-clear" onClick={clear} aria-label="Xóa đoạn chat" title="Xóa đoạn chat">
            <Icon icon={Trash2} size={16} />
          </button>
        )}
        {feels && (
          <p className="chat-head-mood" aria-live="polite">
            <MoodIcon mood={mood.mood} size={14} />
            {feels}
          </p>
        )}
      </header>

      {showMemory && <MemoryView who={who} name={name} />}
      <div ref={logRef} hidden={showMemory} className="chat-log" role="log" aria-live="polite" aria-busy={busy} aria-label={tl`Tin nhắn với ${name}`} onClick={pending && !pending.error ? () => setPending((p) => (p ? { ...p, rhythm: AT_ONCE } : p)) : undefined} {...copyPress}>
        {msgs.length === 0 && !pending && (
          <div className="chat-empty">
            <Portrait placeId={who as PlaceId} name={name} size={72} />
            <p>{tl`Nhắn cho ${name} một câu bằng tiếng Anh, như nhắn cho bạn bè.`}</p>
          </div>
        )}
        {msgs.map((m, i) =>
          pending?.done?.includes(m.id) ? null : m.from === 'them' ? (
            <div key={m.id} className={'chat-row is-them' + (faces.has(m.id) ? ' has-face' : '')}>
              {faces.has(m.id) && <Portrait placeId={who as PlaceId} name={name} size={96} mood={plainFace(m.mood, who)} />}
              {viewOf(m) !== 'text' ? (
                <VoiceMessage
                  msg={m}
                  name={name}
                  voice={voice}
                  heard={viewOf(m) === 'heard'}
                  onPlay={(stop) => {
                    mic.cancel();
                    stopVoice.current = stop ?? null;
                  }}
                  onHeard={() => {
                    heardHere.add(m.id);
                    setHeard(new Set(heardHere));
                  }}
                  onSilent={() => {
                    markSilent();
                    show(m.id, 'silent');
                  }}
                  onShow={() => show(m.id, 'asked')}
                />
              ) : (
              <TheirBubble msg={m} name={name} picking={picking === m.id} log={logRef} onPicking={(on) => setPicking((p) => (on ? m.id : p === m.id ? null : p))} onReact={(r) => reactTo(who, m.id, r)}>
                {m.photo && <ChatPhoto msg={m} who={who} name={name} />}
                {shownNow[m.id] && <JustShown msg={m} voice={voice} silent={shownNow[m.id] === 'silent'} onPlay={mic.cancel} />}
              </TheirBubble>
              )}
              {/* one ▶ for an answer sent in pieces, at its last one: it says them all */}
              {!sameTurn(m, msgs[i + 1]) && viewOf(m) === 'text' && (
                <button type="button" className="btn btn-ghost btn-sm btn-icon chat-say" onClick={() => {
                  mic.cancel();
                  void speak(m.voice ? spokenText(m.text) : turnText(msgs, i), { mode: 'connected', voice });
                }} aria-label={tl`Nghe ${name} nói`} title="Nghe">
                  <Icon icon={Volume2} size={15} />
                </button>
              )}
            </div>
          ) : (
            <MyBubble key={m.id} msg={m} name={name} open={openDot === m.id} dismissed={gone.has(m.id)} onToggle={() => setOpenDot((o) => (o === m.id ? null : m.id))} />
          ),
        )}
        {/* they read it and gave nothing back: said, or it would look as if the answer had got lost */}
        {!pending && !!msgs[msgs.length - 1]?.ended && !msgs[msgs.length - 1].react?.r && <p className="chat-seen">Đã xem</p>}
        {pending && (
          <>
            {!pending.done && (
            <div className={'chat-row is-me' + (pending.react ? ' has-react' : '')}>
              <p className={'chat-bubble' + (pending.error ? ' is-failed' : '')} lang="en" data-copy={pending.text}>
                {pending.text}
                {pending.react && <TheirReaction r={pending.react} name={name} />}
              </p>
            </div>
            )}
            {pending.error ? (
              <div className="chat-error">
                <AiErrorLine message={pending.error.message} code={pending.error.code} onRetry={() => send(pending.text, true)} />
              </div>
            ) : pending.quiet ? (
              !pending.react && <p className="chat-seen">Đã xem</p>
            ) : (
              <LiveReply
                key={pending.at}
                text={pending.live}
                final={!!pending.done}
                from={pending.at}
                rhythm={pending.rhythm}
                name={name}
                recording={!!pending.voice}
                onTick={() => {
                  const log = logRef.current;
                  if (log && fromBottom.current < 48) log.scrollTop = log.scrollHeight;
                }}
                onDone={() => setPending((p) => (p?.done ? null : p))}
              />
            )}
          </>
        )}
        {ADMIN && mended && !pending && <p className="chat-mended meta">{mended === 'ok' ? tl`${name} đã hết giận.` : tl`${name} dịu đi một chút, nhưng chưa hết giận.`}</p>}
        <div ref={endRef} className="chat-end" />
      </div>

      <form
        hidden={showMemory}
        className="chat-compose"
        onSubmit={(e) => {
          e.preventDefault();
          send(draft);
        }}
      >
        <textarea
          ref={fieldRef}
          className="textarea chat-field"
          lang="en"
         
          rows={1}
          maxLength={MESSAGE_MAX}
          value={draft}
          placeholder={tr('Viết bằng tiếng Anh…')}
          aria-label={tl`Tin nhắn cho ${name}`}
          autoCapitalize="sentences"
          onChange={(e) => {
            // (the mic writes the whole box again with every word it hears: an edit by hand ends it, or would be undone)
            mic.cancel();
            setDraft(e.target.value.replace(/\n/g, ' '));
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              send(draft);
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
              fieldRef.current?.focus({ preventScroll: true });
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
        {draft.length >= COUNT_FROM && <span className="chat-count meta tabular">{`${draft.length}/${MESSAGE_MAX}`}</span>}
        {copied && (
          <p key={copied.at} className={'chat-copied' + (copied.ok ? '' : ' is-failed')} role="status">
            {copied.ok ? 'Đã chép tin nhắn' : 'Không chép được'}
          </p>
        )}
      </form>
    </div>
  );
}

/**
 * A person's bubble. A tap opens the picker over it; with a mouse or the keyboard the small button beside
 * it does too (shown on hover and focus, there for a screen reader on a phone).
 */
function TheirBubble({ msg, name, picking, log, onPicking, onReact, children }: { msg: ChatMsg; name: string; picking: boolean; log: RefObject<HTMLDivElement | null>; onPicking: (on: boolean) => void; onReact: (r: Reaction) => void; children?: ReactNode }) {
  const body = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const [below, setBelow] = useState(false);
  const r = msg.react?.r || null;
  const toggle = () => {
    // no room over the first message in view: under it
    if (body.current && log.current) setBelow(body.current.getBoundingClientRect().top - log.current.getBoundingClientRect().top < 56);
    onPicking(!picking);
  };
  const back = () => opener.current?.focus({ preventScroll: true });
  return (
    <>
      <div ref={body} className={'chat-them-body' + (r ? ' has-react' : '')}>
        <p
          className="chat-bubble is-pickable"
          lang="en"
          data-copy={msg.text}
          // (words selected with the mouse are no tap; a long press copies and its click is swallowed: ./longPress)
          onClick={() => window.getSelection()?.isCollapsed !== false && toggle()}
        >
          {msg.text}
          {r && <MyReaction r={r} onClick={toggle} />}
        </p>
        {children}
        {picking && (
          <ReactionPicker
            current={r}
            below={below}
            onPick={(x) => {
              onReact(x);
              onPicking(false);
              back();
            }}
            onClose={(refocus) => {
              onPicking(false);
              if (refocus) back();
            }}
          />
        )}
      </div>
      <button ref={opener} type="button" className={'btn btn-ghost btn-sm btn-icon chat-react-open' + (picking ? ' is-open' : '')} onPointerDown={(e) => picking && e.stopPropagation()} onClick={toggle} aria-expanded={picking} aria-label={tl`Thả cảm xúc cho tin của ${name}`} title="Thả cảm xúc">
        <Icon icon={SmilePlus} size={15} />
      </button>
    </>
  );
}

/** The whole answer a message ends (its pieces before it, core/chat/send): what its ▶ says. */
function turnText(msgs: readonly ChatMsg[], i: number): string {
  let from = i;
  while (from > 0 && sameTurn(msgs[from - 1], msgs[from])) from -= 1;
  return msgs.slice(from, i + 1).map((m) => m.text).join(' ');
}

/**
 * Their answer coming in, in the rhythm of their mood (core/chat/rhythm): "Đã xem" and a silence when they are cross, then
 * each text typed out with a pause between. The waits run from "Gửi", so the AI's own time is most of them; a tap on
 * the messages ends them (the rhythm becomes AT_ONCE). Whatever it waits for, something shows: the dots, or "Đã xem".
 */
function LiveReply({ text, final, from, rhythm, name, recording, onTick, onDone }: { text: string; final: boolean; from: number; rhythm: Rhythm; name: string; recording: boolean; onTick: () => void; onDone: () => void }) {
  const parts = splitReply(text);
  const [ms, setMs] = useState(0);
  const [index, setIndex] = useState(0);
  const [pause, setPause] = useState(false);
  useEffect(() => {
    const next = rhythm.wait.find(([until]) => ms < until);
    if (!next) return;
    const t = window.setTimeout(() => setMs(Math.max(next[0], Date.now() - from)), Math.max(0, from + next[0] - Date.now()));
    return () => window.clearTimeout(t);
  }, [ms, rhythm, from]);
  useEffect(() => {
    if (!pause) return;
    const t = window.setTimeout(() => {
      setPause(false);
      setIndex((i) => i + 1);
    }, rhythm.gap);
    return () => window.clearTimeout(t);
  }, [pause, rhythm]);
  // the kept answer can have fewer texts than the streamed one (a photo written as its last line, core/chat/send): the one
  // being waited for is not coming, so everything there is has been typed
  const past = final && index >= parts.length;
  useEffect(() => {
    if (past) onDone();
  }, [past, onDone]);
  const ready = ms >= waitEnd(rhythm);
  const shown = ready ? parts.slice(0, index + 1) : [];
  const last = index >= parts.length - 1;
  const dots = !shown.length ? dotsAt(rhythm, ms) : pause;
  // the text being typed is whole once another follows it or the answer has ended
  const whole = !last ? () => setPause(true) : final ? onDone : undefined;
  return (
    <>
      {rhythm.seen && <p className="chat-seen">Đã xem</p>}
      {shown.map((p, i) => (
        <div key={i} className="chat-row is-them">
          <p className="chat-bubble is-live" lang="en">
            {i < index ? p : <TypedText text={p} cps={rhythm.cps} onTick={onTick} onDone={pause ? undefined : whole} />}
          </p>
        </div>
      ))}
      {dots && (
        <div className="chat-row is-them">
          <p className="chat-bubble chat-typing" aria-label={recording ? tl`${name} đang ghi âm` : tl`${name} đang trả lời`}>
            {recording && <Icon icon={Mic} size={14} />}
            <span />
            <span />
            <span />
          </p>
        </div>
      )}
    </>
  );
}

/** Further behind than this many characters, the typing speeds up to catch up within CATCH_UP_S. */
const TYPE_LAG = 120;
const CATCH_UP_S = 1.5;

/**
 * The reply typed out letter by letter as it arrives: the stream gives whole pieces (Gemini sends a short reply in one
 * or two), so the text is revealed at a reading pace instead of popping in. Purely the display: the text has already
 * arrived. Reduced motion: shown at once. `onDone` once everything given so far is shown.
 */
function TypedText({ text, cps: pace, onTick, onDone }: { text: string; /** Characters typed per second (owner, 2026-12-06: "chữ hiện dần cho dễ thấy"). */ cps: number; onTick?: () => void; onDone?: () => void }) {
  const reduced = useMemo(() => prefersReducedMotion(), []);
  const still = reduced || pace === Infinity;
  const [shown, setShown] = useState(0);
  const shownRef = useRef(shown);
  const tick = useRef(onTick);
  const done = useRef(onDone);
  useEffect(() => {
    tick.current = onTick;
    done.current = onDone;
  });
  useEffect(() => {
    if (still) return;
    const run = { raf: 0, last: performance.now(), carry: 0 };
    const step = (now: number) => {
      const behind = text.length - shownRef.current;
      if (behind <= 0) return;
      const cps = behind > TYPE_LAG ? Math.max(pace, behind / CATCH_UP_S) : pace;
      run.carry += ((now - run.last) / 1000) * cps;
      run.last = now;
      const add = Math.floor(run.carry);
      if (add > 0) {
        run.carry -= add;
        shownRef.current = Math.min(text.length, shownRef.current + add);
        setShown(shownRef.current);
        tick.current?.();
      }
      if (shownRef.current < text.length) run.raf = requestAnimationFrame(step);
    };
    run.raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(run.raf);
  }, [text, still, pace]);
  const length = still ? text.length : shown;
  const caughtUp = length >= text.length;
  useEffect(() => {
    if (caughtUp && onDone) done.current?.();
  }, [caughtUp, onDone]);
  // the bare text, not a fragment: a fragment's text is looked up as a label in English mode
  return text.slice(0, length);
}

/**
 * The learner's bubble: a small dot when the AI noticed something; the dot opens the card under it. A message with a
 * real error keeps the amber dot; one with only suggestions (kind 'style') gets the soft pink dot and says it is not
 * wrong. In a card with both, each suggestion is marked "Gợi ý" and not struck through.
 */
function MyBubble({ msg, name, open, dismissed, onToggle }: { msg: ChatMsg; name: string; open: boolean; dismissed: boolean; onToggle: () => void }) {
  const r = msg.review;
  const has = !dismissed && reviewMatters(msg.text, r);
  const soft = has && !hasError(r);
  return (
    <div className={'chat-row is-me' + (msg.react?.r ? ' has-react' : '')}>
      <div className="chat-mine">
        <p className="chat-bubble" lang="en" data-copy={msg.text}>
          {msg.text}
          {has && (
            <button
              type="button"
              className={'chat-dot' + (soft ? ' is-suggest' : '') + (open ? ' is-open' : '')}
              onClick={onToggle}
              aria-expanded={open}
              aria-label={soft ? 'Xem gợi ý cho câu tự nhiên hơn' : 'Xem lỗi cần sửa'}
              title={soft ? 'Gợi ý, câu này không sai' : 'Lỗi cần sửa'}
            />
          )}
          {msg.react?.r && <TheirReaction r={msg.react.r} name={name} />}
        </p>
        {has && open && r && (
          <div className={'chat-fix' + (soft ? ' is-suggest' : '')}>
            <p className="chat-fix-head">{soft ? 'Gợi ý, câu này không sai' : 'Lỗi cần sửa'}</p>
            <FixWords text={msg.text} fixed={r.fixed} />
            <FixList mistakes={r.mistakes} soft={soft} />
            <div className="chat-fix-foot">
              <span className="meta">AI phát hiện, có thể sai.</span>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => dismissWritingNote(msg.id)}>
                {soft ? 'Bỏ gợi ý này' : 'Bỏ lỗi này'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
