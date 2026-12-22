// One person standing on the panel of a scene's frame (skin/SceneFrame), their name on a plate in their colour: a talk
// face to face (features/chat/TalkDoor, TalkPanel). Outside such a frame it draws nothing.

import { useContext } from 'react';
import { createPortal } from 'react-dom';
import type { CharacterId } from '../engine/sim';
import type { PortraitMood } from '../art';
import Bust from './Bust';
import { personStyle } from './person';
import { TalkStandContext } from './talkStand';

export default function Stander({ who, name, mood = 'neutral', speaking = false }: { who: string; name: string; mood?: PortraitMood; speaking?: boolean }) {
  const stand = useContext(TalkStandContext);
  if (!stand) return null;
  return createPortal(
    <div className="game-who" style={personStyle(who)}>
      <div className="game-talk-stand">
        <Bust who={who as CharacterId} mood={mood} name={name} speaking={speaking} />
      </div>
      <div className="game-plate-row">
        <div className="game-plate">
          <span className="game-plate-name">{name}</span>
        </div>
      </div>
    </div>,
    stand,
  );
}
