// A street fight, as the page shows it (./fight.ts the rules, ./streetsWorld.ts runs it): both sides' punches left,
// what just happened (for the red flash), and the learner's punch asked for (the "Đấm" button, F). Also whether a
// driving car is near enough to be taken ("Cướp xe", E). In memory only.

import { useSyncExternalStore } from 'react';

export interface FightView {
  meHp: number;
  foeHp: number;
  jack: boolean;
  /** Counts up each time a punch landed on the learner (a new flash), and on the driver. */
  hurtKey: number;
  landKey: number;
}

let view: FightView | null = null;
let jackable = false;
let punchAsked = false;
let jackAsked = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((f) => f());

export function setFightView(v: FightView | null): void {
  if (v === view) return;
  if (v && view && v.meHp === view.meHp && v.foeHp === view.foeHp && v.jack === view.jack && v.hurtKey === view.hurtKey && v.landKey === view.landKey) return;
  view = v;
  emit();
}

export const fightView = (): FightView | null => view;

export function setJackable(on: boolean): void {
  if (on === jackable) return;
  jackable = on;
  emit();
}

export const jackableNow = (): boolean => jackable;

/** The learner throws a punch (taken by the next frame of the fight). */
export function askPunch(): void {
  punchAsked = true;
}

/** The punch asked for since the last frame (once). */
export function takePunch(): boolean {
  const was = punchAsked;
  punchAsked = false;
  return was;
}

/** The learner goes for the car near them ("Cướp xe"). */
export function askJack(): void {
  jackAsked = true;
}

export function takeJack(): boolean {
  const was = jackAsked;
  jackAsked = false;
  return was;
}

function subscribe(f: () => void): () => void {
  listeners.add(f);
  return () => listeners.delete(f);
}

export function useFightView(): FightView | null {
  return useSyncExternalStore(subscribe, fightView, fightView);
}

export function useJackable(): boolean {
  return useSyncExternalStore(subscribe, jackableNow, jackableNow);
}
