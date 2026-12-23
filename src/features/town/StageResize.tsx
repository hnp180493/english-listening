// The corner handle that sizes the town's / Westbay's stage (core/town/stageSize.ts explains why and the rules).
// The size goes on the stage as CSS variables plus a data attribute, set here and never by React, so a re-render of
// the stage keeps it; town.css applies it only on a wide screen and never in full screen. The 3D picture follows the
// stage on its own (TownStage3D's ResizeObserver). Double click, or Home, puts the stage back to its own size.
import { useEffect, useRef, type KeyboardEvent, type PointerEvent, type RefObject } from 'react';
import { clampStage, dragStage, loadStageSize, saveStageSize, type StageRoom, type StageSize } from '../../core/town/stageSize';

/** The room the stage may fill, measured from its parent column and the main area beside the sidebar. */
function roomOf(box: HTMLElement): StageRoom | null {
  const col = box.parentElement?.getBoundingClientRect();
  if (!col || col.width <= 0) return null;
  const main = box.closest('main')?.getBoundingClientRect();
  const right = document.documentElement.clientWidth;
  return { center: col.left + col.width / 2, left: Math.max(0, main ? main.left : 0), right, height: window.innerHeight };
}

function apply(box: HTMLElement, size: StageSize | null): void {
  if (!size) {
    box.removeAttribute('data-sized');
    box.style.removeProperty('--town-w');
    box.style.removeProperty('--town-h');
    return;
  }
  box.setAttribute('data-sized', '');
  box.style.setProperty('--town-w', `${size.w}px`);
  box.style.setProperty('--town-h', `${size.h}px`);
}

const STEP = 40;

export function StageResize({ box }: { box: RefObject<HTMLDivElement | null> }) {
  const saved = useRef<StageSize | null>(null);
  const drag = useRef<{ id: number; x: number; y: number; start: StageSize; room: StageRoom } | null>(null);

  // the stored size, held to the window as it is now and again whenever the window changes
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    saved.current = loadStageSize();
    const fit = () => {
      const room = roomOf(el);
      apply(el, saved.current && room ? clampStage(saved.current, room) : saved.current);
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [box]);

  const current = (el: HTMLElement): StageSize => {
    const r = el.getBoundingClientRect();
    return { w: r.width, h: r.height };
  };
  const commit = (size: StageSize | null) => {
    saved.current = size;
    saveStageSize(size);
  };

  const down = (ev: PointerEvent<HTMLButtonElement>) => {
    const el = box.current;
    const room = el && roomOf(el);
    if (!el || !room || ev.button !== 0) return;
    ev.preventDefault();
    ev.currentTarget.setPointerCapture(ev.pointerId);
    drag.current = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, start: current(el), room };
    el.classList.add('is-resizing');
  };
  const move = (ev: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    const el = box.current;
    if (!d || !el || d.id !== ev.pointerId) return;
    apply(el, dragStage(d.start, ev.clientX - d.x, ev.clientY - d.y, d.room));
  };
  const up = (ev: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    const el = box.current;
    if (!d || !el || d.id !== ev.pointerId) return;
    drag.current = null;
    el.classList.remove('is-resizing');
    const moved = Math.abs(ev.clientX - d.x) + Math.abs(ev.clientY - d.y) > 2;
    if (moved) commit(dragStage(d.start, ev.clientX - d.x, ev.clientY - d.y, d.room));
  };
  const reset = () => {
    const el = box.current;
    if (!el) return;
    commit(null);
    apply(el, null);
  };
  const key = (ev: KeyboardEvent<HTMLButtonElement>) => {
    if (ev.altKey || ev.ctrlKey || ev.metaKey) return; // Alt + ← goes back
    const el = box.current;
    const room = el && roomOf(el);
    if (!el || !room) return;
    const dx = ev.key === 'ArrowRight' ? STEP : ev.key === 'ArrowLeft' ? -STEP : 0;
    const dy = ev.key === 'ArrowDown' ? STEP : ev.key === 'ArrowUp' ? -STEP : 0;
    if (ev.key === 'Home') {
      ev.preventDefault();
      reset();
      return;
    }
    if (!dx && !dy) return;
    ev.preventDefault();
    ev.stopPropagation(); // the stage's own arrow keys walk the player
    const next = clampStage({ ...current(el), w: current(el).w + dx, h: current(el).h + dy }, room);
    apply(el, next);
    commit(next);
  };

  return (
    <button
      type="button"
      className="town-resize"
      aria-label="Đổi cỡ khung: kéo góc này, hoặc dùng phím mũi tên; bấm đúp hoặc Home để về cỡ cũ"
      title="Kéo để đổi cỡ khung · bấm đúp để về cỡ cũ"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onDoubleClick={reset}
      onKeyDown={key}
    />
  );
}
