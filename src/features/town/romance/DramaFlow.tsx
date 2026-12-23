// A scene of married life's drama (docs/marriage-plan.md §8), played block by block: lines heard first (their words come
// once the next check is answered, or at the end), and the listening checks the jobs already have: two talks at once
// (as the jobs' JobThreads, overlapping from speech level 3: core/town/difficulty), "Đó!" (as JobSpot), an answer by intent, a
// typed chunk (one hinted retry), a notebook. A mishearing is ONE consequence (`hit`) and the scene goes on; the lines a
// check rested on that were missed become review cards (`talk:<id>`, core/town/jobStore enrolJobMisses). The result goes
// to core/town/lifeStore finishDrama. Voices: core/town/dramaAudio (a town resident in their own voice, the learner and
// Westbay's people in a browser voice).

import { useEffect, useMemo, useRef, useState } from 'react';
import { Hand, Headphones, Volume2 } from 'lucide-react';
import { Icon } from '../../../components/Icon';
import { stopSpeaking } from '../../../core/tts';
import { dramaJobLine, DRAMA_LEVEL } from '../../../core/town/dramaAudio';
import type { DramaBlock, DramaLine, DramaScene, DramaWhen } from '../../../core/town/dramaTypes';
import type { DramaResult } from '../../../core/town/lifeStore';
import { enrolJobMisses } from '../../../core/town/jobStore';
import { speechLevelNow } from '../../../core/town/jobsStore';
import { SPEECH_RULES } from '../../../core/town/difficulty';
import { judgeTyped } from '../../../core/town/typing';
import { lineSeconds, sayJobLine } from '../jobs/jobAudio';
import { tl, tr } from '../../../i18n';
import { meaningUnder } from '../../../i18n/meaning';
import { apologyMood } from './moods';
import { usePickNumber } from './usePickNumber';
import { townPlace } from '../../../data/town';
import { cityPerson } from '../../../core/town/cityPeople';
import { lineFace, type FaceMood } from '../../../core/town/faceMood';
import { lineOutfit, linePose, type Outfit, type Pose } from '../../../core/town/outfit';

export interface DramaFlowProps {
  scene: DramaScene;
  /** The partner's id (a place id or a Westbay id): who 'them' is. */
  partner: string;
  /** Names shown over the lines. */
  them: string;
  you: string;
  third?: string;
  playerGender: 'male' | 'female';
  onDone: (result: DramaResult) => void;
  /**
   * The partner's face from the lines (docs/portrait-prompts.md "Vẻ mặt theo câu thoại"): the `mood` of their latest
   * line said that has one, until their next line without one; null = the page's own face.
   */
  onFace?: (mood: FaceMood | null) => void;
  /** What the partner wears from their lines (an `outfit` named), null = the page's default. */
  onOutfit?: (outfit: Outfit | null) => void;
  /** Which way the partner faces from their lines (a `pose` named), null = the page's default. */
  onPose?: (pose: Pose | null) => void;
  /**
   * A scene of several (M5's group): who said the latest of their lines, for the page to show THEM (their face comes
   * through onFace then, whoever it is); null before the first.
   */
  onSpeaker?: (id: string | null) => void;
}

type Phase = 'play' | 'ask' | 'end';

const passes = (when: DramaWhen | undefined, hits: ReadonlySet<string>) => !when || ('hit' in when ? hits.has(when.hit) : !hits.has(when.not));

