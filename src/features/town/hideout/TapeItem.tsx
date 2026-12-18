// One line of a tape ("Nghe lại băng": the hideout's and the house's tape player): heard first, in its speaker's voice
// (connected), its words and meaning shown after. Nothing is scored here: Ôn tập is where these lines are tested.

import { useMemo, useState } from 'react';
import { tr } from '../../../i18n';
import { meaningUnder } from '../../../i18n/meaning';
import ListenPair from '../../../components/ListenPair';
import { dictationRate } from '../../../core/playback';
import { useSettings } from '../../../core/settings';
import { safeDecode } from '../../dictation/decodeCache';
import type { TapeLine } from './tape';
import './hideout.css';

export default function TapeItem({ line }: { line: TapeLine }) {
  const [heard, setHeard] = useState(false);
  const decoded = useMemo(() => safeDecode(line.text), [line.text]);
  // the speed the town said it at (level 1 a little slower), as Ôn tập plays the same card
  const { rate } = useSettings();
  const lineRate = line.level !== undefined ? dictationRate(rate, line.level) : undefined;
  return (
    <li className="hid-line">
      <p className="hid-who">
        {line.speaker} · {line.where}
      </p>
      <ListenPair text={line.text} decoded={decoded} say={line.say} rate={lineRate} voice={line.voice} browserOnly={line.browserOnly} onPlay={() => setHeard(true)} />
      {heard ? (
        <>
          <p className="hid-text" lang="en">
            {line.text}
          </p>
          {meaningUnder(line.text, tr(line.vi)) != null && <p className="hid-vi">{line.vi}</p>}
        </>
      ) : (
        <p className="hid-hidden">Nghe xong chữ mới hiện.</p>
      )}
    </li>
  );
}
