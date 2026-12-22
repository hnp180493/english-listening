// "Nghe người thật" on Hôm nay: ONE short piece of real speech a day, picked by the sound change the learner has been
// mishearing lately. Pure functions (no DOM, no storage); the device-local store and the row are in
// features/home/realListenStore.ts and RealListenRow.tsx. Rules and reasons: docs/progress-report.md §7.
//
// Real sources only: a line of the learner's own "Video thật", the real clips at the end of a lesson
// (data/realClips.ts), or a YouGlish search for a typical phrase (data/realPhrases.ts). Nothing here makes up a video,
// a link or a transcript.

import { REAL_CLIPS } from '../data/realClips';
import { REAL_PHRASES } from '../data/realPhrases';
import { asIs, tl } from '../i18n';
import { decode } from './decoder';
import { cleanAttempts } from './goals';
import { TYPED_MODULES } from './history';
import type { LessonMeta, LessonProgress } from './lessons';
import { addDays, isDay } from './listening';
import { hrefFor } from './nav';
import { PHENOMENON_INFO } from './phenomena';
import { youglishUrl } from './playback';
import { localDay } from './stats';
import { PHENOMENA, type Phenomenon } from './types';

// ───────────────────────── what the learner mishears lately ─────────────────────────

/** "Dạo này": the last 28 local days, today included. */
export const RECENT_DAYS = 28;
/** Different sentences with a sound change before anything is said about it. */
export const MIN_SENTENCES = 10;
/** Missed in at least this share of them to be called "hay hụt" (the report's own threshold, progressReport.ts). */
export const MIN_MISS_RATE = 0.3;
/** Closer than this to the most missed one is not a real difference on samples this small: they take turns. */
export const NEAR_TIE = 0.1;

export interface RecentMiss {
  phenomenon: Phenomenon;
  sentences: number;
  missed: number;
  rate: number; // 0..1
}

/**
 * Per sound change, over the recent window: in how many DIFFERENT sentences it was heard, and in how many it was
 * missed. Only typed answers count (Chép chính tả, Video thật): what the learner wrote shows what was heard, while a
 * choice of 2–3 answers can be guessed and Cụm từ / Nói nhại are self-graded or about speaking. "Điền từ" and "Chịu,
 * xem đáp án" (`light`) are left out. A sentence practised several times counts once, as it went the LAST time.
 */
export function recentMisses(attempts: unknown, now: number): RecentMiss[] {
  const today = localDay(now);
  const from = addDays(today, 1 - RECENT_DAYS);
  const last = new Map<string, { at: number; seen: Phenomenon[]; missed: Phenomenon[] }>();
  for (const a of cleanAttempts(attempts)) {
    if (a.light || !a.itemId || !TYPED_MODULES.includes(a.module)) continue;
    const day = localDay(a.at);
    if (day < from || day > today) continue;
    const key = `${a.module}|${a.itemId}`;
    const prev = last.get(key);
    if (!prev || a.at >= prev.at) last.set(key, a);
  }
  const rows = new Map<Phenomenon, RecentMiss>(PHENOMENA.map((p) => [p, { phenomenon: p, sentences: 0, missed: 0, rate: 0 }]));
  for (const a of last.values()) {
    for (const p of new Set(a.seen)) {
      const r = rows.get(p)!;
      r.sentences += 1;
      if (a.missed.includes(p)) r.missed += 1;
    }
  }
  return [...rows.values()].map((r) => ({ ...r, rate: r.sentences > 0 ? r.missed / r.sentences : 0 }));
}

/** The most missed sound change and those too close to it to tell apart, most missed first. [] = not enough to say. */
export function weakLately(attempts: unknown, now: number): Phenomenon[] {
  const rows = recentMisses(attempts, now)
    .filter((r) => r.sentences >= MIN_SENTENCES && r.rate >= MIN_MISS_RATE)
    .sort((a, b) => b.rate - a.rate || b.missed - a.missed);
  return rows.filter((r) => rows[0].rate - r.rate < NEAR_TIE).map((r) => r.phenomenon);
}