export default function DramaFlow({ scene, partner, them, you, third = '', playerGender, onDone, onFace, onOutfit, onPose, onSpeaker }: DramaFlowProps) {
  const byId = useMemo(() => new Map(scene.lines.map((l) => [l.id, l])), [scene]);
  const together = SPEECH_RULES[speechLevelNow()].together;
  const [at, setAt] = useState(0);
  const [phase, setPhase] = useState<Phase>('play');
  const [hits, setHits] = useState<Set<string>>(() => new Set());
  const [notes, setNotes] = useState<Record<string, { value: string; right: boolean }>>({});
  const [heard, setHeard] = useState<string[]>([]);
  const [shown, setShown] = useState<string[]>([]);
  const [speaking, setSpeaking] = useState(false);
  const [track, setTrack] = useState(0);
  const [pressed, setPressed] = useState<string | null>(null);
  const [typed, setTyped] = useState('');
  const [tries, setTries] = useState(0);
  const [picked, setPicked] = useState<Record<string, string>>({});
  // the line being said now (the face follows it)
  const [saying, setSaying] = useState<string | null>(null);
  const missed = useRef<string[]>([]);
  const heardRef = useRef<string[]>([]);
  const pressedRef = useRef<string | null>(null);
  const alive = useRef(0);
  const trackRef = useRef(0);
  trackRef.current = track;
  // the block now (one whose `when` does not hold is skipped)
  const block: DramaBlock | null = scene.blocks[at] ?? null;
  // the partner's face: their lines said so far and the one sounding, in order; somebody else's leave it as it was
  const spoken = (saying && !heard.includes(saying) ? [...heard, saying] : heard)
    .map((id) => byId.get(id))
    .filter((l): l is DramaLine => !!l);
  const speaker = spoken.findLast((l) => l.who === 'them')?.speaker ?? null;
  useEffect(() => {
    onSpeaker?.(speaker);
  }, [speaker, onSpeaker]);
  const said = spoken.map((l) => {
    const own = l.who === 'them' && (!l.speaker || l.speaker === partner || !!onSpeaker);
    return { own, mood: own ? (l.mood ?? apologyMood(scene, l.id)) : undefined, outfit: own ? l.outfit : undefined, pose: own ? l.pose : undefined };
  });
  const face = lineFace(said, said.length - 1, (l) => l.own);
  useEffect(() => {
    onFace?.(face);
  }, [face, onFace]);
  const worn = lineOutfit(said, said.length - 1);
  useEffect(() => {
    onOutfit?.(worn);
  }, [worn, onOutfit]);
  const faced = linePose(said, said.length - 1);
  useEffect(() => {
    onPose?.(faced);
  }, [faced, onPose]);

  // (always said, "Âm thanh trò chơi" off too: the checks are about what was heard, and the words come only after them)
  const say = (id: string): Promise<void> => {
    const l = byId.get(id);
    if (!l) return Promise.resolve();
    return sayJobLine(dramaJobLine(l, scene, partner), DRAMA_LEVEL, { gender: playerGender });
  };
  const sayAll = async (ids: readonly string[], token: number) => {
    setSpeaking(true);
    for (const id of ids) {
      if (alive.current !== token) return false;
      setSaying(id);
      await say(id);
      markHeard(id);
    }
    if (alive.current === token) setSpeaking(false);
    return alive.current === token;
  };
  const markHeard = (id: string) => {
    if (!heardRef.current.includes(id)) heardRef.current = [...heardRef.current, id];
    setHeard(heardRef.current);
  };
  const reveal = () => setShown((s) => [...new Set([...s, ...heardRef.current])]);
  const hit = (name: string, line?: string) => {
    setHits((h) => new Set(h).add(name));
    if (line) missed.current.push(line);
  };
  /** On to the next block; the words heard so far show only once a check was answered (`show`), never before it. */
  const next = (show = false) => {
    if (show) reveal();
    setPressed(null);
    pressedRef.current = null;
    setTyped('');
    setTries(0);
    setTrack(0);
    setPhase('play');
    setAt((n) => n + 1);
  };

  // play a block's lines when it begins
  useEffect(() => {
    const token = ++alive.current;
    // (a replay asked for in the check just answered ends with it)
    setSpeaking(false);
    if (!block) {
      setPhase('end');
      reveal();
      return;
    }
    if (!passes(block.when, hits)) {
      setAt((n) => n + 1);
      return;
    }
    void (async () => {
      switch (block.kind) {
        case 'say':
          if (await sayAll(block.lines, token)) next();
          return;
        case 'spot': {
          setPhase('ask');
          await sayAll(block.lines, token);
          // a moment after the last line to press, then never pressed is missed
          await new Promise((r) => window.setTimeout(r, 1200));
          if (alive.current === token && !pressedRef.current) {
            // never pressed: missed
            hit(block.hit, block.at);
            pressedRef.current = 'never';
            setPressed('never');
          }
          return;
        }
        case 'threads': {
          setPhase('ask');
          setSpeaking(true);
          if (!together) {
            // an easier speech level: the talks one after another, each heard whole
            for (const t of block.tracks) {
              if (alive.current !== token) return;
              setTrack(block.tracks.indexOf(t));
              await sayAll(t.lines, token);
            }
          } else {
            // the talks at once: each line starts at its time; only the talk listened to is said; a key line going by
            // on another talk is missed
            const plan = block.tracks.flatMap((t, ti) => {
              let s = 0;
              return t.lines.map((id) => {
                const start = s;
                s += (lineSeconds(byId.get(id)?.en ?? '') + 0.6) * 1000;
                return { ti, id, start, key: t.key === id };
              });
            });
            plan.sort((a, b) => a.start - b.start);
            const t0 = performance.now();
            let chain: Promise<void> = Promise.resolve();
            for (const p of plan) {
              const wait = p.start - (performance.now() - t0);
              if (wait > 0) await new Promise((r) => window.setTimeout(r, wait));
              if (alive.current !== token) return;
              if (p.ti === trackRef.current) {
                chain = chain.then(() => say(p.id));
                markHeard(p.id);
              } else if (p.key) hit(block.hit, p.id);
            }
            await chain;
          }
          if (alive.current === token) {
            setSpeaking(false);
            next();
          }
          return;
        }
        case 'intent':
          setPhase('play');
          if (await sayAll(block.ask, token)) setPhase('ask');
          return;
        default:
          setPhase('ask');
      }
    })();
    const live = alive;
    return () => {
      // a block left (the next began, the panel closed): its playback stops waiting
      live.current++;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at]);
  useEffect(() => () => stopSpeaking(), []);
  // a phone's keyboard halves the panel: keep the field and its buttons in view, not under the panel's sticky foot
  const typing = phase === 'ask' && block?.kind === 'typed';
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (!typing) return;
    const show = () => formRef.current?.scrollIntoView({ block: 'end' });
    show();
    window.addEventListener('resize', show);
    return () => window.removeEventListener('resize', show);
  }, [typing, tries]);

  const nameOf = (l: DramaLine) => {
    // a line said by one of several in the same role (M5's group): their own name
    if (l.speaker) return townPlace(l.speaker)?.resident ?? cityPerson(l.speaker)?.name ?? them;
    const w = l.who;
    return w === 'them' ? them : w === 'you' ? you : w === 'third' ? third : w === 'clerk' ? tr('Bà Penrose') : 'Bé';
  };
  const finish = () => {
    if (missed.current.length) enrolJobMisses([...new Set(missed.current)]);
    onDone({ ok: scene.lost ? !scene.lost.some((h) => hits.has(h)) : hits.size === 0, hits: [...hits], notes });
  };

  // ── the check of the block now ──
  let check: React.ReactNode = null;
  // what the numbers shown on its choices do
  let choices = 0;
  let choose: (i: number) => void = () => undefined;
  if (block && phase === 'ask') {
    switch (block.kind) {
      case 'question':
        choices = block.options.length;
        choose = (i) => {
          if (block.options[i].id !== block.answer) hit(block.hit, block.about);
          next(true);
        };
        check = (
          <div className="town-chat-choice" role="group" aria-label={tr(block.q)}>
            <p className="town-chat-q">{block.q}</p>
            <div className="town-reply-list">
              {block.options.map((o, i) => (
                <button
                  key={o.id}
                  type="button"
                  className="town-reply"
                  onClick={() => choose(i)}
                  aria-keyshortcuts={String(i + 1)}
                >
                  <span className="town-reply-key" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="town-reply-text">{o.vi}</span>
                </button>
              ))}
            </div>
          </div>
        );
        break;
      case 'threads':
        // (the jobs' strips float over the stage; in a panel the same switch is drawn as the panel's own buttons)
        // the talks said one after another: nothing to switch, only whose talk is heard now
        if (together) {
          choices = block.tracks.length;
          choose = setTrack;
        }
        check = (
          <div className="town-chat-choice" role="group" aria-label="Nghe chuyện nào">
            <p className="town-chat-q">
              <Icon icon={Headphones} size={16} /> {tl`Đang nghe: ${block.tracks[track]?.label ?? ''}`}
            </p>
            {together && (
              <>
                <p className="town-build-hint">Các chuyện kia vẫn đang diễn ra, bạn không nghe thấy. Chuyển khi cần.</p>
                <div className="town-reply-list">
                  {block.tracks.map((t, i) => (
                    <button key={t.label} type="button" className="town-reply" aria-pressed={i === track} onClick={() => choose(i)} aria-keyshortcuts={String(i + 1)}>
                      <span className="town-reply-key" aria-hidden="true">
                        {i + 1}
                      </span>
                      <span className="town-reply-text">{t.label}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        );
        break;
      case 'spot': {
        const done = pressed !== null && !speaking;
        check = (
          <>
            <div className="town-chat-choice" role="group" aria-label="Bấm Đó khi nghe thấy">
              <p className="town-build-hint">{pressed ? 'Đã bấm. Nghe nốt.' : 'Bấm "Đó!" ngay lúc người ấy nói ra lý do thật. Sớm quá hay muộn quá đều tính.'}</p>
              <button
                type="button"
                className="town-reply"
                disabled={!!pressed}
                aria-keyshortcuts="Space"
                onClick={() => {
                if (pressedRef.current) return;
                // judged by the line being said (or the one just said, before the next begins)
                const done = block.lines.filter((id) => heard.includes(id)).length;
                const playing = speaking ? (block.lines[done] ?? null) : null;
                const justSaid = block.lines[done - 1] ?? null;
                const right = playing === block.at || justSaid === block.at;
                if (!right) hit(block.hit, block.at);
                pressedRef.current = right ? 'ok' : 'off';
                setPressed(pressedRef.current);
              }}
              >
                <Icon icon={Hand} size={18} />
                <span className="town-reply-text">Đó!</span>
              </button>
            </div>
            {done && (
              <div className="town-talk-foot">
                <button type="button" className="btn btn-primary" onClick={() => next()}>
                  Tiếp
                </button>
              </div>
            )}
          </>
        );
        break;
      }
      case 'intent':
        choices = picked[String(at)] ? 0 : block.options.length;
        choose = (i) => {
          const o = block.options[i];
          setPicked((p) => ({ ...p, [String(at)]: o.say }));
          if (!o.right) hit(o.hit ?? block.hit);
          const token = ++alive.current;
          setPhase('play');
          void sayAll([o.say, ...o.reply], token).then((ok) => ok && next(true));
        };
        check = (
          <div className="town-chat-choice" role="group" aria-label="Bạn đáp thế nào?">
            <p className="town-chat-q">Bạn đáp thế nào?</p>
            <div className="town-reply-list">
              {block.options.map((o, i) => (
                <button
                  key={o.say}
                  type="button"
                  className="town-reply"
                  disabled={!!picked[String(at)]}
                  onClick={() => choose(i)}
                  aria-keyshortcuts={String(i + 1)}
                >
                  <span className="town-reply-key" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="town-reply-text">{o.label}</span>
                </button>
              ))}
            </div>
          </div>
        );
        break;
      case 'typed': {
        const judge = () => {
          const r = judgeTyped(block.chunk, typed);
          if (r.correct) return next(true);
          if (tries === 0) {
            setTries(1);
            return;
          }
          hit(block.hit, block.line);
          next(true);
        };
        check = (
          <form
            ref={formRef}
            className="town-chat-choice"
            onSubmit={(e) => {
              e.preventDefault();
              judge();
            }}
          >
            <p className="town-chat-q">{tl`Gõ lại vài chữ ${them} vừa nói lúc trách bạn`}</p>
            {tries > 0 && <p className="town-build-hint">{tl`Gợi ý: ${judgeTyped(block.chunk, '').hint}`}</p>}
            <input className="input" lang="en" value={typed} onChange={(e) => setTyped(e.target.value)} autoFocus data-esc-leaves="" autoComplete="off" spellCheck={false} aria-label="Cụm từ bạn nghe được" />
            <div className="town-talk-foot">
              <button type="button" className="btn btn-ghost" onClick={() => void sayAll([block.line], ++alive.current)}>
                <Icon icon={Volume2} size={16} />
                Nghe lại
              </button>
              <button type="submit" className="btn btn-primary" disabled={!typed.trim()}>
                Xong
              </button>
            </div>
          </form>
        );
        break;
      }
      case 'notebook': {
        const ready = block.entries.every((e) => notes[e.key]);
        check = (
          <div className="town-chat-choice" role="group" aria-label="Sổ tay">
            <p className="town-chat-q">Ghi vào sổ tay</p>
            {block.entries.map((e) => (
              <fieldset key={e.key} className="town-love-note">
                <legend>{e.label}</legend>
                <div className="town-me-row">
                  {e.options.map((o) => (
                    <button key={o.value} type="button" aria-pressed={notes[e.key]?.value === o.value} className={'btn btn-sm' + (notes[e.key]?.value === o.value ? ' btn-soft is-on' : ' btn-ghost')} onClick={() => setNotes((n) => ({ ...n, [e.key]: { value: o.value, right: o.value === e.answer } }))}>
                      {o.label}
                    </button>
                  ))}
                </div>
              </fieldset>
            ))}
            <div className="town-talk-foot">
              <button type="button" className="btn btn-ghost" onClick={() => void sayAll(block.entries.map((e) => e.line), ++alive.current)}>
                <Icon icon={Volume2} size={16} />
                Nghe lại
              </button>
              <button type="button" className="btn btn-primary" disabled={!ready} onClick={() => next(true)}>
                Ghi xong
              </button>
            </div>
          </div>
        );
        break;
      }
      default:
    }
  }

  const boxRef = useRef<HTMLDivElement>(null);
  usePickNumber(choices, choose, boxRef);

  const lines = shown.map((id) => byId.get(id)).filter((l): l is DramaLine => !!l);
  return (
    <div className="town-chat" ref={boxRef}>
      <p className="town-ep-scene">{scene.scene}</p>
      <ol className="town-chat-lines" aria-live="polite">
        {lines.map((l) => (
          <li key={l.id} className={'town-chat-line is-' + (l.who === 'you' ? 'you' : l.who === 'them' ? 'them' : 'kid')}>
            <span className="town-chat-who" data-vi={l.who === 'you' ? '' : undefined}>
              {nameOf(l)}
            </span>
            <p className="town-chat-en" lang="en">
              {l.en}
              {/* (one voice: while the scene speaks, this would cut the line being said) */}
              <button type="button" className="btn btn-ghost btn-sm btn-icon town-chat-play" disabled={speaking} onClick={() => void say(l.id)} aria-label="Nghe câu này" title="Nghe câu này">
                <Icon icon={Volume2} size={15} />
              </button>
            </p>
            {meaningUnder(l.en, tr(l.vi)) != null && <p className="town-chat-vi">{l.vi}</p>}
          </li>
        ))}
      </ol>
      {phase === 'play' && block && (
        <p className="town-build-hint" role="status">
          {speaking ? 'Đang nghe…' : ' '}
        </p>
      )}
      {check}
      {phase === 'end' && (
        <div className="town-talk-foot">
          <button type="button" className="btn btn-primary" onClick={finish} autoFocus>
            Xong
          </button>
        </div>
      )}
    </div>
  );
}
