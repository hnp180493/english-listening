// "12 tuần gần đây" on Tiến độ: one square a day in three depths (nothing, some, a lot). One day is read under the grid:
// today, until another one is tapped or reached with the arrow keys. The grid is one tab stop.

import { useRef, useState, type KeyboardEvent } from 'react';
import { tl } from '../../i18n';
import { heatCellText, moveHeatFocus, WEEKDAY_SHORT, type HeatCell, type Heatmap } from './progressModel';

const MOVES = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'];

/** Today is read against the goal ("4/30 lượt"), every other day as it was. */
function dayText(c: HeatCell, goal: number): string {
  if (!c.isToday) return heatCellText(c);
  if (c.count === 0) return tl`Hôm nay: chưa luyện, mục tiêu ${goal} lượt`;
  return tl`Hôm nay: ${c.count}/${goal} lượt, ${Math.round((c.correct / c.count) * 100)}% đúng`;
}

/** What the three depths mean; it sits beside the title, so the day read under the grid never pushes it. */
export function CalendarLegend() {
  return (
    <span className="stats-heat-legend" aria-hidden="true">
      <span>Ít</span>
      {[0, 1, 2].map((l) => (
        <i key={l} className={`stats-heat-key is-l${l}`} />
      ))}
      <span>Nhiều</span>
    </span>
  );
}

export default function ActivityCalendar({ heat, goal }: { heat: Heatmap; goal: number }) {
  const cells = heat.columns.flatMap((c) => c.cells);
  const todayIndex = Math.max(
    0,
    cells.findIndex((c) => c.isToday),
  );
  const [picked, setPicked] = useState<string | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  // A stale pick (e.g. after midnight moved the window) falls back to today.
  const pickedIndex = picked ? cells.findIndex((c) => c.day === picked && !c.future) : -1;
  const selected = pickedIndex >= 0 ? pickedIndex : todayIndex;

  const focusCell = (i: number) => {
    setPicked(cells[i]?.day ?? null);
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-heat-index="${i}"]`)?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!MOVES.includes(e.key) || e.altKey || e.ctrlKey || e.metaKey) return; // Alt + ← goes back
    e.preventDefault();
    const next = moveHeatFocus(selected, e.key, cells.length, todayIndex);
    if (next !== selected) focusCell(next);
  };

  return (
    <>
      <div
        ref={gridRef}
        className="stats-heat"
        role="group"
        aria-label="Lịch hoạt động 12 tuần. Dùng phím mũi tên để xem từng ngày."
        onKeyDown={onKeyDown}
      >
        {heat.columns.map((col, ci) =>
          col.monthLabel ? (
            <span
              key={`m-${col.key}`}
              className="stats-heat-month"
              style={{ gridColumn: `${ci + 2} / span ${Math.max(1, Math.min(3, heat.columns.length - ci))}`, gridRow: 1 }}
              aria-hidden="true"
            >
              {col.monthLabel}
            </span>
          ) : null,
        )}
        {WEEKDAY_SHORT.map((d, wd) => (
          <span key={d} className="stats-heat-wd" style={{ gridColumn: 1, gridRow: wd + 2 }} aria-hidden="true">
            {wd % 2 === 0 ? d : ''}
          </span>
        ))}
        {heat.columns.map((col, ci) =>
          col.cells.map((c, wd) => {
            if (c.future) return null;
            const index = ci * 7 + wd;
            const text = heatCellText(c);
            return (
              <button
                key={c.day}
                type="button"
                data-heat-index={index}
                className={
                  `stats-heat-cell is-l${c.level}` +
                  (c.archived ? ' is-archived' : '') +
                  (c.isToday ? ' is-today' : '') +
                  (index === selected ? ' is-selected' : '')
                }
                style={{ gridColumn: ci + 2, gridRow: wd + 2 }}
                tabIndex={index === selected ? 0 : -1}
                aria-label={text}
                aria-pressed={index === selected}
                aria-current={c.isToday ? 'date' : undefined}
                title={text}
                onClick={() => focusCell(index)}
              />
            );
          }),
        )}
      </div>
      <p className="stats-sub stats-heat-day" aria-live="polite">
        {cells[selected] ? dayText(cells[selected], goal) : ''}
      </p>
    </>
  );
}
