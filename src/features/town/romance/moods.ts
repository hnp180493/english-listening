import type { DramaScene } from '../../../core/town/dramaTypes';
import type { FaceMood } from '../../../core/town/faceMood';
import type { RomanceStep } from '../../../core/town/romance';
import type { PortraitMood } from '../art';

/** Their face as a scene begins: shy at a confession, taken by surprise at a proposal, moved at the wedding. */
export function openingMood(kind: RomanceStep['kind']): PortraitMood {
  if (kind === 'confess' || kind === 'reconcile') return 'love';
  if (kind === 'proposal') return 'surprised';
  if (kind === 'wedding') return 'moved';
  // (the learner is the one who apologises: the partner is still cross)
  if (kind === 'quarrel' || kind === 'cold' || kind === 'separation' || kind === 'apology') return 'pout';
  // never 'worried' in a sad scene: every resident's worried picture is a sheepish grin, a hand behind the head
  if (kind === 'break-up' || kind === 'consider' || kind === 'parting' || kind === 'mediation') return 'sad';
  return 'happy';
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
