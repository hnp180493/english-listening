// Greetings (docs/town.md §12 "Thân thiết"): when the player stops next to a resident in free play, the resident
// turns, waves and says one short voiced line: the best match for how close they are, a memory callback while it is
// news (core/town/friendship pickGreeting). Never during a conversation or a panel, never over other speech, at most
// once per resident in GREET_EVERY_MS, only with the town's sound and "Lời chào của cư dân" on (both device-local,
// ./townUi). `auto`: a greeting is never a paid request.

import { useCallback, useEffect, useRef, useState } from 'react';
import { friendHearts, pickGreeting, type Greeting } from '../../../core/town/friendship';
import { loadTownLife } from '../../../core/town/lifeStore';
import { greetEvery } from '../../../core/town/moodEffects';
import { moodNow } from '../../../core/town/moodStore';
import { pastFact } from '../../../core/town/romance';
import { loadTownProgress } from '../../../core/town/store';
import { breakupGreetingNow, lifeGreetingNow, maxGreetingNow } from '../../../core/town/gossipStore';
import { goldGreetingNow } from '../../../core/town/goldNow';
import type { PlaceId } from '../../../data/townWorld';
import type { Near } from '../engine/stage';
import { getTownUi, setTownUi } from '../townUi';
import { useSaidLine } from './useSaidLine';
import { greetingStays } from '../engine/speechBubble';

/** A resident greets at most once in this long (ms). */
export const GREET_EVERY_MS = 10 * 60_000;
/** A moment after the player stops: the greeting does not land on the same frame as the stop. */
const GREET_DELAY_MS = 350;

export interface GreetingNow {
  placeId: PlaceId;
  line: Greeting;
}

export interface GreetingState {
  greeting: GreetingNow | null;
  sounding: boolean;
  /** Hear it again (the bubble's popover). */
  replay: () => void;
  /** The bubble was opened: it stays until closed. */
  hold: (on: boolean) => void;
  dismiss: () => void;
}

/** Whether `placeId` may greet now (rate limit, settings). Pure. */
export function mayGreet(ui: { greet: boolean; sound: boolean; hi: Record<string, { at: number }> }, placeId: string, now: number, every: number = GREET_EVERY_MS): boolean {
  if (!ui.greet || !ui.sound) return false;
  const last = ui.hi[placeId]?.at ?? 0;
  return now - last >= every || now < last;
}

export function useGreeting(near: Near, enabled: boolean, onGreet?: (placeId: PlaceId) => void): GreetingState {
  const voice = useSaidLine();
  const { play, stop } = voice;
  const [greeting, setGreeting] = useState<GreetingNow | null>(null);
  const [held, setHeld] = useState(false);
  const [ended, setEnded] = useState(0);
  const onGreetRef = useRef(onGreet);
  useEffect(() => {
    onGreetRef.current = onGreet;
  }, [onGreet]);

  const nearId = near?.kind === 'resident' ? near.placeId : null;
  useEffect(() => {
    if (!enabled || !nearId) return;
    const id = window.setTimeout(() => {
      const now = Date.now();
      const ui = getTownUi();
      // (angry with the learner: no "Hi there!"; glad because of them: sooner, docs/mood.md)
      const mood = moodNow(nearId, now);
      if (mood.decline || !mayGreet(ui, nearId, now, greetEvery(mood, GREET_EVERY_MS))) return;
      const progress = loadTownProgress();
      // a word about the learner's own life first (the wedding week, a separation, a divorce: core/town/gossip.ts)
      // the break-up of the last 7 days (the ex's own lines, a neighbour's gossip) comes before any other word about the learner's life
      const life = goldGreetingNow(nearId, (g) => ui.said[g] ?? 0, now) ?? breakupGreetingNow(nearId, (g) => ui.said[g] ?? 0, now) ?? maxGreetingNow(nearId, (g) => ui.said[g] ?? 0, now) ?? lifeGreetingNow(nearId, (g) => ui.said[g] ?? 0, now);
      const line: Greeting | null = life ? { id: life.id, who: 'them', text: life.text, vi: life.vi, tier: 0 } : pickGreeting(
        nearId,
        friendHearts(progress, nearId),
        { now, learnedAt: (f) => (pastFact(loadTownLife(), f, now) ? 0 : (progress.facts[f] ?? 0)), plays: (g) => ui.said[g] ?? 0 },
        ui.hi[nearId]?.id ?? null,
        Math.floor(now / 1000),
      );
      if (!line) return;
      setTownUi({ hi: { ...ui.hi, [nearId]: { id: line.id, at: now } }, said: line.if || life ? { ...ui.said, [line.id]: (ui.said[line.id] ?? 0) + 1 } : ui.said });
      setHeld(false);
      setEnded(0);
      setGreeting({ placeId: nearId, line });
      onGreetRef.current?.(nearId);
      void play(line, nearId, { auto: true, ambient: true }).then(() => setEnded(Date.now()));
    }, GREET_DELAY_MS);
    return () => window.clearTimeout(id);
  }, [enabled, nearId, play]);

  // anything else takes the stage (a talk, a panel): the greeting stops and goes (not shown while disabled)
  useEffect(() => {
    if (!enabled) stop();
  }, [enabled, stop]);


  const replay = useCallback(() => {
    if (greeting) void play(greeting.line, greeting.placeId);
  }, [greeting, play]);
  const dismiss = useCallback(() => {
    stop();
    setHeld(false);
    setGreeting(null);
  }, [stop]);

  // gone as soon as it has sounded or was cut short (stopped, a talk, a panel), unless it was opened
  const stays = greetingStays({ held, playing: voice.playing, ended: ended !== 0 });
  return { greeting: enabled && stays ? greeting : null, sounding: enabled && voice.sounding, replay, hold: setHeld, dismiss };
}
