// The driver held by the learner in the lane: the shout is heard first, then the words and what they mean.
// Same bubble as a keeper's shout (RideButton). One line at a time. In a street fight (./fight.ts) the driver keeps one
// voice (./laneHold.ts blockShoutVoice) and the learner's own answers are said in the learner's voice.

import { useEffect, useRef, useState } from 'react';
import { tr } from '../../../i18n';
import { meaningUnder } from '../../../i18n/meaning';
import { X } from 'lucide-react';
import { Icon } from '../../../components/Icon';
import { speak, stopSpeakingIfOwner } from '../../../core/tts';
import { dictationAudio, safeDecode } from '../../dictation/decodeCache';
import { SoundBars } from '../art';
import { blockShoutVoice, clearBlockShout, useBlockShout } from './laneHold';
import '../rideButton.css';

const SHOWN_MS = 7000;

function spokenOf(text: string): string | null {
  const spoken = safeDecode(text).spokenText.trim();
  const plain = (t: string) => t.toLowerCase().replace(/[^a-z\s]/g, '').replace(/\s+/g, ' ').trim();
  return spoken && plain(spoken) !== plain(text) ? spoken : null;
}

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
  return (
    <div className="town-ride-shout" role="status" aria-live="polite">
      <div className="town-ride-shout-head">
        <span className="town-ride-shout-who">{line.who === 'you' ? 'Bạn' : line.who === 'them' ? 'Người đi đường' : 'Tài xế'}</span>
        <button type="button" className="btn btn-ghost btn-sm btn-icon" onClick={() => clearBlockShout()} aria-label="Đóng">
          <Icon icon={X} size={14} />
        </button>
      </div>
      {sounding ? (
        <SoundBars on />
      ) : (
        <>
          <p className="town-said-plain" lang="en">
            {line.text}
          </p>
          {spokenOf(line.text) && (
            <p className="town-ride-shout-spoken" lang="en">
              {spokenOf(line.text)}
            </p>
          )}
          {meaningUnder(line.text, tr(line.vi)) != null && <p className="town-ep-vi">{line.vi}</p>}
        </>
      )}
    </div>
  );
}
