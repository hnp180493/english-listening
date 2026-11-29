// One line of a tape ("Nghe lại băng": the hideout's and the house's tape player): heard first, in its speaker's voice
// (connected), its words and meaning shown after. Nothing is scored here: Ôn tập is where these lines are tested.

import { useMemo, useState } from 'react';
import ListenPair from '../../../components/ListenPair';
import { safeDecode } from '../../dictation/decodeCache';
import type { TapeLine } from './tape';
import './hideout.css';

export default function TapeItem({ line }: { line: TapeLine }) {
  const [heard, setHeard] = useState(false);
  const decoded = useMemo(() => safeDecode(line.text), [line.text]);
  return (
    <li className="hid-line">
      <p className="hid-who">
        {line.speaker} · {line.where}
      </p>
      <ListenPair text={line.text} decoded={decoded} say={line.say} voice={line.voice} browserOnly={line.browserOnly} onPlay={() => setHeard(true)} />
      {heard ? (
        <>
          <p className="hid-text" lang="en">
            {line.text}
          </p>
          <p className="hid-vi">{line.vi}</p>
        </>
      ) : (
        <p className="hid-hidden">Nghe xong chữ mới hiện.</p>
      )}
    </li>
  );
}
