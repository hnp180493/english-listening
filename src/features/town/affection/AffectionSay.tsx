// The line a partner (or the learner's child) says after a "Thân mật" act: a speech bubble over the one who says it,
// spoken once in their own voice (core/town/affectionLines.ts), then gone after a few seconds. ▶ says it again.
// A town partner's own line that has no clip yet (the clips are made later, docs/audio.md) shows silently: the partner
// never turns into the browser's voice while the others have theirs (Westbay's people keep the voice they always had).
import { useEffect, useState, type RefObject } from 'react';
import { Volume2 } from 'lucide-react';
import { Icon } from '../../../components/Icon';
import { audioKey } from '../../../core/audioKey';
import { hasShippedClip, loadAudioManifest, peekAudioManifest } from '../../../core/audioManifest';
import { getSettings } from '../../../core/settings';
import { speak, type SpeakVoice } from '../../../core/tts';
import { tr } from '../../../i18n';
import type { TownStageHandle } from '../engine/stage';
import './affection.css';

/** One line to say. `key` changes with each act so a repeat of the same line still shows and plays. */
export interface AffectionSaySpeech {
  key: number;
  en: string;
  vi: string;
  voice: SpeakVoice;
  /** Who says it, as the stage knows them: the partner's place id, or 'player' for a child (who walks with the learner). */
  targetId: string;
  /** A Westbay person's line: said as Westbay's voices go (their clip, else the browser voice), never silent. */
  westbay?: boolean;
}

/** How long the bubble stays (ms) before it goes by itself. */
export const AFFECTION_SAY_MS = 4500;

/** Whether the line has a shipped clip: true / false once the manifest is known, null while it is not. */
function clipKnown(say: AffectionSaySpeech): boolean | null {
  if (say.westbay || getSettings().voiceEngine === 'browser') return true;
  const m = peekAudioManifest();
  if (!m || !m.size) return null;
  return hasShippedClip(m, audioKey('connected', say.en, say.voice));
}

function say1(say: AffectionSaySpeech): void {
  void speak(say.en, say.westbay ? { mode: 'connected', voice: say.voice, browserOnly: true } : { mode: 'connected', voice: say.voice });
}

interface Props {
  stage: RefObject<TownStageHandle | null>;
  say: AffectionSaySpeech;
  onDone: () => void;
}

export function AffectionSay({ stage, say, onDone }: Props) {
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  const [quiet, setQuiet] = useState(() => clipKnown(say) === false);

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

  // said once when it shows (when its clip is there), then gone
  useEffect(() => {
    let live = true;
    const known = clipKnown(say);
    if (known === true) say1(say);
    else if (known === null) {
      // the manifest is not here yet: wait for it, then say it only if it has the clip
      void loadAudioManifest().then(() => {
        if (!live) return;
        const now = clipKnown(say);
        // (a manifest that cannot be loaded: as before, the player falls back to the browser voice)
        if (now === false) setQuiet(true);
        else say1(say);
      });
    } else setQuiet(true);
    const t = window.setTimeout(onDone, AFFECTION_SAY_MS);
    return () => {
      live = false;
      window.clearTimeout(t);
    };
    // a new line (key) is a new bubble; the voice and text come with it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [say.key]);

  if (!at) return null;
  return (
    <div className="aff-say" role="status" style={{ left: at.x, top: at.y }}>
      <p className="aff-say-en" lang="en">
        {say.en}
      </p>
      {/* (in English mode a meaning that reads the same as the line is not shown twice) */}
      {tr(say.vi) !== say.en && (
        <p className="aff-say-vi meta">
          {say.vi}
        </p>
      )}
      {!quiet && (
        <button type="button" className="btn btn-ghost btn-sm btn-icon aff-say-again" onClick={() => say1(say)} aria-label="Nghe lại" title="Nghe lại">
          <Icon icon={Volume2} size={14} />
        </button>
      )}
    </div>
  );
}
