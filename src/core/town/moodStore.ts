// IO of the moods (docs/mood.md): KEYS.townMood (synced, ./moodNotes), the mood of a person now read from everything
// stored (./mood), and the few writes: an apology made by words, how a present was taken, the admin's "set".

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { box, loadChatThreads, useChatThreads } from '../chat/store';
import { KEYS } from '../storage';
import { talkMatters, textAnger } from '../chat/upset';
import type { FaceMood } from './faceMood';
import { addFriendPoints, friendHearts } from './friendship';
import { loadTownLife, mendByWords, useTownLife } from './lifeStore';
import { CALM_MOOD, moodCauses, personMood, type MoodCause, type MoodInput, type MoodKind, type PersonMood, type Strength } from './mood';
import { emptyMoodNotes, mergeMoodNotes, notesOf, parseMoodNotes, withMoodNote, type MoodNotes } from './moodNotes';
import { marriedLife } from './romance';
import { commitTown, loadTownProgress, townDevice, useTownProgress } from './store';

const notes = box<MoodNotes>(KEYS.townMood, parseMoodNotes, mergeMoodNotes, emptyMoodNotes);

export const loadMoodNotes = (): MoodNotes => notes.load();

function inputNow(who: string, now: number): MoodInput {
  const life = loadTownLife();
  const progress = loadTownProgress();
  return { who, now, life, married: marriedLife(life, now), threads: loadChatThreads(), notes: notes.load(), hearts: friendHearts(progress, who, now), progress };
}

/** How `who` feels about the learner now. */
export const moodNow = (who: string, now: number = Date.now()): PersonMood => personMood(inputNow(who, now));
/** Everything that could set their mood now, what they feel first (the admin sandbox). */
export const causesNow = (who: string, now: number = Date.now()): MoodCause[] => moodCauses(inputNow(who, now));

const clock = () => Date.now();

/** The moods of these people, live: again on every change of what they come from, and as time passes (every 20 s). */
export function useMoods(ids: readonly string[]): Readonly<Record<string, PersonMood>> {
  const life = useTownLife();
  const progress = useTownProgress();
  const threads = useChatThreads();
  const kept = useSyncExternalStore(notes.subscribe, notes.load, notes.load);
  const [now, setNow] = useState(clock);
  useEffect(() => {
    const t = window.setInterval(() => setNow(clock()), 20_000);
    return () => window.clearInterval(t);
  }, []);
  const key = ids.join(',');
  return useMemo(() => {
    const at = Math.max(now, clock());
    const married = marriedLife(life, at);
    const out: Record<string, PersonMood> = {};
    for (const who of key ? key.split(',') : []) out[who] = personMood({ who, now: at, life, married, threads, notes: kept, hearts: friendHearts(progress, who, at), progress });
    return out;
  }, [key, life, progress, threads, kept, now]);
}

/** One person's mood, live. */
export function useMood(who: string): PersonMood {
  const ids = useMemo(() => [who], [who]);
  return useMoods(ids)[who] ?? CALM_MOOD;
}

/** How a present was taken (the taste). */
export function noteGift(who: string, taste: string, now: number = Date.now()): void {
  notes.write(withMoodNote(notes.load(), { kind: 'gift', who, at: now, o: taste }));
}

/** An answer given face to face (docs/chat.md §16): its face, when it hurt or while they are still cross (core/chat/upset). */
export function noteTalk(who: string, face: FaceMood, now: number = Date.now()): void {
  if (!talkMatters(face, textAnger(loadChatThreads(), who, now, notes.load()))) return;
  notes.write(withMoodNote(notes.load(), { kind: 'talk', who, at: now, o: face }));
}

/**
 * The learner said sorry in words (a text, the card in the street). 'ok': they have made up, and what the town's own
 * scenes would have written is written (./lifeStore mendByWords), so the quarrel is over everywhere; 'soft': heard, not
 * enough. Gives back the friendship points it added.
 */
export function noteSorry(who: string, how: 'ok' | 'soft', now: number = Date.now()): number {
  const h = sorryResult(who, how, now);
  notes.write(withMoodNote(notes.load(), { kind: 'sorry', who, at: now, o: h }));
  return h === 'ok' ? mendByWords(who, now) : 0;
}

/** `'soft'` apologies (heard, not enough) since the quarrel began that together make it up. */
export const SOFT_SORRIES_MEND = 2;

/**
 * What an apology comes to with the ones before it: the second 'soft' one since the upset began makes it up (owner
 * 2026-12-19: Lily answered "That means a lot" / "Okay. Just sit, no big talk" to every good apology and stayed angry:
 * "không ăn thua").
 */
export function sorryResult(who: string, how: 'ok' | 'soft', now: number = Date.now()): 'ok' | 'soft' {
  if (how === 'ok') return 'ok';
  const since = moodNow(who, now).since;
  const before = notesOf(notes.load(), who, now).filter((n) => n.kind === 'sorry' && n.o === 'soft' && n.at >= since).length;
  return before + 1 >= SOFT_SORRIES_MEND ? 'ok' : 'soft';
}

/** Friendship points a good mood adds to something that went well (a date, the day's hug); how many it really moved. */
export function payGlad(who: string, points: number, now: number = Date.now()): number {
  const w = addFriendPoints(loadTownProgress(), who, points, townDevice());
  if (w.points > 0) commitTown(w.progress, now);
  return w.points;
}

/** Admin sandbox: this mood from now on ('off' takes it off). */
export function setMood(who: string, mood: MoodKind | 'off', strength: Strength, now: number = Date.now()): void {
  notes.write(withMoodNote(notes.load(), { kind: 'set', who, at: now, o: `${mood}:${strength}` }));
}
