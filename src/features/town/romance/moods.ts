import type { RomanceStep } from '../../../core/town/romance';
import type { PortraitMood } from '../art';

/** Their face as a scene begins: shy at a confession, taken by surprise at a proposal, moved at the wedding. */
export function openingMood(kind: RomanceStep['kind']): PortraitMood {
  if (kind === 'confess' || kind === 'reconcile') return 'love';
  if (kind === 'proposal') return 'surprised';
  if (kind === 'wedding') return 'moved';
  if (kind === 'quarrel' || kind === 'cold' || kind === 'separation') return 'pout';
  if (kind === 'break-up') return 'worried';
  if (kind === 'consider' || kind === 'parting' || kind === 'mediation' || kind === 'apology') return 'worried';
  return 'happy';
}
