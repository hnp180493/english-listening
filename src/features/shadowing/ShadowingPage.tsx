// "Nói nhại": pick a sentence (a page), then hear it, say it and compare (a session, PracticePanel).

import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, CircleHelp, Eye, EyeOff, TriangleAlert } from 'lucide-react';
import BigSentence from '../../components/BigSentence';
import { Icon } from '../../components/Icon';
import PageHeader from '../../components/PageHeader';
import SessionScreen from '../../components/session/SessionScreen';
import ShortcutsHelp from '../../components/ShortcutsHelp';
import { decode } from '../../core/decoder';
import { backLink } from '../../core/back';
import { hrefFor, useRoute } from '../../core/nav';
import { enrolSeen, makeCardId } from '../../core/review';
import { microphoneSupported, secureContextOk, speechRecognitionSupported } from '../../core/speech';
import { loadStats } from '../../core/stats';
import { KEYS, loadJSON, saveJSON } from '../../core/storage';
import { ttsSupported } from '../../core/tts';
import { CHUNKS } from '../../data/chunks';
import { SENTENCES } from '../../data/sentences';
import PracticePanel from './PracticePanel';
import PrivacyNote from './PrivacyNote';
import { newestAttempt, shouldEnrolTake } from './reviewHook';
import { shadowKeys } from './shortcuts';
import SourcePicker from './SourcePicker';
import { missedToday, nextItemId, resolveSource, suggestSentence } from './sources';
import { loadShadowing, type ShadowState } from './store';
import './shadowing.css';

const HOWTO: { title: string; text: string }[] = [
  { title: 'Nghe câu mẫu', text: 'Xem chỗ các từ dính vào nhau.' },
  { title: 'Nói từng cụm', text: 'Máy đọc cụm ngắn, bạn nhắc lại.' },
  { title: 'Ghi âm cả câu', text: 'Máy chấm từng từ và chỉ chỗ vấp.' },
];

/** The three steps of one sentence, named at the end of the session's bar. */
const STEPS = ['Nghe mẫu', 'Nói theo', 'So sánh'] as const;

/** The next sentence to practise: one action. */
function Suggestion({ history }: { history: ShadowState }) {
  const [now] = useState(() => Date.now());
  const missed = useMemo(() => missedToday(SENTENCES, history, loadStats().attempts, now), [history, now]);
  const suggestion = useMemo(() => missed ?? suggestSentence(SENTENCES, history), [missed, history]);
  const result = useMemo(() => (suggestion ? decode(suggestion.text) : null), [suggestion]);
  if (!suggestion || !result) return null;
  return (
    <section aria-labelledby="shadow-suggest-title">
      <h2 id="shadow-suggest-title" className="section-title">
        {missed ? 'Câu bạn chép sai hôm nay' : 'Câu nên luyện tiếp'}
      </h2>
      <BigSentence result={result} size="sm" className="shadow-suggest" />
      <p className="shadow-suggest-vi">{suggestion.vi}</p>
      <a className="btn btn-primary btn-lg shadow-go" href={hrefFor('shadowing', { id: suggestion.id })}>
        Bắt đầu luyện câu này
        <Icon icon={ArrowRight} size={19} />
      </a>
    </section>
  );
}

/** Rendered only when something is missing: everything supported means nothing to say. */
function SupportWarning() {
  const [support] = useState(() => ({
    tts: ttsSupported(),
    sr: speechRecognitionSupported(),
    mic: microphoneSupported(),
    secure: secureContextOk(),
  }));
  const notes: string[] = [];
  if (!support.tts) notes.push('Trình duyệt này không có giọng đọc mẫu.');
  if (!support.secure) notes.push('Trang không chạy qua HTTPS nên trình duyệt chặn micro. Hãy mở bằng https:// hoặc localhost.');
  else if (!support.mic) notes.push('Trình duyệt này không cho ghi âm.');
  if (!support.sr) {
    notes.push('Không có nhận dạng giọng nói (thường gặp trên Firefox): bạn vẫn ghi âm và tự chấm. Dùng Chrome hoặc Edge để được chấm tự động.');
  }
  if (notes.length === 0) return null;
  return (
    <div className="callout callout-warn" role="status">
      <Icon icon={TriangleAlert} size={16} />
      <div className="stack-sm">
        {notes.map((n) => (
          <p key={n}>{n}</p>
        ))}
      </div>
    </div>
  );
}

