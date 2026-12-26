// "Xem": the keys under the video, the current sentence as its subtitle, and on demand what makes it hard to catch.

import { useState } from 'react';
import { ChevronLeft, ChevronRight, Circle, CircleCheck, Eye, Lightbulb, Mic, Pause, Play, RotateCcw, ScanText } from 'lucide-react';
import BigSentence from '../../components/BigSentence';
import { Icon } from '../../components/Icon';
import SoundNotes from '../../components/SoundNotes';
import SwapLabel from '../../components/SwapLabel';
import { backParam } from '../../core/back';
import { hrefFor, type Route } from '../../core/nav';
import type { DecodeResult } from '../../core/types';
import { LONG_LINE, type MediaPrefs } from './library';
import PlayOptions from './PlayOptions';
import type { LinePlayer } from './useLinePlayer';

/** Under the video: the line before · play / stop · again · the line after, and how it plays. */
export function PlayKeys({ player, prefs, onNext }: { player: LinePlayer; prefs: MediaPrefs; onNext: () => void }) {
  const { index, ready, playing } = player;
  return (
    <div className="media-keys" role="group" aria-label="Điều khiển câu">
      <button type="button" className="btn btn-icon" onClick={() => player.goTo(index - 1)} disabled={index <= 0} aria-label="Câu trước" aria-keyshortcuts="ArrowLeft" title="Câu trước (←)">
        <Icon icon={ChevronLeft} size={20} />
      </button>
      <button type="button" className="btn btn-primary media-play" onClick={() => player.toggle()} disabled={!ready} aria-label={playing ? 'Dừng' : 'Phát câu này'} aria-keyshortcuts="Space" title="Phát / dừng (Space)">
        <Icon icon={playing ? Pause : Play} size={17} fill="currentColor" strokeWidth={1.5} />
        <SwapLabel show={playing ? 1 : 0} labels={['Phát câu', 'Dừng']} />
      </button>
      <button type="button" className="btn btn-icon" onClick={() => player.play()} disabled={!ready} aria-label="Lặp lại" aria-keyshortcuts="R" title="Lặp lại (R)">
        <Icon icon={RotateCcw} size={18} />
      </button>
      <button type="button" className="btn btn-icon" onClick={onNext} aria-label="Câu sau" aria-keyshortcuts="ArrowRight" title="Câu sau (→)">
        <Icon icon={ChevronRight} size={20} />
      </button>
      <PlayOptions prefs={prefs} onSpeed={player.setSpeed} look="button" />
    </div>
  );
}

interface Props {
  text: string;
  /** The recording's own address: Nói nhại and Giải mã câu lead back to it. */
  here: Route;
  decoded: DecodeResult;
  showSubs: boolean;
  done: boolean;
  onToggleDone: () => void;
  /** Something else is about to speak (a sound of the breakdown, another page): the video stops first. */
  onQuiet: () => void;
}

export default function WatchPanel({ text, here, decoded, showSubs, done, onToggleDone, onQuiet }: Props) {
  const [revealed, setRevealed] = useState(false);
  const [why, setWhy] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const visible = showSubs || revealed;
  const changes = decoded.annotations;
  const pick = (id: string) => {
    onQuiet();
    setOpenId(id === openId ? null : id);
  };

  return (
    <div className={'media-line-now' + (text.length > LONG_LINE ? ' is-long' : '')}>
      {!visible ? (
        <p className="media-hidden muted">
          Phụ đề đang ẩn: nghe vài lần và đoán trước khi xem.{' '}
          <button type="button" className="link-btn" onClick={() => setRevealed(true)}>
            <Icon icon={Eye} size={18} />
            Hiện câu này
          </button>
        </p>
      ) : why && changes.length > 0 ? (
        <BigSentence result={decoded} size="sm" activeId={openId} onPick={pick} onPlay={onQuiet} />
      ) : (
        <p className="say say--sm" lang="en">
          {text}
        </p>
      )}

      <div className="sess-links">
        <button
          type="button"
          className="link-btn"
          aria-expanded={why}
          onClick={() => {
            setWhy(!why);
            setRevealed(true);
          }}
        >
          <Icon icon={Lightbulb} size={18} />
          <SwapLabel show={why ? 0 : 1} labels={['Ẩn phân tích', 'Vì sao khó nghe?']} />
        </button>
        <a className="link-btn" href={hrefFor('shadowing', { text, back: backParam('shadowing', here) })} onClick={onQuiet}>
          <Icon icon={Mic} size={18} />
          Nói nhại câu này
        </a>
        <button type="button" className="link-btn" aria-pressed={done} onClick={onToggleDone}>
          <Icon icon={done ? CircleCheck : Circle} size={18} />
          <SwapLabel show={done ? 0 : 1} labels={['Đã nghe hiểu', 'Đánh dấu đã hiểu']} />
        </button>
        {why && (
          <a className="link-btn" href={hrefFor('decoder', { text, back: backParam('decoder', here) })} onClick={onQuiet}>
            <Icon icon={ScanText} size={18} />
            Giải mã câu này
          </a>
        )}
      </div>

      {why &&
        (changes.length > 0 ? (
          <SoundNotes notes={changes} segments={decoded.segments} openId={openId} onOpen={setOpenId} onPlay={onQuiet} />
        ) : (
          <p className="muted media-why-none">
            Câu này không có hiện tượng nối âm nổi bật. Nếu vẫn khó nghe, thường là do tốc độ nói hoặc từ vựng mới: thử giảm tốc độ xuống 0.75× hoặc 0.5×.
          </p>
        ))}
    </div>
  );
}
