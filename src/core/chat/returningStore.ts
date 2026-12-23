// IO of the old mistakes that come back (./returning, docs/chat.md §19): which one a conversation gets, and what its outcome
// does to the note and to its card.

import { TOWN_PLACES } from '../../data/town';
import { getReviewSnapshot, pullCardIn, readReviewStore, recordReview } from '../review/api';
import { makeCardId } from '../review/ids';
import { seenToday } from '../review/schedule';
import { CITY_PEOPLE } from '../town/cityPeople';
import { loadTownLife } from '../town/lifeStore';
import { cardWorthy, liveNotes, plain, WRITE_PREFIX } from './notes';
import { chanceAfter, pickOldMistake, sameDay, sameSlip, type OldChance, type OldMistake, type OldVerdict } from './returning';
import { loadChatThreads, loadWritingNotes, markWritingNote } from './store';
import { saidHere, threadOf } from './threads';
import type { WritingNote } from './types';

/** The names of the town, of Westbay and the learner's own: what holds one is somebody's story, not sent to somebody else. */
const names = (): ReadonlySet<string> =>
  new Set([...TOWN_PLACES.map((p) => p.resident), ...CITY_PEOPLE.map((p) => p.name), loadTownLife().profile?.name].flatMap((n) => plain(n ?? '').split(' ')).filter((w) => w && !['mr', 'mrs', 'ms', 'dr', 'professor'].includes(w)));

/** The mistake for a conversation that starts now (null: none is worth it). */
export function oldMistakeNow(now: number, rnd?: () => number): OldMistake | null {
  try {
    const due = new Set(getReviewSnapshot(now).game.filter((e) => e.kind === 'write' && e.availableAt <= now).map((e) => e.ref));
    const cards = Object.values(readReviewStore(now).cards).filter((c) => c.id.startsWith(WRITE_PREFIX));
    // (a card's first meeting is the mistake itself, a day of its own already)
    const rested = new Set(cards.filter((c) => seenToday(c, now)).map((c) => c.id.slice(WRITE_PREFIX.length)));
    return pickOldMistake(loadWritingNotes(), due, now, rnd, rested, names());
  } catch {
    return null; // an extra: never in the way of a talk
  }
}

/**
 * What a verdict does. A note settled today already is left alone (two people may hold the same one, and two reviews may come
 * for one conversation), but a mistake made after a right use the same day counts. Null: nothing was recorded.
 *
 * Right, and the corrected form was there: marked, and ONE 'good' through the usual path in context `practice`, exactly as "Câu
 * trong game" grades a card (it moves a due card only, and never one that is not there); only when that error is the whole card,
 * for a card is a whole sentence. Seen by the AI alone: marked as that, no grade. Made again: marked, and the card comes round
 * again (`back`): a due one is a miss as in practice (a lapse once it had been learned), one not due yet is due now, and one that
 * never got a card gets it.
 */
export function settleOldMistake(id: string, verdict: OldVerdict, said: boolean, now: number): { back: boolean } | null {
  const note = loadWritingNotes().notes.find((n) => n.id === id);
  if (!note || note.gone) return null;
  // (practised today, or the same slip made again today, with anybody: a right use right after it is no sign of anything)
  if (verdict !== 'wrong' && !fresh(note, now)) return null;
  const today = (note.back ?? []).filter((b) => sameDay(b.at, now));
  if (today.some((b) => !b.ok) || (today.length && verdict !== 'wrong')) return null;
  markWritingNote(id, { at: now, ok: verdict !== 'wrong', ...(said ? { said: true as const } : {}), ...(verdict === 'seen' ? { ai: true as const } : {}) });
  const card = makeCardId('write', id);
  if (verdict !== 'wrong') {
    if (verdict === 'right' && note.mistakes.filter((m) => m.kind === 'error').length === 1) recordReview(card, 'good', { ctx: 'practice', enrol: false, now });
    return { back: false };
  }
  if (!cardWorthy(note)) return { back: false };
  const cur = readReviewStore(now).cards[card];
  if (cur?.suspended) return { back: false };
  // (a due card: the same miss as in Câu trong game; none yet: made, and due now)
  const r = recordReview(card, 'again', { ctx: 'practice', enrol: true, now });
  if (r.reason !== 'lapsed' && r.reason !== 'graded') pullCardIn(card, now);
  return { back: true };
}

/** Neither its card practised today nor the same slip made in another message of today. */
function fresh(note: WritingNote, now: number): boolean {
  const card = readReviewStore(now).cards[makeCardId('write', note.id)];
  if (card && seenToday(card, now)) return false;
  const mine = note.mistakes.filter((m) => m.kind === 'error');
  return !liveNotes(loadWritingNotes()).some((n) => n.id !== note.id && sameDay(n.at, now) && n.mistakes.some((m) => m.kind === 'error' && mine.some((x) => sameSlip(x, m))));
}

/** A conversation by text is over after this long without a message of the learner's. */
export const TALK_GAP_MS = 30 * 60_000;
const held = new Map<string, OldChance & { last: number }>();

/**
 * Nhắn tin has no beginning or end: the learner's messages with less than TALK_GAP_MS between them are one conversation (what
 * the person texts first does not begin one), and it keeps the mistake it got, or that it got none. After a reload in the
 * middle of one it gets none. One dismissed or practised meanwhile is dropped.
 */
export function oldChanceInThread(who: string, now: number, rnd?: () => number): OldChance {
  const cur = held.get(who);
  const mine = threadOf(loadChatThreads(), who).msgs.filter((m) => m.from === 'me').map((m) => saidHere(m, now));
  const last = Math.max(cur?.last ?? 0, mine[mine.length - 1] ?? 0);
  const on = now - last < TALK_GAP_MS;
  const next: OldChance = !on ? { old: oldMistakeNow(now, rnd), hints: 0 } : cur?.old && standsStill(cur.old.id, now) ? { old: cur.old, hints: cur.hints } : { old: null, hints: 0 };
  held.set(who, { ...next, last: now });
  return next;
}

/** Still there, and neither met nor practised today. */
function standsStill(id: string, now: number): boolean {
  const n = loadWritingNotes().notes.find((x) => x.id === id);
  return !!n && !n.gone && !(n.back ?? []).some((b) => sameDay(b.at, now)) && fresh(n, now);
}

/** An answer came to a message of that conversation (./returning chanceAfter). */
export function chanceUsed(who: string, used: boolean): void {
  const cur = held.get(who);
  if (cur) held.set(who, { ...chanceAfter(cur, used), last: cur.last });
}

/** It was used or missed: the conversation goes on without one. */
export function doneInThread(who: string): void {
  const cur = held.get(who);
  if (cur) held.set(who, { old: null, hints: 0, last: cur.last });
}
