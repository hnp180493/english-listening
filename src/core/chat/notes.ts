// KEYS.writingNotes ("writing-notes", synced): what the AI noticed in the learner's own messages, collected quietly
// while they chat (docs/chat.md). Each note becomes, when it holds a real error, an Ôn tập card "write:<note id>"
// (rewrite your own sentence, then see the fix), and the notes of the last weeks say what to practise (insights).
// Pure.
//
// Merge: a union by id (a note never changes, except being dismissed or coming up again: `back`, a union by time); the later dismissal time wins and a dismissed
// note stays dismissed (its record is its own tombstone); the newest NOTES_MAX are kept. Commutative, idempotent,
// associative.

import { parseMistake } from './threads';
import { unContracted, validWho } from './threads';
import type { ChatMistake, MessageReview, MistakeCat, WritingNote, WritingNotes } from './types';

/** Notes kept (dismissed ones included, so the dismissal travels). */
export const NOTES_MAX = 400;
/** Marks kept on one note (./returning). */
const BACK_MAX = 20;
/** Ôn tập cards made from chat notes per local day at most (a chatty day must not flood the reviews). */
export const WRITE_ENROL_PER_DAY = 4;
/** Insights look at this many days back. */
export const INSIGHT_DAYS = 30;
/** A kind of mistake is "recurring" from this many notes in INSIGHT_DAYS (fewer is too small a sample to say so). */
export const RECURRING_MIN = 3;
const DAY_MS = 86_400_000;
const TEXT_MAX = 800;

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const stamp = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
const str = (v: unknown, max: number): string => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');

export const emptyNotes = (): WritingNotes => ({ version: 1, notes: [] });

/** Vietnamese names of the kinds of mistakes (English in docs/i18n.md's dictionaries). */
export const CATEGORY_LABEL: Readonly<Record<MistakeCat, string>> = {
  tense: 'Thì của động từ',
  agreement: 'Chia động từ theo chủ ngữ',
  article: 'Mạo từ (a, an, the)',
  plural: 'Số ít, số nhiều',
  preposition: 'Giới từ',
  'word-choice': 'Chọn từ',
  'word-order': 'Trật tự từ',
  'missing-word': 'Thiếu từ',
  spelling: 'Chính tả',
  naturalness: 'Cách nói tự nhiên',
  grammar: 'Ngữ pháp',
};

export function parseNote(raw: unknown): WritingNote | null {
  if (!isObj(raw)) return null;
  const id = typeof raw.id === 'string' && /^[a-z0-9-]{3,40}$/.test(raw.id) ? raw.id : '';
  const at = stamp(raw.at);
  const text = str(raw.text, TEXT_MAX);
  if (!id || !at || !text || !validWho(raw.who)) return null;
  const mistakes = (Array.isArray(raw.mistakes) ? raw.mistakes : []).map(parseMistake).filter((m): m is ChatMistake => !!m);
  const note: WritingNote = { id, at, who: raw.who, text, fixed: str(raw.fixed, TEXT_MAX) || text, mistakes };
  if (raw.said === true) note.said = true;
  if (typeof raw.counted === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.counted)) note.counted = raw.counted;
  const back = uniteBack([(Array.isArray(raw.back) ? raw.back : []).filter(isObj).flatMap((b) => (stamp(b.at) && typeof b.ok === 'boolean' ? [{ at: stamp(b.at), ok: b.ok, ...(b.said === true ? { said: true as const } : {}), ...(b.ai === true ? { ai: true as const } : {}) }] : []))]);
  if (back.length) note.back = back;
  const gone = stamp(raw.gone);
  if (gone) note.gone = gone;
  return note;
}

type Back = NonNullable<WritingNote['back']>;
/** The marks by their time (made again wins over used rightly), the newest BACK_MAX. */
function uniteBack(lists: readonly Back[]): Back {
  const by = new Map<number, Back[number]>();
  for (const b of lists.flat()) {
    const cur = by.get(b.at);
    by.set(b.at, { at: b.at, ok: b.ok && (cur?.ok ?? true), ...(b.said || cur?.said ? { said: true as const } : {}), ...(b.ai || cur?.ai ? { ai: true as const } : {}) });
  }
  return [...by.values()].sort((a, b) => a.at - b.at).slice(-BACK_MAX);
}

const order = (a: WritingNote, b: WritingNote) => a.at - b.at || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

