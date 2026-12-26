import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Link, Mic, PencilLine, Shuffle, TextCursorInput, TriangleAlert, X } from 'lucide-react';
import type { DecodeResult, Sentence } from '../../core/types';
import { decode } from '../../core/decoder';
import { backLink, backParam } from '../../core/back';
import { hrefFor, navigate, parseHash, useRoute } from '../../core/nav';
import { scrollBehavior } from '../../core/motion';
import { KEYS, loadJSON, saveJSON } from '../../core/storage';
import { SENTENCES } from '../../data/sentences';
import { Icon } from '../../components/Icon';
import PageHeader from '../../components/PageHeader';
import { CAREFUL_RATE, carefulPlan, connectedPlan } from '../../core/playback';
import { speak } from '../../core/tts';
import type { ShortcutAction } from '../../core/shortcuts';
import ShortcutsHelp from '../../components/ShortcutsHelp';
import { useShortcuts } from '../../components/useShortcuts';
import DecodedText from './DecodedText';
import PhenomenaGuide from './PhenomenaGuide';
import { MAX_CUSTOM_LENGTH as SHADOW_TEXT_MAX } from '../shadowing/sources';
import { session } from '../dictation/session';
import { noteShown } from '../../core/dictation/listens';
import { EXAMPLE_SAY, EXAMPLES, EXAMPLES_SHOWN } from './examples';
import {
  addSentenceForDictation,
  addToHistory,
  authoredSay,
  cleanInput,
  decodeLines,
  findBuiltin,
  HISTORY_KEY,
  removeFromHistory,
  sanitizeHistory,
  shareUrl,
  TEXT_MAX,
} from './pageModel';
import './decoder.css';
import { tl } from '../../i18n';
import { copyText } from '../../core/clipboard';

const DEBOUNCE_MS = 250;
const NOTICE_MS = 4500;
/** "Gần đây" appears only once there is a real history (2+ entries) and the input is empty. */
const HISTORY_MIN = 2;
/** Recent texts listed before "Xem cả N". */
const HISTORY_SHOWN = 4;
/** The shared practice keys the page answers while a result is shown (core/shortcuts.ts). */
const SHARED: readonly ShortcutAction[] = ['replay', 'careful'];

const SHORTCUTS = [
  { keys: ['Enter'], text: 'Giải mã' },
  { keys: ['Shift', 'Enter'], text: 'Xuống dòng' },
];

interface Notice {
  kind: 'ok' | 'error';
  text: string;
  url?: string; // shown in a read-only field when copying failed
}

function safeDecode(input: string): DecodeResult {
  try {
    return decodeLines(input, decode);
  } catch {
    return { input, tokens: [], annotations: [], segments: [], spokenText: '' };
  }
}

const hasWords = (text: string) => safeDecode(text).tokens.length > 0;

function loadHistory(): string[] {
  return sanitizeHistory(loadJSON<unknown>(HISTORY_KEY, []));
}

/** Keep the URL (#/decoder?text=…) in step with what is on screen, without a history entry. */
function syncUrl(text: string) {
  try {
    const t = cleanInput(text);
    const { back } = parseHash(window.location.hash).params;
    const next = hrefFor('decoder', { text: t, back });
    if (window.location.hash !== next) window.history.replaceState(window.history.state, '', next);
  } catch {
    // history API unavailable: only the URL is stale
  }
}

