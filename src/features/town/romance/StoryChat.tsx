// A scene of "Hẹn hò, cưới, con" (docs/town.md §15): the lines one at a time, each English line with its Vietnamese
// meaning, said as it appears in the speaker's own Gemini voice (owner, 2026-11-22: "mỗi người nên một giọng vì đây là
// game mà, vẫn xài gemini đi"; core/town/romanceAudio): the shipped clip when there is one, else the browser voice of
// that sex (never a paid request). ▶ says it again. A choice, then "Xong".
//
// A branching scene (docs/romance-branching.md; the way through it is core/town/romanceBranch scenePath): up to two
// choices on the lines, options that are words or actions, each with its own short stretch (and at most one choice
// inside), key lines whose meaning shows only once the learner has chosen, a stretch that ends the scene early. A
// scene without those plays exactly as before.

import { useEffect, useMemo, useRef, useState } from 'react';
import { Armchair, Check, DoorOpen, Eye, FastForward, Gift, Hand, Laugh, MessageCircleOff, Turtle, Volume2, type LucideIcon } from 'lucide-react';
import { Icon } from '../../../components/Icon';
import ListenPair from '../../../components/ListenPair';
import SpokenSentence from '../../../components/SpokenSentence';
import { useShortcuts } from '../../../components/useShortcuts';
import { speak, stopSpeaking } from '../../../core/tts';
import { hasShippedClip, peekAudioManifest } from '../../../core/audioManifest';
import { audioKey } from '../../../core/audioKey';
import { decode } from '../../../core/decoder';
import { CONNECTED_SLOW_TITLE } from '../../../core/playback';
import { otherName, romancePlayback, romanceVoice, type SceneCast } from '../../../core/town/romanceAudio';
import { fillLine } from '../../../core/town/romance';
import type { ChatAct, ChatLine, ChatOption, RomanceScene } from '../../../core/town/romanceTypes';
import { faceLines, guestsStill, isBranching, scenePath, type PathItem, type PickMade, type SceneMemory, type ScenePicks } from '../../../core/town/romanceBranch';
import { lineFace, type FaceMood } from '../../../core/town/faceMood';
import { lineOutfit, linePose, type Outfit, type Pose } from '../../../core/town/outfit';
import { tl, tr } from '../../../i18n';
import { meaningUnder } from '../../../i18n/meaning';
import { cgOfLine } from '../../../core/town/cg';
import CgInScene from '../cg/CgInScene';
import CgCinema from '../cg/CgCinema';
import { usePickNumber } from './usePickNumber';
import { enterGoesOn, ignoredKeyTarget } from '../talkKeys';

/** What a scene came to: every pick (each under its branch point's key) and whether an option ended it early. */
export interface SceneDone {
  picks: PickMade[];
  ended: boolean;
}

export interface StoryChatProps {
  scene: RomanceScene;
  /** Who 'them' is (the resident's name), who 'you' is (the learner's character), who 'kid' is. */
  them: string;
  you: string;
  kid?: string;
  /** Who is in it, for the voices: the one courted / the spouse, and the child's sex. */
  cast: SceneCast;
  /** What the scene remembers (the route's flags, an ex): lines that name a flag set by this scene's own choices. */
  memory?: SceneMemory;
  /** Say each line as it appears (the page's sound setting); ▶ always says it. */
  autoplay?: boolean;
  /** The admin's replay (docs/romance-branching.md §11): a button skips to the next choice past lines already read. */
  replay?: boolean;
  /** Option ids picked in an earlier play: shown quieter, with a mark (a replay only). */
  seen?: ReadonlySet<string>;
  /** Played through: the option picked at the scene's first choice (if any), and every pick made. */
  onDone: (choice: ChatOption | null, done: SceneDone) => void;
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
  /** A line with a blow came (ChatLine.shot). */
  onShot?: (shot: 'punch' | 'wall') => void;
  /** A break-up's direction line by line: the partner's last line says `close` (a heavy one landing) / `away`; none while the learner chooses. */
  onBeat?: (beat: { close: boolean; away: boolean }) => void;
  /** Who else can still speak (core/town/romanceBranch guestsStill): said as the scene opens and whenever somebody drops out. */
  onGuests?: (still: readonly string[]) => void;
}

