// The ⤢ beside a sheet's ✕ (owner 2026-12-19: "rộng thêm 1 tí nữa, có icon fullscreen nằm cạnh nút close"): "Nhắn tin"
// fills the whole stage on a wide screen, the town only a backdrop while texting. Remembered on this browser
// (townUi.chatWide). A phone already shows the chat over the whole stage: the button is hidden there (chat.css).

import { Maximize2, Minimize2 } from 'lucide-react';
import { Icon } from '../../components/Icon';
import { setTownUi, useTownUi } from './townUi';

/** Widening also takes the stage to full screen (owner: "phóng to là to full hết màn hình, giống messenger"), by its own HUD button. */
function stageFull(from: HTMLElement): void {
  const stage = from.closest('.town-stage');
  if (stage && !stage.classList.contains('is-full')) stage.querySelector<HTMLButtonElement>('[data-stage-full]')?.click();
}

export function SheetWideButton() {
  const wide = useTownUi().chatWide;
  const label = wide ? 'Thu nhỏ khung chat' : 'Phóng to khung chat';
  return (
    <button type="button" className="btn btn-ghost btn-sm btn-icon town-sheet-wide" onClick={(e) => {
        if (!wide) stageFull(e.currentTarget);
        setTownUi({ chatWide: !wide });
      }} aria-label={label} title={label} aria-pressed={wide}>
      <Icon icon={wide ? Minimize2 : Maximize2} size={16} />
    </button>
  );
}
