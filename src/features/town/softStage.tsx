// The 3D town on a machine without a graphics card (core/town/soft3d.ts): the page's mode, the offer on the list
// page ("Vẫn thử vẽ 3D"), and the stage's check of its first seconds: the frames a second written down per place, and
// one quiet notice suggesting the list when they stay very low. Never a silent switch.

import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { Icon } from '../../components/Icon';
import Segmented from '../../components/Segmented';
import { recordSoftFps, setSoft3dOn, SOFT_SLOW_FPS, type SoftPlace } from '../../core/town/soft3d';
import { tl } from '../../i18n';
import { useSoft3d } from './softMode';
import { webglSupport } from './three/webgl';
import './softStage.css';

/** Only on a machine whose 3D is drawn by the CPU: the town or the list, and the way back to the list. */
export function SoftSwitch({ variant }: { variant: 'settings' | 'pop' }) {
  const soft = useSoft3d();
  if (webglSupport() !== 'software') return null;
  if (variant === 'pop') {
    return soft.on ? (
      <button type="button" className="soft-back" onClick={() => setSoft3dOn(false)}>
        Quay lại dạng danh sách
      </button>
    ) : null;
  }
  return (
    <div className="set-row">
      <span className="set-row-text">
        <span className="set-label">Vẽ 3D bằng CPU</span>
        <span className="set-hint">Máy này không có card đồ họa, nên thị trấn mặc định hiện dạng danh sách. Bật thì thử vẽ 3D ở mức nhẹ nhất; chậm quá thì tắt. Chỉ lưu trên máy này.</span>
      </span>
      <Segmented
        ariaLabel="Vẽ 3D bằng CPU"
        value={soft.on ? 'on' : 'off'}
        onChange={(v) => setSoft3dOn(v === 'on')}
        options={[
          { value: 'off', label: 'Danh sách' },
          { value: 'on', label: 'Vẽ 3D' },
        ]}
      />
    </div>
  );
}

/** On the list page of a machine without a graphics card: what it means, and the one way to try the world. */
export function SoftOffer({ city = false }: { city?: boolean }) {
  return (
    <div className="soft-offer">
      <p className="soft-offer-text">
        {city
          ? 'Máy này không có card đồ họa: trình duyệt vẽ 3D bằng CPU nên thành phố sẽ chậm, có khi giật. Muốn thì cứ thử, đồ họa tự xuống mức nhẹ nhất.'
          : 'Máy này không có card đồ họa: trình duyệt vẽ 3D bằng CPU nên thị trấn sẽ chậm, có khi giật. Muốn thì cứ thử, đồ họa tự xuống mức nhẹ nhất.'}
      </p>
      <button type="button" className="btn btn-ghost soft-offer-btn" onClick={() => setSoft3dOn(true)}>
        Vẫn thử vẽ 3D
      </button>
    </div>
  );
}

/** Seconds let pass after the stage shows (its first frames make people and shaders), then seconds counted. */
const WARM_MS = 2000;
const COUNT_MS = 10000;

/**
 * The stage's first seconds on a software renderer: frames a second counted once the stage is ready (a hidden tab
 * stops the count), written down for the place, and a notice when under SOFT_SLOW_FPS.
 */
export function SoftFpsCheck({ place, ready, engine }: { place: SoftPlace; ready: boolean; engine: () => { frameCount(): number; gfxLevel(): string } | null }) {
  const [slow, setSlow] = useState<number | null>(null);
  const engineRef = useRef(engine);
  useEffect(() => {
    engineRef.current = engine;
  }, [engine]);
  useEffect(() => {
    if (!ready) return;
    const mark: { from: { frames: number; at: number } | null } = { from: null };
    const begin = window.setTimeout(() => {
      const e = engineRef.current();
      if (e && !document.hidden) mark.from = { frames: e.frameCount(), at: performance.now() };
    }, WARM_MS);
    const end = window.setTimeout(() => {
      const e = engineRef.current();
      const from = mark.from;
      if (!e || !from || document.hidden) return;
      const fps = ((e.frameCount() - from.frames) * 1000) / (performance.now() - from.at);
      const level = e.gfxLevel();
      recordSoftFps(place, fps, level);
      console.info(`[town] software renderer: ${place} ${fps.toFixed(1)} fps in the first ${COUNT_MS / 1000} s (level ${level})`);
      if (fps < SOFT_SLOW_FPS) setSlow(Math.max(1, Math.round(fps)));
    }, WARM_MS + COUNT_MS);
    // a hidden tab draws nothing: that stretch says nothing of the machine
    const hide = () => {
      if (document.hidden) mark.from = null;
    };
    document.addEventListener('visibilitychange', hide);
    return () => {
      window.clearTimeout(begin);
      window.clearTimeout(end);
      document.removeEventListener('visibilitychange', hide);
    };
  }, [ready, place]);
  if (slow === null) return null;
  return (
    <div className="soft-slow" role="status">
      <p className="soft-slow-text">{tl`Máy này vẽ 3D chậm: khoảng ${slow} khung hình/giây. Dạng danh sách nhẹ hơn mà vẫn đủ mọi việc.`}</p>
      <button type="button" className="btn btn-ghost soft-slow-btn" onClick={() => setSoft3dOn(false)}>
        Xem dạng danh sách
      </button>
      <button type="button" className="soft-slow-close" onClick={() => setSlow(null)} aria-label="Để vậy" title="Để vậy">
        <Icon icon={X} size={16} />
      </button>
    </div>
  );
}