function unite(lists: readonly (readonly WritingNote[])[]): WritingNote[] {
  const byId = new Map<string, { note: WritingNote; json: string }>();
  for (const list of lists) {
    for (const n of list) {
      const cur = byId.get(n.id);
      if (!cur) {
        byId.set(n.id, { note: n, json: JSON.stringify(n) });
        continue;
      }
      // the content: the copy whose JSON (without the dismissal) sorts last; the dismissal: the later one; `said`: either; `counted`: the later day; `back`: a union
      const base = (x: WritingNote) => JSON.stringify({ ...x, said: undefined, counted: undefined, back: undefined, gone: undefined });
      const keep = base(n) > base(cur.note) ? n : cur.note;
      const gone = Math.max(n.gone ?? 0, cur.note.gone ?? 0);
      const note: WritingNote = { ...keep };
      delete note.said;
      delete note.counted;
      delete note.back;
      delete note.gone;
      if (n.said || cur.note.said) note.said = true;
      const counted = [n.counted ?? '', cur.note.counted ?? ''].sort()[1];
      if (counted) note.counted = counted;
      const back = uniteBack([n.back ?? [], cur.note.back ?? []]);
      if (back.length) note.back = back;
      if (gone) note.gone = gone;
      byId.set(n.id, { note, json: JSON.stringify(note) });
    }
  }
  return [...byId.values()].map((x) => x.note).sort(order).slice(-NOTES_MAX);
}

export function parseNotes(raw: unknown): WritingNotes {
  const o = isObj(raw) ? raw : {};
  const notes = (Array.isArray(o.notes) ? o.notes : []).map(parseNote).filter((n): n is WritingNote => !!n);
  return { version: 1, notes: unite([notes]) };
}

export function mergeWritingNotes(a: WritingNotes, b: WritingNotes): WritingNotes {
  return { version: 1, notes: unite([a.notes, b.notes]) };
}

