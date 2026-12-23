// Pure helpers for the decoder page: recent-input history, share links and
// "send this sentence to dictation". No DOM, no storage access here.

import { hrefFor } from '../../core/nav';
import { normalizeToken } from '../../core/dictation/normalize';
import type { DecodeResult } from '../../core/types';
import {
  addCustom,
  cleanText,
  CUSTOM_ERROR_TEXT,
  dedupeKey,
  sanitizeCustom,
  type Analyzer,
  type CustomSentence,
} from '../../core/dictation/custom';

/** Storage key (through src/core/storage.ts) of the last decoded inputs. */
export const HISTORY_KEY = 'decoder-history';
export const HISTORY_MAX = 10;
/** Same limit as the textarea. */
export const TEXT_MAX = 600;

/** Collapse whitespace, drop control characters, trim and cap the length. */
export function cleanInput(raw: unknown, max: number = TEXT_MAX): string {
  if (typeof raw !== 'string') return '';
  let out = '';
  for (const ch of raw) {
    const code = ch.charCodeAt(0);
    out += code < 32 || code === 127 ? ' ' : ch;
  }
  const t = out.replace(/\s+/g, ' ').trim();
  return t.length > max ? t.slice(0, max).trim() : t;
}

const key = (s: string) => s.toLowerCase();

/** Defensive parse of the stored history: strings only, cleaned, deduped, newest first, at most 10. */
export function sanitizeHistory(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    const t = cleanInput(item);
    if (!t || !/[\p{L}\p{N}]/u.test(t) || seen.has(key(t))) continue;
    seen.add(key(t));
    out.push(t);
    if (out.length >= HISTORY_MAX) break;
  }
  return out;
}

/**
 * Put `text` first (moving it up if it is already there). Returns the SAME array when
 * nothing changes, so callers can skip a re-render / a storage write.
 */
export function addToHistory(list: readonly string[], text: string): string[] {
  const t = cleanInput(text);
  if (!t || !/[\p{L}\p{N}]/u.test(t)) return list as string[];
  if (list[0] === t) return list as string[];
  const rest = list.filter((x) => key(x) !== key(t));
  return [t, ...rest].slice(0, HISTORY_MAX);
}

export function removeFromHistory(list: readonly string[], text: string): string[] {
  return list.filter((x) => x !== text);
}

/** Short label for a history chip. */
export function chipLabel(text: string, max = 42): string {
  const t = cleanInput(text);
  return t.length > max ? t.slice(0, max - 1).trimEnd() + '…' : t;
}

/** Absolute link that opens the decoder with `text` preloaded. */
export function shareUrl(loc: { origin: string; pathname: string }, text: string): string {
  const t = cleanInput(text);
  return `${loc.origin}${loc.pathname}${hrefFor('decoder', t ? { text: t } : undefined)}`;
}

export type DictationAdd =
  | { status: 'added'; list: CustomSentence[]; id: string }
  | { status: 'exists'; list: CustomSentence[]; id: string }
  | { status: 'error'; list: CustomSentence[]; message: string };

/**
 * Id of the built-in sentence whose text matches `text` (same comparison the custom list uses for
 * duplicates), so the decoder can open that sentence in dictation instead of saving a copy of it
 * into "Câu của tôi".
 */
export function findBuiltin(text: string, sentences: readonly { id: string; text: string }[]): string | undefined {
  const k = dedupeKey(cleanText(text, Number.MAX_SAFE_INTEGER));
  return k ? sentences.find((s) => dedupeKey(s.text) === k)?.id : undefined;
}

/**
 * Add `text` to the dictation module's "Câu của tôi" list (stored raw value in, new list out).
 * An already-saved sentence is not an error: the learner is simply sent to practise it.
 * `id` is the custom sentence to open first (the new one, or the one already saved).
 */
