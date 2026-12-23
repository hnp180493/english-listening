import { useMemo, useState } from 'react';
import { Check, ChevronRight, CircleHelp, Shuffle, Target, TriangleAlert } from 'lucide-react';
import { Icon } from '../../components/Icon';
import PageHeader from '../../components/PageHeader';
import { hrefFor, navigate } from '../../core/nav';
import { PHENOMENON_INFO } from '../../core/phenomena';
import { ttsSupported } from '../../core/tts';
import { PHENOMENA, type Phenomenon } from '../../core/types';
import type { PairSet } from '../../data/pairs';
import { ROUND_SIZE, nextSet, percent, setMastery, setsForFocus, weakItemIds, type PairsProgress } from './game';
import type { PlayMode } from './PairsPage';
import { tl, tr } from '../../i18n';

export interface SetPickerProps {
  sets: readonly PairSet[];
  focus: Phenomenon | null;
  progress: PairsProgress;
  missingSet: string | null;
  onStart: (mode: PlayMode) => void;
}

/** One set: its name, what it trains, and how many of its sentences are learned once it was played. */
function SetRow({ set, progress, disabled, onStart }: { set: PairSet; progress: PairsProgress; disabled: boolean; onStart: () => void }) {
  const m = setMastery(set, progress);
  const st = progress.sets[set.id];
  const played = !!st && st.plays > 0;
  const label = PHENOMENON_INFO[set.phenomenon].label;
  return (
    <button
      type="button"
      className="list-row pairs-set"
      disabled={disabled}
      onClick={onStart}
      aria-label={
        tl`${set.title}. ${label}, ${set.items.length} câu` +
        (played ? tl`, đã thuộc ${m.mastered}/${m.total}, cao nhất ${percent(st.best)}%` : '') +
        `. ${tr(set.description)}`
      }
    >
      <span className="list-row-body">
        <span className="pairs-set-title">{set.title}</span>
        <span className="pairs-set-meta">
          {label} · {set.items.length} câu
        </span>
      </span>
      <span className="list-row-end pairs-set-end tabular">
        {m.total > 0 && m.mastered === m.total ? <Icon icon={Check} size={18} strokeWidth={2.6} /> : played && m.mastered > 0 && `${m.mastered}/${m.total}`}
        <Icon icon={ChevronRight} size={20} />
      </span>
    </button>
  );
}