/** Lowercase, curly quotes straightened, punctuation and extra spaces gone: "I'm fine." ≈ "i'm fine". */
export function plain(s: string): string {
  return s
    .replace(/[‘’ʼ`]/g, "'")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}' ]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** A review worth a note: at least one mistake, or a rewrite that differs in more than case and punctuation. */
export function reviewMatters(text: string, r: MessageReview | undefined): r is MessageReview {
  if (!r) return false;
  return r.mistakes.length > 0 || (!!r.fixed && unContracted(r.fixed) !== unContracted(text));
}

/**
 * Whether a review holds a real error (owner 2026-12-21: "góp ý cũng được nhưng phân loại, chỉ góp ý thì chấm hồng").
 * Without one it is only a suggestion: correct English that could sound more natural (kind 'style', or an old
 * rewrite with no listed mistake). Suggestions get the soft pink dot and never count as a mistake anywhere.
 */
export function hasError(r: { readonly mistakes: readonly { readonly kind: string }[] }): boolean {
  return r.mistakes.some((m) => m.kind === 'error');
}

/** The note of one message the learner sent (null when the AI found nothing to learn from). */
export function noteFrom(msg: { id: string; at: number; text: string; review?: MessageReview }, who: string, said = false): WritingNote | null {
  if (!reviewMatters(msg.text, msg.review)) return null;
  return { id: msg.id, at: msg.at, who, text: msg.text, fixed: msg.review.fixed || msg.text, mistakes: msg.review.mistakes, ...(said ? { said: true as const } : {}) };
}

export function withNote(n: WritingNotes, note: WritingNote): WritingNotes {
  return { version: 1, notes: unite([n.notes, [note]]) };
}

/** "AI sai, bỏ lỗi này": the note no longer counts and its card has no content any more. */
export function withDismissed(n: WritingNotes, id: string, now: number): WritingNotes {
  const cur = n.notes.find((x) => x.id === id);
  if (!cur || cur.gone) return n;
  return { version: 1, notes: unite([n.notes, [{ ...cur, gone: Math.floor(now) }]]) };
}

/** The mistake came up again in a later conversation (./returning). */
export function withMark(n: WritingNotes, id: string, mark: Back[number]): WritingNotes {
  const cur = n.notes.find((x) => x.id === id);
  return cur ? { version: 1, notes: unite([n.notes, [{ ...cur, back: [mark] }]]) } : n;
}

/** Notes still counted (not dismissed). */
export const liveNotes = (n: WritingNotes): WritingNote[] => n.notes.filter((x) => !x.gone);

export function noteById(n: WritingNotes, id: string): WritingNote | undefined {
  const x = n.notes.find((y) => y.id === id);
  return x && !x.gone ? x : undefined;
}

/** A note that deserves an Ôn tập card: a real error (not only style) and a fix that differs from what was written. */
export function cardWorthy(note: WritingNote): boolean {
  return !note.gone && note.mistakes.some((m) => m.kind === 'error') && plain(note.fixed) !== plain(note.text);
}

// ───────────────────────── insights ─────────────────────────

export interface CategoryCount {
  cat: MistakeCat;
  /** Notes with at least one error of this kind in the window. */
  notes: number;
  /** An example from the newest such note. */
  example: ChatMistake;
}

export interface WritingInsight {
  /** Messages of the window the AI found something in (live notes). */
  notes: number;
  /** Kinds of errors, the most frequent first (style remarks are not counted: they are not mistakes). */
  cats: CategoryCount[];
  /** The kinds seen in at least RECURRING_MIN notes: what is worth practising. */
  recurring: CategoryCount[];
}

/** What the notes of the last INSIGHT_DAYS say (an AI's reading of a few messages: a hint, never a measurement). */
export function writingInsight(n: WritingNotes, now: number): WritingInsight {
  const since = now - INSIGHT_DAYS * DAY_MS;
  const recent = liveNotes(n).filter((x) => x.at >= since && x.at <= now + DAY_MS);
  const byCat = new Map<MistakeCat, CategoryCount>();
  // newest first, so each kind's example is its newest
  for (const note of [...recent].sort((a, b) => order(b, a))) {
    const seen = new Set<MistakeCat>();
    for (const m of note.mistakes) {
      if (m.kind !== 'error' || seen.has(m.cat)) continue;
      seen.add(m.cat);
      const cur = byCat.get(m.cat);
      if (cur) cur.notes++;
      else byCat.set(m.cat, { cat: m.cat, notes: 1, example: m });
    }
  }
  const cats = [...byCat.values()].sort((a, b) => b.notes - a.notes || (a.cat < b.cat ? -1 : 1));
  return { notes: recent.length, cats, recurring: cats.filter((c) => c.notes >= RECURRING_MIN) };
}

/**
 * Where the app can help with a kind of mistake, and why (Vietnamese; the link is a route + params). Only honest
 * links: a, the, of, to, for are weak forms said so lightly that they slip out of what learners write; -ed endings
 * are swallowed in fast speech (elision); spelling has its own course. Other kinds have no lesson here: the cards
 * of the learner's own sentences are the practice.
 */
export interface CategoryHelp {
  route: 'lessons';
  params: Record<string, string>;
  /** The lesson's name, as the app shows it. */
  title: string;
  why: string;
}

export function helpFor(cat: MistakeCat): CategoryHelp | null {
  switch (cat) {
    case 'article':
    case 'preposition':
    case 'missing-word':
      return { route: 'lessons', params: { id: 'weak-form' }, title: 'Âm yếu', why: 'a, the, of, to… được nói rất nhẹ nên dễ sót cả khi nghe lẫn khi viết.' };
    case 'tense':
      return { route: 'lessons', params: { id: 'elision' }, title: 'Nuốt âm', why: 'Đuôi -ed hay bị nuốt khi nói nhanh, nên dễ quên cả khi viết.' };
    case 'spelling':
      return { route: 'lessons', params: { course: 'spelling' }, title: 'Chữ viết → âm đọc', why: 'Khóa chính tả nối chữ viết với âm.' };
    default:
      return null;
  }
}

// ───────────────────────── review cards ─────────────────────────

export const WRITE_PREFIX = 'write:';

/** Local 'YYYY-MM-DD' of a time (the same as core/stats localDay; kept here so this module stays a leaf). */
function localDay(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * Whether a new note may become a card now: worth one, and fewer than WRITE_ENROL_PER_DAY write cards were born
 * today (`born`: the birth times of the write cards there are).
 */
export function mayEnrol(note: WritingNote, born: readonly number[], now: number): boolean {
  if (!cardWorthy(note)) return false;
  const today = localDay(now);
  return born.filter((t) => localDay(t) === today).length < WRITE_ENROL_PER_DAY;
}

/**
 * The one thing worth suggesting from the chats (Hôm nay's extra row): the most frequent recurring kind of error, and
 * where to practise it (a lesson, or else the learner's own sentences on "Câu trong game"). Null while nothing recurs.
 */
export interface WritingTip {
  cat: MistakeCat;
  notes: number;
  help: CategoryHelp | null;
}

export function writingTip(insight: WritingInsight): WritingTip | null {
  const top = insight.recurring[0];
  return top ? { cat: top.cat, notes: top.notes, help: helpFor(top.cat) } : null;
}