export function addSentenceForDictation(stored: unknown, text: string, now: number, analyze?: Analyzer): DictationAdd {
  const list = sanitizeCustom(stored, analyze);
  const k = dedupeKey(cleanText(text, Number.MAX_SAFE_INTEGER));
  const existing = k ? list.find((c) => dedupeKey(c.text) === k) : undefined;
  if (existing) return { status: 'exists', list, id: existing.id };
  const res = addCustom(list, [{ text }], now, analyze);
  if (res.added.length > 0) return { status: 'added', list: res.list, id: res.added[0].id };
  const error = res.rejected[0]?.error ?? 'empty';
  if (error === 'duplicate') {
    const dupKey = dedupeKey(cleanText(text));
    const dup = list.find((c) => dedupeKey(c.text) === dupKey);
    if (dup) return { status: 'exists', list, id: dup.id };
  }
  return { status: 'error', list, message: CUSTOM_ERROR_TEXT[error] };
}

// ───────────────────────── playback (src/core/playback.ts)

const sayIndexes = new WeakMap<readonly { text: string; say?: string }[], Map<string, string>>();

/** dedupeKey(text) → say of the built-in sentences that have one (built once per list). */
function sayIndex(list: readonly { text: string; say?: string }[]): Map<string, string> {
  let m = sayIndexes.get(list);
  if (!m) {
    m = new Map();
    for (const s of list) {
      const k = dedupeKey(s.text);
      if (k && s.say?.trim() && !m.has(k)) m.set(k, s.say);
    }
    sayIndexes.set(list, m);
  }
  return m;
}

/**
 * The authored speakable text (`say`) for the decoded input: from the built-in sentence it came from (`sentence`, the
 * picked one), else from any built-in sentence with the same words (`builtIn`: a link from Home or Shadowing opens
 * the decoder with no picked sentence), else from the decoder examples' reviewed EXAMPLE_SAY (case, spacing and
 * punctuation ignored). undefined = the decoder's generated speakText. Once the learner edits the text nothing
 * matches, so the generated text plays.
 */
export function authoredSay(
  query: string,
  exampleSay: Readonly<Record<string, string>>,
  sentence?: { text: string; say?: string } | null,
  builtIn?: readonly { text: string; say?: string }[],
): string | undefined {
  const k = dedupeKey(cleanText(query, Number.MAX_SAFE_INTEGER));
  if (!k) return undefined;
  if (sentence && dedupeKey(sentence.text) === k && sentence.say?.trim()) return sentence.say;
  const fromList = builtIn ? sayIndex(builtIn).get(k) : undefined;
  if (fromList) return fromList;
  for (const [text, say] of Object.entries(exampleSay)) {
    if (say.trim() && dedupeKey(text) === k) return say;
  }
  return undefined;
}

// ───────────────────────── a pasted text of several sentences

/** "Mr. Smith", "Dr. Lee": the dot is the abbreviation's, the sentence goes on. */
const TITLES = new Set(['mr', 'mrs', 'ms', 'dr', 'st', 'prof', 'jr', 'sr', 'mt', 'gen', 'sen', 'gov', 'capt', 'sgt', 'lt', 'col', 'no', 'vs']);

