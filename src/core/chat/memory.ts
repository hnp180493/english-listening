// "Sổ trí nhớ" (docs/chat.md §8): what each person of the town remembers about the learner across weeks, written by the
// model in the same answer as the reply (no extra request). Owner, 2026-12-06: "tao muốn tâm sự với npc như một người
// bạn thật sự … không mong đợi tâm sự đã đời rồi lúc sau nó quên hết". KEYS.chatMemory ("chat-memory", synced). Pure.
//
// Per person: short notes (a fact, a feeling, an open thread to follow up), each with its creation and last update
// time, and a rolling 2–4 sentence summary of what the two talked about lately (it outlives the message window).
//
// Merge: per person the later "Quên hết" time wins (older notes and summary dropped); notes a union by id, the later
// update wins (a tie: the JSON that sorts last), a deleted note keeps its tombstone (the later deletion time) so a
// merge never brings it back; the later summary wins. No cap inside the merge (it would break its laws): every local
// write caps the notes (MEMORY_MAX live, the least important and oldest dropped first) and the tombstones.

import { validWho } from './threads';

export type MemoryKind = 'fact' | 'feeling' | 'thread';
export const MEMORY_KINDS: readonly MemoryKind[] = ['fact', 'feeling', 'thread'];

export interface MemoryNote {
  /** Unique, never changed (`<time base36>-<random>`). */
  id: string;
  kind: MemoryKind;
  /** One short line about the learner (English, as the model wrote it). */
  text: string;
  /** 1 small, 2 worth remembering, 3 important (a big event, a strong feeling). */
  weight: 1 | 2 | 3;
  /** Written first. */
  at: number;
  /** Last changed (the model updated it). */
  up: number;
  /** Deleted by the learner (a tombstone). */
  gone?: number;
}

export interface PersonMemory {
  notes: MemoryNote[];
  /** What the two talked about lately, 2–4 sentences (English); `at` = when written. */
  summary: { text: string; at: number } | null;
  /**
   * The whole relationship so far, in order (how they met, dates, fights, break-ups, big moments), 600 to STORY_MAX chars,
   * `at` = when last extended. Unlike the summary the model EXTENDS it each turn (./memory withTurnMemory keeps it under the cap).
   * Absent in data written before 2026-12-18.
   */
  story: { text: string; at: number } | null;
  /** "Quên hết": every note and summary at or before this time is gone, on every machine (0 = never). */
  cleared: number;
}

export interface ChatMemory {
  version: 1;
  people: Record<string, PersonMemory>;
}

/** Live notes kept per person. */
export const MEMORY_MAX = 30;
/** Tombstones kept per person (the newest). */
const TOMBS_MAX = 60;
const NOTE_MAX = 160;
const SUMMARY_MAX = 600;
/** The story's cap (chars, about 450 tokens in every request). */
export const STORY_MAX = 1800;
/** Notes the model may add or update in one answer. */
export const MEMORY_OPS_MAX = 2;

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const stamp = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
const str = (v: unknown, max: number): string => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');

export const emptyMemory = (): ChatMemory => ({ version: 1, people: {} });
const emptyPerson = (): PersonMemory => ({ notes: [], summary: null, story: null, cleared: 0 });

export function parseMemoryNote(raw: unknown): MemoryNote | null {
  if (!isObj(raw)) return null;
  const id = typeof raw.id === 'string' && /^[a-z0-9-]{3,40}$/.test(raw.id) ? raw.id : '';
  const text = str(raw.text, NOTE_MAX);
  const at = stamp(raw.at);
  if (!id || !text || !at) return null;
  const kind: MemoryKind = (MEMORY_KINDS as readonly string[]).includes(raw.kind as string) ? (raw.kind as MemoryKind) : 'fact';
  const weight = raw.weight === 3 ? 3 : raw.weight === 1 ? 1 : 2;
  const note: MemoryNote = { id, kind, text, weight, at, up: Math.max(at, stamp(raw.up)) };
  const gone = stamp(raw.gone);
  if (gone) note.gone = gone;
  return note;
}

/**
 * A story kept under STORY_MAX: when it is longer, whole sentences are dropped from the START (the oldest, which the model is
 * told to compress first) until it fits, so the newest always stays; never a cut in the middle of a sentence unless one
 * sentence alone is over the cap (then its end is kept).
 */
