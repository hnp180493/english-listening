// The vehicle's radio heard on the move (owner, 2026-12-07: "nghe radio thì không di chuyển được à?"). Its panel
// (Bay FM, or the pirate station on 91.5 in Westbay: scenes/CarRadio) stays open at the side while the learner keeps
// driving: the stage is not held under it and its frame is not a sheet that takes the keyboard (stageKeys BLOCKING),
// so the arrows / W A S D / Shift / E still reach the town and a click on the ground still walks. Every other panel
// (a talk face to face, a bench or the café's radio where the player sits down, a get-together, a game) holds the
// player still as before. Getting off the vehicle turns its radio off: the panel closes.

import { useEffect, useRef, type RefObject } from 'react';
import type { TownStageHandle } from '../engine/stage';
import { CAR_RADIO, PIRATE_RADIO } from './things';

/** A "listen" panel's focus heard on the move: the radio of the vehicle ridden (Bay FM, the pirate station). */
export function listensOnTheMove(focus: string | null | undefined): boolean {
  return focus === CAR_RADIO || focus === PIRATE_RADIO;
}

/** What decides whether the stage takes the player's walking now (its `paused`). */
export interface StageHold {
  /** The world's first frame is drawn. */
  ready: boolean;
  /** A talk face to face is staged where the two stand (the town's `arrived`), or the city's scene / job sheet. */
  talk?: boolean;
  /** The map is open. */
  map?: boolean;
  /** Anything else of the page's that holds the player (the police's stop in Westbay). */
  other?: boolean;
  /** The panel over the stage, if any: whether it is a "listen" panel, and what it listens to. */
  panel?: { listen: boolean; focus?: string | null } | null;
}

/** Whether the panel open holds the player still (every panel but the vehicle's radio). */
export function panelHoldsPlayer(panel: StageHold['panel']): boolean {
  if (!panel) return false;
  return !(panel.listen && listensOnTheMove(panel.focus));
}

/** The stage's `paused`: the town takes no walking (keys, clicks, a held finger) while this is true. */
export function stageHeld(s: StageHold): boolean {
  return !s.ready || !!s.talk || !!s.map || !!s.other || panelHoldsPlayer(s.panel);
}

/** How often the riding state is read (as CarRadio does: the vehicles' code owns it). */
const RIDE_POLL_MS = 400;

/**
 * While the vehicle's radio panel is `open`: the learner got off the vehicle (E, or the vehicle's own way) → `onOff`
 * (the page closes the panel). Only once riding was seen, so a panel opened a beat before the riding state is read
 * is never closed at once.
 */
export function useRadioOffWhenParked(stage: RefObject<TownStageHandle | null>, open: boolean, onOff: () => void): void {
  const off = useRef(onOff);
  useEffect(() => {
    off.current = onOff;
  }, [onOff]);
  useEffect(() => {
    if (!open) return;
    const was = { riding: false };
    const id = window.setInterval(() => {
      const s = stage.current;
      if (!s) return;
      const riding = !!s.rideState().riding;
      if (riding) was.riding = true;
      else if (was.riding) {
        window.clearInterval(id);
        off.current();
      }
    }, RIDE_POLL_MS);
    return () => window.clearInterval(id);
  }, [stage, open]);
}
