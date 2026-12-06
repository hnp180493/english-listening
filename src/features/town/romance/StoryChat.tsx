// A scene of "Hẹn hò, cưới, con" (docs/town.md §15): the lines one at a time, each English line with its Vietnamese
// meaning, said as it appears in the speaker's own Gemini voice (owner, 2026-11-22: "mỗi người nên một giọng vì đây là
// game mà, vẫn xài gemini đi"; core/town/romanceAudio): the shipped clip when there is one, else the browser voice of
// that sex (never a paid request). ▶ says it again. At most one choice, then "Xong".

import { useEffect, useMemo, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { Icon } from '../../../components/Icon';
import { speak, stopSpeaking } from '../../../core/tts';
import { hasShippedClip, peekAudioManifest } from '../../../core/audioManifest';
import { audioKey } from '../../../core/audioKey';
import { romancePlayback, type SceneCast } from '../../../core/town/romanceAudio';
import { fillLine } from '../../../core/town/romance';
import type { ChatLine, ChatOption, RomanceScene } from '../../../core/town/romanceTypes';
import { lineFace, type FaceMood } from '../../../core/town/faceMood';
import { lineOutfit, linePose, type Outfit, type Pose } from '../../../core/town/outfit';
import { tr } from '../../../i18n';
import { cgOfLine } from '../../../core/town/cg';
import CgInScene from '../cg/CgInScene';

export interface StoryChatProps {
  scene: RomanceScene;
  /** Who 'them' is (the resident's name), who 'you' is (the learner's character), who 'kid' is. */
  them: string;
  you: string;
  kid?: string;
  /** Who is in it, for the voices: the one courted / the spouse, and the child's sex. */
  cast: SceneCast;
  /** Say each line as it appears (the page's sound setting); ▶ always says it. */
  autoplay?: boolean;
  /** Played through: the option picked, if the scene had a choice. */
  onDone: (choice: ChatOption | null) => void;
  /** An option was picked (before their reply shows): the page can change their face. */
  onPick?: (choice: ChatOption) => void;
  /**
   * Their face from the lines (docs/portrait-prompts.md "Vẻ mặt theo câu thoại"): the `mood` of the latest line that has
   * one, kept over narration and the learner's lines until their next line; null when none (the page's own face: as
   * the scene opens, or its reaction to the answer picked, which the lines before the answer never override).
   */
  onFace?: (mood: FaceMood | null) => void;
  /** What they wear from the lines (an `outfit` named on theirs or on narration), null = the page's default. */
  onOutfit?: (outfit: Outfit | null) => void;
  /** Which way they face from the lines (a `pose` named on theirs or on narration), null = the page's default. */
  onPose?: (pose: Pose | null) => void;
}

interface Shown {
  line: ChatLine;
  key: string;
}

export default function StoryChat({ scene, them, you, kid = '', cast, autoplay = true, onDone, onPick, onFace, onOutfit, onPose }: StoryChatProps) {
  const [count, setCount] = useState(1);
  const [picked, setPicked] = useState<ChatOption | null>(null);
  const footRef = useRef<HTMLButtonElement>(null);
  const endRef = useRef<HTMLLIElement>(null);
  const choiceAt = scene.choice ? Math.min(scene.choice.after, scene.lines.length - 1) : -1;
  // the lines shown: the scene's up to the choice, the answer and the reply, then the rest
  const all = useMemo<Shown[]>(() => {
    const out: Shown[] = [];
    scene.lines.forEach((line, i) => {
      out.push({ line, key: `l${i}` });
      if (i === choiceAt && picked) {
        out.push({ line: { who: 'you', en: picked.en, vi: picked.vi }, key: 'pick' });
        picked.reply.forEach((r, j) => out.push({ line: r, key: `r${j}` }));
      }
    });
    return out;
  }, [scene, choiceAt, picked]);
  // stop at the choice until it is made
  const gate = choiceAt >= 0 && !picked ? all.findIndex((s) => s.key === `l${choiceAt}`) + 1 : all.length;
  const shown = all.slice(0, Math.min(count, gate));
  const asking = choiceAt >= 0 && !picked && shown.length >= gate;
  const finished = !asking && shown.length >= all.length;
  const face = lineFace(
    // (a mood on the child's or the learner's line is theirs, not on this face)
    shown.map((s) => ({ who: s.line.who, mood: s.line.who === 'them' || s.line.who === 'narr' ? s.line.mood : undefined, key: s.key })),
    shown.length - 1,
    (l) => l.who === 'them',
    (l) => l.key === 'pick',
  );
  useEffect(() => {
    onFace?.(face);
  }, [face, onFace]);
  const worn = lineOutfit(
    shown.map((s) => ({ outfit: s.line.who === 'them' || s.line.who === 'narr' ? s.line.outfit : undefined })),
    shown.length - 1,
  );
  useEffect(() => {
    onOutfit?.(worn);
  }, [worn, onOutfit]);
  const faced = linePose(
    shown.map((s) => ({ pose: s.line.who === 'them' || s.line.who === 'narr' ? s.line.pose : undefined })),
    shown.length - 1,
  );
  useEffect(() => {
    onPose?.(faced);
  }, [faced, onPose]);
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest' });
  }, [shown.length, asking]);
  useEffect(() => {
    footRef.current?.focus({ preventScroll: true });
  }, [finished]);
  const say = (line: ChatLine) => {
    const p = line.en ? romancePlayback(line, cast, fillLine(line.en, you, kid)) : null;
    if (!p) return;
    // the shipped clip (a called-out name left out of it); without one, the browser voice reads the line as shown
    const m = peekAudioManifest();
    const clip = p.clip && m && hasShippedClip(m, audioKey(p.mode, p.clip, p.voice)) ? p.clip : null;
    void speak(clip ?? p.fallback, { mode: p.mode, voice: p.voice, browserOnly: true });
  };
  // each new line is said as it appears (narration is not)
  const lastKey = shown.length ? shown[shown.length - 1].key : '';
  useEffect(() => {
    if (!autoplay || !lastKey) return;
    const s = shown[shown.length - 1];
    if (s?.line.en) say(s.line);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastKey, autoplay]);
  useEffect(() => () => stopSpeaking(), []);
  const name = (who: ChatLine['who']) => (who === 'them' ? them : who === 'you' ? you : who === 'kid' ? kid || 'Bé' : '');
  const fill = (t: string) => fillLine(t, you, kid);
  // a Vietnamese line is translated before the names go in (its English keeps {name} / {kid})
  const fillVi = (t: string) => fillLine(tr(t), you, kid);
  // an event CG (data/cg.ts) above its line once that line comes (a scene line's key is `l<index>`)
  const cgAt = (key: string) => (key[0] === 'l' ? cgOfLine(cast.placeId, scene, Number(key.slice(1))) : null);
  return (
    <div className="town-chat">
      <p className="town-ep-scene">{fillVi(scene.scene)}</p>
      <ol className="town-chat-lines" aria-live="polite">
        {shown.map(({ line, key }, i) => [
          cgAt(key) ? <CgInScene key="cg" cg={cgAt(key)!} /> : null,
          <li key={key} ref={i === shown.length - 1 ? endRef : undefined} className={'town-chat-line is-' + line.who}>
            {line.who === 'narr' ? (
              <p className="town-chat-narr">{fillVi(line.vi)}</p>
            ) : (
              <>
                <span className="town-chat-who">{name(line.who)}</span>
                {line.en && (
                  <p className="town-chat-en" lang="en">
                    {fill(line.en)}
                    <button type="button" className="btn btn-ghost btn-sm btn-icon town-chat-play" onClick={() => say(line)} aria-label="Nghe câu này" title="Nghe câu này">
                      <Icon icon={Volume2} size={15} />
                    </button>
                  </p>
                )}
                <p className="town-chat-vi">{fillVi(line.vi)}</p>
              </>
            )}
          </li>,
        ])}
      </ol>
      {asking && scene.choice ? (
        <div className="town-chat-choice" role="group" aria-label={scene.choice.q}>
          <p className="town-chat-q">{scene.choice.q}</p>
          <div className="town-reply-list">
            {scene.choice.options.map((o, i) => (
              <button
                key={o.id}
                type="button"
                className="town-reply"
                onClick={() => {
                  setPicked(o);
                  setCount((n) => n + 1 + o.reply.length);
                  onPick?.(o);
                }}
              >
                <span className="town-reply-key" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="town-reply-text">
                  <span lang="en">{fill(o.en)}</span>
                  <span className="town-chat-vi">{fillVi(o.vi)}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="town-talk-foot">
          <button ref={footRef} type="button" className="btn btn-primary" onClick={() => (finished ? onDone(picked) : setCount((n) => n + 1))} aria-keyshortcuts="Enter">
            {finished ? 'Xong' : 'Tiếp'}
          </button>
        </div>
      )}
    </div>
  );
}
