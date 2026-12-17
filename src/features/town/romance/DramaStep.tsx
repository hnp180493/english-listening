// A drama step as the panels show it: the partner's portrait (their face, clothes and pose from the lines), the step's
// name, and the scene played by ./DramaFlow. Used by "Hẹn hò & gia đình" (./LovePanel) and the house (../home).

import { useState } from 'react';
import type { PlayerProfile } from '../../../core/town/life';
import type { DramaResult } from '../../../core/town/lifeStore';
import type { RomanceStep } from '../../../core/town/romance';
import { cityPerson } from '../../../core/town/cityPeople';
import { stepOutfit, stepPose, type Outfit, type Pose } from '../../../core/town/outfit';
import { townPlace } from '../../../data/town';
import type { PlaceId } from '../../../data/townWorld';
import { Portrait, type PortraitMood } from '../art';
import DramaFlow from './DramaFlow';
import { openingMood } from './moods';
import './romance.css';

interface Props {
  step: RomanceStep;
  /** The partner's name. */
  name: string;
  profile: PlayerProfile;
  sound: boolean;
  onDone: (result: DramaResult) => void;
}

export default function DramaStep({ step, name, profile, sound, onDone }: Props) {
  const [face, setFace] = useState<PortraitMood | null>(null);
  const [wear, setWear] = useState<Outfit | null>(null);
  const [pose, setPose] = useState<Pose | null>(null);
  // several at once (M5's group): the portrait is whoever spoke last
  const [speaker, setSpeaker] = useState<string | null>(null);
  const drama = step.drama;
  if (!drama) return null;
  const shown = (step.group && speaker) || step.placeId;
  const shownName = shown === step.placeId ? name : (townPlace(shown)?.resident ?? cityPerson(shown)?.name ?? name);
  const third = drama.third ? (townPlace(drama.third)?.resident ?? cityPerson(drama.third)?.name ?? '') : '';
  return (
    <div className="town-love">
      <div className="town-love-head is-scene">
        <span className="town-love-face">
          <Portrait placeId={shown as PlaceId} name={shownName} size={160} frame="bust" shape="card" fluid mood={face ?? openingMood(step.kind, step)} world outfit={wear ?? stepOutfit(step.kind)} pose={pose ?? stepPose(step.kind)} />
        </span>
        <h3 className="town-love-title">{step.label}</h3>
      </div>
      <DramaFlow scene={drama} partner={step.placeId} them={name} you={profile.name} third={third} playerGender={profile.gender} autoplay={sound} onFace={setFace} onOutfit={setWear} onPose={setPose} onSpeaker={step.group ? setSpeaker : undefined} onDone={onDone} />
    </div>
  );
}
