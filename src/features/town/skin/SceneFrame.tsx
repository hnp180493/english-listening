// The frame of a scene heard between several people (Westbay's episodes, talks and events: city/CityPage), the same as
// a talk with one person (TalkFrame): the panel at the foot, whoever speaks standing on it (scenes/SceneFlow puts them
// there through TalkStandContext), the world in sight above. A talk face to face stands its one person there itself
// (./Stander).

import { useState, type ReactNode, type Ref } from 'react';
import { X } from 'lucide-react';
import { Icon } from '../../../components/Icon';
import { TalkStandContext } from './talkStand';

export default function SceneFrame({ title, onClose, boxRef, className = '', children }: { title: string; onClose: () => void; boxRef: Ref<HTMLElement>; className?: string; children: ReactNode }) {
  const [stand, setStand] = useState<HTMLElement | null>(null);
  return (
    <>
      <div className="game-talk-top">
        <div className="game-talk-tag">
          <b className="game-talk-title">{title}</b>
        </div>
        <button type="button" className="game-sq town-talk-close" onClick={onClose} aria-label="Đóng" title="Đóng (Esc)" aria-keyshortcuts="Escape">
          <Icon icon={X} size={22} strokeWidth={3} />
        </button>
      </div>
      <div className="game-talk is-scene">
        <div ref={setStand} className="game-talk-who" />
        <aside ref={boxRef} className={`town-build town-activity-sheet city-scene-sheet ${className}`} role="dialog" aria-label={title} tabIndex={-1}>
          <div className="town-build-body town-activity-body">
            <TalkStandContext.Provider value={stand}>{children}</TalkStandContext.Provider>
          </div>
        </aside>
      </div>
    </>
  );
}