/** Without a clear weak spot: how many of the latest passed lessons take turns. */
const LESSON_TURNS = 3;

/** Sound changes of the latest lessons passed, newest first. */
export function learnedLately(lessons: readonly LessonMeta[], progress: LessonProgress): Phenomenon[] {
  const done = lessons
    .filter((l) => l.phenomenon && (progress[l.id]?.completedAt ?? 0) > 0)
    .sort((a, b) => progress[b.id].completedAt - progress[a.id].completedAt);
  return [...new Set(done.map((l) => l.phenomenon as Phenomenon))].slice(0, LESSON_TURNS);
}

// ───────────────────────── today's piece ─────────────────────────

export type RealSource = 'media' | 'clip' | 'youglish';

export interface RealPick {
  key: string; // what was suggested, for "not the same thing again": media:<id>:<line> | clip:<p> | yg:<phrase>
  source: RealSource;
  phenomenon: Phenomenon;
  why: 'missed' | 'lesson';
  phrase?: string; // clip, youglish
  mediaId?: string; // media
  unit?: number; // media: 0-based transcript line
}

/** One earlier suggestion. */
export interface PastPick {
  day: string;
  key: string;
  phenomenon: Phenomenon;
}

/** What is read of a "Video thật" item (features/media/library MediaItem). */
export interface RealMediaItem {
  id: string;
  kind: 'youtube' | 'file';
  title: string;
  createdAt: number;
  openedAt?: number;
  units: readonly { text: string }[];
  progress: { unitIndex: number; done: readonly number[]; scores: Readonly<Record<number, number>> };
}

export interface RealListenInput {
  attempts: unknown;
  lessons: readonly LessonMeta[];
  lessonProgress: LessonProgress;
  /** Read only when a piece has to be chosen or checked. */
  media: () => readonly RealMediaItem[];
  /** false on file:// (the portable build): YouTube refuses to play inside the app there. */
  youtubeInApp: boolean;
}

/** A line shorter than this is hardly a piece of speech ("Yeah.", "Oh my God"). */
const MIN_LINE_WORDS = 4;
/** Lines decoded for one choice, over all videos together (it runs while Hôm nay opens): then the clips take over. */
export const MAX_LINES_DECODED = 200;

const isDictated = (it: RealMediaItem, unit: number) => it.progress.scores[unit] !== undefined || it.progress.done.includes(unit);

/** The first line from where the learner left off that has `p`, was never dictated and was not suggested before. */
function lineWith(it: RealMediaItem, p: Phenomenon, past: ReadonlySet<string>, budget: { lines: number }): number {
  const n = it.units.length;
  for (let k = 0; k < n && budget.lines > 0; k++) {
    const i = (it.progress.unitIndex + k) % n;
    if (isDictated(it, i) || past.has(mediaKey(it.id, i))) continue;
    const text = it.units[i].text;
    if (text.split(/\s+/).length < MIN_LINE_WORDS) continue;
    budget.lines -= 1;
    if (decode(text).annotations.some((a) => a.type === p)) return i;
  }
  return -1;
}

/** "Last night" (it opened the caption) → "last night"; "I've been" stays. */
const midSentence = (s: string) => (/^I\b/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));

const mediaKey = (id: string, unit: number) => `media:${id}:${unit}`;

/** The one suggested longest ago (never = first), the given order on a tie. */
function leastRecent<T>(items: readonly T[], lastDay: (x: T) => string): T {
  return items.reduce((a, b) => (lastDay(b) < lastDay(a) ? b : a));
}

function lastDays(past: readonly PastPick[], by: (x: PastPick) => string): (k: string) => string {
  const m = new Map<string, string>();
  for (const x of past) if (x.day > (m.get(by(x)) ?? '')) m.set(by(x), x.day);
  return (k) => m.get(k) ?? '';
}

