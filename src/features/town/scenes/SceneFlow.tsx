// The three steps every "cảnh nghe" goes through, in the town (ListenPanel: a bench, the radio, a get-together, the
// bus) and in the city (city/CityScenePanel: an episode, a short talk): the whole scene as SOUND ONLY, then its
// questions with one try each, then the words, line by line. One job per step: listen, answer, read.
// Whoever uses it picks the scene, says how a line sounds and who speaks, and is told the result once.

import { answerMood } from '../friends/friendModel';
import { enterGoesOn } from '../talkKeys';
import { useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, Check, Play, Radio, RotateCcw, Turtle, Volume2, X } from 'lucide-react';
import { Icon } from '../../../components/Icon';
import SpokenSentence from '../../../components/SpokenSentence';
import { CAREFUL_LABEL } from '../../../core/playback';
import { YOU, type SceneLine, type SceneQuestion } from '../../../core/town/sceneTypes';
import { stopSpeaking } from '../../../core/tts';
import { Coin, SoundBars } from '../art';
import type { PortraitMood } from '../portraitSheet';
import { safeDecode } from '../../dictation/decodeCache';
import { playSfx } from '../sfx';
import SayMic from './SayMic';
import { useShortcuts } from '../../../components/useShortcuts';
import { tl, tr } from '../../../i18n';
import { meaningUnder } from '../../../i18n/meaning';
import { lineFace } from '../../../core/town/faceMood';
import { lineOutfit, linePose, type Outfit, type Pose } from '../../../core/town/outfit';
import type { CharacterId } from '../engine/sim';
import Bust from '../skin/Bust';
import { personStyle } from '../skin/person';
import { TalkStandContext } from '../skin/talkStand';
import './scenes.css';

export interface FlowScene {
  /** Shown only once the questions are answered. */
  title: string;
  lines: readonly SceneLine[];
  questions: readonly SceneQuestion[];
}

/** How the learner did: questions right at the first try, of how many, and how often the whole scene was played. */
export interface FlowResult {
  right: number;
  asked: number;
  plays: number;
}

/** What the scene gave, shown with the words: xu and a few short lines (a cap reached, friendship gained). */
export interface FlowEnd {
  xu: number;
  notes: readonly string[];
}

export interface SceneFlowProps {
  scene: FlowScene;
  /** One Vietnamese line before listening: where the learner is and who is talking, never what about. */
  intro: string;
  nameOf: (who: string) => string;
  /**
   * A speaker's picture at `size` px (`card`: the big rounded-square one of whoever speaks, Stardew style, with its
   * `mood`; else a small round one); null without one (a voice only heard: a radio is shown).
   */
  face?: (who: string, look: FaceLook) => ReactNode;
  /** Whose drawn picture a speaker has, when it is not their own id ("partner"); null: no picture of theirs. */
  bustOf?: (who: string) => string | null;
  say: (line: SceneLine, careful: boolean) => Promise<void>;
  /** Called whenever the voice is stopped: a `say` that speaks a line in pieces ends it there. A stable function. */
  hush?: () => void;
  /** Loads the clip of a line about to be said (the next one, while this one plays): no wait between two speakers. */
  warm?: (line: SceneLine) => void;
  /** The last question is answered: write the result down, say what it gave. Called once. */
  onDone: (result: FlowResult) => FlowEnd;
  /** Who is speaking now (null = nobody): the stage shows it over their head. */
  onSpeaking?: (who: string | null) => void;
  onClose: () => void;
  /** The stage's sound-effects setting. */
  sound: boolean;
  /** The one the learner came to (their place, the event's host): the big face until somebody else speaks. */
  host?: string | null;
  /** A button before "Xong" on the last step (go on somewhere). */
  doneExtra?: ReactNode;
  /** A second button beside "Nghe" before the first listen (skip the scene). */
  readyExtra?: ReactNode;
  /** The last step's main button (default "Xong"). */
  closeLabel?: string;
}

/** How a speaker's picture is asked for (SceneFlowProps.face). */
export interface FaceLook {
  size: number;
  card: boolean;
  mood: PortraitMood;
  /** What the big face wears (an `outfit` their lines named so far; core/town/outfit.ts). */
  outfit?: Outfit;
  /** Which way the big face faces (a `pose` their lines named so far). */
  pose?: Pose;
}

/** The big picture of whoever speaks (owner, 2026-11-26: "stardew valley lúc nào cũng nhìn rõ được avatar"). */
function bigFace(): number {
  try {
    return window.matchMedia('(max-width: 720px)').matches ? 96 : 148;
  } catch {
    return 148;
  }
}
const SMALL_FACE = 48;
/** `data-vi` for a name the learner typed (their own, their child's), never for the word that stands in for it. */
const typedName = (who: string, name: string) => ((who === YOU && name !== 'Bạn') || (who === 'kid' && name !== 'Bé') ? '' : undefined);