function endsSentence(raw: string, next: string): boolean {
  if (!/[.!?…]["'”’)\]]*$/.test(raw)) return false;
  if (!/^["'“‘([]*[\p{Lu}\p{N}]/u.test(next)) return false;
  const word = raw.replace(/^["'“‘([]+/, '').replace(/["'”’)\]]+$/, '');
  if (!word.endsWith('.')) return true;
  const stem = word.slice(0, -1);
  // "J. Smith", "8 a.m. Friday"
  return !TITLES.has(stem.toLowerCase()) && !/^\p{L}(\.\p{L})*$/u.test(stem);
}

/**
 * decode(), one line at a time: pasted lines (lyrics, subtitles) are said with a pause between them, so nothing links
 * over a line break. One result for the whole text, as decode() gives.
 */
export function decodeLines(text: string, decode: (line: string) => DecodeResult): DecodeResult {
  if (!/\S\s*\n\s*\S/.test(text)) return decode(text);
  const out: DecodeResult = { input: text, tokens: [], annotations: [], segments: [], spokenText: '', speakText: '' };
  let at = 0;
  text.split('\n').forEach((line, k) => {
    const r = decode(line);
    const from = out.tokens.length;
    const id = (a: string) => `${k}.${a}`;
    out.tokens.push(...r.tokens.map((t) => ({ ...t, index: from + t.index, start: at + t.start, end: at + t.end })));
    out.annotations.push(...r.annotations.map((a) => ({ ...a, id: id(a.id), from: from + a.from, to: from + a.to })));
    out.segments.push(...r.segments.map((s) => ({ ...s, from: from + s.from, to: from + s.to, annotationIds: s.annotationIds.map(id) })));
    out.spokenText = [out.spokenText, r.spokenText].filter(Boolean).join(' ');
    const said = (r.speakText ?? line).trim();
    // a line without an end mark still ends: the voice needs the full stop to pause
    if (said) out.speakText = `${out.speakText} ${/[.!?…,;:]["'”’)\]]*$/.test(said) ? said : said + '.'}`.trim();
    at += line.length + 1;
  });
  return out;
}

/**
 * Around the gap after token `i` (-1: before the first): where a part that stops there ends, where one that goes on from
 * there starts. A free sign that is read as a word is in no token: it stays on its own line, else "&" goes with the word
 * after it and "%" with the number before it (as writtenWords prints them). Any other sign of the gap is in neither part.
 */
function edgesAt(r: DecodeResult, i: number): { end: number; start: number } {
  const before = r.tokens[i];
  const after = r.tokens[i + 1];
  const from = before?.end ?? 0;
  const gap = r.input.slice(from, after?.start ?? r.input.length);
  const signs = [...gap.matchAll(/\S+/g)].filter((m) => normalizeToken(m[0]).length > 0);
  const line = gap.indexOf('\n');
  const next = !after ? undefined : !before ? signs[0] : signs.find((m) => (line >= 0 ? m.index > line : /[&＆]/.test(m[0])));
  const last = signs.filter((m) => !next || m.index < next.index).at(-1);
  return { end: from + (last ? last.index + last[0].length : 0), start: from + (next ? next.index : gap.length) };
}

/**
 * The decoded text cut into its sentences (and its lines, when pasted with line breaks), each a result of its own:
 * tokens, segments and annotations counted from its first word, annotation ids kept. Never cuts through a group the
 * decoder joined. One sentence: the result itself.
 */
export function sentencesOf(r: DecodeResult): DecodeResult[] {
  const n = r.tokens.length;
  if (n === 0) return [];
  const joined = (i: number) => [...r.segments, ...r.annotations].some((s) => s.from <= i && s.to > i);
  const cuts: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const gap = r.input.slice(r.tokens[i].end, r.tokens[i + 1].start);
    if (/\s/.test(gap) && (gap.includes('\n') || endsSentence(r.tokens[i].raw, r.tokens[i + 1].raw)) && !joined(i)) cuts.push(i);
  }
  if (cuts.length === 0) return [r];
  return [...cuts, n - 1].map((to, k) => {
    const from = k === 0 ? 0 : cuts[k - 1] + 1;
    const { start } = edgesAt(r, from - 1);
    const moved = <T extends { from: number; to: number }>(list: readonly T[]): T[] =>
      list.filter((x) => x.from >= from && x.to <= to).map((x) => ({ ...x, from: x.from - from, to: x.to - from }));
    const segments = moved(r.segments);
    return {
      input: r.input.slice(start, edgesAt(r, to).end),
      tokens: r.tokens.slice(from, to + 1).map((t, i) => ({ ...t, index: i, start: t.start - start, end: t.end - start })),
      annotations: moved(r.annotations),
      segments,
      spokenText: segments.map((s) => s.spoken).join(' '),
    };
  });
}

/** One sentence this long no longer fits a phone's screen at the big size. */
const LONG_SENTENCE = 80;

/** 'say': one sentence, the biggest thing on the screen. 'sm': a long one, or a text of several. */
export function sentenceSize(parts: readonly DecodeResult[]): 'say' | 'sm' {
  return parts.length > 1 || (parts[0]?.input.trim().length ?? 0) > LONG_SENTENCE ? 'sm' : 'say';
}