/**
 * Today's piece, or null when nothing honest can be said (no weak spot with enough data, no lesson passed yet).
 *
 * The sound change: the most missed lately; near ties take turns. Without one: the latest lessons passed take turns.
 * The source, best first: a line of the learner's own video never dictated (whole speech they chose, timed by the
 * app) → the real clips of the lesson → YouGlish. Clips and phrases come back only once all of them had their day.
 */
export function chooseRealListen(input: RealListenInput, now: number, past: readonly PastPick[] = []): RealPick | null {
  const weak = weakLately(input.attempts, now);
  const pool = weak.length > 0 ? weak : learnedLately(input.lessons, input.lessonProgress);
  if (pool.length === 0) return null;
  const why = weak.length > 0 ? 'missed' : 'lesson';
  const phenomenon = leastRecent(pool, lastDays(past, (x) => x.phenomenon));

  const seen = new Set(past.map((x) => x.key));
  const items = input
    .media()
    .filter((it) => it.units.length > 0 && (it.kind === 'file' || input.youtubeInApp))
    // a file has to be picked again from the disk first: after the videos that just play
    .sort((a, b) => Number(a.kind === 'file') - Number(b.kind === 'file') || (b.openedAt ?? b.createdAt) - (a.openedAt ?? a.createdAt));
  const budget = { lines: MAX_LINES_DECODED };
  for (const it of items) {
    const unit = lineWith(it, phenomenon, seen, budget);
    if (unit >= 0) return { key: mediaKey(it.id, unit), source: 'media', phenomenon, why, mediaId: it.id, unit };
  }

  const others: RealPick[] = REAL_PHRASES[phenomenon].map((phrase) => ({ key: `yg:${phrase}`, source: 'youglish', phenomenon, why, phrase }));
  const clip = REAL_CLIPS[phenomenon]?.[0];
  if (clip) others.unshift({ key: `clip:${phenomenon}`, source: 'clip', phenomenon, why, phrase: midSentence(clip.focus) });
  const lastDay = lastDays(past, (x) => x.key);
  return leastRecent(others, (x) => lastDay(x.key));
}

// ───────────────────────── the day's state ─────────────────────────

/** Longest absence the app offers to log: after that it says nothing about how much of it was listening. */
export const MAX_AWAY_MS = 30 * 60_000;
/** How long the offer waits after the learner came back. */
export const OFFER_TTL_MS = 3 * 3_600_000;
const MAX_PAST = 40;

export interface RealListenState {
  day: string; // local day `pick` belongs to
  pick: RealPick | null;
  openedAt?: number; // the learner opened a piece OUTSIDE the app (maybe in a tab behind this one: still here)
  leftAt?: number; // … then left the app (first time after that)
  backAt?: number; // … and came back to it
  done?: boolean; // the row goes back to the plain "Nghe tiếng Anh" until tomorrow
  past: PastPick[]; // oldest first, `pick` included
}

export const EMPTY_STATE: RealListenState = { day: '', pick: null, past: [] };

const isPhenomenon = (v: unknown): v is Phenomenon => typeof v === 'string' && (PHENOMENA as readonly string[]).includes(v);
const time = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : undefined);
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

function sanitizePick(v: unknown): RealPick | null {
  if (!isObj(v) || typeof v.key !== 'string' || !isPhenomenon(v.phenomenon)) return null;
  const base = { key: v.key, phenomenon: v.phenomenon, why: v.why === 'missed' ? ('missed' as const) : ('lesson' as const) };
  if (v.source === 'media') {
    if (typeof v.mediaId !== 'string' || !Number.isInteger(v.unit) || (v.unit as number) < 0) return null;
    return { ...base, source: 'media', mediaId: v.mediaId, unit: v.unit as number };
  }
  if ((v.source !== 'clip' && v.source !== 'youglish') || typeof v.phrase !== 'string' || !v.phrase) return null;
  return { ...base, source: v.source, phrase: v.phrase };
}

