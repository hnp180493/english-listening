// IO of "Phụ quầy cà phê" (docs/town.md §16): KEYS.townCafe (synced, ./cafe), its hook, and the one call that ends a
// shift. Xu and Emma's friendship go to town-progress (./store commitTown).

import { useSyncExternalStore } from 'react';
import { KEYS, onAppWrite, saveJSON, STORAGE_PREFIX } from '../storage';
import { CAFE_BOND, CUSTOMER_BOND, emptyTownCafe, isRegular, menuItems, menuStage, mergeTownCafe, parseTownCafe, placeOfOrder, recordShift, type Shift, type TownCafe } from './cafe';
import type { CafeItemId } from './cafeTypes';
import { CAFE_ALL_ORDERS } from '../../data/townCafe';
import { recordTownEar } from './gameEarStore';
import { addFriendPoints } from './friendship';
import { GLAD_CUSTOMER_BOND, GLAD_TIP_XU, isGlad, TIPS_A_SHIFT } from './moodEffects';
import { moodNow } from './moodStore';
import { addEarned, dayHas, townDay, updateDaily } from './progress';
import { commitTown, loadTownProgress, townDevice } from './store';

let session: TownCafe | null = null;
let cacheRaw: string | null | undefined;
let cacheSession: TownCafe | null = null;
let cacheValue: TownCafe = emptyTownCafe();
const listeners = new Set<() => void>();

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_PREFIX + KEYS.townCafe);
  } catch {
    return null;
  }
}

function notify(): void {
  for (const fn of [...listeners]) {
    try {
      fn();
    } catch {
      // a listener must never break a write
    }
  }
}

/** The stored café record (plus this session's unsaved change after a failed save). Stable while nothing changed. */
export function loadTownCafe(): TownCafe {
  const raw = readRaw();
  if (raw !== cacheRaw || session !== cacheSession) {
    let parsed: unknown = null;
    try {
      parsed = raw == null ? null : JSON.parse(raw);
    } catch {
      parsed = null;
    }
    const stored = parseTownCafe(parsed);
    cacheValue = session ? mergeTownCafe(session, stored) : stored;
    // the unsaved change continues this browser's own record, so its skill counts even when it went down
    if (session?.skill && session.skill.at >= (stored.skill?.at ?? 0)) cacheValue = { ...cacheValue, skill: session.skill };
    cacheRaw = raw;
    cacheSession = session;
  }
  return cacheValue;
}

let hooked = false;
function subscribe(fn: () => void): () => void {
  if (!hooked) {
    hooked = true;
    onAppWrite((key) => {
      if (key !== KEYS.townCafe && key !== '*') return;
      if (key === '*') {
        session = null;
        cacheRaw = undefined;
      }
      notify();
    });
    try {
      window.addEventListener('storage', (e) => {
        if (e.key === null || e.key === STORAGE_PREFIX + KEYS.townCafe) notify();
      });
    } catch {
      // no DOM (tests)
    }
  }
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Live café record; re-renders on every change (this tab, another tab, account sync). */
export function useTownCafe(): TownCafe {
  return useSyncExternalStore(subscribe, loadTownCafe, loadTownCafe);
}

/**
 * "Nghe 1 lần là đúng" at the counter (core/town/gameEar): an order met for the FIRST time (never in `orders` before this
 * shift) and answered with a tray, right or wrong. A customer whose patience ran out is not counted: that is the clock,
 * not the ear. The plays are the times the order was said before it was served (the counter has no slow button).
 */
function recordCafeEar(before: TownCafe, shift: Shift, now: number): void {
  const met = new Set<string>();
  for (const l of shift.lines) {
    if (l.outcome === 'late' || !l.plays || met.has(l.orderId) || Object.prototype.hasOwnProperty.call(before.orders, l.orderId)) continue;
    met.add(l.orderId);
    const o = CAFE_ALL_ORDERS.find((x) => x.id === l.orderId);
    recordTownEar({ area: 'cafe', right: l.outcome === 'right', listens: { normal: l.plays, slow: 0, chunks: 0 }, ...(o ? { text: o.then ? `${o.text} ${o.then.text}` : o.text } : {}) }, now);
  }
}

export interface ShiftResult {
  /** Xu paid (after the day's cap) and whether the cap is now reached. */
  xu: number;
  capped: boolean;
  record: boolean;
  /** Friendship points with Emma this shift added (0 when already paid today or too few served). */
  bond: number;
  /** Customers served right whose friendship grew with this shift (place ids; once a day each). */
  friends: string[];
  /** Of these, who was glad because of the learner and left a tip (docs/mood.md §5; GLAD_TIP_XU each). */
  tips: string[];
  /** Tiles this shift opened on the counter (the menu grows with the right trays). */
  newItems: CafeItemId[];
  /** Residents who became regulars with this shift (place ids). */
  newRegulars: string[];
  saved: boolean;
}

const done = new WeakMap<Shift, ShiftResult>();

/** A shift is over: written down once (a second call returns the first result), its xu and friendship paid. */
export function finishShift(shift: Shift, now: number = Date.now()): ShiftResult {
  const again = done.get(shift);
  if (again) return again;
  const device = townDevice();
  const day = townDay(now);
  const before = loadTownCafe();
  const pay = recordShift(before, shift, day, device, now);
  recordCafeEar(before, shift, now);
  const had = new Set<string>(menuItems(menuStage(before)));
  const newItems = menuItems(menuStage(pay.cafe)).filter((id) => !had.has(id));
  const seen = new Set(shift.lines.map((l) => placeOfOrder(l.orderId)).filter((p): p is string => !!p));
  const newRegulars = [...seen].filter((p) => isRegular(pay.cafe, p) && !isRegular(before, p));
  const saved = saveJSON(KEYS.townCafe, pay.cafe);
  session = saved ? null : pay.cafe;
  notify();
  let progress = loadTownProgress();
  let bond = 0;
  if (pay.xu > 0) progress = addEarned(progress, device, pay.xu);
  if (pay.bond) {
    const w = addFriendPoints(progress, 'cafe', CAFE_BOND, device);
    progress = w.progress;
    bond = w.points;
  }
  // whoever was served right gets a little closer, once a day each (the games feed the friendships, docs/town.md §18)
  const friends: string[] = [];
  const tips: string[] = [];
  for (const line of shift.lines) {
    const who = line.outcome === 'right' ? CAFE_ALL_ORDERS.find((o) => o.id === line.orderId)?.placeId : undefined;
    if (!who || friends.includes(who) || dayHas(progress, day, 'served', who)) continue;
    const glad = isGlad(moodNow(who, now));
    const w = addFriendPoints(progress, who, CUSTOMER_BOND + (glad ? GLAD_CUSTOMER_BOND : 0), device);
    progress = updateDaily(w.progress, day, device, (d) => ({ ...d, served: [...(d.served ?? []), who] }), false);
    friends.push(who);
    if (glad && tips.length < TIPS_A_SHIFT) {
      progress = addEarned(progress, device, GLAD_TIP_XU);
      tips.push(who);
    }
  }
  const committed = progress !== loadTownProgress() ? commitTown(progress, now).saved : true;
  const result: ShiftResult = { xu: pay.xu, capped: pay.xu < Math.floor(shift.score / 30), record: pay.record, bond, friends, tips, newItems, newRegulars, saved: saved && committed };
  done.set(shift, result);
  return result;
}
