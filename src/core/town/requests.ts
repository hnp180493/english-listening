// "Cư dân giao việc" (docs/motivation.md §2): each day up to REQUESTS_PER_DAY residents of built places ask the learner
// to write down one line of theirs as they hear it (a sentence with connected speech: they say it, you dictate it).
// Writing it all right pays REQUEST_XU and REQUEST_FRIEND friendship points, once per resident per day (DAILY_SETS
// 'helped', shared by every browser). The reward comes from understanding spoken English only: a revealed answer pays
// nothing, and a wrong one can be tried again until it is right. Pure: the IO is in ./requestStore.

import type { Sentence } from '../types';
import { placeLines, townPlace } from '../../data/town';
import { builtPlaces } from './economy';
import { addFriendPoints } from './friendship';
import { addEarned, dayHas, daysBefore, townDay, updateDaily, type TownProgress } from './progress';
import type { TownLine } from './types';

export const REQUESTS_PER_DAY = 3;
export const REQUEST_XU = 4;
export const REQUEST_FRIEND = 10;
/** A request's line has at least this many words (a line with something to link). */
const MIN_WORDS = 4;

export interface TownRequest {
  placeId: string;
  /** The resident's name (data/town). */
  who: string;
  line: TownLine;
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const words = (text: string): number => text.trim().split(/\s+/).filter(Boolean).length;

/** Today's requests (`day`, YYYY-MM-DD): the same on every browser for the same built places. */
export function requestsOf(progress: TownProgress, day: string): TownRequest[] {
  const places = builtPlaces(progress)
    .filter((p) => placeLines(p.id).some((l) => words(l.text) >= MIN_WORDS))
    .sort((a, b) => hash(day + ':' + a.id) - hash(day + ':' + b.id) || (a.id < b.id ? -1 : 1))
    .slice(0, REQUESTS_PER_DAY);
  return places.map((p) => {
    const lines = placeLines(p.id).filter((l) => words(l.text) >= MIN_WORDS);
    return { placeId: p.id, who: p.resident, line: lines[hash(day + ':' + p.id + ':line') % lines.length] };
  });
}

/** The request's line as a dictation sentence (features/dictation/Exercise). */
export function requestSentence(r: TownRequest): Sentence {
  return {
    id: r.line.sentenceId ?? r.line.id,
    text: r.line.text,
    vi: r.line.vi,
    level: r.line.level,
    topic: townPlace(r.placeId)?.topic ?? '',
    focus: [],
    ...(r.line.say ? { say: r.line.say } : {}),
  };
}

export const helpedToday = (progress: TownProgress, placeId: string, now: number): boolean => dayHas(progress, townDay(now), 'helped', placeId);

/** Today's requests still open. */
export function openRequests(progress: TownProgress, now: number): TownRequest[] {
  return requestsOf(progress, townDay(now)).filter((r) => !helpedToday(progress, r.placeId, now));
}

/** Paid only for an answer all right that was not revealed. */
export const requestRight = (a: { score: number; revealed?: boolean }): boolean => a.score >= 1 && !a.revealed;

export interface RequestPay {
  progress: TownProgress;
  xu: number;
  friend: number;
}

/**
 * The request of `placeId` answered right: its xu and friendship, once per resident per day. Otherwise nothing. `day` is
 * the day it was given for: today, or yesterday when midnight passed while the learner was writing it.
 */
export function payRequest(progress: TownProgress, placeId: string, answer: { score: number; revealed?: boolean }, device: string, now: number, day: string = townDay(now)): RequestPay {
  const today = townDay(now);
  if (day !== today && day !== daysBefore(today, 1)) return { progress, xu: 0, friend: 0 };
  if (!requestRight(answer) || dayHas(progress, day, 'helped', placeId)) return { progress, xu: 0, friend: 0 };
  if (!requestsOf(progress, day).some((r) => r.placeId === placeId)) return { progress, xu: 0, friend: 0 };
  let next = addEarned(progress, device, REQUEST_XU);
  const f = addFriendPoints(next, placeId, REQUEST_FRIEND, device, now);
  next = updateDaily(f.progress, day, device, (c) => ({ ...c, helped: [...(c.helped ?? []), placeId] }), false);
  next = updateDaily(next, today, device, (c) => c); // the active day is the one it was written on
  return { progress: next, xu: REQUEST_XU, friend: f.points };
}