/** Whatever storage holds → a usable state. */
export function sanitizeState(raw: unknown): RealListenState {
  if (!isObj(raw)) return EMPTY_STATE;
  const past = (Array.isArray(raw.past) ? raw.past : [])
    .filter((x): x is PastPick => isObj(x) && isDay(x.day) && typeof x.key === 'string' && isPhenomenon(x.phenomenon))
    .map((x) => ({ day: x.day, key: x.key, phenomenon: x.phenomenon }))
    .slice(-MAX_PAST);
  const pick = sanitizePick(raw.pick);
  if (!pick || !isDay(raw.day)) return { ...EMPTY_STATE, past };
  const openedAt = time(raw.openedAt);
  const leftAt = openedAt ? time(raw.leftAt) : undefined;
  const backAt = leftAt ? time(raw.backAt) : undefined;
  return { day: raw.day, pick, past, ...(openedAt ? { openedAt } : {}), ...(leftAt ? { leftAt } : {}), ...(backAt ? { backAt } : {}), ...(raw.done === true ? { done: true } : {}) };
}

/** Out there now, or just back: the state is kept past midnight until the minutes were offered. */
function away(s: RealListenState, now: number): boolean {
  if (s.done || !s.openedAt) return false;
  return s.backAt ? now - s.backAt < OFFER_TTL_MS && awayMinutes(s) > 0 : now - (s.leftAt ?? s.openedAt) < MAX_AWAY_MS;
}

/** Whole minutes between leaving and coming back; 0 when under one, or too long to say anything about. */
function awayMinutes(s: RealListenState): number {
  if (!s.leftAt || !s.backAt) return 0;
  const ms = s.backAt - s.leftAt;
  return ms > MAX_AWAY_MS ? 0 : Math.max(0, Math.floor(ms / 60_000));
}

/** Still what it says: the video is there, its line not dictated since; no "hay hụt" once the history was erased. */
function stillGood(pick: RealPick, input: RealListenInput): boolean {
  if (pick.why === 'missed' && cleanAttempts(input.attempts).length === 0) return false;
  if (pick.source !== 'media') return true;
  const it = input.media().find((m) => m.id === pick.mediaId);
  return !!it && pick.unit! < it.units.length && !isDictated(it, pick.unit!);
}

/** The state for `now`: the same piece all local day, a new one after midnight. Returns `s` itself when unchanged. */
export function stateFor(s: RealListenState, now: number, input: RealListenInput): RealListenState {
  if (away(s, now)) return s;
  const day = localDay(now);
  if (s.day === day && s.pick && (s.done || stillGood(s.pick, input))) return s;
  const pick = chooseRealListen(input, now, s.past);
  if (!pick) return s.pick === null ? s : { ...EMPTY_STATE, past: s.past };
  return { day, pick, past: [...s.past, { day, key: pick.key, phenomenon: pick.phenomenon }].slice(-MAX_PAST) };
}

/** The learner tapped the piece. Inside the app that is all; YouGlish is a site the app cannot see. */
export function opened(s: RealListenState, now: number): RealListenState {
  if (!s.pick) return s;
  const { leftAt: _left, backAt: _back, ...rest } = s;
  return s.pick.source === 'youglish' ? { ...rest, openedAt: now } : { ...rest, done: true };
}

/**
 * The learner left the app (the first time after opening the piece counts). Long after opening it, leaving says nothing
 * about the piece any more.
 */
export function leftApp(s: RealListenState, now: number): RealListenState {
  if (!s.openedAt || s.leftAt || s.done || now - s.openedAt >= MAX_AWAY_MS) return s;
  return { ...s, leftAt: Math.max(now, s.openedAt) };
}

