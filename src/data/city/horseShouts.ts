// What Westbay shouts when the learner rides a horse into something (owner, 2026-12-23: "sửa cưỡi ngựa ở thành phố thì
// không bị chấn thương chỉ bị chửi"): no tumble, no hospital, no police heat, only this. A car hit: its driver. A thing
// of the street or a wall: a passer-by. Same bubble and tone as a driver held in the lane (./blockShouts.ts). Browser
// voice only: these are nobody met, never a clip. Not scored.

import type { BlockShout } from './blockShouts';

/** The driver of the car the horse ran into. */
export const HORSE_CAR_SHOUTS: readonly BlockShout[] = [
  { id: 'horse-car-0', text: 'Get that damn horse off my car!', vi: 'Lôi con ngựa chết tiệt đó ra khỏi xe tao!' },
  { id: 'horse-car-1', text: 'Are you blind? You rode straight into me!', vi: 'Mù à? Mày phi thẳng vào xe tao!' },
  { id: 'horse-car-2', text: 'This is a road, you idiot, not a farm!', vi: 'Đây là đường phố, đồ ngu, không phải nông trại!' },
  { id: 'horse-car-3', text: 'Who the hell rides a horse in traffic?', vi: 'Ai đời lại cưỡi ngựa giữa dòng xe thế hả?' },
  { id: 'horse-car-4', text: 'Learn to ride, or get off the thing!', vi: 'Học cưỡi đi, không thì xuống ngựa!' },
];

/** Somebody walking by, when the horse ran into a bin, a news box, a wall… */
export const HORSE_STREET_SHOUTS: readonly BlockShout[] = [
  { id: 'horse-street-0', who: 'them', text: "Watch where you're going, you idiot!", vi: 'Nhìn đường mà đi, đồ ngu!' },
  { id: 'horse-street-1', who: 'them', text: "Slow down! You'll kill somebody!", vi: 'Chậm lại! Mày giết người ta bây giờ!' },
  { id: 'horse-street-2', who: 'them', text: "Can't you control that bloody horse?", vi: 'Không kìm nổi con ngựa khỉ gió đó à?' },
  { id: 'horse-street-3', who: 'them', text: 'What the hell is wrong with you?', vi: 'Mày bị cái quái gì vậy?' },
  { id: 'horse-street-4', who: 'them', text: 'Take that animal back to the farm!', vi: 'Dắt con vật đó về nông trại đi!' },
];

/** The `n`-th scolding for a horse that hit a car (`car`) or something else, never the line just said (`avoid`). */
export function horseShout(car: boolean, n: number, avoid: string | null = null): BlockShout {
  const list = car ? HORSE_CAR_SHOUTS : HORSE_STREET_SHOUTS;
  const i = Math.abs(Math.floor(n)) % list.length;
  return list[i].id === avoid ? list[(i + 1) % list.length] : list[i];
}
