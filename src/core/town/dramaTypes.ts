// The shapes of married life's drama (docs/marriage-plan.md §8, "Hợp đồng cho người viết nội dung" at its head): a
// scene is spoken lines and listening checks of kinds the jobs already have (two talks at once, "Đó!", an answer by
// intent, a typed chunk, a notebook, a question after listening). A mishearing is ONE consequence (`hit`) and the
// scene goes on; the scene's outcome is `ok` when no check was missed. Played by features/town/romance/DramaFlow.tsx,
// whose result the IO (./lifeStore finishDrama) writes into the book (./life events).

import type { FaceMood } from './faceMood';
import type { Outfit, Pose } from './outfit';

/**
 * Who says a line. 'them': the partner (or the ex); 'you': the learner's character (shown and said by a browser voice
 * of their sex, never a shipped clip: docs/marriage-plan.md §9); 'third': the scene's third person (`DramaScene.third`:
 * a mediator, a customer, a relative); 'kid': a child of the two; 'clerk': Mrs Penrose at Westbay's registry office.
 */
export type DramaWho = 'them' | 'you' | 'third' | 'kid' | 'clerk';

export interface DramaLine {
  /** Stable id `dr-<who>-<scene>-<n>` (a town resident's pack) or `drc-<who>-<scene>-<n>` (a Westbay person's). Never change it. */
  id: string;
  who: DramaWho;
  /** The English said: natural, 3–16 words, B1 at most; no {placeholders} (a name the learner chose is never said). */
  en: string;
  /** Its Vietnamese meaning (how a Vietnamese person would say it). */
  vi: string;
  /**
   * Who exactly says it, when a scene has several people in the same role (M5's group of the ones dated at once: each
   * 'them' line is one of them): a place id or a Westbay id. Absent: the role decides (core/town/dramaAudio).
   */
  speaker?: string;
  /** The speaker's face while this line is shown: a face of core/town/faceMood.ts (docs/portrait-prompts.md). */
  mood?: FaceMood;
  /**
   * What the speaker wears in the portrait from this line to the end of the scene (until a line names another): an
   * outfit of core/town/outfit.ts (docs/portrait-prompts.md "Trang phục theo cảnh").
   */
  outfit?: Outfit;
  /** Which way the speaker faces in the portrait from this line on ('side' / 'front', core/town/outfit.ts Pose). */
  pose?: Pose;
}

/** A line said only when a check before it was missed (`hit`) or not (`not`). */
export type DramaWhen = { hit: string } | { not: string };

export type DramaBlock =
  /** Lines heard one after another (their words show once the scene's next check is answered, or at the end). */
  | { kind: 'say'; lines: readonly string[]; when?: DramaWhen }
  /** After listening: a question in Vietnamese about one line (`about`), options in Vietnamese; a wrong pick is `hit`. */
  | { kind: 'question'; about: string; q: string; options: readonly { id: string; vi: string }[]; answer: string; hit: string; when?: DramaWhen }
  /**
   * Two (or three) talks at once, one heard at a time; a `key` line said on a talk not listened to is `hit`. From speech
   * level 3 (core/town/difficulty) they overlap; below it they play one after another.
   */
  | { kind: 'threads'; tracks: readonly { label: string; lines: readonly string[]; key?: string }[]; hit: string; when?: DramaWhen }
  /** The lines play; the learner presses "Đó!" while `at` is said; too early, too late or never is `hit`. */
  | { kind: 'spot'; lines: readonly string[]; at: string; hit: string; when?: DramaWhen }
  /**
   * An answer by intent: `ask` lines heard, then 2–3 Vietnamese intents; the learner's English line (`say`, who 'you')
   * is shown and said, then `reply`. An option with `right: false` is `hit` (its own `hit` when it names one, so two wrong
   * answers can lead to different blocks).
   */
  | { kind: 'intent'; ask: readonly string[]; options: readonly { label: string; say: string; reply: readonly string[]; right: boolean; hit?: string }[]; hit: string; when?: DramaWhen }
  /** Type back a chunk (1–4 words) of a line heard before (`line`); judged like the town's typed checks; a miss is `hit`. */
  | { kind: 'typed'; line: string; chunk: string; hit: string; when?: DramaWhen }
  /**
   * A notebook of 1–3 entries, each with three look-alike options; nothing is judged here: what was noted goes into
   * the book (a meeting's place, a birthday's date) and leads the learner later, like the jobs' notebook.
   */
  | { kind: 'notebook'; entries: readonly DramaNote[]; when?: DramaWhen };