export function fitStory(text: string): string {
  let t = text.replace(/\s+/g, ' ').trim();
  while (t.length > STORY_MAX) {
    const cut = t.slice(1).search(/[.!?…]\s/);
    if (cut < 0) return t.slice(t.length - STORY_MAX).trim();
    t = t.slice(cut + 3).trim();
  }
  return t;
}

function parseSummary(raw: unknown, max = SUMMARY_MAX): PersonMemory['summary'] {
  if (!isObj(raw)) return null;
  const text = max === STORY_MAX ? fitStory(typeof raw.text === 'string' ? raw.text : '') : str(raw.text, max);
  const at = stamp(raw.at);
  return text && at ? { text, at } : null;
}

const byId = (a: MemoryNote, b: MemoryNote) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

/** One id's two copies: the later update's content (tie: the JSON that sorts last), the later deletion. */
function resolve(a: MemoryNote, b: MemoryNote): MemoryNote {
  const base = (x: MemoryNote) => JSON.stringify({ ...x, gone: undefined });
  const keep = a.up !== b.up ? (a.up > b.up ? a : b) : base(a) >= base(b) ? a : b;
  const gone = Math.max(a.gone ?? 0, b.gone ?? 0);
  const out: MemoryNote = { ...keep };
  delete out.gone;
  if (gone) out.gone = gone;
  return out;
}

function unite(lists: readonly (readonly MemoryNote[])[], cleared: number): MemoryNote[] {
  const map = new Map<string, MemoryNote>();
  for (const list of lists) {
    for (const n of list) {
      if (Math.max(n.up, n.gone ?? 0) <= cleared) continue;
      // a deletion from before "Quên hết" is moot: dropping it here (not only when a copy is dropped whole) keeps the merge
      // associative, whatever order the copies and the clear meet in
      let m = n;
      if (n.gone !== undefined && n.gone <= cleared) {
        m = { ...n };
        delete m.gone;
      }
      // a deletion kept past the clear whose note is older than it: its words no longer matter (only that it was deleted), so
      // they are made one fixed text; otherwise which copy's words survive would depend on the order the copies met in
      if (m.gone !== undefined && m.up <= cleared) m = { id: m.id, kind: 'fact', text: '-', weight: 1, at: 1, up: 1, gone: m.gone };
      const cur = map.get(n.id);
      map.set(n.id, cur ? resolve(cur, m) : m);
    }
  }
  return [...map.values()].sort(byId);
}

function laterSummary(a: PersonMemory['summary'], b: PersonMemory['summary'], cleared: number): PersonMemory['summary'] {
  const ok = (s: PersonMemory['summary']) => (s && s.at > cleared ? s : null);
  const x = ok(a);
  const y = ok(b);
  if (!x || !y) return x ?? y;
  return x.at !== y.at ? (x.at > y.at ? x : y) : x.text >= y.text ? x : y;
}

export function parsePerson(raw: unknown): PersonMemory {
  const o = isObj(raw) ? raw : {};
  const cleared = stamp(o.cleared);
  const notes = (Array.isArray(o.notes) ? o.notes : []).map(parseMemoryNote).filter((n): n is MemoryNote => !!n);
  return { notes: unite([notes], cleared), summary: laterSummary(parseSummary(o.summary), null, cleared), story: laterSummary(parseSummary(o.story, STORY_MAX), null, cleared), cleared };
}

export function parseMemory(raw: unknown): ChatMemory {
  const o = isObj(raw) ? raw : {};
  const src = isObj(o.people) ? o.people : {};
  const people: Record<string, PersonMemory> = {};
  for (const who of Object.keys(src).sort()) {
    if (!validWho(who)) continue;
    const p = parsePerson(src[who]);
    if (p.notes.length || p.summary || p.story || p.cleared) people[who] = p;
  }
  return { version: 1, people };
}

export function mergeChatMemory(a: ChatMemory, b: ChatMemory): ChatMemory {
  const people: Record<string, PersonMemory> = {};
  for (const who of [...new Set([...Object.keys(a.people), ...Object.keys(b.people)])].sort()) {
    const x = a.people[who] ?? emptyPerson();
    const y = b.people[who] ?? emptyPerson();
    const cleared = Math.max(x.cleared, y.cleared);
    const p: PersonMemory = { notes: unite([x.notes, y.notes], cleared), summary: laterSummary(x.summary, y.summary, cleared), story: laterSummary(x.story, y.story, cleared), cleared };
    if (p.notes.length || p.summary || p.story || p.cleared) people[who] = p;
  }
  return { version: 1, people };
}

