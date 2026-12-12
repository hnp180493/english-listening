// Whether "Tặng quà" is worth offering for a resident now: a gift in hand and none given to them today (one a day).
// `useGiftState` says why not, so the screen can say "Chưa có quà" instead of a button that does nothing.
import { useState } from 'react';
import { giftedToday, giftsInHand } from '../../../core/town/friendship';
import { useTownProgress } from '../../../core/town/store';

/** ready: a gift in hand, none given today · none: no gift in hand · given: already given to them today · null: no one here. */
export type GiftState = 'ready' | 'none' | 'given' | null;

export function useGiftState(placeId: string | null | undefined): GiftState {
  const progress = useTownProgress();
  const [now] = useState(() => Date.now());
  if (!placeId) return null;
  if (giftedToday(progress, placeId, now)) return 'given';
  return giftsInHand(progress).length > 0 ? 'ready' : 'none';
}

export function useCanGift(placeId: string | null | undefined): boolean {
  return useGiftState(placeId) === 'ready';
}