export interface DramaNote {
  key: string;
  /** Vietnamese label ("Hẹn ở đâu"). */
  label: string;
  /** The line it is said in. */
  line: string;
  answer: string;
  options: readonly { value: string; label: string }[];
}

export interface DramaScene {
  /** Stable id `<who>-<kind>[-n]` (e.g. 'cafe-quarrel-missed'). Never change it. */
  id: string;
  /** Short Vietnamese title ("Cãi nhau: cái hẹn bị lỡ"). */
  title: string;
  /** One Vietnamese sentence setting the scene (where, what has happened). */
  scene: string;
  /** The third person, if a line is 'third': a resident's place id (their own Gemini voice) or a Westbay person's id. */
  third?: string;
  /**
   * Where it is played, on the partner's map (optional; data/romance/dramaPlaces): a place's door (a town place id or a
   * Westbay person's id), an activity's spot, or a district. Left out: the partner's own place (a meeting: the place
   * noted; a mediation: the mediator's).
   */
  spot?: { kind: 'place'; id: string } | { kind: 'activity'; id: 'fish' | 'farm' } | { kind: 'district'; id: string };
  lines: readonly DramaLine[];
  blocks: readonly DramaBlock[];
  /** The checks that decide how the scene ends: missed, the result is not `ok`. Left out: any check missed. */
  lost?: readonly string[];
}

/** What can set a quarrel off (docs/marriage-plan.md §5): a meeting missed, a gift, a trip to Westbay, days ignored. */
export type DramaCause = 'missed' | 'gift' | 'outing' | 'neglect';

/**
 * What a scene of the two can be about: married life's causes, and 'home' while only dating (owner, 2026-12-16): the
 * first time they are led by the hand into the learner's house without being told (./romance homeQuarrelStep).
 */
export type QuarrelCause = DramaCause | 'home';

/** A quarrel, the cold day after it, the apology: one per cause. */
export interface DramaArc {
  quarrel: DramaScene;
  cold: DramaScene;
  apology: DramaScene;
}

/**
 * Everything one partner says when married life goes wrong and right (data/romance/drama/<who>.ts). Written for THAT
 * person, in their way of speaking (docs/marriage-plan.md §5 "Ai ghen thế nào"): every line is one clip in their own
 * voice, never a line written for anybody and said in eleven.
 */
export interface DramaPack {
  /** The partner: a town resident's place id or a Westbay person's id. */
  who: string;
  /** The mediator during a separation (a relative or a friend by canon): place id or Westbay id. */
  mediator: string;
  /** The day of their birthday ('MM-DD'), said once in `birthday.tell`. */
  birthdayDate: string;
  /** Daily scenes that set a meeting: a notebook with the place (and when). Its entry 'place' leads to `kept` or a quarrel. */
  promises: readonly DramaScene[];
  /** The meeting kept at the right place. */
  kept: readonly DramaScene[];
  /**
   * Quarrel, cold day and apology, per cause. For 'gift' and 'outing' the quarrel IS the jealousy talked through: they
   * say what they are jealous of, in their own way (docs/marriage-plan.md §5), and the learner must hear which it is.
   */
  arcs: Readonly<Record<DramaCause, DramaArc>>;
  /** Dating: led by the hand into the learner's house for the first time, unasked. Left out: they just come in. */
  home?: DramaArc;
  /** The birthday: told (a notebook with the date), and the day itself kept. */
  birthday: { tell: DramaScene; day: DramaScene };
  /** A day's talk when warmth is low (short answers; a question after listening). */
  cool: readonly DramaScene[];
  /** Separation: they say they need time; the mediator's talk (two talks at once, then questions). */
  separation: DramaScene;
  mediation: DramaScene;
  /** The three days of a filing: one scene a day, each with an intent that can withdraw (`right` = withdraw). */
  consider: readonly [DramaScene, DramaScene, DramaScene];
  /** A kind parting (played in the three days instead of a consider scene, if chosen). */
  parting: DramaScene;
  /** As an ex: three short greeting lines by how it ended (the learner left / they left / kindly), and the way back. */
  ex: {
    greet: Readonly<Record<'you' | 'them' | 'kind', readonly DramaLine[]>>;
    /** "Nói chuyện lại": they bring up something from their facts without naming it; a question after listening. */
    reconcile: DramaScene;
  };
}