export function memoryOf(m: ChatMemory, who: string): PersonMemory {
  return Object.hasOwn(m.people, who) ? m.people[who] : emptyPerson();
}

/** The notes still remembered: the most important first, then the newest. */
export function liveMemory(p: PersonMemory): MemoryNote[] {
  return p.notes.filter((n) => !n.gone).sort((a, b) => b.weight - a.weight || b.up - a.up || byId(a, b));
}

/** Words that say nothing about what a note is about (its age is kept apart). */
const PLAIN = new Set('a an the and or but is are was were be been to of in on at for from with now today tonight yesterday tomorrow later still again just very she he they her his their him them it will would'.split(' '));

/** A note without the ages the model copied into it ("… (today)", "… (4 days ago)", also one cut off at the end: "… (to"). */
export function tidyNote(text: string): string {
  return text
    .replace(/\s*\((?:today|tonight|yesterday|this (?:morning|afternoon|evening)|\d+ (?:game |real )?days? ago[^)]*)\)/gi, '')
    .replace(/\s*\((?:t|to|tod|toda|today|ton|toni|tonig|tonigh|tonight|y|ye|yes[a-z]*)?$/i, '')
    .trim();
}

function noteWords(text: string): Set<string> {
  return new Set((tidyNote(text).toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).filter((w) => !PLAIN.has(w)));
}

/** Two notes that say the same thing in nearly the same words (three quarters of their words shared). */
export function sameNote(a: string, b: string): boolean {
  const x = noteWords(a);
  const y = noteWords(b);
  if (!x.size || !y.size) return false;
  const both = [...x].filter((w) => y.has(w)).length;
  return both / (x.size + y.size - both) >= 0.75;
}

/** Feelings shown to the model at once: only the newest. */
export const FEELINGS_SHOWN = 4;

/**
 * The notes worth sending (owner 2026-12-22: 22 of Lily's, 11 of them "Lily is still hurt" in other words, "Bought a house"
 * twice): of notes that say the same only the newest, and only the newest FEELINGS_SHOWN feelings, since how they feel NOW
 * is the mood's to say (./moodPrompt). Nothing is deleted: the learner's "Sổ trí nhớ" still lists them all. Order kept.
 */
export function notesToShow(notes: readonly MemoryNote[]): MemoryNote[] {
  const kept: MemoryNote[] = [];
  let feelings = 0;
  for (const n of [...notes].sort((a, b) => b.up - a.up || byId(a, b))) {
    if (kept.some((k) => sameNote(k.text, n.text))) continue;
    if (n.kind === 'feeling' && ++feelings > FEELINGS_SHOWN) continue;
    kept.push(n);
  }
  return notes.filter((n) => kept.includes(n));
}

/** A person's memory after a local write: at most MEMORY_MAX live notes (the least important, then oldest, go) and TOMBS_MAX tombstones. */
function capped(p: PersonMemory): PersonMemory {
  const live = liveMemory(p).slice(0, MEMORY_MAX);
  const tombs = p.notes
    .filter((n) => n.gone)
    .sort((a, b) => (b.gone ?? 0) - (a.gone ?? 0) || byId(a, b))
    .slice(0, TOMBS_MAX);
  return { ...p, notes: [...live, ...tombs].sort(byId) };
}

/**
 * What the model asks for in one answer: add a note, or update one it was shown (by its `ref`, e.g. "#2"). `id`: the note
 * that ref stood for in the list it was shown (the list may have changed by the time the answer lands).
 */
export interface MemoryOp {
  ref?: string;
  id?: string;
  kind: MemoryKind;
  text: string;
  weight: 1 | 2 | 3;
}

/** The refs shown to the model ("#1", "#2", …, in liveMemory order) → note ids. */
export function memoryRefs(p: PersonMemory): Map<string, string> {
  return new Map(liveMemory(p).map((n, i) => [`#${i + 1}`, n.id]));
}

/**
 * The memory with one answer's notes applied (at most MEMORY_OPS_MAX: an update of a shown note keeps its id and first
 * time, and is dropped when that note is gone meanwhile; a "new" note that says what a live one already says updates that one; anything else is a new note) and its summary (kept when the answer has none). `newId` makes a new note's id.
 */
