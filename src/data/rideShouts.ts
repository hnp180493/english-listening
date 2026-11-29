// Who keeps each vehicle parked about (data/townWorld.ts, data/cityWorld.ts `vehicles`: `keeper`), and the ONE line each
// keeper shouts when they see it taken without asking (core/town/rideTerms.ts; docs/town.md §7 "Riding"). Heard only,
// never scored; the bubble shows it decoded with its meaning afterwards (features/town/RideButton.tsx).
//
// The town's keepers say theirs in their own Gemini voice (a clip each, connected only, in the inventory like the
// greetings: core/audioInventory.ts `rideShouts`); Westbay's in the browser's voice (`city: true`, never a clip).
// Each in their manner (data/stories, docs/city.md): Leo direct, Daniel the polite teacher, Sam three words at a
// time, Rico loud, Pete the lost-property man who keeps what people leave behind.

export interface RideShout {
  /** Place id of a town resident, or a Westbay person's id. */
  keeper: string;
  /** `ride-shout-<keeper>`: the clip's id. */
  id: string;
  text: string;
  vi: string;
  /** A Westbay person: the browser's voice, no clip. */
  city?: boolean;
}

export const RIDE_SHOUTS: readonly RideShout[] = [
  // Leo, the bike by the plaza
  { keeper: 'square', id: 'ride-shout-square', text: "Hey! That's my bike, buddy!", vi: 'Này! Xe đạp của tôi mà, ông bạn!' },
  // Daniel, the bike by the school
  { keeper: 'school', id: 'ride-shout-school', text: "Excuse me! That's actually my bike.", vi: 'Xin lỗi! Cái xe đó là của tôi đấy.' },
  // Sam, the scooter at the bus station
  { keeper: 'station', id: 'ride-shout-station', text: 'Oi! My scooter! Bring it back!', vi: 'Này! Xe của tôi! Mang trả đây!' },
  // Rico, the cars of his taxi firm
  { keeper: 'rico', id: 'ride-shout-rico', text: 'Oi! Get out of my cab!', vi: 'Này! Ra khỏi xe taxi của tôi!', city: true },
  // Pete, the bike left by the station that he lends out
  { keeper: 'pete', id: 'ride-shout-pete', text: "Hang on! That bike isn't yours!", vi: 'Khoan đã! Cái xe đạp đó đâu phải của bạn!', city: true },
];

/** The keeper's shout, or undefined (a vehicle nobody keeps: the farm's horse, the hire scooters). */
export const rideShout = (keeper: string): RideShout | undefined => RIDE_SHOUTS.find((s) => s.keeper === keeper);
