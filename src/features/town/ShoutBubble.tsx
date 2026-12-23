// A line called out near the learner (a vehicle's keeper: RideButton; a driver held up in the lane: streets/LaneShout):
// heard first, one short row with the name and the sound bars, and only then as big as the words it has to show.

import { X } from 'lucide-react';
import { Icon } from '../../components/Icon';
import { tr } from '../../i18n';
import { meaningUnder } from '../../i18n/meaning';
import { safeDecode } from '../dictation/decodeCache';
import { SoundBars } from './art';
import './rideButton.css';

/** How the line is really said (the decoder's spoken form), when that is more than the written words in lower case. */
function spokenOf(text: string): string | null {
  const spoken = safeDecode(text).spokenText.trim();
  const plain = (t: string) => t.toLowerCase().replace(/[^a-z\s]/g, '').replace(/\s+/g, ' ').trim();
  return spoken && plain(spoken) !== plain(text) ? spoken : null;
}

export default function ShoutBubble({ who, text, vi, sounding, onClose }: { who: string; text: string; vi: string; sounding: boolean; onClose: () => void }) {
  const spoken = sounding ? null : spokenOf(text);
  return (
    <div className="town-ride-shout" role="status" aria-live="polite">
      <div className="town-ride-shout-head">
        <span className="town-ride-shout-who">{who}</span>
        {sounding && <SoundBars on />}
        <button type="button" className="btn btn-ghost btn-sm btn-icon" onClick={onClose} aria-label="Đóng">
          <Icon icon={X} size={14} />
        </button>
      </div>
      {!sounding && (
        <div className="town-ride-shout-words">
          <p className="town-said-plain" lang="en">
            {text}
          </p>
          {spoken && (
            <p className="town-ride-shout-spoken" lang="en">
              {spoken}
            </p>
          )}
          {meaningUnder(text, tr(vi)) != null && <p className="town-ep-vi">{vi}</p>}
        </div>
      )}
    </div>
  );
}
