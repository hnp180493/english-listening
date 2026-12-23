import { useMemo, useState } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { Icon } from '../../components/Icon';
import LoadMore from '../../components/LoadMore';
import PlayButton from '../../components/PlayButton';
import Segmented from '../../components/Segmented';
import { PHENOMENON_INFO } from '../../core/phenomena';
import { CONNECTED_TITLE, naturalRate } from '../../core/playback';
import { cardStatus, type CardState, type CardStatus } from '../../core/srs';
import { PHENOMENA, type Chunk, type Phenomenon } from '../../core/types';
import { STATUS_LABEL } from './labels';
import { inFocus, isQuestionStarter, QUESTION_FOCUS, type FocusKey } from './focus';
import { dueInfo, sortChunks } from './listStats';
import PhraseText from './PhraseText';
import { tl, tr } from '../../i18n';

/** Rows rendered at first, and added by each "Xem thêm". */
const PAGE = 30;

function fold(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[‘’]/g, "'");
}

type StatusFilter = CardStatus | 'all';

export interface ChunkListProps {
  chunks: readonly Chunk[];
  cards: Readonly<Record<string, CardState | undefined>>;
  now: number;
  onReset: () => void;
  /** Start a focus session for one phenomenon ("Luyện nhóm này"). */
  onPractice: (p: FocusKey) => void;
}

export default function ChunkList({ chunks, cards, now, onReset, onPractice }: ChunkListProps) {
  const [query, setQuery] = useState('');
  const [phenomenon, setPhenomenon] = useState<FocusKey | ''>('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [limit, setLimit] = useState(PAGE);

  const sorted = useMemo(() => sortChunks(chunks, cards, 'rank'), [chunks, cards]);

  const present = useMemo(() => {
    const set = new Set<Phenomenon>();
    for (const c of chunks) for (const p of c.phenomena) set.add(p);
    return PHENOMENA.filter((p) => set.has(p));
  }, [chunks]);
  const hasQuestions = useMemo(() => chunks.some(isQuestionStarter), [chunks]);

  const counts = useMemo(() => {
    const out: Record<CardStatus, number> = { new: 0, learning: 0, mature: 0 };
    for (const c of chunks) out[cardStatus(cards[c.id])] += 1;
    return out;
  }, [chunks, cards]);

  const filtered = useMemo(() => {
    const q = fold(query.trim());
    return sorted.filter((c) => {
      if (phenomenon && !inFocus(c, phenomenon)) return false;
      if (statusFilter !== 'all' && cardStatus(cards[c.id]) !== statusFilter) return false;
      if (!q) return true;
      // the meaning as shown (English mode searches the English meaning)
      return [c.written, c.spoken, tr(c.meaning ?? ''), c.example].some((f) => fold(f ?? '').includes(q));
    });
  }, [sorted, query, phenomenon, statusFilter, cards]);

  // A new filter starts the list from the top again.
  const filterKey = `${query}|${phenomenon}|${statusFilter}`;
  const [lastKey, setLastKey] = useState(filterKey);
  if (lastKey !== filterKey) {
    setLastKey(filterKey);
    setLimit(PAGE);
  }

  if (chunks.length === 0) {
    return (
      <div className="empty-state">
        <h2>Chưa có cụm từ nào</h2>
        <p>Danh sách cụm từ đang được cập nhật. Bạn quay lại sau nhé.</p>
      </div>
    );
  }

  const hasStarted = counts.learning + counts.mature > 0;
  const anyFilter = query.trim() !== '' || phenomenon !== '' || statusFilter !== 'all';
  const shown = filtered.slice(0, limit);

  return (
    <div className="stack">
      <div className="toolbar drill-list-tools">
        <label className="toolbar-grow drill-search">
          <Icon icon={Search} size={17} className="drill-search-icon" />
          <input
            className="input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm cụm từ, nghĩa…"
            aria-label="Tìm cụm từ"
          />
        </label>
        <Segmented
          ariaLabel="Lọc theo trạng thái"
          value={statusFilter}
          onChange={setStatusFilter}
          className="drill-status-tabs"
          options={(['all', 'new', 'learning', 'mature'] as const).map((s) => ({
            value: s,
            label: s === 'all' ? 'Tất cả' : STATUS_LABEL[s],
            // Progress counts only: "Mới 192" or "Tất cả 192" is no information.
            count: s === 'learning' || s === 'mature' ? counts[s] : undefined,
          }))}
        />
        {present.length > 0 && (
          <div className="toolbar-end drill-list-end">
            <select
              className="select drill-ph-select"
              aria-label="Lọc theo hiện tượng"
              value={phenomenon}
              onChange={(e) => setPhenomenon(e.target.value as FocusKey | '')}
            >
              <option value="">Mọi hiện tượng</option>
              {present.map((p) => (
                <option key={p} value={p}>
                  {PHENOMENON_INFO[p].label}
                </option>
              ))}
              {hasQuestions && <option value={QUESTION_FOCUS}>Đầu câu hỏi</option>}
            </select>
            {phenomenon && (
              <button type="button" className="btn btn-primary" onClick={() => onPractice(phenomenon)}>
                Luyện nhóm này
              </button>
            )}
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <p>Không tìm thấy cụm nào phù hợp với bộ lọc.</p>
          {anyFilter && (
            <div className="row">
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  setQuery('');
                  setPhenomenon('');
                  setStatusFilter('all');
                }}
              >
                Xóa bộ lọc
              </button>
            </div>
          )}
        </div>
      ) : (
        <ul className="list-rows" aria-label="Danh sách cụm từ">
          {shown.map((c) => {
            const st = cards[c.id];
            const due = st ? dueInfo(st, now) : null;
            const isDue = due?.tone === 'due' || due?.tone === 'overdue';
            return (
              <li key={c.id}>
                <div className="list-row drill-row">
                  <PlayButton text={c.ttsText} rate={naturalRate()} mode="connected" variant="bare" ariaLabel={tl`Nghe: ${c.written}`} title={CONNECTED_TITLE} />
                  <PhraseText chunk={c} />
                  {isDue && <span className="list-row-end meta">Đến hạn</span>}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {filtered.length > shown.length && (
        <LoadMore onMore={() => setLimit((n) => n + PAGE)} count={shown.length} />
      )}

      {hasStarted && (
        <div>
          <button
            type="button"
            className="link-btn is-muted"
            onClick={() => {
              if (window.confirm(tr('Xóa toàn bộ tiến độ học cụm từ? Thao tác này không hoàn tác được.'))) onReset();
            }}
          >
            <Icon icon={RotateCcw} size={17} />
            Đặt lại tiến độ cụm từ
          </button>
        </div>
      )}
    </div>
  );
}
