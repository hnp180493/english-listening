// "Dates with drama" (docs/drafts/dates-drama-contract.md): what the shared content tests allow Emma's, Kim's, Mia's
// and Sarah's dates 4-10 and nobody else's. Tests only.
import { SUITORS } from '../../data/romance';
import { routeFlags } from './romanceBranch';
import { badDateFlag } from './romanceTypes';

/** The four routes: which dates can end badly, and the one make-up date a route has (Kim's, Mia's). */
export const DRAMA_DATES: Readonly<Record<string, { bad: readonly number[]; makeUp?: string }>> = {
  cafe: { bad: [7, 9] },
  clinic: { bad: [6, 9], makeUp: 'clinic-date-6b' },
  friend: { bad: [7, 9], makeUp: 'friend-date-9b' },
  office: { bad: [5, 8] },
};

/** The dates of a route that may branch (4-10 and its make-up date); nobody else of the town's: none. */
export const dramaDateIds = (placeId: string): string[] => {
  const d = DRAMA_DATES[placeId];
  return d ? [...[4, 5, 6, 7, 8, 9, 10].map((n) => `${placeId}-date-${n}`), ...(d.makeUp ? [d.makeUp] : [])] : [];
};

/** Dates the drafts give no key line (the choice is about what to do, not about what was heard). */
export const NO_KEY_LINE: ReadonlySet<string> = new Set([
  'cafe-date-6', 'cafe-date-10',
  'clinic-date-5', 'clinic-date-6b', 'clinic-date-7', 'clinic-date-10',
  'friend-date-5', 'friend-date-6', 'friend-date-9b', 'friend-date-10',
  'office-date-7', 'office-date-9', 'office-date-10',
]);

/** Whether this route's dates with drama are written (they set one of its bad dates' flags). */
export function dramaWritten(placeId: string): boolean {
  const s = SUITORS.find((x) => x.placeId === placeId);
  if (!s || !DRAMA_DATES[placeId]) return false;
  const flags = routeFlags(s);
  return DRAMA_DATES[placeId].bad.some((n) => flags.has(badDateFlag(placeId, n)));
}
