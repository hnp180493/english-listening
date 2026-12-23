// Whether "Tặng quà" is worth offering for a resident now: a gift in hand and none given to them today (one a day).
// `useGiftState` says why not, so the screen can say "Chưa có quà" instead of a button that does nothing.
import { giftedToday, giftsInHand } from '../../../core/town/friendship';
import type { TownProgress } from '../../../core/town/progress';
import { useTownProgress } from '../../../core/town/store';

/** ready: a gift in hand, none given today · none: no gift in hand · given: already given to them today · null: no one here. */
export type GiftState = 'ready' | 'none' | 'given' | null;

/** Asked at each render: a game day passes while the town stays open. */
const givenToday = (progress: TownProgress, placeId: string) => giftedToday(progress, placeId, Date.now());

export function useGiftState(placeId: string | null | undefined): GiftState {
  const progress = useTownProgress();
  if (!placeId) return null;
  if (givenToday(progress, placeId)) return 'given';
  return giftsInHand(progress).length > 0 ? 'ready' : 'none';
}

export function useCanGift(placeId: string | null | undefined): boolean {
  return useGiftState(placeId) === 'ready';
}
