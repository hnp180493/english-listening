import type { DramaScene } from '../../../core/town/dramaTypes';
import type { FaceMood } from '../../../core/town/faceMood';
import type { RomanceKind, RomanceStep } from '../../../core/town/romance';
import type { PortraitMood } from '../art';

/**
 * Their face as each kind of scene begins (a Record: a new kind does not compile until it has one). Never 'worried' in a
 * hard scene, nor 'happy': every resident's worried picture is a sheepish grin with a hand behind the head, and a
 * smile in a quarrel reads as mocking (owner, 2026-12-17: Lily grinning while the learner said sorry).
 */
export const OPENING_MOOD: Readonly<Record<RomanceKind, PortraitMood>> = {
  // warm
  confess: 'love',
  reconcile: 'love',
  proposal: 'surprised',
  wedding: 'moved',
  date: 'happy',
  daily: 'happy',
  kid: 'happy',
  baby: 'happy',
  promise: 'happy',
  tell: 'happy',
  meet: 'happy',
  birthday: 'happy',
  'anniv-tell': 'happy',
  anniversary: 'love',
  // a day of short answers: neither warm nor cross
  cool: 'neutral',
  // the learner is the one who apologises: the partner is still cross
  quarrel: 'pout',
  cold: 'pout',
  separation: 'pout',
  apology: 'pout',
  // several partners at once have it out with the learner (Lily's and Zoe's angry cell; the rest fall back to the sulk)
  confront: 'angry',
  // Max's drama on Zoe's route (docs/town.md §43): he has it out with the learner
  max: 'pout',
  // hurt, not angry: the one who was forgotten, the one who says it is over
  'anniv-forgot': 'sad',
  'break-up': 'sad',
  consider: 'sad',
  parting: 'sad',
  mediation: 'sad',
};

/** The kinds whose scenes are hard: no grin, no smile of the opening kind, until a line says the mood has changed. */
export const HARD_KINDS: readonly RomanceKind[] = ['quarrel', 'cold', 'separation', 'apology', 'confront', 'max', 'anniv-forgot', 'break-up', 'consider', 'parting', 'mediation'];

/** Their face as a scene begins: shy at a confession, taken by surprise at a proposal, moved at the wedding. */
export function openingMood(kind: RomanceStep['kind'], step?: { meetOk?: boolean }): PortraitMood {
  // a meeting at the wrong place is the quarrel it leads to
  if (kind === 'meet' && step?.meetOk === false) return 'pout';
  return OPENING_MOOD[kind];
}

/** Their face after the learner's answer worth `points`: a warm one wins a blush; in a hard scene a smile never comes before the scene has turned. */
export function answeredMood(kind: RomanceKind, points: number): PortraitMood {
  if (HARD_KINDS.includes(kind)) return points <= 0 ? OPENING_MOOD[kind] : 'gentle';
  if (points <= 0) return 'pout';
  if (points < 10) return 'happy';
  return kind === 'confess' || kind === 'proposal' || kind === 'wedding' ? 'moved' : 'love';
}

/**
 * The partner's face on a line of an apology that names none: sad while they say what hurt them (the line the learner
 * then types), softer once the learner got it right; still the opening sulk when they did not.
 */
export function apologyMood(scene: DramaScene, lineId: string): FaceMood | undefined {
  const typed = scene.blocks.find((b) => b.kind === 'typed');
  if (typed?.kind !== 'typed') return undefined;
  if (typed.line === lineId) return 'sad';
  const forgiven = scene.blocks.some((b) => b.kind === 'say' && !!b.when && 'not' in b.when && b.when.not === typed.hit && b.lines.includes(lineId));
  return forgiven ? 'gentle' : undefined;
}