export default function SetPicker({ sets, focus, progress, missingSet, onStart }: SetPickerProps) {
  const visible = useMemo(() => setsForFocus(sets, focus), [sets, focus]);
  const available = useMemo(() => PHENOMENA.filter((p) => sets.some((s) => s.phenomenon === p)), [sets]);
  const [now] = useState(() => Date.now());
  const weakIds = useMemo(() => weakItemIds(visible, progress, now), [visible, progress, now]);
  const totals = useMemo(() => {
    let items = 0;
    let mastered = 0;
    for (const s of visible) {
      const m = setMastery(s, progress);
      items += m.total;
      mastered += m.mastered;
    }
    return { items, mastered };
  }, [visible, progress]);
  const played = useMemo(() => sets.some((s) => (progress.sets[s.id]?.plays ?? 0) > 0), [sets, progress]);
  const tts = ttsSupported();
  const focusLabel = focus ? PHENOMENON_INFO[focus].label : null;
  const up = nextSet(visible, progress);
  const upMastery = up ? setMastery(up, progress) : null;

  return (
    <div className="stack-lg page-browse">
      <PageHeader title="Phân biệt âm" subtitle="Nghe một câu, chọn đúng câu bạn nghe được." />

      {!tts && (
        <div className="callout callout-warn" role="alert">
          <Icon icon={TriangleAlert} size={18} />
          <div>
            Trình duyệt này không hỗ trợ đọc giọng nói (Speech Synthesis), nên trò chơi không phát được âm thanh. Hãy mở
            bằng Chrome, Edge hoặc Safari bản mới.
          </div>
        </div>
      )}

      {missingSet && (
        <div className="callout callout-warn" role="alert">
          <Icon icon={TriangleAlert} size={18} />
          <div>{tl`Không tìm thấy bộ “${missingSet}”. Hãy chọn một bộ bên dưới.`}</div>
        </div>
      )}

      {up && upMastery && (
        <section className="pairs-now" aria-labelledby="pairs-now-h">
          <div className="pairs-now-text">
            <h2 id="pairs-now-h">{up.title}</h2>
            <p>{upMastery.mastered > 0 ? tl`${PHENOMENON_INFO[up.phenomenon].label} · đã thuộc ${upMastery.mastered}/${upMastery.total} câu` : tl`${PHENOMENON_INFO[up.phenomenon].label} · ${upMastery.total} câu`}</p>
          </div>
          <button type="button" className="btn btn-primary btn-lg pairs-go" disabled={!tts} onClick={() => onStart({ kind: 'set', setId: up.id })} aria-describedby="pairs-now-h">
            Bắt đầu
          </button>
          <div className="pairs-now-links">
            <button type="button" className="link-btn" disabled={!tts} onClick={() => onStart({ kind: 'mix', focus })}>
              <Icon icon={Shuffle} size={18} />
              {focusLabel ? tl`Trộn ${focusLabel} · ${ROUND_SIZE} câu` : tl`Trộn tất cả · ${ROUND_SIZE} câu`}
            </button>
            {weakIds.length > 0 && (
              <button type="button" className="link-btn" disabled={!tts} onClick={() => onStart({ kind: 'review', itemIds: weakIds })}>
                <Icon icon={Target} size={18} />
                {tl`Luyện câu hay sai (${weakIds.length})`}
              </button>
            )}
          </div>
        </section>
      )}

      <section aria-labelledby="pairs-sets-h">
        <div className="pairs-sets-head">
          <div>
            <h2 id="pairs-sets-h" className="section-title">
              Các bộ luyện
            </h2>
            {totals.mastered > 0 && visible.length > 1 && <p className="meta tabular">{tl`${totals.mastered}/${totals.items} câu đã thuộc`}</p>}
          </div>
          <select
            className="select pairs-focus"
            aria-label="Lọc theo hiện tượng"
            value={focus ?? ''}
            onChange={(e) => {
              const v = e.target.value;
              navigate('pairs', v ? { focus: v } : undefined);
            }}
          >
            <option value="">Mọi hiện tượng</option>
            {available.map((p) => (
              <option key={p} value={p}>
                {PHENOMENON_INFO[p].label}
              </option>
            ))}
          </select>
        </div>

        {visible.length === 0 ? (
          <div className="empty-state">
            <h3>{tl`Chưa có bộ nào cho “${focusLabel ?? ''}”`}</h3>
            <p>Hiện tượng này chưa có bài phân biệt âm.</p>
            <div className="row">
              <a className="btn btn-primary" href={hrefFor('pairs')}>
                Xem tất cả các bộ
              </a>
            </div>
          </div>
        ) : (
          <ul className="pairs-sets" aria-label="Các bộ luyện">
            {visible.map((s) => (
              <li key={s.id}>
                <SetRow set={s} progress={progress} disabled={!tts} onStart={() => onStart({ kind: 'set', setId: s.id })} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <details className="how" open={!played}>
        <summary>
          <Icon icon={CircleHelp} size={18} />
          Cách chơi
        </summary>
        <ul className="stack-sm pairs-howto">
          <li>Mỗi lượt tối đa {ROUND_SIZE} câu. Máy đọc một câu, bạn chọn câu mình nghe được.</li>
          <li>Trả lời xong, bấm từng câu để nghe so sánh và nhận ra chỗ khác.</li>
          <li>Câu sai được hỏi lại trong lượt và được ưu tiên ở lần sau.</li>
          <li>
            Tốc độ đọc chỉnh trong <a href={hrefFor('settings')}>Cài đặt</a>.
          </li>
        </ul>
      </details>
    </div>
  );
}
