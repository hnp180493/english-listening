// The sheet of a person who turned the learner away and can be won back with words (docs/mood.md §5): their face, why they
// are cross, and what to say (./MakeUp). In the place of the gift sheet, beside the stage.

import { useEffect, useId, useRef, useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { Icon } from '../../components/Icon';
import { useMood } from '../../core/town/moodStore';
import { townPlace } from '../../data/town';
import type { PlaceId } from '../../data/townWorld';
import { tl } from '../../i18n';
import { Portrait } from './art';
import MakeUp from './MakeUp';
import { moodLine } from './moodText';
import { usePanelKeys } from './panelKeys';
import './friends/friends.css';

export interface MakeUpSheetProps {
  placeId: PlaceId;
  onClose: () => void;
  onSaid: (ok: boolean) => void;
  /** Made up: talk to them after all. */
  onTalk: () => void;
}

export default function MakeUpSheet({ placeId, onClose, onSaid, onTalk }: MakeUpSheetProps) {
  const titleId = useId();
  const boxRef = useRef<HTMLElement>(null);
  useEffect(() => {
    boxRef.current?.focus({ preventScroll: true });
  }, []);
  usePanelKeys(boxRef, onClose);
  const mood = useMood(placeId);
  const [ok, setOk] = useState(false);
  const name = townPlace(placeId)?.resident ?? '';
  return (
    <aside ref={boxRef} className="town-build town-gift-sheet" role="dialog" aria-labelledby={titleId} tabIndex={-1}>
      <header className="town-build-head">
        <span className="town-gift-head">
          <Portrait placeId={placeId} size={48} mood={mood.face} />
          <span>
            <h2 id={titleId} className="town-build-title">
              {tl`Làm lành với ${name}`}
            </h2>
            <span className="mood-vi">{moodLine(mood)}</span>
          </span>
        </span>
        <button type="button" className="btn btn-ghost btn-sm btn-icon" onClick={onClose} aria-label="Đóng" title="Đóng (Esc)">
          <Icon icon={X} size={18} />
        </button>
      </header>
      <div className="town-build-body">
        <MakeUp
          who={placeId}
          onSaid={(yes) => {
            setOk(yes);
            onSaid(yes);
          }}
        />
        {ok && (
          <button type="button" className="btn btn-primary mood-talk" onClick={onTalk}>
            <Icon icon={MessageCircle} size={16} />
            {tl`Nói chuyện với ${name}`}
          </button>
        )}
      </div>
    </aside>
  );
}