export function withTurnMemory(m: ChatMemory, who: string, ops: readonly MemoryOp[], summary: string, now: number, newId: (n: number) => string, story = ''): ChatMemory {
  if (!validWho(who)) return m;
  const cur = memoryOf(m, who);
  // after a "Quên hết" made on a machine whose clock is ahead: what is said since then is not part of it
  const at = Math.max(now, cur.cleared + 1);
  const notes = [...cur.notes];
  let k = 0;
  for (const op of ops.slice(0, MEMORY_OPS_MAX)) {
    const text = tidyNote(str(op.text, NOTE_MAX));
    if (!text) continue;
    const i = notes.findIndex((n) => !n.gone && (op.id ? n.id === op.id : sameNote(n.text, text)));
    if (i >= 0) notes[i] = { ...notes[i], kind: op.kind, text, weight: op.weight, up: at };
    else if (!op.id) notes.push({ id: newId(k++), kind: op.kind, text, weight: op.weight, at, up: at });
  }
  const s = str(summary, SUMMARY_MAX);
  const next = capped({ ...cur, notes, summary: s ? { text: s, at } : cur.summary, story: nextStory(cur.story, story, at) });
  return { version: 1, people: { ...m.people, [who]: next } };
}

/**
 * The story after an answer. Empty = nothing new, unchanged. The answer is the WHOLE extended story (kept under STORY_MAX by
 * fitStory), so a new one much shorter than the old (under 60%) is taken as a rewrite that lost the past and refused, unless the
 * old one was near the cap (then compressing is what we asked for).
 */
export function nextStory(cur: PersonMemory['story'], raw: string, now: number): PersonMemory['story'] {
  const text = fitStory(raw);
  if (!text) return cur;
  if (cur && text.length < cur.text.length * 0.6 && cur.text.length < STORY_MAX * 0.85) return cur;
  if (cur && cur.text === text) return cur;
  return { text, at: now };
}

/** The learner deleted one note: it stays as a tombstone. */
export function withNoteForgotten(m: ChatMemory, who: string, id: string, now: number): ChatMemory {
  const cur = memoryOf(m, who);
  if (!cur.notes.some((n) => n.id === id && !n.gone)) return m;
  // (later than a "Quên hết" stamped by a clock that is ahead: a deletion from before it is moot, and the note came back)
  const gone = Math.max(Math.floor(now), cur.cleared + 1);
  const notes = cur.notes.map((n) => (n.id === id ? { ...n, gone } : n));
  return { version: 1, people: { ...m.people, [who]: capped({ ...cur, notes }) } };
}

/** "Quên hết": everything this person remembers until now goes, on every machine. */
export function withMemoryCleared(m: ChatMemory, who: string, now: number): ChatMemory {
  if (!validWho(who)) return m;
  const cur = memoryOf(m, who);
  const cleared = Math.max(cur.cleared, Math.floor(now));
  return { version: 1, people: { ...m.people, [who]: { notes: unite([cur.notes], cleared), summary: laterSummary(cur.summary, null, cleared), story: laterSummary(cur.story, null, cleared), cleared } } };
}

/** Sanitizes the model's memory part: up to MEMORY_OPS_MAX well-formed ops (refs only of shown notes) and the summary. */
export function parseMemoryOps(raw: unknown, refs: ReadonlyMap<string, string>): { ops: MemoryOp[]; summary: string; story: string } {
  const o = isObj(raw) ? raw : {};
  const ops: MemoryOp[] = [];
  for (const x of Array.isArray(o.notes) ? o.notes : []) {
    if (!isObj(x)) continue;
    const text = str(x.text, NOTE_MAX);
    if (text.length < 3) continue;
    const ref = typeof x.ref === 'string' && refs.has(x.ref.trim()) ? x.ref.trim() : undefined;
    const kind: MemoryKind = (MEMORY_KINDS as readonly string[]).includes(x.kind as string) ? (x.kind as MemoryKind) : 'fact';
    const weight = x.weight === 3 ? 3 : x.weight === 1 ? 1 : 2;
    ops.push({ ...(ref ? { ref, id: refs.get(ref) } : {}), kind, text, weight });
    if (ops.length >= MEMORY_OPS_MAX) break;
  }
  return { ops, summary: str(o.summary, SUMMARY_MAX), story: fitStory(typeof o.story === 'string' ? o.story : '') };
}