export default function ShadowingPage() {
  const route = useRoute();
  const source = useMemo(() => resolveSource(route.params, SENTENCES, CHUNKS), [route.params]);
  const [history, setHistory] = useState<ShadowState>(loadShadowing);
  const onSaved = useCallback(
    (s: ShadowState) => {
      setHistory(s);
      // A weak take of a built-in sentence enrols its dictation card (never graded; a no-op when it exists).
      try {
        if (source && shouldEnrolTake(source, newestAttempt(s, source.itemId))) {
          enrolSeen(makeCardId('dict', source.itemId));
        }
      } catch {
        // review scheduling is best effort
      }
    },
    [source],
  );
  const nextId = source ? nextItemId(source.itemId, SENTENCES, CHUNKS) : null;
  const back = useMemo(() => backLink(route.params), [route.params]);
  const wanted = !!(route.params.id || route.params.text);
  const fresh = Object.keys(history).length === 0;
  const [done, setDone] = useState(0); // steps of the open sentence behind the learner (PracticePanel)
  /** Nghe trước, ẩn chữ: the written text stays hidden until the learner shows it. */
  const [blind, setBlind] = useState<boolean>(() => loadJSON<boolean>(KEYS.shadowBlind, false) === true);
  useEffect(() => {
    saveJSON(KEYS.shadowBlind, blind);
  }, [blind]);

  if (source) {
    const keys = shadowKeys({ speak: ttsSupported(), record: microphoneSupported() || speechRecognitionSupported(), next: !!nextId, back: back?.label });
    return (
      <SessionScreen
        title="Nói nhại"
        exitHref={back?.href ?? hrefFor('shadowing')}
        exitLabel={back?.label ?? 'Chọn câu khác'}
        steps={{ total: STEPS.length, done, open: true }}
        count={STEPS[Math.min(done, STEPS.length - 1)]}
        tools={
          done < 2 && (
            <button
              type="button"
              className="link-btn is-muted"
              onClick={() => setBlind((b) => !b)}
              aria-pressed={blind}
              title={blind ? 'Hiện chữ' : 'Ẩn chữ: nghe trước, chữ hiện khi bạn bấm'}
            >
              <Icon icon={blind ? Eye : EyeOff} size={18} />
              {blind ? 'Hiện chữ' : 'Ẩn chữ'}
            </button>
          )
        }
        help={<ShortcutsHelp look="text" {...keys} />}
      >
        <PracticePanel
          key={`${source.itemId}|${source.text}`}
          source={source}
          item={history[source.itemId]}
          nextId={nextId}
          back={back}
          firstTime={fresh}
          blind={blind}
          onStage={setDone}
          onSaved={onSaved}
        />
      </SessionScreen>
    );
  }

  return (
    <div className="stack-lg page-focus">
      <PageHeader title="Nói nhại" subtitle="Nghe, nói theo, so sánh. Nói được chỗ nối âm là nghe ra chúng." />

      {wanted && (
        <p className="callout callout-warn" role="status">
          <Icon icon={TriangleAlert} size={16} />
          <span>Không tìm thấy câu được yêu cầu. Hãy chọn một câu khác trong danh sách bên dưới.</span>
        </p>
      )}

      <Suggestion history={history} />
      <SupportWarning />

      {/* over the list, not under it: the list grows as it is scrolled and has no foot to reach */}
      <details className="how">
        <summary>
          <Icon icon={CircleHelp} size={18} />
          Nói nhại là gì?
        </summary>
        <div className="stack-sm">
          <p>
            Nghe câu mẫu (giọng máy) rồi <b>nói theo y hệt</b>: cùng nhịp, cùng chỗ nối âm. Miệng nói được thì tai sẽ nghe ra.
          </p>
          <ol className="shadow-howto">
            {HOWTO.map((h) => (
              <li key={h.title}>
                <b>{h.title}.</b> <span className="muted">{h.text}</span>
              </li>
            ))}
          </ol>
          <PrivacyNote recognition={speechRecognitionSupported()} />
        </div>
      </details>

      <SourcePicker history={history} />
    </div>
  );
}
