// Whether somebody is still angry or hurt over the texts (docs/chat.md, docs/mood.md): the faces their own replies
// carried and what was done about it since, nothing asked of the AI. Owner, 2026-12-16: Lily answered "don't call me that, I'm
// done with this conversation" on the phone and chatted happily on the bench a minute later. Read by core/town/mood. Pure.

import { notesOf, type MoodNotes } from '../town/moodNotes';
import { isFaceMood, type FaceMood } from '../town/faceMood';
import { saidTimes, threadOf } from './threads';
import type { ChatMsg, ChatThreads } from './types';

/** How long texts keep somebody angry (real time: a few days of the town's clock). An untuned guess. */
export const TEXT_UPSET_MS = 2 * 3600_000;
/** How long the strongest anger stays at its strongest (then one level less, until TEXT_UPSET_MS). A guess. */
export const TEXT_FURY_MS = 3600_000;

/** What a reply's face says: hurt or sulking (a single "sad" may be for the learner, not at them). */
const WEIGHT: Partial<Record<FaceMood, number>> = { angry: 3, hurt: 2, cry: 2, pout: 2, sad: 1 };
/** Faces that make it serious once they add up: one warm reply does not end that. */
const STRONG: ReadonlySet<FaceMood> = new Set(['angry', 'hurt', 'cry']);
export const WARM_FACES: ReadonlySet<FaceMood> = new Set(['happy', 'love', 'moved', 'laugh', 'tease', 'excited', 'relieved', 'gentle', 'proud', 'flustered']);
/** This many plain replies in a row since: it has blown over (a serious one only cools). */
const CALM = 3;
const SERIOUS = 4;

/** Two texts of theirs this close (ms) are one answer, sent in pieces (core/chat/send): the last one carries its face. */
export const SAME_TURN_MS = 10;

/** Their answers since `from`, oldest first: each answer's time and face. A message they answered with no text (`ended`) counts: its face is the answer. */
export function theirTurns(msgs: readonly ChatMsg[], from: number, now: number): { at: number; mood: FaceMood }[] {
  const when = saidTimes(msgs);
  const theirs = msgs.map((m, i) => ({ m, at: when[i] })).filter(({ m, at }) => (m.from === 'them' || !!m.ended) && at > from && at <= now);
  const out: { at: number; mood: FaceMood }[] = [];
  theirs.forEach(({ m, at }, i) => {
    if (m.ended) return void out.push({ at, mood: m.ended });
    const next = theirs[i + 1]?.m;
    if (next && !next.ended && !m.mood && next.at - m.at <= SAME_TURN_MS) return;
    out.push({ at, mood: m.mood ?? 'neutral' });
  });
  return out;
}

export interface TextAnger {
  /** 0 none, 1 what is left after a present, 2 will not chat, 3 really angry. */
  strength: 0 | 1 | 2 | 3;
  /** When it began, and the newest angry reply. */
  since: number;
  at: number;
  /** The face of the newest angry reply. */
  face: FaceMood;
  /** That reply was given face to face (docs/chat.md §16). */
  said?: true;
}

export const NO_ANGER: TextAnger = { strength: 0, since: 0, at: 0, face: 'neutral' };

/**
 * Their answers in order: each angry or hurt one adds up; a warm one, or three plain ones, and it is over (a serious one
 * only cools: it takes two). An apology that was enough ends it, one that was not leaves it, a loved present takes a level
 * off and never ends it. A single sad reply is no anger.
 */
export function textAnger(threads: ChatThreads, who: string, now: number, notes?: MoodNotes): TextAnger {
  const turns = theirTurns(threadOf(threads, who).msgs, now - TEXT_UPSET_MS, now).map((t) => ({ ...t, note: '', said: false }));
  // (answers given face to face: only their faces are kept, core/town/moodNotes 'talk')
  if (notes) for (const n of notesOf(notes, who, now)) if (n.kind === 'talk' && n.at > now - TEXT_UPSET_MS && isFaceMood(n.o)) turns.push({ at: n.at, mood: n.o, note: '', said: true });
  const made = notes ? notesOf(notes, who, now).filter((n) => n.kind === 'sorry' || n.kind === 'gift').map((n) => ({ at: n.at, mood: 'neutral' as FaceMood, note: `${n.kind}:${n.o}`, said: false })) : [];
  let sum = 0;
  let plain = 0;
  let strong = false;
  let a: TextAnger = NO_ANGER;
  const end = () => {
    sum = 0;
    plain = 0;
    strong = false;
    a = NO_ANGER;
  };
  for (const t of [...turns, ...made].sort((x, y) => x.at - y.at)) {
    if (t.note) {
      if (t.note === 'sorry:ok') end();
      else if (t.note === 'gift:loves' && sum >= 2) {
        sum = sum >= SERIOUS && strong ? 2 : 1;
        strong = false;
      }
      continue;
    }
    const w = WEIGHT[t.mood] ?? 0;
    if (w) {
      sum = Math.min(6, sum + w);
      strong ||= STRONG.has(t.mood);
      plain = 0;
      a = { strength: 0, since: a.since || t.at, at: t.at, face: t.mood, ...(t.said ? { said: true as const } : {}) };
    } else if (t.mood === 'sorry') end();
    else if (WARM_FACES.has(t.mood) || ++plain >= CALM) {
      if (sum >= SERIOUS && strong) {
        sum = 2;
        strong = false;
        plain = 0;
      } else end();
    }
  }
  if (!sum || (sum === 1 && a.face === 'sad' && !made.some((n) => n.note === 'gift:loves' && n.at > a.at))) return NO_ANGER;
  return { ...a, strength: sum === 1 ? 1 : sum >= SERIOUS && strong && now - a.at < TEXT_FURY_MS ? 3 : 2 };
}

/**
 * Their newest answer still reads cold while the anger itself is over (it expired with time, or the mood moved on):
 * said aloud in the prompt, or the model keeps the sulk going out of the old texts and its own hurt faces arm the
 * anger again (owner 2026-12-18: "she needs space one billion times" long after the quarrel was due to blow over).
 */
export function coldTrail(msgs: readonly ChatMsg[], now: number): boolean {
  const turns = theirTurns(msgs, 0, now);
  const last = turns[turns.length - 1];
  return !!last && (WEIGHT[last.mood] ?? 0) >= 2;
}

/** Whether they would rather not chat with the learner over the texts. */
export function textUpset(threads: ChatThreads, who: string, now: number, notes?: MoodNotes): boolean {
  return textAnger(threads, who, now, notes).strength >= 2;
}

/**
 * Whether an answer given face to face leaves something to remember (core/town/moodNotes 'talk'): it was hurt or cross, or they
 * were cross and this one tells how it goes on. A calm talk leaves nothing.
 */
export const talkMatters = (face: FaceMood, before: TextAnger): boolean => (WEIGHT[face] ?? 0) >= 2 || before.strength > 0;