/**
 * Who is talking, Stardew style: the one speaking now (else the last one who spoke) big, in a card with their name
 * under it, the others small beside. Inside the panel, so it never covers the people talking on the stage (the
 * camera frames them in what the panel leaves: engine/stage useStageInsets).
 */
function Speakers({ who, main, live, mood, outfit, pose, nameOf, picture, big }: { who: readonly string[]; main: string; live: string | null; mood: PortraitMood; outfit?: Outfit; pose?: Pose; nameOf: (w: string) => string; picture?: (who: string, look: FaceLook) => ReactNode; big: number }) {
  const pic = picture?.(main, { size: big, card: true, mood, outfit, pose });
  const rest = who.filter((w) => w !== main);
  return (
    <div className="town-ls-stage" aria-label="Người đang nói">
      <figure className={'town-ls-card' + (live === main ? ' is-live' : '')} style={{ width: big }}>
        {pic ?? (
          <span className="town-ls-radio is-big" style={{ width: big, height: big }} aria-hidden="true">
            <Icon icon={Radio} size={Math.round(big * 0.4)} />
          </span>
        )}
        <figcaption className="town-ls-plate" data-vi={typedName(main, nameOf(main))}>
          {nameOf(main)}
        </figcaption>
      </figure>
      {rest.length > 0 && (
        <div className="town-ls-faces">
          {rest.map((w) => (
            <Face key={w} who={w} name={nameOf(w)} live={live === w} picture={picture} />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * The same in a scene's own frame (skin/SceneFrame): the one speaking stands on the panel, head and shoulders, their
 * name on a plate in their colour, the others small beside the plate.
 */
function Standing({ who, main, live, mood, outfit, pose, nameOf, picture, bustOf }: { who: readonly string[]; main: string; live: string | null; mood: PortraitMood; outfit?: Outfit; pose?: Pose; nameOf: (w: string) => string; picture?: (who: string, look: FaceLook) => ReactNode; bustOf?: (who: string) => string | null }) {
  const id = bustOf ? bustOf(main) : main;
  // (a voice only heard has no picture at all: a radio stands there)
  const seen = picture?.(main, { size: SMALL_FACE, card: false, mood: 'neutral' });
  const rest = who.filter((w) => w !== main);
  return (
    <div className="game-who" style={id ? personStyle(id) : undefined} aria-label="Người đang nói">
      <div className="game-talk-stand">
        {seen && id ? (
          <Bust who={id as CharacterId} mood={mood} outfit={outfit} pose={pose} name={nameOf(main)} world speaking={live === main} />
        ) : (
          <span className="game-bust is-card is-voice" aria-hidden="true">
            {seen ? picture?.(main, { size: 132, card: true, mood }) : <Icon icon={Radio} size={56} />}
          </span>
        )}
      </div>
      <div className="game-plate-row">
        <div className="game-plate">
          <span className="game-plate-name" data-vi={typedName(main, nameOf(main))}>
            {nameOf(main)}
          </span>
        </div>
        {rest.length > 0 && (
          <div className="game-others">
            {rest.map((w) => (
              <span key={w} className="game-other" title={nameOf(w)} data-vi={typedName(w, nameOf(w))}>
                {picture?.(w, { size: 40, card: false, mood: 'neutral' }) ?? (
                  <span className="town-ls-radio" aria-hidden="true">
                    <Icon icon={Radio} size={20} />
                  </span>
                )}
                <span className="sr-only" data-vi={typedName(w, nameOf(w))}>
                  {nameOf(w)}
                </span>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Face({ who, name, live, picture }: { who: string; name: string; live: boolean; picture?: (who: string, look: FaceLook) => ReactNode }) {
  const pic = picture?.(who, { size: SMALL_FACE, card: false, mood: 'neutral' });
  return (
    <span className={'town-ls-face' + (live ? ' is-live' : '')}>
      {pic ?? (
        <span className="town-ls-radio" aria-hidden="true">
          <Icon icon={Radio} size={22} />
        </span>
      )}
      <span className="town-ls-who" data-vi={typedName(who, name)}>
        {name}
      </span>
    </span>
  );
}

/** One line of the words, after the questions: decoded, its meaning, "Nghe" (connected) and the careful version. */
function SaidLine({ line, name, say }: { line: SceneLine; name: string; say: (line: SceneLine, careful: boolean) => Promise<void> }) {
  const decoded = useMemo(() => safeDecode(line.text), [line.text]);
  return (
    <li className="town-ls-line">
      <span className="town-ls-line-who" data-vi={typedName(line.who, name)}>
        {name}
      </span>
      {decoded.tokens.length > 0 ? (
        <SpokenSentence result={decoded} compact />
      ) : (
        <p className="town-ls-en" lang="en">
          {line.text}
        </p>
      )}
      {meaningUnder(line.text, tr(line.vi)) != null && <p className="town-ls-vi">{line.vi}</p>}
      <div className="town-ls-line-btns">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => void say(line, false)}>
          <Icon icon={Volume2} size={15} />
          Nghe
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => void say(line, true)}>
          <Icon icon={Turtle} size={15} />
          {CAREFUL_LABEL}
        </button>
      </div>
    </li>
  );
}

export default function SceneFlow({ scene, intro, nameOf, face, bustOf, say, hush, warm, onDone, onSpeaking, onClose, sound, host, doneExtra, readyExtra, closeLabel }: SceneFlowProps) {
  const stand = useContext(TalkStandContext);
  const [step, setStep] = useState<'ready' | 'playing' | 'asking' | 'done'>('ready');
  const [speaking, setSpeaking] = useState<number | null>(null);
  const [lastWho, setLastWho] = useState<string | null>(null);
  // the line of theirs said last (their face follows its `mood`)
  const [lastAt, setLastAt] = useState<number | null>(null);
  /**
   * The learner's own line waiting to be said (sceneTypes YOU; the first time through only): the talk stops on it,
   * it is shown with its meaning, and "Nói" (or Enter) says it and lets the other answer.
   */
  const [yourTurn, setYourTurn] = useState<number | null>(null);
  const said = useRef<(() => void) | null>(null);
  const heardOnce = useRef(false);
  // "Dừng, vào câu hỏi" only once the scene was heard through (owner 2026-12-15: "mới nghe lần đầu mà sao có Stop, go to
  // questions?"): the first time it plays to the end, the learner's own lines included
  const [heard, setHeard] = useState(false);
  const [big] = useState(bigFace);
  const [plays, setPlays] = useState(0);
  const questions = scene.questions;
  /** The option picked for each question so far (one try each), and the question on the screen. */
  const [picked, setPicked] = useState<number[]>([]);
  const [asking, setAsking] = useState(0);
  const [end, setEnd] = useState<(FlowEnd & { right: number }) | null>(null);
  const token = useRef(0);
  const result = useRef<FlowResult | null>(null);

  useEffect(
    () => () => {
      token.current += 1;
      hush?.();
      stopSpeaking();
    },
    [hush],
  );
  // whoever speaks is shown speaking in the world too
  useEffect(() => {
    onSpeaking?.(speaking !== null ? (scene.lines[speaking]?.who ?? null) : null);
  }, [speaking, scene, onSpeaking]);
  useEffect(() => () => onSpeaking?.(null), [onSpeaking]);

  /** The whole scene, line after line; pressing again while it plays starts it over. */
  const play = useCallback(async () => {
    const mine = ++token.current;
    stopSpeaking();
    said.current?.();
    setYourTurn(null);
    setPlays((n) => n + 1);
    setStep((s) => (s === 'ready' ? 'playing' : s));
    // the first time through, the learner says their own lines (a talk they began); after that it plays straight on
    const turns = !heardOnce.current;
    for (let i = 0; i < scene.lines.length; i++) {
      if (token.current !== mine) return;
      const line = scene.lines[i];
      if (turns && line.who === YOU) {
        setSpeaking(null);
        setYourTurn(i);
        await new Promise<void>((done) => {
          said.current = done;
        });
        said.current = null;
        if (token.current !== mine) return;
        setYourTurn(null);
      }
      setSpeaking(i);
      if (line.who !== YOU) {
        setLastWho(line.who);
        setLastAt(i);
      }
      const next = scene.lines[i + 1];
      if (next && warm) warm(next);
      await say(line, false);
    }
    if (token.current !== mine) return;
    heardOnce.current = true;
    setHeard(true);
    setSpeaking(null);
    setStep((s) => (s === 'playing' ? 'asking' : s));
  }, [scene, say, warm]);
  const goOn = useCallback(() => said.current?.(), []);
  const stop = useCallback(() => {
    token.current += 1;
    hush?.();
    stopSpeaking();
    said.current?.();
    setYourTurn(null);
    heardOnce.current = true;
    setHeard(true);
    setSpeaking(null);
    setStep((s) => (s === 'playing' ? 'asking' : s));
  }, [hush]);

  const answered = picked.length > asking;
  const pick = useCallback(
    (i: number) => {
      if (step !== 'asking' || picked.length !== asking) return;
      playSfx(i === questions[asking].answer ? 'right' : 'wrong', sound);
      setPicked((p) => [...p, i]);
    },
    [step, picked.length, asking, questions, sound],
  );
  /** After the last answer: the words. */
  const finish = useCallback(() => {
    if (!answered || picked.length < questions.length) return;
    token.current += 1;
    hush?.();
    stopSpeaking();
    setSpeaking(null);
    const r: FlowResult = result.current ?? { right: picked.filter((p, k) => p === questions[k].answer).length, asked: questions.length, plays };
    result.current = r;
    setEnd({ ...onDone(r), right: r.right });
    setStep('done');
  }, [answered, picked, questions, plays, onDone, hush]);

  // Shared nghe lại / chậm; 1–3 answer; Enter goes on
  useShortcuts(
    {
      replay: () => {
        if (step !== 'asking') return false;
        void play();
      },
      slow: () => {
        if (step !== 'asking') return false;
        void play();
      },
      skip: () => {
        if (step !== 'asking' || !answered) return false;
        if (asking === questions.length - 1) finish();
        else setAsking(asking + 1);
      },
    },
    { enabled: step === 'asking' },
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (yourTurn !== null && e.key === 'Enter' && enterGoesOn(e.target)) {
        // the turn's main button (the microphone, "Nói xong" while it listens, or going on): a focused button there is its own
        if (e.target instanceof HTMLElement && e.target.closest('.town-say')) return;
        e.preventDefault();
        const main = document.querySelector<HTMLButtonElement>('.town-say .btn-primary');
        if (main) main.click();
        else said.current?.();
        return;
      }
      if (step === 'asking' && !answered && ['1', '2', '3'].includes(e.key)) {
        e.preventDefault();
        pick(Number(e.key) - 1);
      } else if (e.key === 'Enter' && step === 'asking' && answered && enterGoesOn(e.target)) {
        e.preventDefault();
        if (asking === questions.length - 1) finish();
        else setAsking(asking + 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step, answered, asking, questions.length, pick, finish, yourTurn]);

  // the people the learner talks with (not the learner: their lines are shown, not a face)
  const who = [...new Set(scene.lines.map((l) => l.who))].filter((w) => w !== YOU);
  const spoken = speaking !== null ? (scene.lines[speaking]?.who ?? null) : null;
  const live = spoken === YOU ? null : spoken;
  // the big one: whoever speaks now, else whoever spoke last, else the one the learner came to, else the first
  // (owner, 2026-11-26: talked to Jun, Gus was the big face)
  const main = live ?? lastWho ?? (host && who.includes(host) ? host : (who[0] ?? ''));
  // the big face wears the `mood` of the line it says now (or said last: docs/portrait-prompts.md "Vẻ mặt theo câu
  // thoại"); once a question is answered, the answer's: pleased when understood, sad when not (friends/friendModel answerMood)
  const at = speaking ?? lastAt;
  const lineMood = at !== null && at < scene.lines.length ? lineFace(scene.lines.slice(0, at + 1).map((l) => ({ who: l.who, mood: l.who === main ? l.mood : undefined })), at, (l) => l.who === main) : null;
  const outfit = at !== null && at < scene.lines.length ? (lineOutfit(scene.lines.slice(0, at + 1).map((l) => ({ outfit: l.who === main ? l.outfit : undefined })), at) ?? undefined) : undefined;
  const pose = at !== null && at < scene.lines.length ? (linePose(scene.lines.slice(0, at + 1).map((l) => ({ pose: l.who === main ? l.pose : undefined })), at) ?? undefined) : undefined;
  const mood: PortraitMood = step === 'asking' && answered ? answerMood(picked[asking] === questions[asking].answer) : (lineMood ?? 'neutral');
  const faces = stand ? (
    createPortal(<Standing who={who} main={main} live={live} mood={mood} outfit={outfit} pose={pose} nameOf={nameOf} picture={face} bustOf={bustOf} />, stand)
  ) : (
    <Speakers who={who} main={main} live={live} mood={mood} outfit={outfit} pose={pose} nameOf={nameOf} picture={face} big={big} />
  );

  // ── the words ──
  if (step === 'done' && end) {
    const right = end.right;
    // a line heard again stops the replay of the whole scene (one voice: its next line would cut this one)
    const sayOne = (line: SceneLine, careful: boolean) => {
      token.current += 1;
      hush?.();
      setSpeaking(null);
      return say(line, careful);
    };
    return (
      <div className="town-ls">
        {stand && faces}
        <p className="town-ls-kicker">{scene.title}</p>
        <p className="town-ls-verdict">
          <Icon icon={right > 0 ? Check : X} size={16} />
          {questions.length === 1 ? (right === 1 ? 'Bạn nghe ra ý chính.' : 'Lần này chưa bắt được ý.') : tl`Đúng ${right}/${questions.length} câu hỏi.`}
          {end.xu > 0 && (
            <span className="town-gain">
              <Coin size={16} />+{end.xu}
            </span>
          )}
        </p>
        {end.notes.map((n) => (
          <p key={n} className="town-build-hint">
            {n}
          </p>
        ))}
        <h4 className="town-ls-sub">Họ đã nói gì</h4>
        <ol className="town-ls-lines">
          {scene.lines.map((l, i) => (
            <SaidLine key={i} line={l} name={nameOf(l.who)} say={sayOne} />
          ))}
        </ol>
        <div className="town-talk-foot">
          <button type="button" className="btn btn-ghost" onClick={() => void play()}>
            <Icon icon={RotateCcw} size={16} />
            Nghe lại cả đoạn
          </button>
          {doneExtra}
          <button type="button" className={doneExtra ? 'btn btn-ghost' : 'btn btn-primary'} onClick={onClose} autoFocus={!doneExtra}>
            {closeLabel ?? 'Xong'}
          </button>
        </div>
      </div>
    );
  }

  // ── a question ──
  if (step === 'asking') {
    const q = questions[asking];
    const mine = answered ? picked[asking] : -1;
    const last = asking === questions.length - 1;
    return (
      <div className="town-ls">
        {faces}
        <div className="town-ls-ask" role="group" aria-label={q.q}>
          <p className="town-ls-q">
            {questions.length > 1 && <span className="town-ls-count">{tl`Câu ${asking + 1}/${questions.length}`}</span>}
            {q.q}
          </p>
          <div className="town-reply-list town-ls-options">
            {q.options.map((o, i) => (
              <button
                key={i}
                type="button"
                className={'town-reply' + (answered && i === q.answer ? ' is-right' : '') + (answered && i === mine && i !== q.answer ? ' is-wrong' : '')}
                onClick={() => pick(i)}
                disabled={answered}
              >
                <span className="town-reply-key" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="town-reply-text">
                  {o}
                </span>
              </button>
            ))}
          </div>
        </div>
        <div className="town-talk-foot">
          <button type="button" className="btn btn-ghost" onClick={() => void play()}>
            <Icon icon={speaking !== null ? Volume2 : RotateCcw} size={16} />
            Nghe lại
          </button>
          {answered && (
            <button type="button" className="btn btn-primary" onClick={last ? finish : () => setAsking(asking + 1)} autoFocus>
              {last ? 'Xem họ đã nói gì' : 'Câu tiếp'}
              <Icon icon={ArrowRight} size={16} />
            </button>
          )}
        </div>
      </div>
    );
  }

  // ── before and while listening: no words ──
  return (
    <div className="town-ls">
      <p className="town-ep-scene">{intro}</p>
      {faces}
      {yourTurn !== null ? (
        <div className="town-ls-you" role="group" aria-label="Lượt bạn nói">
          <span className="town-ls-you-who">Tới lượt bạn: nói to câu này</span>
          <p className="town-ls-you-en" lang="en">
            {scene.lines[yourTurn].text}
          </p>
          {meaningUnder(scene.lines[yourTurn].text, tr(scene.lines[yourTurn].vi)) != null && <p className="town-ls-vi">{scene.lines[yourTurn].vi}</p>}
        </div>
      ) : (
        <p className="town-ls-hearing">
          <SoundBars on={step === 'playing'} />
          {step === 'playing' ? (spoken === YOU ? 'Bạn đang nói…' : 'Đang nói… chỉ nghe thôi, chưa có chữ.') : 'Nghe hết một lượt rồi trả lời. Chưa có chữ để nhìn.'}
        </p>
      )}
      {yourTurn !== null ? (
        <div className="town-say">
          <SayMic key={yourTurn} line={scene.lines[yourTurn].text} onSaid={goOn} onStop={heard ? stop : undefined} />
        </div>
      ) : (
        <div className="town-talk-foot">
        {step === 'playing' ? (
          heard && (
            <button type="button" className="btn btn-ghost" onClick={stop}>
              Dừng, vào câu hỏi
            </button>
          )
        ) : (
          <>
            {readyExtra}
            <button type="button" className="btn btn-primary" onClick={() => void play()} autoFocus>
              <Icon icon={Play} size={16} />
              Nghe
            </button>
          </>
        )}
        </div>
      )}
    </div>
  );
}