/** An action's icon (docs/romance-branching.md §6). */
const ACT_ICON: Readonly<Record<ChatAct, LucideIcon>> = { touch: Hand, quiet: MessageCircleOff, joke: Laugh, gift: Gift, stay: Armchair, leave: DoorOpen };

const NO_MEMORY: SceneMemory = { flags: new Set() };

export default function StoryChat({ scene, them, you, kid = '', cast, memory = NO_MEMORY, autoplay = true, replay = false, seen, onDone, onPick, onFace, onOutfit, onPose, onShot, onBeat, onGuests }: StoryChatProps) {
  const [count, setCount] = useState(1);
  const [picks, setPicks] = useState<ScenePicks>({});
  // the branch points whose key line's English was shown before the pick ("Hiện chữ"): this play only, never stored
  const [read, setRead] = useState<ReadonlySet<string>>(() => new Set());
  const [cinemaDone, setCinemaDone] = useState(!(scene.cinema && scene.cinema.length > 0));
  const footRef = useRef<HTMLButtonElement>(null);
  const endRef = useRef<HTMLLIElement>(null);
  const branching = useMemo(() => isBranching(scene), [scene]);
  // the way through: the lines, each pick and its stretch in place, up to the choice asked now (or the end)
  const path = useMemo(() => scenePath(scene, picks, memory, read), [scene, picks, memory, read]);
  const all = path.items;
  const shown = all.slice(0, count);
  const asking = !!path.ask && count >= all.length;
  const linesDone = !path.ask && count >= all.length;
  const showCinema = linesDone && !cinemaDone && !!scene.cinema?.length;
  const finished = linesDone && cinemaDone;
  const firstPick = scene.choice ? (path.items.find((s) => s.kind === 'pick' && s.option && scene.choice!.options.includes(s.option))?.option ?? null) : null;
  const face = lineFace(
    faceLines(shown),
    shown.length - 1,
    (l) => l.who === 'them',
    (l) => l.kind === 'pick',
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
  // a break-up's direction: how the partner's last line is played (the stage's camera and the partner's turn)
  const lastThem = [...shown].reverse().find((s) => s.line.who === 'them')?.line;
  const beatClose = !asking && !!lastThem?.close && shown[shown.length - 1]?.line.who === 'them';
  const beatAway = !!lastThem?.away && shown[shown.length - 1]?.line.who === 'them';
  useEffect(() => {
    onBeat?.({ close: beatClose, away: beatAway });
  }, [beatClose, beatAway, onBeat]);
  // whoever has said their last line leaves (the stage walks them off)
  const still = useMemo(() => (onGuests ? guestsStill(scene, cast.placeId, memory, picks, count).join(' ') : ''), [onGuests, scene, cast.placeId, memory, picks, count]);
  useEffect(() => {
    onGuests?.(still ? still.split(' ') : []);
  }, [still, onGuests]);
  // a blow on the line that just came is staged once (Max's drama)
  const shotAt = useRef(-1);
  useEffect(() => {
    const last = shown[shown.length - 1];
    if (shown.length - 1 > shotAt.current && last?.line.shot) {
      shotAt.current = shown.length - 1;
      onShot?.(last.line.shot);
    }
  }, [shown, onShot]);
  useEffect(() => {
    const el = endRef.current;
    if (!el) return;
    // a branching choice flows under the lines (it can be taller than a phone's sheet): as it opens, the line to hear
    // goes to the top, just under the sticky portrait, with the question and the first options below it
    if (asking && branching) {
      const head = el.closest('.town-love')?.querySelector<HTMLElement>('.town-love-head.is-scene');
      el.style.scrollMarginTop = `${(head?.offsetHeight ?? 0) + 8}px`;
      el.scrollIntoView({ block: 'start' });
    } else followEnd(el);
  }, [shown.length, asking, branching]);
  // a picture that loads after its line came (an event CG) makes the lines taller: the newest line is brought back into
  // view, above the sticky "Tiếp" (owner 2026-12-15: "bấm tiếp scroll nó không tự xuống cuối")
  const choosing = useRef(false);
  choosing.current = asking && branching;
  const linesRef = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const list = linesRef.current;
    if (!list || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      if (!choosing.current && endRef.current) followEnd(endRef.current);
    });
    ro.observe(list);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    // (a new button once a choice is made)
    if (!asking) footRef.current?.focus({ preventScroll: true });
  }, [finished, asking]);
  const say = (line: ChatLine, slow = false) => {
    const p = line.en ? romancePlayback(line, cast, fillLine(line.en, you, kid, cast.other ? otherName(cast.other) : '')) : null;
    if (!p) return;
    // (a line said again slowly and clearly after a misheard key line: careful mode, its own clip: p.mode)
    const mode = p.mode;
    // the shipped clip (a called-out name left out of it); without one, the browser voice reads the line as shown
    const m = peekAudioManifest();
    const clip = p.clip && m && hasShippedClip(m, audioKey(mode, p.clip, p.voice)) ? p.clip : null;
    void speak(clip ?? p.fallback, { mode, voice: p.voice, browserOnly: true, ...(slow ? { slow: true } : {}) });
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
  // the shared practice keys: again / slowly, the key line while its choice is asked, else the last line said
  const target = (): ChatLine | null => {
    const hear = asking ? path.ask?.hear.filter((l) => l.en) : null;
    if (hear?.length) return hear[hear.length - 1];
    for (let i = shown.length - 1; i >= 0; i--) if (shown[i].line.en && shown[i].line.who !== 'you') return shown[i].line;
    return null;
  };
  useShortcuts({
    replay: () => {
      const t = target();
      if (!t) return false;
      say(t);
    },
    slow: () => {
      const t = target();
      if (!t) return false;
      say(t, true);
    },
  });
  const keyLine = asking ? (path.ask?.hear.filter((l) => l.en).at(-1) ?? null) : null;
  const pick = (o: ChatOption) => {
    if (!path.ask) return;
    setPicks((p) => ({ ...p, [path.ask!.key]: o.id }));
    // a scene as before: the answer and its whole reply at once; a branching one: the answer, then line by line
    setCount(all.length + 1 + (branching ? 0 : o.reply.length));
    onPick?.(o);
  };
  const boxRef = useRef<HTMLDivElement>(null);
  // Enter goes on wherever the keyboard is: a listen button that was clicked keeps it (talkKeys enterGoesOn)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const foot = footRef.current;
      if (e.key !== 'Enter' || !foot || e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (ignoredKeyTarget(e.target, boxRef.current) || !enterGoesOn(e.target)) return;
      e.preventDefault();
      foot.click();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const options = asking && path.ask ? path.ask.choice.options : [];
  usePickNumber(options.length, (i) => pick(options[i]), boxRef);
  const name = (line: ChatLine) => (line.who === 'them' ? them : line.who === 'you' ? you : line.who === 'kid' ? kid || 'Bé' : line.who === 'other' ? otherName(line.as) : '');
  const otherNm = cast.other ? otherName(cast.other) : '';
  const fill = (t: string) => fillLine(t, you, kid, otherNm);
  // a Vietnamese line is translated before the names go in (its English keeps {name} / {kid})
  const fillVi = (t: string) => fillLine(tr(t), you, kid, otherNm);
  // an event CG (data/cg.ts) above its line once that line comes: a scene line's by its index, a reply line's by its mark
  const cgAt = (s: PathItem) => (s.kind === 'line' && s.at !== undefined ? cgOfLine(cast.placeId, scene, s.at) : s.line.cg ? cgOfLine(cast.placeId, { ...scene, lines: [s.line] }, 0) : null);
  const voice = romanceVoice('them', cast);
  const actIcon = (o: ChatOption) => (o.act ? <Icon icon={ACT_ICON[o.act]} size={15} /> : null);
  return (
    <div ref={boxRef} className={'town-chat' + (branching ? ' is-branching' : '')}>
      <p className="town-ep-scene">{fillVi(scene.scene)}</p>
      <ol ref={linesRef} className="town-chat-lines" aria-live="polite">
        {shown.map((s, i) => {
          const { line, key } = s;
          const cg = cgAt(s);
          const act = s.kind === 'pick' && s.option && !s.option.en;
          return [
            cg ? <CgInScene key={key + ':cg'} cg={cg} /> : null,
            <li key={key} ref={i === shown.length - 1 ? endRef : undefined} className={'town-chat-line is-' + line.who + (act ? ' is-act' : '') + (s.keyLine ? ' is-key' : '')}>
              {line.who === 'narr' ? (
                <p className="town-chat-narr">{fillVi(line.vi)}</p>
              ) : act ? (
                <p className="town-chat-act">
                  {actIcon(s.option!)}
                  <span>{fillVi(line.vi)}</span>
                </p>
              ) : (
                <>
                  <span className="town-chat-who" data-vi={line.who === 'you' || (line.who === 'kid' && kid) ? '' : undefined}>
                    {name(line)}
                  </span>
                  {line.en && s.textHidden ? (
                    // a key line before its choice: only heard (▶, slow and still connected), its words on request
                    <p className="town-chat-en is-hidden">
                      <span className="town-chat-ear">Nghe rồi chọn</span>
                      <button type="button" className="btn btn-ghost btn-sm btn-icon town-chat-play" onClick={() => say(line)} aria-label="Nghe câu này" title="Nghe câu này">
                        <Icon icon={Volume2} size={15} />
                      </button>
                      <button type="button" className="btn btn-ghost btn-sm btn-icon town-chat-play" onClick={() => say(line, true)} aria-label={CONNECTED_SLOW_TITLE} title={CONNECTED_SLOW_TITLE}>
                        <Icon icon={Turtle} size={15} />
                      </button>
                      <button type="button" className="btn btn-ghost btn-sm town-chat-reveal" onClick={() => path.ask && setRead((r) => new Set([...r, path.ask!.key]))}>
                        <Icon icon={Eye} size={15} />
                        Hiện chữ
                      </button>
                    </p>
                  ) : line.en && (
                    <p className="town-chat-en" lang="en">
                      {s.kind === 'pick' && s.option ? actIcon(s.option) : null}
                      {fill(line.en)}
                      <button type="button" className="btn btn-ghost btn-sm btn-icon town-chat-play" onClick={() => say(line)} aria-label="Nghe câu này" title="Nghe câu này">
                        <Icon icon={Volume2} size={15} />
                      </button>
                      {s.keyLine && (
                        <button type="button" className="btn btn-ghost btn-sm btn-icon town-chat-play" onClick={() => say(line, true)} aria-label={CONNECTED_SLOW_TITLE} title={CONNECTED_SLOW_TITLE}>
                          <Icon icon={Turtle} size={15} />
                        </button>
                      )}
                    </p>
                  )}
                  {s.hidden ? <p className="town-chat-vi is-hidden">Nghĩa hiện sau khi bạn chọn</p> : (!line.en || meaningUnder(fill(line.en), fillVi(line.vi)) != null) && <p className="town-chat-vi">{fillVi(line.vi)}</p>}
                </>
              )}
            </li>,
            s.missed && s.missed.length > 0 ? (
              <li key={key + ':learn'} className="town-chat-learn">
                <details className="how">
                  <summary>{tl`${them} vừa nói gì?`}</summary>
                  {s.missed
                    .filter((l) => l.en)
                    .map((l, j) => {
                      const en = fill(l.en!);
                      return (
                        <div key={j} className="town-chat-learn-line">
                          <p lang="en">{en}</p>
                          {meaningUnder(en, fillVi(l.vi)) != null && <p className="town-chat-vi">{fillVi(l.vi)}</p>}
                          <SpokenSentence result={decode(en)} compact />
                          <ListenPair text={en} voice={voice} browserOnly />
                        </div>
                      );
                    })}
                </details>
              </li>
            ) : null,
          ];
        })}
      </ol>
      {asking && path.ask ? (
        <div className="town-chat-choice" role="group" aria-label={path.ask.choice.q}>
          <div className="town-chat-q-row">
            <p className="town-chat-q">{fillVi(path.ask.choice.q)}</p>
            {/* the key line, at hand while choosing (the options may cover it in a short sheet) */}
            {keyLine && (
              <span className="town-chat-q-play">
                <button type="button" className="btn btn-ghost btn-sm btn-icon" onClick={() => say(keyLine)} aria-label={tl`Nghe lại câu của ${them}`} title={tl`Nghe lại câu của ${them}`}>
                  <Icon icon={Volume2} size={15} />
                </button>
                <button type="button" className="btn btn-ghost btn-sm btn-icon" onClick={() => say(keyLine, true)} aria-label={CONNECTED_SLOW_TITLE} title={CONNECTED_SLOW_TITLE}>
                  <Icon icon={Turtle} size={15} />
                </button>
              </span>
            )}
          </div>
          <div className="town-reply-list">
            {path.ask.choice.options.map((o, i) => (
              <button key={o.id} type="button" className={'town-reply' + (o.en ? '' : ' is-act') + (seen?.has(o.id) ? ' is-seen' : '')} onClick={() => pick(o)} aria-keyshortcuts={String(i + 1)}>
                <span className="town-reply-key" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="town-reply-text">
                  {o.en ? (
                    <>
                      <span lang="en" className="town-reply-en">
                        {actIcon(o)}
                        {fill(o.en)}
                      </span>
                      {meaningUnder(fill(o.en), fillVi(o.vi)) != null && <span className="town-chat-vi">{fillVi(o.vi)}</span>}
                    </>
                  ) : (
                    <span className="town-chat-act">
                      {actIcon(o)}
                      <span>{fillVi(o.vi)}</span>
                    </span>
                  )}
                  {seen?.has(o.id) && (
                    <span className="town-reply-seen">
                      <Icon icon={Check} size={13} />
                      <span>Đã chọn lần trước</span>
                    </span>
                  )}
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : showCinema ? null : (
        <div className="town-talk-foot">
          <button ref={footRef} type="button" className="btn btn-primary" onClick={() => (finished ? onDone(firstPick, { picks: path.picks, ended: path.ended }) : setCount((n) => n + 1))} aria-keyshortcuts="Enter">
            {finished ? 'Xong' : 'Tiếp'}
          </button>
          {replay && !linesDone && count < all.length - 1 && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setCount(all.length)}>
              <Icon icon={FastForward} size={15} />
              {path.ask ? 'Tua tới lựa chọn' : 'Tua tới cuối cảnh'}
            </button>
          )}
        </div>
      )}
      {showCinema && scene.cinema && <CgCinema ids={scene.cinema} sound={autoplay} onDone={() => setCinemaDone(true)} />}
    </div>
  );
}

/** The newest line into view, above the sheet's sticky foot ("Tiếp" or a pinned choice), which would cover it. */
function followEnd(el: HTMLElement): void {
  const foot = el.closest('.town-chat')?.querySelector<HTMLElement>(':scope > .town-talk-foot, :scope > .town-chat-choice');
  el.style.scrollMarginBottom = `${(foot?.offsetHeight ?? 0) + 8}px`;
  el.scrollIntoView({ block: 'nearest' });
}
