// Admin mode only (core/admin.ts): a slider for how fast the game's clock runs, in the stage's settings popover
// (owner, 2026-12-11: to watch the day and night look). It scales the game's time and what reads it (core/town/
// gameClock.ts); talks, audio, real-second countdowns and movement stay on the real time. Not stored: a reload is 1×.

import { useEffect, useState, useSyncExternalStore } from 'react';
import { ADMIN } from '../../core/admin';
import { onTimeScale, setTimeScale, TIME_SCALES, timeScale } from '../../core/town/gameClock';
import { gameMinutes } from '../../core/town/sky';
import { tr } from '../../i18n';
import './adminTimeScale.css';

const clock = (): string => {
  const m = Math.floor(gameMinutes(Date.now()));
  return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};

export default function AdminTimeScale() {
  const mult = useSyncExternalStore(onTimeScale, timeScale);
  const [label, setLabel] = useState(clock);
  useEffect(() => {
    const id = window.setInterval(() => setLabel(clock()), 250);
    return () => window.clearInterval(id);
  }, []);
  if (!ADMIN) return null;
  const idx = Math.max(0, TIME_SCALES.indexOf(mult));
  return (
    <fieldset className="town-set-group ats">
      <legend className="town-set-legend">Tốc độ thời gian (admin)</legend>
      <div className="ats-head">
        <span className="ats-clock">{label}</span>
        <span className="ats-mult">{mult === 0 ? 'Tạm dừng' : `${mult}×`}</span>
      </div>
      <input
        className="ats-range"
        type="range"
        min={0}
        max={TIME_SCALES.length - 1}
        step={1}
        value={idx}
        aria-label="Tốc độ thời gian"
        aria-valuetext={mult === 0 ? tr('Tạm dừng') : `${mult}×`}
        onChange={(e) => setTimeScale(TIME_SCALES[Number(e.target.value)])}
      />
      <div className="ats-ticks" aria-hidden="true">
        {TIME_SCALES.map((s) => (
          <span key={s}>{s === 0 ? '⏸' : String(s)}</span>
        ))}
      </div>
      <p className="town-set-sub">Chỉ đồng hồ trò chơi và những gì đọc nó chạy nhanh (trời, đèn, giờ sinh hoạt, hạn gọi lại). Hội thoại, âm thanh, đếm ngược theo giây thật, đi lại không đổi. Tải lại trang là về 1×.</p>
    </fieldset>
  );
}
