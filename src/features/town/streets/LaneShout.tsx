// The driver held by the learner in the lane: the shout is heard first, then the words and what they mean.
// Same bubble as a keeper's shout (RideButton). One line at a time. In a street fight (./fight.ts) the driver keeps one
// voice (./laneHold.ts blockShoutVoice) and the learner's own answers are said in the learner's voice.

import { useEffect, useRef, useState } from 'react';
import { speak, stopSpeakingIfOwner } from '../../../core/tts';
import { dictationAudio } from '../../dictation/decodeCache';
import ShoutBubble from '../ShoutBubble';
import { blockShoutVoice, clearBlockShout, useBlockShout } from './laneHold';

const SHOWN_MS = 7000;

export default function LaneShout({ playerGender = 'male' }: { playerGender?: 'female' | 'male' }) {
  const line = useBlockShout();
  const [shown, setShown] = useState<string | null>(null);
  const [owner] = useState<object>(() => ({}));
  const run = useRef(0);
  const hide = useRef(0);
  const sounding = !!line && shown !== line.id;
  useEffect(() => {
    if (!line) return;
    const me = ++run.current;
    window.clearTimeout(hide.current);
    const by = blockShoutVoice();
    void speak(dictationAudio({ text: line.text }).connected.trim(), {
      mode: 'connected',
      voice:
        line.who === 'you'
          ? { voice: 'scene-player', gender: playerGender }
          : (by ?? { voice: `scene-driver-${line.id}`, gender: line.id.endsWith('1') || line.id.endsWith('3') ? 'female' : 'male' }),
      browserOnly: true,
      owner,
      auto: true,
      ambient: true,
    }).then(() => {
      if (run.current !== me) return;
      setShown(line.id);
      hide.current = window.setTimeout(() => clearBlockShout(), SHOWN_MS);
    });
    return () => {
      run.current += 1;
      window.clearTimeout(hide.current);
      stopSpeakingIfOwner(owner);
    };
  }, [line, owner, playerGender]);
  if (!line) return null;
  const who = line.who === 'you' ? 'Bạn' : line.who === 'them' ? 'Người đi đường' : 'Tài xế';
  return <ShoutBubble who={who} text={line.text} vi={line.vi} sounding={sounding} onClose={() => clearBlockShout()} />;
}
