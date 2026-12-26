// Daily English and this app on one address (dailyenglish.qzz.io): what each may read of the other in this browser. Nothing
// is written into the other's keys, and nothing goes over the network. On another address, or where Daily English was never
// opened, there is nothing to read and nothing is said.
//
//  - its progress ('dich-cau:progress', daily-english/web/src/core/progress.ts): the days with some translating, for the
//    streak of both apps (Tiến độ), and how many sentences are due, for the end of the day's plan (Hôm nay);
//  - this app leaves `review-left` (how much of Ôn tập is left today: the number on the menu) for Daily English to say when
//    its own day is done (web/src/core/listening.ts there).

import { addDays } from './listening';
import { localDay } from './stats';
import { KEYS, loadJSON, saveJSON } from './storage';

/** The site this app is served under (/english-listening/, docs/custom-domain.md). */
export const DAILY_ENGLISH_URL = 'https://dailyenglish.qzz.io/';
const THEIRS = 'dich-cau:';
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

export interface DailyEnglish {
  /** Local days with some translating, sorted. */
  days: string[];
  /** Sentences and structures whose day has come. */
  due: number;
}

const obj = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {});

/** `gone`: the ids of the learner's own texts deleted there, whose cards never come back. */
export function parseDailyEnglish(progress: unknown, gone: unknown, today: string): DailyEnglish {
  const p = obj(progress);
  const days = new Set<string>();
  const add = (v: unknown) => {
    const day = obj(v).day;
    if (typeof day === 'string' && DAY_RE.test(day) && day <= today) days.add(day);
  };
  if (Array.isArray(p.log)) p.log.forEach(add);
  Object.values(obj(p.seen)).forEach(add); // the log keeps the latest 3,000 only
  const dropped = new Set(Array.isArray(gone) ? gone : []);
  const due = Object.entries(obj(p.cards)).filter(([id, c]) => {
    const on = obj(c).due;
    return /^[sf]:/.test(id) && typeof on === 'string' && DAY_RE.test(on) && on <= today && !dropped.has(id.split(':')[1]);
  }).length;
  return { days: [...days].sort(), due };
}

function theirs(key: string): unknown {
  try {
    return JSON.parse(window.localStorage.getItem(THEIRS + key) ?? 'null');
  } catch {
    return null;
  }
}

/** null = never opened here, or another account's. `user`: who is signed in here (null: nobody). */
export function readDailyEnglish(now: number, user: string | null): DailyEnglish | null {
  const progress = theirs('progress');
  if (!progress) return null;
  const { owner } = obj(theirs('synced'));
  if (user && typeof owner === 'string' && owner && owner !== user) return null;
  return parseDailyEnglish(progress, theirs('own-gone'), localDay(now));
}

/** Sentences to say are waiting there: only while it is in use, so an app left alone for days does not nag from here. */
export function dailyEnglishDue(d: DailyEnglish | null, now: number): number {
  const last = d?.days.at(-1);
  return d && last && last >= addDays(localDay(now), -1) ? d.due : 0;
}

/** `any`: there are cards at all (0 left is then a day done, not an app only looked at). `owner`: who is signed in here. */
export function noteReviewLeft(left: number, any: boolean, owner: string | null, now: number): void {
  const note = { day: localDay(now), left, any, owner: owner ?? '' };
  if (JSON.stringify(loadJSON(KEYS.reviewLeft, {})) !== JSON.stringify(note)) saveJSON(KEYS.reviewLeft, note);
}
