import { describe, expect, it, vi } from 'vitest';
import { estimateMinutes, type CardId, type ReviewEntry, type ReviewSnapshot } from '../../core/review';
import { emptyReviewStore } from '../../core/review/store';
import { createResolver } from './resolve';
import { queueFrom, sessionSize } from './sessionPlan';

const decoded = vi.hoisted(() => new Set<string>());
vi.mock('../../core/decoder', async (original) => {
  const real = await original<typeof import('../../core/decoder')>();
  return { ...real, decode: (text: string) => (decoded.add(text), real.decode(text)) };
});

const ids = (n: number): CardId[] => Array.from({ length: n }, (_, i) => `dict:s${String(i + 1).padStart(3, '0')}` as CardId);
const snap = (dueToday: number, minutesToday: number) => ({ summary: { dueToday, minutesToday } }) as Parameters<typeof sessionSize>[0];

describe('sessionSize: the numbers of the next session (Ôn tập start card and the town farm)', () => {
  it('a day that fits one session: today’s count and today’s minutes', () => {
    const q = ids(9);
    expect(sessionSize(snap(9, 6), q)).toEqual({ size: 9, dueToday: 9, split: false, minutes: 6 });
  });

  it('a day split by the review budget: this session’s own size and minutes', () => {
    const q = ids(8);
    const s = sessionSize(snap(9, 6), q);
    expect(s.split).toBe(true);
    expect(s.size).toBe(8);
    expect(s.minutes).toBe(estimateMinutes(q));
  });

  it('nothing due today (studying ahead): the queue’s own minutes, not split', () => {
    const q = ids(3);
    expect(sessionSize(snap(0, 0), q)).toEqual({ size: 3, dueToday: 0, split: false, minutes: estimateMinutes(q) });
  });
});

describe('queueFrom', () => {
  it('runs the decoder for the cards of the session only, not for every card kept', () => {
    const now = new Date(2026, 10, 6, 12).getTime();
    const texts = Array.from({ length: 300 }, (_, i) => `I want to turn it off at ${i}.`);
    const item = { id: 'm1', kind: 'youtube' as const, title: 'Phim', youtubeId: 'abc', createdAt: now, units: texts.map((text, i) => ({ start: i, end: i + 1, text })), progress: { unitIndex: 0, done: [], scores: {} } };
    const due = now - 60_000;
    const entries = texts.map((_, i) => {
      const id = `media:m1:${i}` as CardId;
      return { id, kind: 'media', ref: `m1:${i}`, state: { id, ease: 2.5, interval: 3, due, reps: 3, lapses: 0 }, last: now - 4 * 86_400_000, availableAt: due, touchedToday: false } as unknown as ReviewEntry;
    });
    const resolver = createResolver({ customs: [], media: [item] });
    decoded.clear();
    const queue = queueFrom({ entries, store: emptyReviewStore(now), now } as unknown as ReviewSnapshot, resolver);
    expect(queue.length).toBeGreaterThan(3);
    expect(queue.length).toBeLessThan(100);
    expect(decoded.size).toBeLessThanOrEqual(queue.length);
  });
});
