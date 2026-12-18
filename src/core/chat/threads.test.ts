import { describe, expect, it } from 'vitest';
import { chatWindow, lastAt, parseReview, unContracted, mergeChatThreads, newMsgId, parseThreads, THREAD_MAX, threadOf, validWho, withCleared, withMessages, WINDOW_MSGS } from './threads';
import type { ChatMsg } from './types';

const T0 = 1_800_000_000_000;
const msg = (i: number, from: 'me' | 'them' = i % 2 ? 'them' : 'me'): ChatMsg => ({ id: `m${i}-x`, at: T0 + i * 1000, from, text: `message ${i}` });

describe('chat threads', () => {
  it('parses junk to an empty value and drops broken messages and people', () => {
    expect(parseThreads(null)).toEqual({ version: 1, threads: {} });
    expect(parseThreads('x')).toEqual({ version: 1, threads: {} });
    const t = parseThreads({
      threads: {
        park: { msgs: [msg(0), { id: 'bad id', at: T0, from: 'me', text: 'x' }, { id: 'ok-1', at: T0, from: 'robot', text: 'x' }, { id: 'ok-2', at: T0, from: 'me', text: '' }] },
        'Bad Who': { msgs: [msg(1)] },
        __proto__: { msgs: [msg(2)] },
      },
    });
    expect(Object.keys(t.threads)).toEqual(['park']);
    expect(t.threads.park.msgs).toEqual([msg(0)]);
  });

  it('keeps a mood only on their replies and a review only on the learner\'s', () => {
    const t = parseThreads({
      threads: {
        park: {
          msgs: [
            { ...msg(0, 'me'), mood: 'happy', review: { fixed: 'Hi!', mistakes: [{ wrong: 'helo', right: 'hello', cat: 'spelling', kind: 'error', why: 'chính tả' }] } },
            { ...msg(1, 'them'), mood: 'love', review: { fixed: 'x', mistakes: [] } },
            { ...msg(3, 'them'), mood: 'furious' },
          ],
        },
      },
    });
    const [a, b, c] = t.threads.park.msgs;
    expect(a.mood).toBeUndefined();
    expect(a.review?.mistakes[0].cat).toBe('spelling');
    expect(b.mood).toBe('love');
    expect(b.review).toBeUndefined();
    expect(c.mood).toBeUndefined();
  });

  it('caps a thread at THREAD_MAX, the newest kept, in time order', () => {
    let t = parseThreads(null);
    t = withMessages(
      t,
      'cafe',
      Array.from({ length: THREAD_MAX + 10 }, (_, i) => msg(THREAD_MAX + 10 - i)),
    );
    const m = threadOf(t, 'cafe').msgs;
    expect(m).toHaveLength(THREAD_MAX);
    expect(m[0].id).toBe('m11-x');
    expect(m[m.length - 1].id).toBe(`m${THREAD_MAX + 10}-x`);
    expect(lastAt(t, 'cafe')).toBe(m[m.length - 1].at);
    expect(lastAt(t, 'park')).toBe(0);
  });

  it('a clear drops every message up to its time, here and in a merge with a copy that still has them', () => {
    const before = withMessages(parseThreads(null), 'park', [msg(0), msg(1), msg(2)]);
    const cleared = withCleared(before, 'park', T0 + 1500);
    expect(threadOf(cleared, 'park').msgs.map((m) => m.id)).toEqual(['m2-x']);
    const other = withMessages(before, 'park', [msg(3)]);
    const merged = mergeChatThreads(cleared, other);
    expect(threadOf(merged, 'park').msgs.map((m) => m.id)).toEqual(['m2-x', 'm3-x']);
    expect(threadOf(merged, 'park').cleared).toBe(T0 + 1500);
  });

  it('the window is the last WINDOW_MSGS messages', () => {
    const t = withMessages(parseThreads(null), 'park', Array.from({ length: 30 }, (_, i) => msg(i)));
    const w = chatWindow(threadOf(t, 'park'));
    expect(w).toHaveLength(WINDOW_MSGS);
    expect(w[w.length - 1].id).toBe('m29-x');
  });

  it('ids are well formed and people keys validated', () => {
    expect(newMsgId(T0, () => 0.5)).toMatch(/^[a-z0-9]+-[a-z0-9]{6}$/);
    expect(validWho('park')).toBe(true);
    expect(validWho('rico')).toBe(true);
    expect(validWho('__proto__')).toBe(false);
    expect(validWho('A b')).toBe(false);
  });
});

describe('a contraction is never a mistake', () => {
  it('drops a mistake whose fix only contracts or expands, keeps a real one', () => {
    const r = parseReview({
      fixed: "Love you Emma, now you're mine",
      mistakes: [
        { wrong: 'now you are mine', right: "now you're mine", cat: 'grammar', kind: 'style', why: 'x' },
        { wrong: 'I am not', right: "I'm not", cat: 'grammar', kind: 'style', why: 'x' },
        { wrong: 'he go', right: 'he goes', cat: 'grammar', kind: 'error', why: 'x' },
      ],
    });
    expect(r?.mistakes.map((m) => m.right)).toEqual(['he goes']);
  });

  it('reads "can\'t", "won\'t" and "it\'s" as their full forms', () => {
    expect(unContracted("I can't, it's late, I won't")).toBe(unContracted('I cannot, it is late, I will not'));
  });
});
