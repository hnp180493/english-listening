import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { ChevronRight, Play, Search } from 'lucide-react';
import { Icon } from '../../components/Icon';
import LoadMore from '../../components/LoadMore';
import { looksVietnamese, sanitizeCustom } from '../../core/dictation/custom';
import { navigate } from '../../core/nav';
import { KEYS, loadJSON } from '../../core/storage';
import type { Level } from '../../core/types';
import { CHUNKS } from '../../data/chunks';
import { SENTENCES } from '../../data/sentences';
import { CUSTOM_EXAMPLES, MAX_CUSTOM_LENGTH, cleanCustomText, filterChunks, filterSentences } from './sources';
import { customItemId, recentCustom, toPercent, type ShadowState } from './store';
import { tl } from '../../i18n';

/** Sentences the learner added in "Chép chính tả" (newest first), minus ones listed elsewhere. */
function loadDictationCustom(exclude: ReadonlySet<string>, limit: number): { id: string; text: string; vi: string }[] {
  try {
    return sanitizeCustom(loadJSON<unknown>(KEYS.customSentences, []))
      .sort((a, b) => b.createdAt - a.createdAt)
      .filter((c) => !exclude.has(customItemId(cleanCustomText(c.text))))
      .slice(0, limit)
      .map((c) => ({ id: c.id, text: c.text, vi: c.vi }));
  } catch {
    return [];
  }
}

type Tab = 'sentences' | 'chunks' | 'custom';

const TABS: { id: Tab; label: string }[] = [
  { id: 'sentences', label: 'Câu luyện' },
  { id: 'chunks', label: 'Cụm từ' },
  { id: 'custom', label: 'Tự nhập' },
];

const LEVELS: { id: Level | 0; label: string }[] = [
  { id: 0, label: 'Mọi độ khó' },
  { id: 1, label: 'Dễ' },
  { id: 2, label: 'Vừa' },
  { id: 3, label: 'Khó' },
];

/** Rows rendered at first, and added by each "Xem thêm". */
const PAGE = 20;

/** What the list was showing: leaving a sentence (×) comes back to the same list, not to its start. */
let last: { tab: Tab; level: Level | 0; query: string; chunkQuery: string; custom: string } = { tab: 'sentences', level: 0, query: '', chunkQuery: '', custom: '' };

function Row({ text, sub, subLang, best, onClick }: { text: ReactNode; sub?: string; subLang?: 'en'; best?: ReactNode; onClick: () => void }) {
  return (
    <li>
      <button type="button" className="list-row shadow-row" onClick={onClick}>
        <span className="list-row-body">
          <span className="shadow-row-text" lang="en">
            {text}
          </span>
          {sub && (
            <span className="shadow-row-sub" lang={subLang}>
              {sub}
            </span>
          )}
        </span>
        <span className="list-row-end">
          {best}
          <Icon icon={ChevronRight} />
        </span>
      </button>
    </li>
  );
}

function SearchField({ id, label, placeholder, value, onChange }: { id: string; label: string; placeholder: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="shadow-search">
      <Icon icon={Search} size={18} />
      <label className="sr-only" htmlFor={id}>
        {label}
      </label>
      <input id={id} type="search" className="input" placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} autoComplete="off" spellCheck={false} />
    </div>
  );
}

function NoMatch({ text, onClear, clear }: { text: string; onClear?: () => void; clear: string }) {
  return (
    <div className="shadow-empty">
      <p>{text}</p>
      {onClear && (
        <button type="button" className="link-btn" onClick={onClear}>
          {clear}
        </button>
      )}
    </div>
  );
}