/** The learner is back in the app (the first return counts). Never seen leaving = no idea how long: nothing. */
export function cameBack(s: RealListenState, now: number): RealListenState {
  return s.leftAt && !s.backAt && !s.done ? { ...s, backAt: Math.max(now, s.leftAt) } : s;
}

export const finished = (s: RealListenState): RealListenState => ({ ...s, done: true });

export interface RowContext {
  goal: number; // Settings.listenGoal, 0 = off
  minutesToday: number;
  hasTimer: boolean; // this browser's stopwatch exists: it already measures
  /** Times the learner's own entries were written (auto-logged video excluded). */
  loggedAt: readonly number[];
}

export type RowMode = { kind: 'plain' } | { kind: 'suggest'; pick: RealPick } | { kind: 'offer'; pick: RealPick; minutes: number };

const PLAIN: RowMode = { kind: 'plain' };

/** What Hôm nay's listening row shows. 'plain' = the usual "Nghe tiếng Anh" row. */
export function rowMode(s: RealListenState, now: number, ctx: RowContext): RowMode {
  if (!s.pick || s.done || ctx.hasTimer) return PLAIN;
  if (s.leftAt && s.backAt) {
    // logged by hand in Nhật ký nghe meanwhile: never offer the same minutes twice
    if (ctx.loggedAt.some((t) => t >= s.leftAt!)) return PLAIN;
    const minutes = awayMinutes(s);
    if (minutes > 0) return now - s.backAt < OFFER_TTL_MS ? { kind: 'offer', pick: s.pick, minutes } : PLAIN;
    if (s.backAt - s.leftAt > MAX_AWAY_MS) return PLAIN;
  }
  if (ctx.goal <= 0 || ctx.minutesToday >= ctx.goal || s.day !== localDay(now)) return PLAIN;
  return { kind: 'suggest', pick: s.pick };
}

// ───────────────────────── words ─────────────────────────

/** The sound change in plain words, after "bạn hay hụt". */
const PLAIN_WORDS: Record<Phenomenon, string> = {
  linking: 'chỗ hai từ dính vào nhau',
  elision: 'âm /t/, /d/ bị nuốt',
  assimilation: 'hai âm nhập làm một, như “meet you”',
  'weak-form': 'từ nhỏ đọc lướt, như “of”, “to”',
  'flap-t': 'chữ T đọc thành /d/ nhẹ',
  reduction: 'cụm nói gọn, như “gonna”',
  'h-dropping': 'chữ H bị bỏ trong “him”, “her”',
  contraction: 'dạng viết tắt, như “I’ve”',
};

const TITLE_CHARS = 32;
const short = (s: string) => (s.length <= TITLE_CHARS ? s : s.slice(0, TITLE_CHARS - 1).trimEnd() + '…');

export interface RealListenText {
  title: string;
  detail: string;
  href: string;
  external: boolean; // leaves the app (new tab)
}

export function realListenText(pick: RealPick, media: () => readonly RealMediaItem[]): RealListenText {
  const why = pick.why === 'missed' ? tl`Dạo này bạn hay hụt ${PLAIN_WORDS[pick.phenomenon]}` : tl`Bài bạn đã học: ${PHENOMENON_INFO[pick.phenomenon].label}`;
  if (pick.source === 'media') {
    const it = media().find((m) => m.id === pick.mediaId);
    return {
      title: tl`Nghe câu ${pick.unit! + 1} trong “${asIs(short(it?.title ?? ''))}”`,
      detail: why,
      href: hrefFor('media', { id: pick.mediaId, unit: pick.unit }),
      external: false,
    };
  }
  const phrase = asIs(pick.phrase!);
  if (pick.source === 'clip') return { title: tl`Nghe người thật nói “${phrase}”`, detail: why, href: hrefFor('lessons', { id: pick.phenomenon, at: 'real' }), external: false };
  return { title: tl`Nghe “${phrase}” trên YouGlish`, detail: why, href: youglishUrl(pick.phrase!), external: true };
}
