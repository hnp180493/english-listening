// People who speak once or twice in a Westbay romance route (`ChatLine.who: 'other'`, `as`) and are nobody of the town or of
// Westbay's cast (core/town/cityPeople): a girl on the telephone, a caller on the radio. They have a name and a sex and
// nothing else: the browser's voice says them (no clip, so nothing of theirs is in the clip inventory; owner, 2026-12-17: only
// a NEW character is a browser voice, the whole old cast speaks in its own). Core/town/romanceAudio reads this.

export interface Guest {
  name: string;
  gender: 'male' | 'female';
}

export const GUESTS: Readonly<Record<string, Guest>> = {
  // Rico's route: the girl he waited with on a platform four winters ago, ten then, fourteen now
  dina: { name: 'Dina', gender: 'female' },
};

export const guestOf = (id: string | undefined): Guest | null => (id && Object.hasOwn(GUESTS, id) ? GUESTS[id] : null);