export default function SourcePicker({ history }: { history: ShadowState }) {
  const pick = (params: { id: string } | { text: string }) => navigate('shadowing', params);
  const uid = useId();
  const [tab, setTab] = useState<Tab>(last.tab);
  const [level, setLevel] = useState<Level | 0>(last.level);
  const [query, setQuery] = useState(last.query);
  const [chunkQuery, setChunkQuery] = useState(last.chunkQuery);
  const [custom, setCustom] = useState(last.custom);
  const [limit, setLimit] = useState(PAGE);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  useEffect(() => {
    last = { tab, level, query, chunkQuery, custom };
  }, [tab, level, query, chunkQuery, custom]);

  const sentences = useMemo(() => filterSentences(SENTENCES, { level, query }), [level, query]);
  const chunks = useMemo(() => filterChunks(CHUNKS, chunkQuery), [chunkQuery]);

  // A new tab, filter or search starts the list from the top again.
  const listKey = `${tab}|${level}|${query}|${chunkQuery}`;
  const [lastListKey, setLastListKey] = useState(listKey);
  if (lastListKey !== listKey) {
    setLastListKey(listKey);
    setLimit(PAGE);
  }

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return; // Alt + ← goes back
    let next = -1;
    if (e.key === 'ArrowRight') next = (i + 1) % TABS.length;
    else if (e.key === 'ArrowLeft') next = (i - 1 + TABS.length) % TABS.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = TABS.length - 1;
    if (next < 0) return;
    e.preventDefault();
    setTab(TABS[next].id);
    tabRefs.current[next]?.focus();
  };

  /** Best score at the end of a row ("82%"); nothing before the first take. */
  const best = (id: string): ReactNode => {
    const item = history[id];
    if (!item) return null;
    const p = toPercent(item.best);
    return (
      <span className="meta" title={tl`Cao nhất ${p}% · ${item.total} lần`}>
        {p}%
      </span>
    );
  };

  const cleanedCustom = cleanCustomText(custom);
  const customOk = /[a-zA-Z]/.test(cleanedCustom);
  const customVi = customOk && looksVietnamese(cleanedCustom);
  const recent = useMemo(() => recentCustom(history, 6), [history]);
  const mine = useMemo(() => loadDictationCustom(new Set(recent.map((r) => r.id)), 6), [recent]);
  const submitCustom = () => {
    if (customOk && !customVi) pick({ text: cleanedCustom });
  };

  return (
    <section aria-label="Chọn câu để luyện">
      <h2 className="section-title">Chọn câu</h2>
      <div className="seg shadow-tabs" role="tablist" aria-label="Nguồn câu">
        {TABS.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              tabRefs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${uid}-tab-${t.id}`}
            aria-controls={`${uid}-panel-${t.id}`}
            aria-selected={tab === t.id}
            tabIndex={tab === t.id ? 0 : -1}
            className="seg-btn"
            onClick={() => setTab(t.id)}
            onKeyDown={(e) => onTabKey(e, i)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'sentences' && (
        <div role="tabpanel" id={`${uid}-panel-sentences`} aria-labelledby={`${uid}-tab-sentences`}>
          <div className="shadow-filters">
            <SearchField id={`${uid}-q`} label="Tìm câu" placeholder="Tìm câu, nghĩa, chủ đề…" value={query} onChange={setQuery} />
            <select className="select shadow-level" aria-label="Lọc theo độ khó" value={level} onChange={(e) => setLevel(Number(e.target.value) as Level | 0)}>
              {LEVELS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>
          {sentences.length === 0 ? (
            <NoMatch
              text={tl`Không có câu nào khớp “${query}”.`}
              clear="Xóa bộ lọc"
              onClear={() => {
                setQuery('');
                setLevel(0);
              }}
            />
          ) : (
            <ul className="list-rows">
              {sentences.slice(0, limit).map((s) => (
                <Row key={s.id} text={s.text} sub={s.vi} best={best(s.id)} onClick={() => pick({ id: s.id })} />
              ))}
            </ul>
          )}
          {sentences.length > limit && <LoadMore onMore={() => setLimit((n) => n + PAGE)} count={limit} />}
        </div>
      )}

      {tab === 'chunks' && (
        <div role="tabpanel" id={`${uid}-panel-chunks`} aria-labelledby={`${uid}-tab-chunks`}>
          <div className="shadow-filters">
            <SearchField id={`${uid}-cq`} label="Tìm cụm từ" placeholder="Tìm: gonna, want to, muốn…" value={chunkQuery} onChange={setChunkQuery} />
          </div>
          {chunks.length === 0 ? (
            <NoMatch
              text={CHUNKS.length === 0 ? 'Chưa có cụm từ nào.' : tl`Không có cụm nào khớp “${chunkQuery}”.`}
              clear="Xóa tìm kiếm"
              onClear={chunkQuery ? () => setChunkQuery('') : undefined}
            />
          ) : (
            <ul className="list-rows">
              {chunks.slice(0, limit).map((c) => (
                <Row
                  key={c.id}
                  text={
                    <>
                      {c.written}
                      <span className="respell-sep" aria-hidden="true">
                        →
                      </span>
                      <span className="respell">{c.spoken}</span>
                    </>
                  }
                  sub={c.example}
                  subLang="en"
                  best={best(c.id)}
                  onClick={() => pick({ id: c.id })}
                />
              ))}
            </ul>
          )}
          {chunks.length > limit && <LoadMore onMore={() => setLimit((n) => n + PAGE)} count={limit} />}
        </div>
      )}

      {tab === 'custom' && (
        <div role="tabpanel" id={`${uid}-panel-custom`} aria-labelledby={`${uid}-tab-custom`} className="shadow-own">
          <label htmlFor={`${uid}-custom`} className="field-label">
            Câu tiếng Anh bạn muốn luyện nói
          </label>
          <textarea
            id={`${uid}-custom`}
            className="textarea"
            rows={3}
            maxLength={MAX_CUSTOM_LENGTH}
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                submitCustom();
              }
            }}
            placeholder="Ví dụ: I'm going to grab a cup of coffee."
            aria-describedby={`${uid}-tip`}
            spellCheck={false}
            autoCapitalize="off"
            lang="en"
          />
          {custom.trim() && !customOk ? (
            <p id={`${uid}-tip`} className="shadow-own-bad" role="alert">
              Hãy nhập một câu tiếng Anh (có chữ cái).
            </p>
          ) : customVi ? (
            <p id={`${uid}-tip`} className="shadow-own-bad" role="alert">
              Câu này có vẻ là tiếng Việt. Máy đọc mẫu và chấm điểm bằng tiếng Anh, nên hãy nhập câu tiếng Anh.
            </p>
          ) : (
            <p id={`${uid}-tip`} className="meta">
              Chép một câu từ phim, podcast hay bài hát bạn thích. Câu 5–12 từ luyện hiệu quả nhất.
            </p>
          )}
          <div className="shadow-own-do">
            <button type="button" className="btn" onClick={submitCustom} disabled={!customOk || customVi} aria-keyshortcuts="Control+Enter" title="Luyện câu này (Ctrl + Enter)">
              <Icon icon={Play} size={15} fill="currentColor" strokeWidth={1.5} />
              Luyện câu này
            </button>
            {custom.length > 0 && (
              <span className="meta">
                {custom.length}/{MAX_CUSTOM_LENGTH}
              </span>
            )}
          </div>

          {recent.length > 0 && (
            <>
              <h3 className="shadow-own-h">Câu bạn tự nhập gần đây</h3>
              <ul className="list-rows">
                {recent.map((r) => (
                  <Row key={r.id} text={r.text} best={best(r.id)} onClick={() => pick({ text: r.text })} />
                ))}
              </ul>
            </>
          )}
          {mine.length > 0 && (
            <>
              <h3 className="shadow-own-h">Câu của tôi (từ Chép chính tả)</h3>
              <ul className="list-rows">
                {mine.map((c) => (
                  <Row key={c.id} text={c.text} sub={c.vi || undefined} onClick={() => pick({ text: c.text })} />
                ))}
              </ul>
            </>
          )}
          <h3 className="shadow-own-h">Gợi ý: bấm để điền</h3>
          <ul className="shadow-examples">
            {CUSTOM_EXAMPLES.map((ex) => (
              <li key={ex}>
                <button type="button" className="link-btn" lang="en" onClick={() => setCustom(ex)}>
                  {ex}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