export default function DecoderPage() {
  const route = useRoute();
  // #/decoder?text=… preloads a sentence (links from lessons, dictation, shared links)
  const routeText = route.id === 'decoder' ? cleanInput(route.params.text ?? '') : '';
  const [text, setText] = useState(() => routeText);
  const [query, setQuery] = useState(() => routeText);
  const [seenRouteText, setSeenRouteText] = useState(routeText);
  // The field, or the result alone: once a sentence is decoded on purpose (Enter, the button, a sample, a link) the
  // field goes away, so the sentence stands on the page once. While typing, the result is shown live under the field.
  const [typing, setTyping] = useState(() => !hasWords(routeText));
  const [picked, setPicked] = useState<Sentence | null>(null);
  const [history, setHistory] = useState<string[]>(() => {
    const h = loadHistory();
    return routeText ? addToHistory(h, routeText) : h;
  });
  const [allHistory, setAllHistory] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  // Screen-reader summary is only announced after an explicit action (not on every typing pause).
  const [announceFor, setAnnounceFor] = useState<string | null>(() => routeText || null);
  const resultRef = useRef<HTMLElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // A link from another page (#/decoder?text=…) while this page is open: follow it.
  if (routeText !== seenRouteText) {
    setSeenRouteText(routeText);
    if (routeText && routeText !== cleanInput(query)) {
      setText(routeText);
      setQuery(routeText);
      setTyping(!hasWords(routeText));
      setPicked(null);
      setNotice(null);
      setAnnounceFor(routeText);
      setHistory((h) => addToHistory(h, routeText));
    }
  }

  // Live decode while typing (debounced).
  useEffect(() => {
    if (text === query) return;
    const t = window.setTimeout(() => setQuery(text), DEBOUNCE_MS);
    return () => window.clearTimeout(t);
  }, [text, query]);

  // Each change starts from the stored list: another tab may have added to it since this page read it.
  const changeHistory = useCallback((change: (list: string[]) => string[]) => {
    const list = loadHistory();
    const next = change(list);
    if (next === list || saveJSON(HISTORY_KEY, next)) setHistory(next);
    else setHistory(change); // storage is full or blocked: the list still works on this page
  }, []);

  // Notices fade out on their own (a failed copy stays longer so the link can be copied by hand).
  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), notice.url ? NOTICE_MS * 4 : NOTICE_MS);
    return () => window.clearTimeout(t);
  }, [notice]);

  const remember = useCallback((value: string) => changeHistory((h) => addToHistory(h, value)), [changeHistory]);

  // A sentence that came with the link is a recent one too (shown above, stored here).
  useEffect(() => {
    if (!routeText) return;
    const list = loadHistory();
    const next = addToHistory(list, routeText);
    if (next !== list) saveJSON(HISTORY_KEY, next);
  }, [routeText]);

  const result = useMemo(() => safeDecode(query), [query]);

  /** The field or the button just pressed is gone: the keyboard's place is the result now. */
  const goToResult = () =>
    window.requestAnimationFrame(() => {
      const el = resultRef.current;
      if (!el) return;
      if (!document.activeElement || document.activeElement === document.body) el.focus({ preventScroll: true });
      el.scrollIntoView({ behavior: scrollBehavior(), block: 'nearest' });
    });

  /** Show `value` right away (example, random sentence, history row) and remember it. */
  const loadText = (value: string, sentence: Sentence | null = null) => {
    setText(value);
    setQuery(value);
    setTyping(!hasWords(value));
    setPicked(sentence);
    setAnnounceFor(value);
    setNotice(null);
    if (value.trim()) remember(value);
    syncUrl(value);
    setSeenRouteText(cleanInput(value));
    if (value.trim()) goToResult();
  };

  const clearText = () => {
    loadText('');
    textareaRef.current?.focus(); // the "Xóa" button disappears; keep focus somewhere useful
  };

  const decodeNow = () => {
    if (!text.trim()) {
      textareaRef.current?.focus();
      return;
    }
    setQuery(text);
    setTyping(!hasWords(text));
    setAnnounceFor(text);
    setNotice(null);
    remember(text);
    syncUrl(text);
    setSeenRouteText(cleanInput(text));
    goToResult();
  };

  /** Back to the field with its text selected: type or paste over it, or click into it to change a word. */
  const changeText = () => {
    setTyping(true);
    setNotice(null);
    window.requestAnimationFrame(() => {
      textareaRef.current?.focus();
      textareaRef.current?.select();
    });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // Ignore the Enter that confirms an IME composition (Vietnamese/CJK input methods).
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
      e.preventDefault();
      decodeNow();
    }
  };

  const pickRandom = () => {
    if (SENTENCES.length === 0) return;
    let s = SENTENCES[Math.floor(Math.random() * SENTENCES.length)];
    if (SENTENCES.length > 1 && s.text === text) {
      s = SENTENCES[(SENTENCES.indexOf(s) + 1) % SENTENCES.length];
    }
    loadText(s.text, s);
  };

  // ---- practise this sentence elsewhere / share it
  // the sentence the result shows (the textarea may hold a newer draft for a moment)
  const current = cleanInput(query) || cleanInput(text);

  const practiseDictation = () => {
    if (!current) return;
    // A sentence the app already ships (sentence of the day, random pick…) opens as itself:
    // saving a copy into "Câu của tôi" would lose its translation and split its progress.
    const builtinId = findBuiltin(current, SENTENCES);
    if (builtinId) {
      remember(current);
      // its words are on screen here: in Chép chính tả it is not a first listen (core/dictation/listens)
      noteShown(session.listenMemory, builtinId);
      navigate('dictation', { mode: 'normal', id: builtinId });
      return;
    }
    const res = addSentenceForDictation(
      loadJSON<unknown>(KEYS.customSentences, []),
      current,
      Date.now(),
      (t) => safeDecode(t).annotations.length,
    );
    if (res.status === 'error') {
      setNotice({ kind: 'error', text: res.message });
      return;
    }
    if (res.status === 'added' && !saveJSON(KEYS.customSentences, res.list)) {
      setNotice({
        kind: 'error',
        text: 'Không lưu được câu vào “Câu của tôi” (bộ nhớ trình duyệt đầy hoặc bị chặn). Hãy xóa bớt dữ liệu rồi thử lại.',
      });
      return;
    }
    remember(current);
    navigate('dictation', { mode: 'custom', id: res.id });
  };

  const practiseShadowing = () => {
    if (!current) return;
    // Shadowing keeps at most SHADOW_TEXT_MAX characters and would silently drop the rest.
    if (current.length > SHADOW_TEXT_MAX) {
      setNotice({
        kind: 'error',
        text: tl`Câu quá dài để nói nhại (tối đa ${SHADOW_TEXT_MAX} ký tự). Hãy tách thành câu ngắn hơn.`,
      });
      return;
    }
    remember(current);
    const here = parseHash(window.location.hash);
    navigate('shadowing', { text: current, back: backParam('shadowing', { ...here, params: { ...here.params, text: current } }) });
  };

  const share = async () => {
    if (!current) return;
    const url = shareUrl(window.location, current);
    const ok = await copyText(url);
    setNotice(
      ok
        ? {
            kind: 'ok',
            text: 'Đã sao chép liên kết. Dán vào tin nhắn để gửi cho bạn bè.',
          }
        : {
            kind: 'error',
            text: 'Không sao chép tự động được. Hãy sao chép liên kết dưới đây:',
            url,
          },
    );
  };

  const forget = (item: string) => changeHistory((h) => removeFromHistory(h, item));
  const clearHistory = () => {
    changeHistory(() => []);
    textareaRef.current?.focus(); // the history block disappears with its buttons
  };

  const trimmed = query.trim();
  const hasInput = text.trim().length > 0;
  const hasTokens = result.tokens.length > 0;
  const showField = typing || !hasTokens;
  const stale = text !== query;
  const spokenLine =
    result.spokenText.trim() ||
    result.segments
      .map((s) => s.spoken)
      .join(' ')
      .trim() ||
    trimmed;
  // the meaning of a sentence the app ships, however it got here (picked at random, a link from another page)
  const vi = useMemo(() => {
    if (picked && picked.text === query) return picked.vi;
    const id = findBuiltin(query, SENTENCES);
    return SENTENCES.find((s) => s.id === id)?.vi ?? null;
  }, [picked, query]);
  // "Nghe" speaks the connected version: an authored `say` (built-in sentence / example), else the decoder's speakText
  const say = authoredSay(query, EXAMPLE_SAY, picked && picked.text === query ? picked : null, SENTENCES);
  const announcement =
    announceFor !== null && announceFor === query && !stale && trimmed
      ? hasTokens
        ? tl`Nghe như: ${spokenLine}. ${result.annotations.length} biến âm.`
        : 'Không tìm thấy từ tiếng Anh nào để phân tích.'
      : '';

  // The shared practice keys, only while a decoded result is shown: the same as ListenPair's "Nghe" (connected) and
  // "Rõ từng từ" (the written sentence, slowly). They work in the textarea too (the root lets the plain Esc in).
  useShortcuts({
    replay: () => {
      if (!trimmed || !hasTokens) return false;
      const fast = connectedPlan(query, result, say);
      void speak(fast.text, { rate: fast.rate, mode: fast.mode });
    },
    careful: () => {
      if (!trimmed || !hasTokens) return false;
      const slow = carefulPlan(query, CAREFUL_RATE);
      void speak(slow.text, { rate: slow.rate, mode: slow.mode });
    },
  }, { root: textareaRef });

  const showHistory = !hasInput && history.length >= HISTORY_MIN;
  const recent = allHistory ? history : history.slice(0, HISTORY_SHOWN);
  const random = SENTENCES.length > 0 && (
    <button type="button" className="link-btn" onClick={pickRandom}>
      <Icon icon={Shuffle} size={18} />
      Câu ngẫu nhiên
    </button>
  );

  return (
    <div className="stack-lg page-focus dec">
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      <PageHeader
        title="Giải mã câu"
        back={backLink(route.params) ?? undefined}
        subtitle="Dán một câu tiếng Anh, xem khi nói nhanh nó được nối âm thế nào."
        help={<ShortcutsHelp shared={SHARED} items={SHORTCUTS} />}
      />

      {showField ? (
        <section className="dec-input" aria-label="Nhập câu">
          <label htmlFor="dec-text" className="sr-only">
            Câu tiếng Anh
          </label>
          <div className="dec-field">
            <textarea
              id="dec-text"
              ref={textareaRef}
              className="textarea dec-textarea"
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setTyping(true);
              }}
              onKeyDown={onKeyDown}
              onBlur={() => {
                if (text.trim() && text === query) remember(text);
              }}
              placeholder="Nhập câu tiếng Anh…"
              rows={2}
              maxLength={TEXT_MAX}
              lang="en"
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              aria-keyshortcuts="Enter"
            />
            {hasInput && (
              <button type="button" className="btn btn-ghost btn-sm btn-icon dec-clear" onClick={clearText} aria-label="Xóa" title="Xóa câu">
                <Icon icon={X} size={18} />
              </button>
            )}
          </div>
          <div className="dec-row">
            <button type="button" className="btn btn-primary dec-go" onClick={decodeNow}>
              Giải mã
            </button>
            {random}
          </div>
        </section>
      ) : (
        <div className="dec-row dec-again">
          <button type="button" className="link-btn" onClick={changeText}>
            <Icon icon={TextCursorInput} size={18} />
            Đổi câu
          </button>
          {random}
        </div>
      )}

      {trimmed && (
        <section
          ref={resultRef}
          tabIndex={-1}
          className={'dec-result' + (showField ? ' is-under' : '') + (stale ? ' is-stale' : '')}
          aria-busy={stale}
          aria-labelledby="dec-result-h"
        >
          <h2 id="dec-result-h" className="sr-only">
            Kết quả giải mã
          </h2>
          {hasTokens ? (
            <>
              <DecodedText key={query} text={query} result={result} vi={vi} say={say} go={!showField} />

              <div className="dec-row dec-next" role="group" aria-label="Luyện tiếp với câu này">
                <button type="button" className="link-btn" onClick={practiseDictation} title="Thêm vào “Câu của tôi” rồi mở phần Chép chính tả">
                  <Icon icon={PencilLine} size={18} />
                  Chép câu này
                </button>
                <button type="button" className="link-btn" onClick={practiseShadowing} title="Nghe rồi nói theo, ghi âm để so sánh">
                  <Icon icon={Mic} size={18} />
                  Nói nhại câu này
                </button>
                <button type="button" className="link-btn" onClick={() => void share()} title="Sao chép liên kết mở đúng câu này">
                  <Icon icon={Link} size={18} />
                  Chia sẻ liên kết
                </button>
              </div>
              <div role="status" aria-live="polite">
                {notice && (
                  <div className={'dec-line dec-notice' + (notice.kind === 'ok' ? '' : ' is-warn')}>
                    {notice.kind === 'error' && <Icon icon={TriangleAlert} size={16} />}
                    <span>{notice.text}</span>
                    {notice.url && (
                      <input
                        className="input"
                        readOnly
                        value={notice.url}
                        aria-label="Liên kết chia sẻ"
                        onFocus={(e) => e.currentTarget.select()}
                      />
                    )}
                  </div>
                )}
              </div>
            </>
          ) : (
            <p className="dec-line">Không tìm thấy từ tiếng Anh nào để phân tích. Hãy thử một câu khác.</p>
          )}
        </section>
      )}

      {showHistory && (
        <section aria-labelledby="dec-history-label">
          <div className="dec-head">
            <h2 className="section-title" id="dec-history-label">
              Gần đây
            </h2>
            <button type="button" className="link-btn is-muted" onClick={clearHistory}>
              Xóa lịch sử
            </button>
          </div>
          <ul className="list-rows" aria-labelledby="dec-history-label">
            {recent.map((h) => (
              <li key={h}>
                <div className="list-row dec-recent">
                  <button type="button" className="dec-open" lang="en" onClick={() => loadText(h)}>
                    {h}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm btn-icon dec-forget"
                    onClick={() => forget(h)}
                    aria-label={tl`Xóa khỏi lịch sử: ${h}`}
                    title="Xóa khỏi lịch sử"
                  >
                    <Icon icon={X} size={16} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
          {recent.length < history.length && (
            <button type="button" className="link-btn" onClick={() => setAllHistory(true)}>
              {tl`Xem cả ${history.length}`}
            </button>
          )}
        </section>
      )}

      {!hasInput && (
        <section aria-labelledby="dec-examples-label">
          <h2 className="section-title" id="dec-examples-label">
            Thử câu mẫu
          </h2>
          <ul className="list-rows" aria-labelledby="dec-examples-label">
            {EXAMPLES.slice(0, EXAMPLES_SHOWN).map((ex) => (
              <li key={ex}>
                <button type="button" className="list-row dec-example" lang="en" onClick={() => loadText(ex)}>
                  {ex}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <PhenomenaGuide />
    </div>
  );
}
