// The line a partner (or the learner's child) says after a "Thân mật" act: a speech bubble over the one who says it,
// spoken once in their own voice (core/town/affectionLines.ts), then gone after a few seconds. ▶ says it again.
import { useEffect, useState, type RefObject } from 'react';
import { Volume2 } from 'lucide-react';
import { Icon } from '../../../components/Icon';
import type { CastVoice } from '../../../core/town/voices';
import { speak } from '../../../core/tts';
import type { TownStageHandle } from '../engine/stage';
import './affection.css';

/** One line to say. `key` changes with each act so a repeat of the same line still shows and plays. */
export interface AffectionSaySpeech {
  key: number;
  en: string;
  vi: string;
  voice: CastVoice;
  /** Who says it, as the stage knows them: the partner's place id, or 'player' for a child (who walks with the learner). */
  targetId: string;
}

/** How long the bubble stays (ms) before it goes by itself. */
export const AFFECTION_SAY_MS = 4500;

interface Props {
  stage: RefObject<TownStageHandle | null>;
  say: AffectionSaySpeech;
  onDone: () => void;
}

export function AffectionSay({ stage, say, onDone }: Props) {
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);

  // above the speaker's head, kept inside the stage (like the wheel)
  useEffect(() => {
    const place = () => {
      const s = stage.current;
      const r = s?.rect();
      const p = s?.pointOf(say.targetId as 'player');
      if (!r || !p) return;
      setAt({ x: Math.min(Math.max(p.x, 120), Math.max(120, r.width - 120)), y: Math.max(p.y - 30, 96) });
    };
    place();
    const id = window.setInterval(place, 400);
    return () => window.clearInterval(id);
  }, [stage, say.targetId]);

  // said once when it shows, then gone
  useEffect(() => {
    void speak(say.en, { mode: 'connected', voice: say.voice });
    const t = window.setTimeout(onDone, AFFECTION_SAY_MS);
    return () => window.clearTimeout(t);
    // a new line (key) is a new bubble; the voice and text come with it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [say.key]);

  if (!at) return null;
  return (
    <div className="aff-say" role="status" style={{ left: at.x, top: at.y }}>
      <p className="aff-say-en" lang="en">
        {say.en}
      </p>
      <p className="aff-say-vi meta">
        {say.vi}
      </p>
      <button
        type="button"
        className="btn btn-ghost btn-sm btn-icon aff-say-again"
        onClick={() => void speak(say.en, { mode: 'connected', voice: say.voice })}
        aria-label="Nghe lại"
        title="Nghe lại"
      >
        <Icon icon={Volume2} size={14} />
      </button>
    </div>
  );
}
