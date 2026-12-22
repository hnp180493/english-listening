// KEYS.townMood ("town-mood", synced): the few things a mood needs that nothing else records (docs/mood.md §1): an apology
// made outside the scenes of married life (a text, the card in the street), how a present was taken, the face of an answer
// given face to face (docs/chat.md §17: that talk itself is stored nowhere), and the admin sandbox's "set". Everything else a mood comes from is read where it already is (./mood). Pure: parse, merge, add.
//
// Merge: a union by id (the id is made of the content, so one note written on two machines is one), the newest
// MAX_NOTES by time then id: commutative, idempotent, associative.

export type MoodNoteKind = 'sorry' | 'gift' | 'talk' | 'set';
const KINDS: ReadonlySet<string> = new Set(['sorry', 'gift', 'talk', 'set']);

export interface MoodNote {
  kind: MoodNoteKind;
  /** A place id or a Westbay person's id. */
  who: string;
  at: number;
  /** sorry: 'ok' (made up) | 'soft' (heard, not enough); gift: the taste; talk: the face; set: '<mood>:<strength>' ('off' ends it). */
  o: string;
}

export interface MoodNotes {
  version: 1;
  notes: Record<string, MoodNote>;
}

export const MAX_NOTES = 200;
const WHO = /^[a-z][a-z0-9-]{0,39}$/;
const VALUE = /^[a-z][a-z0-9:-]{0,39}$/;

export const emptyMoodNotes = (): MoodNotes => ({ version: 1, notes: {} });
export const moodNoteId = (n: MoodNote): string => `${n.kind}-${n.who}-${n.at}-${n.o}`;

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

function parseNote(raw: unknown): MoodNote | null {
  if (!isObj(raw) || typeof raw.kind !== 'string' || !KINDS.has(raw.kind)) return null;
  if (typeof raw.who !== 'string' || !WHO.test(raw.who) || typeof raw.o !== 'string' || !VALUE.test(raw.o)) return null;
  if (typeof raw.at !== 'number' || !Number.isFinite(raw.at) || raw.at <= 0) return null;
  return { kind: raw.kind as MoodNoteKind, who: raw.who, at: Math.round(raw.at), o: raw.o };
}

function keep(list: readonly MoodNote[]): MoodNotes {
  const byId = new Map(list.map((n) => [moodNoteId(n), n]));
  const newest = [...byId].sort((a, b) => b[1].at - a[1].at || (a[0] < b[0] ? -1 : 1)).slice(0, MAX_NOTES);
  const notes: Record<string, MoodNote> = {};
  for (const [id, n] of newest.sort((a, b) => (a[0] < b[0] ? -1 : 1))) notes[id] = n;
  return { version: 1, notes };
}

export function parseMoodNotes(raw: unknown): MoodNotes {
  const src = isObj(raw) && isObj(raw.notes) ? Object.values(raw.notes) : [];
  return keep(src.map(parseNote).filter((n): n is MoodNote => !!n));
}

export function mergeMoodNotes(a: MoodNotes, b: MoodNotes): MoodNotes {
  return keep([...Object.values(a.notes), ...Object.values(b.notes)]);
}

/** The notes with one more (the same value when it is not a valid note). */
export function withMoodNote(m: MoodNotes, n: MoodNote): MoodNotes {
  const ok = parseNote(n);
  return ok ? keep([...Object.values(m.notes), ok]) : m;
}

/** One person's notes up to `now`, oldest first. */
export function notesOf(m: MoodNotes, who: string, now: number): MoodNote[] {
  return Object.values(m.notes)
    .filter((n) => n.who === who && n.at <= now)
    .sort((a, b) => a.at - b.at || (a.o < b.o ? -1 : 1));
}
