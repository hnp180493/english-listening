// Speed and repeat, the same two choices while watching and while dictating: one quiet button that shows the speed.

import { Repeat, SlidersHorizontal } from 'lucide-react';
import { Icon } from '../../components/Icon';
import Popover from '../../components/Popover';
import Segmented from '../../components/Segmented';
import { SPEEDS, type MediaPrefs, type Speed } from './library';
import { setPrefs } from './store';
import { tl } from '../../i18n';

export default function PlayOptions({ prefs, onSpeed, look }: { prefs: MediaPrefs; onSpeed: (s: Speed) => void; look: 'button' | 'link' }) {
  return (
    <Popover
      className="media-options"
      triggerClassName={look === 'link' ? 'link-btn' : 'btn btn-ghost media-options-btn' + (prefs.speed === 1 ? '' : ' is-slower')}
      trigger={
        <>
          <Icon icon={prefs.autoLoop ? Repeat : SlidersHorizontal} size={18} />
          {look === 'link' ? tl`Tốc độ ${prefs.speed}×` : <span className="media-speed">{prefs.speed}×</span>}
        </>
      }
      triggerLabel={prefs.autoLoop ? tl`Tốc độ ${prefs.speed}×, đang tự lặp lại` : tl`Tốc độ ${prefs.speed}×`}
      title="Cách phát"
      align={look === 'link' ? 'start' : 'end'}
    >
      <div className="media-opts">
        <div>
          <span className="field-label">Tốc độ phát</span>
          <Segmented ariaLabel="Tốc độ phát" value={prefs.speed} onChange={onSpeed} options={SPEEDS.map((s) => ({ value: s, label: `${s}×` }))} block className="tabular" />
        </div>
        <label className="media-opt-row">
          Tự lặp lại
          <input type="checkbox" className="switch" checked={prefs.autoLoop} onChange={(e) => setPrefs({ autoLoop: e.target.checked })} />
        </label>
      </div>
    </Popover>
  );
}
