// The learner in their VRoid avatar for the pictures of what they wear (the wardrobe's tiles and preview, the egg
// shop's reveal: ../loot3d.ts), with the people look 'anime' (townUi.people; owner, 2026-12-10: "sao đang là anime3d mà
// hiện model cũ?"). ONE avatar is read and dressed for all of them, smiling, and each picture puts its own hat and
// outfit on it just before it is drawn: a wardrobe tab of a dozen tiles costs one file.
//
// A picture on screen holds it (`holdLootAvatar`); a while after the last lets go it is freed, and leaving the town
// frees it at once (`disposeLootAvatar`). Until it is there a picture waits (a quiet placeholder, never the body built in
// code); a file that does not load gives the code body back for this visit (`state` 'failed').

import { canDraw3d } from '../offscreen';
import { dressAvatar } from './portrait';
import { playerLookKey } from './looks';
import type { Character3DPlus } from './person';

export type LootAvatarState = 'loading' | 'ready' | 'failed';

/** How long the avatar stays dressed after the last picture let go (a tab switch, the panel opened again). */
const KEEP_MS = 45_000;

let person: Character3DPlus | null = null;
/** The look the avatar was dressed in (the character creator changes it: then it is dressed again). */
let lookKey = '';
let state: LootAvatarState = 'loading';
let started = false;
let users = 0;
let freeTimer: ReturnType<typeof setTimeout> | null = null;
/** Bumped whenever the avatar is let go: a file arriving after that is dropped. */
let epoch = 0;
let version = 0;
const listeners = new Set<() => void>();

function changed(): void {
  version++;
  for (const fn of [...listeners]) fn();
}

function load(): void {
  started = true;
  state = 'loading';
  lookKey = playerLookKey();
  // no WebGL: nothing is drawn either way (the caller's fallback)
  if (!canDraw3d()) {
    state = 'failed';
    changed();
    return;
  }
  const ep = epoch;
  void (async () => {
    let dressed: Character3DPlus | null = null;
    try {
      dressed = await dressAvatar('player', {}, () => ep !== epoch, 'happy');
    } catch (err) {
      console.warn('[town] the wardrobe avatar did not load, the usual body stays:', err);
    }
    if (ep !== epoch) {
      dressed?.dispose();
      return;
    }
    person = dressed;
    state = dressed ? 'ready' : 'failed';
    changed();
  })();
}

/** The avatar as it stands now (asks for it when nothing has: a picture's first look). */
export function lootAvatar(): { state: LootAvatarState; person: Character3DPlus | null } {
  if (started && lookKey !== playerLookKey()) release();
  if (!started) load();
  return { state, person: state === 'ready' ? person : null };
}

/** The avatar's state without asking for it (a component's render). */
export function lootAvatarState(): LootAvatarState {
  return started && lookKey === playerLookKey() ? state : 'loading';
}

/** A picture on screen wants the avatar: kept dressed until the returned function is called (and a while after). */
export function holdLootAvatar(): () => void {
  users++;
  if (freeTimer) {
    clearTimeout(freeTimer);
    freeTimer = null;
  }
  lootAvatar();
  let held = true;
  return () => {
    if (!held) return;
    held = false;
    users = Math.max(0, users - 1);
    if (users === 0 && !freeTimer) {
      freeTimer = setTimeout(() => {
        freeTimer = null;
        if (users === 0) release();
      }, KEEP_MS);
    }
  };
}

/** Called when the avatar's state changed (draw the pictures again). */
export function subscribeLootAvatar(fn: () => void): () => void {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}
/** Changes whenever the avatar's state did (for useSyncExternalStore). */
export function lootAvatarVersion(): number {
  return version;
}

function release(): void {
  epoch++;
  person?.dispose();
  person = null;
  const was = started;
  started = false;
  state = 'loading';
  // (the pictures on screen show their placeholder, and ask again)
  if (was) changed();
}

/** Leaving the town: the avatar is freed now. */
export function disposeLootAvatar(): void {
  if (freeTimer) clearTimeout(freeTimer);
  freeTimer = null;
  users = 0;
  release();
}
