// The one who talks, head and shoulders, standing on the talk panel over the world (docs/design-system.md "Giao diện
// game"). The drawn face without its background; where there is none the same face as a card in their own colour.

import { useEffect, useState } from 'react';
import type { CharacterId } from '../engine/sim';
import { setTalkFace } from '../engine/talkFace';
import type { Outfit, Pose } from '../../../core/town/outfit';
import { Portrait, type PortraitMood } from '../art';
import { sheetCell } from '../portraitSheet';
import { bustCell, type BustCell } from './bustCell';
import { personStyle } from './person';

export interface BustProps {
  who: CharacterId;
  mood?: PortraitMood;
  outfit?: Outfit;
  pose?: Pose;
  /** Their name, when the id is not a town resident's (somebody of the city). */
  name?: string;
  /** The person in the 3D world wears this face too while it is shown. */
  world?: boolean;
  worldMood?: PortraitMood;
  /** They are speaking now: a small nod. */
  speaking?: boolean;
}

const same = (a: BustCell | null, b: BustCell | null) => a?.src === b?.src && a?.col === b?.col && a?.row === b?.row;

export default function Bust({ who, mood = 'neutral', outfit = 'everyday', pose = 'side', name, world = false, worldMood, speaking = false }: BustProps) {
  const want = who === 'player' ? null : bustCell(sheetCell(who, mood, undefined, outfit, pose));
  // the face on screen: a new sheet takes its place only once it is read (never a blank, never the old sheet's wrong cell)
  const [shown, setShown] = useState<BustCell | null>(null);
  const [broken, setBroken] = useState<string | null>(null);
  const src = want?.src ?? null;
  const { col = 0, row = 0, rows = 3 } = want ?? {};
  useEffect(() => {
    if (!src) return;
    const next = { src, col, row, rows };
    const img = new Image();
    img.onload = () => setShown((old) => (same(old, next) ? old : next));
    img.onerror = () => setBroken(src);
    img.src = src;
    return () => {
      img.onload = img.onerror = null;
    };
  }, [src, col, row, rows]);
  useEffect(() => (world && who !== 'player' ? setTalkFace(who, worldMood ?? mood) : undefined), [world, who, mood, worldMood]);
  if (!want || broken === want.src)
    return (
      <span className="game-bust is-card" style={personStyle(who)} aria-hidden="true">
        <Portrait placeId={who} size={132} mood={mood} shape="card" frame="bust" fluid name={name} outfit={outfit} pose={pose} />
      </span>
    );
  // the same sheet: its cell moves at once
  const at = shown && shown.src === want.src ? want : shown;
  return (
    <span className={'game-bust' + (speaking ? ' is-speaking' : '')} aria-hidden="true">
      {at && (
        <span className="game-bust-cell">
          <img src={at.src} alt="" draggable={false} decoding="async" style={{ left: `${-at.col * 100}%`, top: `${-at.row * 100}%`, height: `${at.rows * 100}%` }} />
        </span>
      )}
    </span>
  );
}
