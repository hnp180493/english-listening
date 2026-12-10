// The card that says what has just opened in "Chơi" (core/town/playMenu, docs/town.md §10b): "Mới mở: …", one line,
// "Thử ngay" / "Để sau". The page decides when (./playMenuUi usePlayMenu, one card a visit, in free play only).

import { Sparkles } from 'lucide-react';
import { Icon } from '../../components/Icon';
import { playRule, type PlayTile } from '../../core/town/playMenu';
import { tl } from '../../i18n';
import { ACTIVITY_ICONS } from './activities/icons';
import { ACTIVITIES } from './activities/types';
import { notePlayLater } from './playMenuUi';

export interface PlayTourProps {
  id: PlayTile;
  /** "Thử ngay": go there and open it. */
  onTry: () => void;
  /** "Để sau" (or the card closed): no card again, the dot stays. */
  onLater: () => void;
}

/** The card that says what just opened: one at a visit, never during a talk or a scene (the page decides when). */
export default function PlayTour({ id, onTry, onLater }: PlayTourProps) {
  const info = ACTIVITIES.find((a) => a.id === id);
  if (!info) return null;
  return (
    <section className="town-welcome town-tour" aria-labelledby="town-tour-title">
      <span className="town-tour-icon" aria-hidden="true">
        <Icon icon={ACTIVITY_ICONS[id] ?? Sparkles} size={20} />
      </span>
      <div className="town-tour-body">
        <h2 id="town-tour-title" className="town-tour-title">
          {tl`Mới mở: ${info.name}`}
        </h2>
        <p className="town-welcome-text">{playRule(id).tour()}</p>
        <div className="town-tour-actions">
          <button type="button" className="btn btn-primary btn-sm" onClick={onTry}>
            Thử ngay
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              notePlayLater(id);
              onLater();
            }}
          >
            Để sau
          </button>
        </div>
      </div>
    </section>
  );
}
