// Led by the hand into the learner's house, unasked (owner, 2026-12-16: "nắm tay người yêu dắt vào nhà thì drama cãi
// nhau"; core/town/romance homeQuarrelStep): the two have it out at the door, in the room. `onDone(stays)`: whether
// they stay. Walking out leads to the cold day and the apology in "Hẹn hò & gia đình" before any other date.

import { useState } from 'react';
import { finishDrama, useTownLife } from '../../../core/town/lifeStore';
import type { RomanceStep } from '../../../core/town/romance';
import { townPlace } from '../../../data/town';
import { cityPerson } from '../../../core/town/cityPeople';
import DramaStep from '../romance/DramaStep';
import { playSfx } from '../sfx';

export default function HomeQuarrel({ step, sound, onDone }: { step: RomanceStep; sound: boolean; onDone: (stays: boolean) => void }) {
  const profile = useTownLife().profile;
  const [failed, setFailed] = useState(false);
  if (!profile) return null;
  if (failed) {
    return (
      <div className="home">
        <p className="home-note">Chưa ghi được bước này, thử lại sau nhé.</p>
        <button type="button" className="btn btn-primary" onClick={() => onDone(true)}>
          Tiếp
        </button>
      </div>
    );
  }
  return (
    <DramaStep
      step={step}
      name={townPlace(step.placeId)?.resident ?? cityPerson(step.placeId)?.name ?? ''}
      profile={profile}
      sound={sound}
      onDone={(result) => {
        if (!finishDrama(step, result).ok) {
          setFailed(true);
          return;
        }
        playSfx('task', sound);
        onDone(result.ok);
      }}
    />
  );
}
